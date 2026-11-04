#!/usr/bin/env python3
"""gem_extract.py — hậu xử lý run của worker Gemini (agy) cho cầu DSH → Gemini 4.

Subcommands:
  report --run-dir DIR --root DIR --task FILE --exit-code N --killed N
  status --root DIR --limit N
"""
import argparse
import csv
import json
import os
import re
import subprocess
import sys
from datetime import datetime

AUTH_PATTERNS = (
    "Authentication required",
    "authentication failed or timed out",
    "Please sign in to view available models",
)


# ---------------- đọc meta task ----------------
def read_meta(path):
    """Đọc block <!-- meta ... --> thành dict key -> list[value]."""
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


# ---------------- parse output agy ----------------
def last_json_object(text):
    """Tìm object JSON cuối cùng trong log (agy in JSON 1 dòng ở cuối)."""
    for line in reversed(text.strip().splitlines()):
        line = line.strip()
        if line.startswith("{") and line.endswith("}"):
            try:
                return json.loads(line)
            except json.JSONDecodeError:
                continue
    idx = text.rfind('{"')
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
                        return json.loads(chunk[: i + 1])
                    except json.JSONDecodeError:
                        break
    return None


def first_json_object(text):
    """Lấy object JSON hoàn chỉnh ĐẦU TIÊN trong text.

    Worker (thấy rõ với gpt-oss) đôi khi in JSON kết quả lặp 2-3 lần liền nhau,
    hoặc bọc thêm chữ, nên json.loads(response) fail → status 'unparsed'.
    Quét theo độ sâu ngoặc, tôn trọng chuỗi/escape, trả object đầu tiên parse được.
    """
    start = text.find("{")
    while start >= 0:
        depth = 0
        in_str = False
        esc = False
        for i in range(start, len(text)):
            ch = text[i]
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
                        return json.loads(text[start : i + 1])
                    except json.JSONDecodeError:
                        break
        start = text.find("{", start + 1)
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
    first = first_json_object(s)
    if first is not None:
        return first
    i, j = s.find("{"), s.rfind("}")
    if i >= 0 and j > i:
        try:
            return json.loads(s[i : j + 1])
        except json.JSONDecodeError:
            pass
    return None


# ---------------- QC độc lập ----------------
def run_qc(cmds, root, timeout=900):
    out = []
    for cmd in cmds:
        entry = {"check": cmd, "result": "fail", "evidence": ""}
        try:
            p = subprocess.run(
                ["bash", "-c", cmd], cwd=root, capture_output=True, text=True, timeout=timeout
            )
            entry["result"] = "pass" if p.returncode == 0 else "fail"
            entry["exit"] = p.returncode
            ev = (p.stdout or "").strip() or (p.stderr or "").strip()
            entry["evidence"] = " | ".join(ev.splitlines()[-2:])[:400]
        except subprocess.TimeoutExpired:
            entry["evidence"] = "TIMEOUT %ss" % timeout
        except OSError as exc:
            entry["evidence"] = "OSError: %s" % exc
        out.append(entry)
    return out


def check_files(files, root):
    present, missing = [], []
    for f in files or []:
        if not isinstance(f, str) or not f.strip():
            continue
        p = f if os.path.isabs(f) else os.path.join(root, f)
        (present if os.path.exists(p) else missing).append(f)
    return present, missing


# ---------------- trạng thái ----------------
def infer_status(args, outer, inner, raw_log, wrapper_qc):
    joined = raw_log
    if any(p in joined for p in AUTH_PATTERNS):
        return "auth_needed", "Chưa đăng nhập `agy` (OAuth 1 lần)."
    if args.killed == 1:
        return "stopped", "Bị STOP kill."
    if args.killed == 2:
        return "timeout", "Quá hạn timeout của wrapper."
    if outer is None:
        return "unparsed", "Không thấy JSON kết quả của agy trong log."
    outer_status = str(outer.get("status") or "").upper()
    if outer_status == "ERROR":
        return "failed", str(outer.get("error") or "agy ERROR")[:300]
    if inner is None:
        if outer_status and outer_status != "SUCCESS":
            return "failed", "Worker không trả JSON đúng schema."
        resp = outer.get("response") or ""
        return "unparsed", str(resp)[:300]
    st = str(inner.get("status") or "").lower()
    if st not in ("done", "partial", "blocked", "failed"):
        return "unparsed", "status lạ: %r" % inner.get("status")
    if st == "done" and wrapper_qc and any(q["result"] == "fail" for q in wrapper_qc):
        return "qc_failed", "Wrapper QC fail — không tin worker báo xong."
    return st, ""


def exit_code_for(status):
    return {
        "done": 0,
        "partial": 1,
        "failed": 1,
        "unparsed": 1,
        "qc_failed": 1,
        "blocked": 2,
        "auth_needed": 3,
        "stopped": 5,
        "timeout": 5,
    }.get(status, 1)


def fmt_tokens(usage):
    if not usage:
        return "n/a"
    try:
        total = usage.get("total_tokens")
        if total is None:
            total = sum(
                int(usage.get(k) or 0)
                for k in ("input_tokens", "output_tokens", "thinking_tokens", "cache_read_tokens")
            )
        total = int(total or 0)
    except (TypeError, ValueError):
        return "n/a"
    if not total:
        return "n/a"
    parts = []
    for k, label in (
        ("input_tokens", "in"),
        ("output_tokens", "out"),
        ("thinking_tokens", "think"),
        ("cache_read_tokens", "cache"),
    ):
        v = usage.get(k)
        if v:
            parts.append("%s %s" % (label, int(v)))
    return "%s total" % total + (" (%s)" % ", ".join(parts) if parts else "")


def token_total(usage):
    if not usage:
        return 0
    try:
        total = usage.get("total_tokens")
        if total is None:
            total = sum(
                int(usage.get(k) or 0)
                for k in ("input_tokens", "output_tokens", "thinking_tokens", "cache_read_tokens")
            )
        return int(total or 0)
    except (TypeError, ValueError):
        return 0


def brief_list(items, limit=8, empty="—"):
    items = [str(x) for x in (items or []) if str(x).strip()]
    if not items:
        return ["- " + empty]
    lines = ["- " + x for x in items[:limit]]
    if len(items) > limit:
        lines.append("- … (+%d nữa)" % (len(items) - limit))
    return lines


# ---------------- report ----------------
def read_run_meta(run_dir):
    """Đọc meta.txt của run: mode/effort/model thực tế + chuỗi model + từng attempt."""
    info = {}
    path = os.path.join(run_dir, "meta.txt")
    try:
        text = open(path, "r", encoding="utf-8", errors="replace").read()
    except OSError:
        return info
    m = re.search(r"^# run .*?mode=(\S+) effort=(\S+) model=(\S+)", text, re.M)
    if m:
        info["mode"] = "" if m.group(1) == "?" else m.group(1)
        info["effort"] = "" if m.group(2) == "?" else m.group(2)
        info["model_requested"] = m.group(3)
    attempts = re.findall(r"^# attempt \d+ account=(\S+) model=(\S+) effort=(\S+)", text, re.M)
    if attempts:
        info["attempts"] = [
            {"account": a, "model": b, "effort": c} for a, b, c in attempts
        ]
        info["final_model"] = attempts[-1][1]
        info["final_effort"] = attempts[-1][2]
    ch = re.search(r"^# model-chain: (.+)$", text, re.M)
    if ch:
        info["model_chain"] = ch.group(1).strip()
    return info


def cmd_report(args):
    root = args.root
    run_dir = args.run_dir
    meta = read_meta(args.task)
    run_meta = read_run_meta(run_dir)
    qc_cmds = meta.get("qc", [])

    raw_log = ""
    log_path = os.path.join(run_dir, "worker.log")
    try:
        raw_log = open(log_path, "r", encoding="utf-8", errors="replace").read()
    except OSError:
        pass

    outer = last_json_object(raw_log) or {}
    inner = parse_inner(outer.get("response")) if outer else None
    usage = outer.get("usage") or {}
    wrapper_qc = run_qc(qc_cmds, root)
    files = (inner or {}).get("files_written") or []
    present, missing = check_files(files, root)
    status, note = infer_status(args, outer if outer else None, inner, raw_log, wrapper_qc)

    run_id = os.path.basename(run_dir.rstrip("/"))
    task_rel = os.path.relpath(args.task, root)
    qc_pass = sum(1 for q in wrapper_qc if q["result"] == "pass")
    duration = outer.get("duration_seconds")
    conv = outer.get("conversation_id") or ""
    turns = outer.get("num_turns")

    result = {
        "run_id": run_id,
        "task": task_rel,
        "status": status,
        "note": note,
        "exit_code_agy": args.exit_code,
        "killed": args.killed,
        "duration_seconds": duration,
        "num_turns": turns,
        "conversation_id": conv,
        "usage": usage,
        "tokens_total": token_total(usage),
        "risk": meta_one(meta, "risk", "normal"),
        "approved_by": meta_one(meta, "approved_by", ""),
        "mode": run_meta.get("mode") or meta_one(meta, "mode", ""),
        "effort": run_meta.get("final_effort") or run_meta.get("effort") or meta_one(meta, "effort", ""),
        "model_requested": run_meta.get("model_requested") or meta_one(meta, "model", "") or "auto",
        "model_used": run_meta.get("final_model") or run_meta.get("model_requested") or "",
        "model_chain": run_meta.get("model_chain", ""),
        "attempts": run_meta.get("attempts", []),
        "worker": inner,
        "worker_qc": (inner or {}).get("qc") or [],
        "wrapper_qc": wrapper_qc,
        "files_present": present,
        "files_missing": missing,
        "log": log_path,
        "finished_at": datetime.now().strftime("%Y-%m-%dT%H:%M:%S%z"),
    }

    # RESULT.json
    with open(os.path.join(run_dir, "RESULT.json"), "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, indent=2)

    # token CSV
    state_dir = os.path.join(root, ".agents", "state")
    os.makedirs(state_dir, exist_ok=True)
    csv_path = os.path.join(state_dir, "token-usage.csv")
    new_file = not os.path.isfile(csv_path)
    try:
        with open(csv_path, "a", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            if new_file:
                w.writerow(
                    [
                        "timestamp",
                        "run_id",
                        "task",
                        "status",
                        "model",
                        "conversation_id",
                        "input_tokens",
                        "output_tokens",
                        "thinking_tokens",
                        "cache_read_tokens",
                        "total_tokens",
                        "duration_seconds",
                        "num_turns",
                        "exit_code",
                    ]
                )
            w.writerow(
                [
                    datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                    run_id,
                    task_rel,
                    status,
                    result["model_requested"],
                    conv,
                    usage.get("input_tokens", ""),
                    usage.get("output_tokens", ""),
                    usage.get("thinking_tokens", ""),
                    usage.get("cache_read_tokens", ""),
                    token_total(usage),
                    duration if duration is not None else "",
                    turns if turns is not None else "",
                    args.exit_code,
                ]
            )
    except OSError:
        pass

    # RESULT.md
    summary = (inner or {}).get("summary") or ""
    writer_qc_lines = []
    for q in result["worker_qc"]:
        writer_qc_lines.append(
            "- [%s] %s%s"
            % (
                q.get("result", "?"),
                str(q.get("check", ""))[:160],
                (" — " + str(q.get("evidence", ""))[:200]) if q.get("evidence") else "",
            )
        )
    wrapper_qc_lines = []
    for q in wrapper_qc:
        wrapper_qc_lines.append(
            "- [%s] `%s`%s"
            % (
                q["result"],
                str(q["check"])[:160],
                (" — " + q["evidence"][:200]) if q.get("evidence") else "",
            )
        )

    md = []
    md.append("# RESULT — %s" % run_id)
    md.append("")
    md.append("- task: `%s`" % task_rel)
    md.append("- status: **%s**%s" % (status, (" — " + note) if note else ""))
    md.append(
        "- agy_exit: %s | duration: %ss | num_turns: %s"
        % (args.exit_code, duration if duration is not None else "?", turns if turns is not None else "?")
    )
    md.append("- tokens: %s" % fmt_tokens(usage))
    md.append("- conversation: `%s`" % (conv or "—"))
    md.append(
        "- mode: %s | effort: %s | model: %s | risk: %s | approved_by: %s"
        % (
            result["mode"] or "?",
            result["effort"] or "?",
            result["model_used"] or result["model_requested"],
            result["risk"],
            result["approved_by"] or "—",
        )
    )
    if result.get("model_chain"):
        md.append("- chuỗi model: %s" % result["model_chain"])
    if len(result.get("attempts") or []) > 1:
        md.append(
            "- lượt chạy: %s"
            % " → ".join(
                "%s@%s" % (a.get("model") or "auto", a.get("account") or "?")
                for a in result["attempts"]
            )
        )
    md.append("")
    md.append("## Tóm tắt (worker)")
    md.append(summary[:1200] if summary else "_không có_")
    md.append("")
    md.append("## File worker báo đã ghi (%d; thiếu %d)" % (len(present), len(missing)))
    md.extend(brief_list(present, 10, "chưa báo file nào"))
    if missing:
        md.append("")
        md.append("**Thiếu:** " + ", ".join("`%s`" % x for x in missing[:10]))
    md.append("")
    md.append("## QC wrapper độc lập: %d/%d pass" % (qc_pass, len(wrapper_qc)))
    md.extend(wrapper_qc_lines or ["- (task không khai báo qc=)"])
    md.append("")
    md.append("## QC worker tự báo")
    md.extend(writer_qc_lines or ["- —"])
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
    next_txt = (inner or {}).get("next") or ""
    md.append(next_txt[:500] if next_txt else "—")
    md.append("")
    md.append("## Log")
    md.append("`%s` — chỉ mở 20–30 dòng cuối khi RESULT mơ hồ." % log_path)
    md.append("")

    with open(os.path.join(run_dir, "RESULT.md"), "w", encoding="utf-8") as f:
        f.write("\n".join(md))

    # stdout ngắn cho DSH (job_output)
    one_line = " ".join((summary or "").split())[:240]
    print("▶ %s — %s%s" % (run_id, status, (" | qc %d/%d pass" % (qc_pass, len(wrapper_qc))) if wrapper_qc else ""))
    if one_line:
        print("  " + one_line)
    print(
        "  files %d ok / %d thiếu | tokens %s | %ss | conv %s"
        % (len(present), len(missing), fmt_tokens(usage), duration if duration is not None else "?", conv or "—")
    )
    print("  → %s/RESULT.md" % run_dir)
    return exit_code_for(status)


# ---------------- status ----------------
def cmd_status(args):
    root = args.root
    runs = os.path.join(root, ".agents", "runs")
    entries = []
    if os.path.isdir(runs):
        for name in os.listdir(runs):
            p = os.path.join(runs, name)
            if os.path.isdir(p):
                entries.append((os.path.getmtime(p), name, p))
    entries.sort(reverse=True)
    print("== %d run gần nhất — %s ==" % (min(len(entries), args.limit), root))
    if not entries:
        print("(chưa có run nào)")
    for _, name, p in entries[: args.limit]:
        rj = os.path.join(p, "RESULT.json")
        if os.path.isfile(rj):
            try:
                d = json.load(open(rj, "r", encoding="utf-8"))
            except (OSError, json.JSONDecodeError):
                d = {}
            wqc = d.get("wrapper_qc") or []
            qp = sum(1 for q in wqc if q.get("result") == "pass")
            status = d.get("status", "?")
            tok = d.get("tokens_total") or 0
            dur = d.get("duration_seconds")
            print(
                "%-46s %-11s qc %-5s tok %-9s %ss"
                % (name, status, "%d/%d" % (qp, len(wqc)), tok, dur if dur is not None else "?")
            )
        else:
            print("%-46s %-11s" % (name, "~running/mất"))

    csv_path = os.path.join(root, ".agents", "state", "token-usage.csv")
    today = datetime.now().strftime("%Y-%m-%d")
    total, count, last = 0, 0, None
    if os.path.isfile(csv_path):
        try:
            with open(csv_path, "r", encoding="utf-8") as f:
                for row in csv.DictReader(f):
                    if (row.get("timestamp") or "").startswith(today):
                        count += 1
                        try:
                            total += int(row.get("total_tokens") or 0)
                        except ValueError:
                            pass
                        last = row.get("run_id")
        except OSError:
            pass
    print("")
    print("Hôm nay (%s): %d run | tổng token %d | run cuối: %s" % (today, count, total, last or "—"))
    auth_needed = False
    for _, name, p in entries[:1]:
        rj = os.path.join(p, "RESULT.json")
        if os.path.isfile(rj):
            try:
                if json.load(open(rj, "r", encoding="utf-8")).get("status") == "auth_needed":
                    auth_needed = True
            except (OSError, json.JSONDecodeError):
                pass
    if auth_needed:
        print("⚠ Run gần nhất cần đăng nhập agy: bash .agents/bin/gem-task health")
    return 0


# ---------------- main ----------------
def main():
    ap = argparse.ArgumentParser(description="Hậu xử lý run Gemini worker (agy) cho DSH")
    sub = ap.add_subparsers(dest="cmd", required=True)

    r = sub.add_parser("report")
    r.add_argument("--run-dir", required=True)
    r.add_argument("--root", required=True)
    r.add_argument("--task", required=True)
    r.add_argument("--exit-code", type=int, default=0)
    r.add_argument("--killed", type=int, default=0)
    r.set_defaults(func=cmd_report)

    s = sub.add_parser("status")
    s.add_argument("--root", required=True)
    s.add_argument("--limit", type=int, default=8)
    s.set_defaults(func=cmd_status)

    args = ap.parse_args()
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())
