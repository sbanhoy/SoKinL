#!/usr/bin/env python3
"""qoder_extract.py — Hậu xử lý run của worker Qoder CLI cho cầu DSH → Qoder.

Subcommands:
  report --run-dir DIR --root DIR --task FILE --exit-code N --killed N [--no-qc] --usage-csv FILE --model MODEL
  usage --csv-path FILE [--last N]
  total-credits --csv-path FILE
"""
import argparse
import csv
import json
import os
import re
import subprocess
import sys
from datetime import datetime


def read_meta(path):
    meta = {}
    try:
        text = open(path, "r", encoding="utf-8", errors="replace").read()
    except OSError:
        return meta
    m = re.search(r"<!--\s*meta\s*\n(.*?)\n-->", text, re.S)
    if not m:
        return meta
    for line in m.group(1).splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        meta.setdefault(k.strip(), []).append(v.strip())
    return meta


def meta_one(meta, key, default=""):
    vals = meta.get(key)
    return vals[-1] if vals else default


def last_result_json(text):
    """Tìm object JSON có type='result' trong worker.log."""
    lines = text.strip().splitlines()
    for line in reversed(lines):
        line = line.strip()
        if line.startswith("{") and line.endswith("}"):
            try:
                data = json.loads(line)
                if isinstance(data, dict) and data.get("type") == "result":
                    return data
            except json.JSONDecodeError:
                pass
    idx = text.rfind('{"type":')
    if idx < 0:
        idx = text.rfind('{"type" :')
    if idx >= 0:
        chunk = text[idx:]
        depth = 0
        in_str = False
        esc = False
        for i, ch in enumerate(chunk):
            if in_str:
                if esc:
                    esc = False
                elif ch == "\\":
                    esc = True
                elif ch == '"':
                    in_str = False
                continue
            if ch == '"':
                in_str = True
            elif ch == "{":
                depth += 1
            elif ch == "}":
                depth -= 1
                if depth == 0:
                    try:
                        data = json.loads(chunk[: i + 1])
                        if isinstance(data, dict) and data.get("type") == "result":
                            return data
                    except json.JSONDecodeError:
                        break
    return None


def parse_inner(response):
    if isinstance(response, dict):
        return response
    if not isinstance(response, str):
        return None
    s = response.strip()
    if not s:
        return None
    m = re.match(r"^```(?:json)?\s*(.*?)\s*```$", s, re.S)
    if m:
        s = m.group(1).strip()
    try:
        return json.loads(s)
    except json.JSONDecodeError:
        pass
    i, j = s.find("{"), s.rfind("}")
    if i >= 0 and j > i:
        try:
            return json.loads(s[i : j + 1])
        except json.JSONDecodeError:
            pass
    return None


def validate_inner(inner):
    if not isinstance(inner, dict):
        return False, "Worker output không phải là JSON object"
    required = ["status", "summary", "files_written", "qc", "next"]
    missing = [k for k in required if k not in inner]
    if missing:
        return False, f"Worker JSON thiếu các trường bắt buộc: {', '.join(missing)}"
    status = str(inner.get("status") or "").lower()
    if status not in ("done", "partial", "blocked", "failed"):
        return False, f"status không hợp lệ: {status!r} (phải là done|partial|blocked|failed)"
    if not isinstance(inner.get("summary"), str):
        return False, "summary phải là chuỗi"
    if not isinstance(inner.get("files_written"), list):
        return False, "files_written phải là danh sách"
    if not isinstance(inner.get("qc"), list):
        return False, "qc phải là danh sách"
    if not isinstance(inner.get("next"), str):
        return False, "next phải là chuỗi"
    return True, ""


def run_qc(cmds, root, timeout=300):
    results = []
    for cmd in cmds:
        entry = {"check": cmd, "result": "fail", "evidence": "", "exit": 1}
        try:
            p = subprocess.run(
                ["bash", "-c", cmd],
                cwd=root,
                capture_output=True,
                text=True,
                timeout=timeout,
            )
            entry["exit"] = p.returncode
            entry["result"] = "pass" if p.returncode == 0 else "fail"
            ev = (p.stdout or "").strip() or (p.stderr or "").strip()
            entry["evidence"] = " | ".join(ev.splitlines()[-2:])[:400]
        except subprocess.TimeoutExpired:
            entry["evidence"] = f"TIMEOUT ({timeout}s)"
        except Exception as exc:
            entry["evidence"] = str(exc)[:400]
        results.append(entry)
    return results


def check_files(files, root):
    present, missing = [], []
    for f in files or []:
        if not isinstance(f, str) or not f.strip():
            continue
        p = f if os.path.isabs(f) else os.path.join(root, f)
        (present if os.path.exists(p) else missing).append(f)
    return present, missing


def get_total_credits(csv_path):
    if not os.path.isfile(csv_path):
        return 0.0
    total = 0.0
    try:
        with open(csv_path, "r", encoding="utf-8", errors="replace") as f:
            reader = csv.DictReader(f)
            for row in reader:
                try:
                    total += float(row.get("credits") or 0.0)
                except (ValueError, TypeError):
                    pass
    except Exception:
        pass
    return total


def append_usage_csv(csv_path, row):
    os.makedirs(os.path.dirname(csv_path), exist_ok=True)
    file_exists = os.path.isfile(csv_path)
    old_umask = os.umask(0o077)
    try:
        with open(csv_path, "a", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            if not file_exists:
                w.writerow([
                    "ts",
                    "run_id",
                    "task",
                    "model",
                    "credits",
                    "duration_ms",
                    "turns",
                    "rc",
                ])
            w.writerow(row)
    finally:
        os.umask(old_umask)


def brief_list(items, limit=8, empty="—"):
    items = [str(x) for x in (items or []) if str(x).strip()]
    if not items:
        return ["- " + empty]
    lines = ["- " + x for x in items[:limit]]
    if len(items) > limit:
        lines.append("- … (+%d nữa)" % (len(items) - limit))
    return lines


def cmd_report(args):
    root = args.root
    run_dir = args.run_dir
    meta = read_meta(args.task)
    qc_cmds = meta.get("qc", [])

    raw_log = ""
    log_path = os.path.join(run_dir, "worker.log")
    try:
        raw_log = open(log_path, "r", encoding="utf-8", errors="replace").read()
    except OSError:
        pass

    outer = last_result_json(raw_log)
    if outer:
        with open(os.path.join(run_dir, "worker.json"), "w", encoding="utf-8") as f:
            json.dump(outer, f, ensure_ascii=False, indent=2)

    is_error = False
    subtype = ""
    result_text = ""
    num_turns = 0
    duration_ms = 0
    credits_val = 0.0

    if outer:
        is_error = bool(outer.get("is_error", False))
        subtype = str(outer.get("subtype") or "")
        result_text = str(outer.get("result") or "")
        num_turns = int(outer.get("num_turns") or 0)
        duration_ms = int(outer.get("duration_ms") or 0)
        credits_val = float(outer.get("total_credits") or 0.0)

    inner = parse_inner(result_text) if result_text else None
    inner_valid, inner_err = validate_inner(inner) if inner else (False, "Không có inner JSON")

    wrapper_qc = []
    if not args.no_qc and qc_cmds:
        wrapper_qc = run_qc(qc_cmds, root)

    files = (inner or {}).get("files_written") or []
    present, missing = check_files(files, root)

    # Xác định status
    if args.killed == 1:
        status = "stopped"
        note = "Bị STOP kill."
    elif args.killed == 2:
        status = "timeout"
        note = "Quá hạn timeout của wrapper."
    elif outer is None:
        status = "unparsed"
        note = "Không thấy JSON kết quả từ qodercli trong worker.log."
    elif is_error:
        status = "failed"
        note = f"qodercli báo lỗi (subtype={subtype})."
    elif not inner_valid:
        status = "failed"
        note = f"Worker không trả JSON đúng schema: {inner_err}"
    else:
        worker_status = str(inner.get("status") or "").lower()
        if worker_status != "done":
            status = worker_status
            note = f"Worker báo status={worker_status}."
        elif wrapper_qc and any(q["result"] == "fail" for q in wrapper_qc):
            status = "qc_failed"
            note = "Wrapper QC fail — không tin worker báo xong."
        else:
            status = "done"
            note = "Hoàn thành và mọi QC pass."

    # Exit code tương ứng
    if status == "done":
        rc = 0
    elif status == "qc_failed":
        rc = 2
    else:
        rc = 3

    run_id = os.path.basename(run_dir.rstrip("/"))
    task_rel = os.path.relpath(args.task, root)
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # Ghi CSV usage
    append_usage_csv(
        args.usage_csv,
        [
            now_str,
            run_id,
            task_rel,
            args.model,
            f"{credits_val:.4f}",
            duration_ms,
            num_turns,
            rc,
        ],
    )
    total_credits_sum = get_total_credits(args.usage_csv)

    # Ghi RESULT.md
    qc_pass = sum(1 for q in wrapper_qc if q["result"] == "pass")
    duration_s = f"{duration_ms / 1000:.1f}" if duration_ms else "?"

    md = []
    md.append(f"# RESULT — {run_id}")
    md.append("")
    md.append(f"- task: `{task_rel}`")
    md.append(f"- status: **{status}**" + (f" — {note}" if note else ""))
    md.append(f"- qoder_exit: {args.exit_code} | duration: {duration_s}s | num_turns: {num_turns}")
    md.append(f"- credits: {credits_val:.4f} (model: {args.model}) | tổng={total_credits_sum:.4f}/300")
    md.append(f"- risk: {meta_one(meta, 'risk', 'normal')} | approved_by: {meta_one(meta, 'approved_by', '—')}")
    md.append("")
    md.append("## Tóm tắt (worker)")
    summary_text = (inner or {}).get("summary") or "_không có_"
    md.append(summary_text[:1200])
    md.append("")
    md.append(f"## File worker báo đã ghi ({len(present)}; thiếu {len(missing)})")
    md.extend(brief_list(present, 10, "chưa báo file nào"))
    if missing:
        md.append("")
        md.append("**Thiếu:** " + ", ".join(f"`{x}`" for x in missing[:10]))
    md.append("")
    md.append(f"## QC độc lập: {qc_pass}/{len(wrapper_qc)} pass")
    if wrapper_qc:
        md.append("| Lệnh kiểm tra | Kết quả | Chi tiết / Evidence |")
        md.append("| --- | --- | --- |")
        for q in wrapper_qc:
            res_str = "**PASS**" if q["result"] == "pass" else "**FAIL**"
            chk = str(q["check"]).replace("|", "\\|")
            ev = str(q["evidence"]).replace("|", "\\|")
            md.append(f"| `{chk}` | {res_str} | {ev} |")
    else:
        md.append("- (task không khai báo qc=)")
    md.append("")
    md.append("## QC worker tự báo")
    worker_qc_list = (inner or {}).get("qc") or []
    if worker_qc_list:
        for q in worker_qc_list:
            res = q.get("result", "?")
            chk = str(q.get("check", ""))[:160]
            ev = (" — " + str(q.get("evidence", ""))[:200]) if q.get("evidence") else ""
            md.append(f"- [{res}] `{chk}`{ev}")
    else:
        md.append("- —")
    md.append("")
    md.append("## JSON worker")
    if inner:
        md.append("```json")
        md.append(json.dumps(inner, ensure_ascii=False, indent=2))
        md.append("```")
    else:
        md.append("_không có hoặc không hợp lệ_")
    md.append("")
    md.append("## Rủi ro")
    md.extend(brief_list((inner or {}).get("risks"), 8))
    md.append("")
    md.append("## Giả định")
    md.extend(brief_list((inner or {}).get("assumptions"), 8))
    md.append("")
    md.append("## Cần duyệt / hỏi")
    md.extend(brief_list((inner or {}).get("needs_user"), 5))
    md.append("")
    md.append("## Next")
    next_txt = (inner or {}).get("next") or "—"
    md.append(next_txt[:500])
    md.append("")
    md.append("## Log")
    md.append(f"`{log_path}`")
    md.append("")

    with open(os.path.join(run_dir, "RESULT.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(md))

    # In kết quả nổi bật ra stdout
    print(f"▶ {run_id} — {status}" + (f" | qc {qc_pass}/{len(wrapper_qc)} pass" if wrapper_qc else ""))
    one_line = " ".join(summary_text.split())[:200]
    if one_line:
        print(f"  {one_line}")
    print(f"  credits={credits_val:.4f} | tổng={total_credits_sum:.4f}/300 | {duration_s}s | {num_turns} turns")
    print(f"  → {run_dir}/RESULT.md")

    return rc


def cmd_usage(args):
    csv_path = args.csv_path
    if not os.path.isfile(csv_path):
        print("== Qoder Usage ==")
        print(f"File: {csv_path} (chưa có dữ liệu)")
        print("Tổng credits: 0.0000 / 300")
        return 0

    rows = []
    total_credits = 0.0
    try:
        with open(csv_path, "r", encoding="utf-8", errors="replace") as f:
            reader = csv.DictReader(f)
            for r in reader:
                rows.append(r)
                try:
                    total_credits += float(r.get("credits") or 0.0)
                except (ValueError, TypeError):
                    pass
    except Exception as e:
        print(f"Lỗi đọc {csv_path}: {e}", file=sys.stderr)
        return 1

    limit = int(args.last or 10)
    print("== Qoder Usage ==")
    print(f"Tổng credits: {total_credits:.4f} / 300 (tổng {len(rows)} lần chạy)")
    print("")
    if not rows:
        print("(chưa có lượt chạy nào)")
        return 0

    recent = rows[-limit:]
    print(f"{'Thời gian':<20} {'Run ID':<35} {'Model':<12} {'Credits':<10} {'Turns':<6} {'RC':<4}")
    print("-" * 90)
    for r in recent:
        ts = r.get("ts", "")[:19]
        rid = r.get("run_id", "")[:34]
        model = r.get("model", "")[:11]
        c = r.get("credits", "")[:9]
        turns = r.get("turns", "")[:5]
        rc = r.get("rc", "")[:3]
        print(f"{ts:<20} {rid:<35} {model:<12} {c:<10} {turns:<6} {rc:<4}")
    return 0


def cmd_total_credits(args):
    total = get_total_credits(args.csv_path)
    print(f"{total:.4f}")
    return 0


def main():
    parser = argparse.ArgumentParser(description="Qoder run extractor")
    subparsers = parser.add_subparsers(dest="command")

    # report
    p_rep = subparsers.add_parser("report")
    p_rep.add_argument("--run-dir", required=True)
    p_rep.add_argument("--root", required=True)
    p_rep.add_argument("--task", required=True)
    p_rep.add_argument("--exit-code", type=int, default=0)
    p_rep.add_argument("--killed", type=int, default=0)
    p_rep.add_argument("--no-qc", action="store_true")
    p_rep.add_argument("--usage-csv", required=True)
    p_rep.add_argument("--model", default="ultimate")

    # usage
    p_use = subparsers.add_parser("usage")
    p_use.add_argument("--csv-path", required=True)
    p_use.add_argument("--last", type=int, default=10)

    # total-credits
    p_tc = subparsers.add_parser("total-credits")
    p_tc.add_argument("--csv-path", required=True)

    args = parser.parse_args()
    if args.command == "report":
        sys.exit(cmd_report(args))
    elif args.command == "usage":
        sys.exit(cmd_usage(args))
    elif args.command == "total-credits":
        sys.exit(cmd_total_credits(args))
    else:
        parser.print_help()
        sys.exit(2)


if __name__ == "__main__":
    main()
