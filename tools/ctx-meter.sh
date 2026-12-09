#!/usr/bin/env bash
# tools/ctx-meter.sh — đèn báo context 1 khung chat DSH
set -euo pipefail

PYTHON="${PYTHON:-$(command -v python3 || command -v /opt/homebrew/bin/python3 || command -v /usr/bin/python3 || true)}"

if [ -z "$PYTHON" ]; then
    for arg in "$@"; do
        if [ "$arg" = "--brief" ]; then
            echo "CTX 0k 0% UNKNOWN"
            exit 0
        elif [ "$arg" = "--json" ]; then
            echo '{"ctx":0,"prompt":0,"output":0,"window":1048576,"pct":0.0,"level":"UNKNOWN","turn":0,"steps":0,"session":"","file":"","advice":null}'
            exit 0
        fi
    done
    echo "CTX: 0k (UNKNOWN) - python3 not found"
    exit 0
fi

exec "$PYTHON" - "$@" << 'EOF'
import sys
import os
import glob
import json
import re
import shutil
import subprocess
import tempfile

DEFAULT_NOTICE = 80000
DEFAULT_WARN = 150000
DEFAULT_CRIT = 250000
DEFAULT_WINDOW = 1048576

ADVICE_NOTICE = "Cân nhắc chat mới khi xong việc."
ADVICE_WARN = "Nên đổi chat mới sau task hiện tại."
ADVICE_CRIT = "Đổi ngay, lưu handoff trước."


def get_thresholds(cli_notice=None, cli_warn=None, cli_crit=None, cli_window=None):
    notice = DEFAULT_NOTICE
    if cli_notice is not None:
        notice = int(cli_notice)
    elif os.environ.get("CTX_NOTICE"):
        try:
            notice = int(os.environ["CTX_NOTICE"])
        except ValueError:
            pass

    warn = DEFAULT_WARN
    if cli_warn is not None:
        warn = int(cli_warn)
    elif os.environ.get("CTX_WARN"):
        try:
            warn = int(os.environ["CTX_WARN"])
        except ValueError:
            pass

    crit = DEFAULT_CRIT
    if cli_crit is not None:
        crit = int(cli_crit)
    elif os.environ.get("CTX_CRIT"):
        try:
            crit = int(os.environ["CTX_CRIT"])
        except ValueError:
            pass

    window = None
    if cli_window is not None:
        window = int(cli_window)
    elif os.environ.get("CTX_WINDOW"):
        try:
            window = int(os.environ["CTX_WINDOW"])
        except ValueError:
            pass

    return notice, warn, crit, window


def parse_lines_from_stream(stream):
    last_msg = None
    context_window = None
    session_id = None

    for line in stream:
        if not line:
            continue
        if "assistant/message" in line:
            try:
                d = json.loads(line)
                if d.get("type") == "assistant/message":
                    last_msg = d
            except Exception:
                pass
        elif "request/context" in line and context_window is None:
            try:
                d = json.loads(line)
                if d.get("type") == "request/context":
                    context_window = d.get("data", {}).get("contextWindow")
            except Exception:
                pass
        elif "session" in line and session_id is None:
            try:
                d = json.loads(line)
                if d.get("type") == "session":
                    session_id = d.get("id")
            except Exception:
                pass

    return last_msg, context_window, session_id


def parse_claude_code_transcript(file_path):
    """Transcript Claude Code (~/.claude/projects/*/<sid>.jsonl): lấy usage của assistant cuối."""
    usage = None
    session_id = None
    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            for line in f:
                if '"usage"' not in line or '"assistant"' not in line:
                    continue
                try:
                    d = json.loads(line)
                except Exception:
                    continue
                u = (d.get("message") or {}).get("usage") if d.get("type") == "assistant" else None
                if u:
                    usage = u
                    session_id = d.get("sessionId") or session_id
    except Exception:
        return None
    if not usage:
        return None
    prompt = (int(usage.get("input_tokens", 0))
              + int(usage.get("cache_creation_input_tokens", 0))
              + int(usage.get("cache_read_input_tokens", 0)))
    output_tokens = int(usage.get("output_tokens", 0))
    return {
        "ctx": prompt + output_tokens,
        "prompt": prompt,
        "output": output_tokens,
        "turn": 0,
        "steps": 0,
        "session": session_id or os.path.splitext(os.path.basename(file_path))[0],
        "file": os.path.abspath(file_path),
        "context_window": None,
    }


def parse_transcript(file_path):
    if not file_path or not os.path.isfile(file_path):
        return None

    if os.sep + os.path.join(".claude", "projects") + os.sep in os.path.abspath(file_path):
        return parse_claude_code_transcript(file_path)

    last_msg = None
    context_window = None
    session_id = None

    if file_path.endswith(".zstd"):
        if not shutil.which("zstd"):
            return None
        try:
            proc = subprocess.Popen(
                ["zstd", "-dc", file_path],
                stdout=subprocess.PIPE,
                stderr=subprocess.DEVNULL,
                text=True,
                bufsize=65536,
            )
            last_msg, context_window, session_id = parse_lines_from_stream(proc.stdout)
            proc.wait()
        except Exception:
            return None
    else:
        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                last_msg, context_window, session_id = parse_lines_from_stream(f)
        except Exception:
            return None

    if not last_msg:
        return None

    data = last_msg.get("data", {})
    usage = data.get("usage")
    if not usage:
        return None

    input_tokens = int(usage.get("inputTokens", 0))
    cache_read_tokens = int(usage.get("cacheReadTokens", 0))
    output_tokens = int(usage.get("outputTokens", 0))
    prompt = input_tokens + cache_read_tokens
    ctx = prompt + output_tokens

    if ctx == 0 and "totalTokens" in usage:
        ctx = int(usage.get("totalTokens", 0))

    turn = int(data.get("turn", 0))
    steps = int(data.get("step", 0))

    if not session_id:
        parent = os.path.basename(os.path.dirname(file_path))
        session_id = parent

    return {
        "ctx": ctx,
        "prompt": prompt,
        "output": output_tokens,
        "turn": turn,
        "steps": steps,
        "session": session_id,
        "file": os.path.abspath(file_path),
        "context_window": context_window,
    }


def file_has_usage(file_path):
    try:
        if os.path.getsize(file_path) < 300:
            return False
        parsed = parse_transcript(file_path)
        return parsed is not None and parsed.get("ctx", 0) > 0
    except Exception:
        return False


def find_transcript_file(cli_file=None):
    if cli_file:
        p = os.path.expanduser(cli_file)
        return p

    env_file = os.environ.get("CTX_FILE")
    if env_file:
        p = os.path.expanduser(env_file)
        return p

    # Chat Claude Code: chỉ đọc transcript của chính phiên này; không thấy thì UNKNOWN,
    # tuyệt đối không rơi xuống ~/.dsh (sẽ lấy số của chat/DSH khác).
    if os.environ.get("CLAUDECODE") or os.environ.get("CLAUDE_CODE_SESSION_ID"):
        cc_sid = os.environ.get("CLAUDE_CODE_SESSION_ID", "")
        if not cc_sid:
            return None
        found = glob.glob(os.path.expanduser(f"~/.claude/projects/*/{cc_sid}.jsonl"))
        if not found:
            return None
        return max(found, key=os.path.getmtime)

    dsh_session = os.environ.get("DSH_SESSION_ID")
    if dsh_session:
        patterns = [
            os.path.expanduser(f"~/.dsh/sessions/*/*{dsh_session}*/*.jsonl*"),
            os.path.expanduser(f"~/.dsh/sessions/*/{dsh_session}/*.jsonl*"),
            os.path.expanduser(f"~/.dsh/sessions/{dsh_session}/*.jsonl*"),
        ]
        candidates = []
        for pat in patterns:
            candidates.extend(glob.glob(pat))
        if candidates:
            candidates = sorted(list(set(candidates)), key=lambda f: os.path.getmtime(f), reverse=True)
            for c in candidates:
                if file_has_usage(c):
                    return c
            return candidates[0]

    pattern = os.path.expanduser("~/.dsh/sessions/*/*/*.jsonl*")
    candidates = glob.glob(pattern)
    if not candidates:
        candidates = glob.glob(os.path.expanduser("~/.dsh/sessions/*/*.jsonl*"))

    if not candidates:
        return None

    candidates = sorted(list(set(candidates)), key=lambda f: os.path.getmtime(f), reverse=True)
    for c in candidates:
        if file_has_usage(c):
            return c
    return candidates[0]


def format_window_k(window):
    if window >= 1024 and window % 1024 == 0:
        return window // 1024
    return int(round(window / 1000.0))


def compute_metrics(parsed, notice_thresh, warn_thresh, crit_thresh, window_override=None):
    if not parsed:
        window = window_override if window_override is not None else DEFAULT_WINDOW
        return {
            "ctx": 0,
            "prompt": 0,
            "output": 0,
            "window": window,
            "pct": 0.0,
            "level": "UNKNOWN",
            "turn": 0,
            "steps": 0,
            "session": "",
            "file": "",
            "advice": None,
        }

    ctx = parsed["ctx"]
    prompt = parsed["prompt"]
    output = parsed["output"]
    turn = parsed["turn"]
    steps = parsed["steps"]
    session = parsed["session"]
    file_path = parsed["file"]

    if window_override is not None:
        window = window_override
    elif parsed.get("context_window") is not None:
        window = int(parsed["context_window"])
    else:
        window = DEFAULT_WINDOW

    pct = round((ctx / float(window)) * 100.0, 1) if window > 0 else 0.0

    if ctx >= crit_thresh:
        level = "CRIT"
        advice = ADVICE_CRIT
    elif ctx >= warn_thresh:
        level = "WARN"
        advice = ADVICE_WARN
    elif ctx >= notice_thresh:
        level = "NOTICE"
        advice = ADVICE_NOTICE
    else:
        level = "OK"
        advice = None

    return {
        "ctx": ctx,
        "prompt": prompt,
        "output": output,
        "window": window,
        "pct": pct,
        "level": level,
        "turn": turn,
        "steps": steps,
        "session": session,
        "file": file_path,
        "advice": advice,
    }


def run_self_test():
    tmp_dir = tempfile.mkdtemp(prefix="ctx_meter_test_")
    checks_passed = 0
    try:
        # Fixture 1: Plain jsonl with standard usage
        fixture_file = os.path.join(tmp_dir, "session.v4.jsonl")
        events = [
            {"type": "session", "id": "test-session-001", "createdAt": 1700000000000},
            {"type": "request/context", "data": {"contextWindow": 1048576}},
            {
                "type": "assistant/message",
                "data": {
                    "turn": 2,
                    "step": 7,
                    "usage": {
                        "inputTokens": 20000,
                        "cacheReadTokens": 14000,
                        "outputTokens": 800,
                        "totalTokens": 34800,
                    },
                },
            },
        ]
        with open(fixture_file, "w", encoding="utf-8") as f:
            for ev in events:
                f.write(json.dumps(ev) + "\n")

        # Check 1: OK boundary (< NOTICE: 79999 tokens)
        m_ok = compute_metrics({"ctx": 79999, "prompt": 79000, "output": 999, "turn": 1, "steps": 1, "session": "s", "file": "f"}, 80000, 150000, 250000)
        assert m_ok["level"] == "OK" and m_ok["advice"] is None, f"Check 1 failed: {m_ok}"
        checks_passed += 1

        # Check 2: NOTICE boundary (>= NOTICE: 80000 tokens)
        m_notice = compute_metrics({"ctx": 80000, "prompt": 79000, "output": 1000, "turn": 1, "steps": 1, "session": "s", "file": "f"}, 80000, 150000, 250000)
        assert m_notice["level"] == "NOTICE" and m_notice["advice"] == ADVICE_NOTICE, f"Check 2 failed: {m_notice}"
        checks_passed += 1

        # Check 3: WARN boundary (>= WARN: 150000 tokens)
        m_warn = compute_metrics({"ctx": 150000, "prompt": 149000, "output": 1000, "turn": 1, "steps": 1, "session": "s", "file": "f"}, 80000, 150000, 250000)
        assert m_warn["level"] == "WARN" and m_warn["advice"] == ADVICE_WARN, f"Check 3 failed: {m_warn}"
        checks_passed += 1

        # Check 4: CRIT boundary (>= CRIT: 250000 tokens)
        m_crit = compute_metrics({"ctx": 250000, "prompt": 249000, "output": 1000, "turn": 1, "steps": 1, "session": "s", "file": "f"}, 80000, 150000, 250000)
        assert m_crit["level"] == "CRIT" and m_crit["advice"] == ADVICE_CRIT, f"Check 4 failed: {m_crit}"
        checks_passed += 1

        # Check 5: Parse fixture file and verify JSON schema
        parsed = parse_transcript(fixture_file)
        assert parsed is not None, "Failed to parse fixture_file"
        m_fixture = compute_metrics(parsed, 80000, 150000, 250000)
        expected_keys = {"ctx", "prompt", "output", "window", "pct", "level", "turn", "steps", "session", "file", "advice"}
        assert set(m_fixture.keys()) == expected_keys, f"Keys mismatch: {set(m_fixture.keys())}"
        assert m_fixture["ctx"] == 34800
        assert m_fixture["prompt"] == 34000
        assert m_fixture["output"] == 800
        assert m_fixture["turn"] == 2
        assert m_fixture["steps"] == 7
        assert m_fixture["session"] == "test-session-001"
        checks_passed += 1

        # Check 6: Brief regex matching
        used_k = f"{m_fixture['ctx'] / 1000.0:.1f}k"
        win_k = f"{format_window_k(m_fixture['window'])}k"
        brief_line = f"CTX {used_k}/{win_k} {m_fixture['pct']:.1f}% {m_fixture['level']}"
        regex = r"^CTX [0-9]+(\.[0-9])?k/[0-9]+k [0-9]+(\.[0-9])?% (OK|NOTICE|WARN|CRIT)$"
        assert re.match(regex, brief_line), f"Brief regex failed on: {brief_line}"
        checks_passed += 1

        # Check 7: Window override & calculation
        m_override = compute_metrics(parsed, 80000, 150000, 250000, window_override=500000)
        assert m_override["window"] == 500000
        assert m_override["pct"] == round((34800 / 500000.0) * 100.0, 1)
        checks_passed += 1

        # Check 8: Zstd file support (if zstd available)
        if shutil.which("zstd"):
            zstd_file = os.path.join(tmp_dir, "session.v4.jsonl.zstd")
            subprocess.run(["zstd", "-q", "-f", fixture_file, "-o", zstd_file], check=True)
            parsed_zstd = parse_transcript(zstd_file)
            assert parsed_zstd is not None and parsed_zstd["ctx"] == 34800
        checks_passed += 1

        # Check 9: Missing usage handling -> UNKNOWN
        empty_file = os.path.join(tmp_dir, "empty.jsonl")
        with open(empty_file, "w") as f:
            f.write('{"type":"session","id":"empty"}\n')
        parsed_empty = parse_transcript(empty_file)
        m_unknown = compute_metrics(parsed_empty, 80000, 150000, 250000)
        assert m_unknown["level"] == "UNKNOWN"
        checks_passed += 1

        # Check 10-11: chat Claude Code đọc đúng phiên của chính nó, không mượn số DSH
        fake_home = os.path.join(tmp_dir, "home")
        cc_dir = os.path.join(fake_home, ".claude", "projects", "-proj")
        dsh_dir = os.path.join(fake_home, ".dsh", "sessions", "x", "other")
        os.makedirs(cc_dir)
        os.makedirs(dsh_dir)
        shutil.copy(fixture_file, os.path.join(dsh_dir, "session.v4.jsonl"))
        cc_file = os.path.join(cc_dir, "cc-sid-1.jsonl")
        with open(cc_file, "w") as f:
            f.write('{"type":"user","sessionId":"cc-sid-1","message":{"role":"user"}}\n')
            f.write('{"type":"assistant","sessionId":"cc-sid-1","message":{"usage":{"input_tokens":10,"cache_creation_input_tokens":1000,"cache_read_input_tokens":50000,"output_tokens":200}}}\n')
            f.write('{"type":"assistant","sessionId":"cc-sid-1","message":{"usage":{"input_tokens":2,"cache_creation_input_tokens":2000,"cache_read_input_tokens":88000,"output_tokens":500}}}\n')
        saved_env = {k: os.environ.get(k) for k in ("HOME", "CLAUDE_CODE_SESSION_ID", "CLAUDECODE", "DSH_SESSION_ID", "CTX_FILE")}
        try:
            for k in ("DSH_SESSION_ID", "CTX_FILE"):
                os.environ.pop(k, None)
            os.environ["HOME"] = fake_home
            os.environ["CLAUDECODE"] = "1"
            os.environ["CLAUDE_CODE_SESSION_ID"] = "cc-sid-1"
            found = find_transcript_file()
            assert found and os.path.samefile(found, cc_file), f"Check 10 failed: {found}"
            p_cc = parse_transcript(found)
            assert p_cc and p_cc["ctx"] == 90502 and p_cc["prompt"] == 90002 and p_cc["session"] == "cc-sid-1", f"Check 10 failed: {p_cc}"
            checks_passed += 1

            os.environ["CLAUDE_CODE_SESSION_ID"] = "cc-sid-missing"
            assert find_transcript_file() is None, "Check 11 failed: mượn phiên DSH khác"
            os.environ.pop("CLAUDE_CODE_SESSION_ID")
            assert find_transcript_file() is None, "Check 11 failed: CLAUDECODE không có session id vẫn mượn DSH"
            checks_passed += 1
        finally:
            for k, v in saved_env.items():
                if v is None:
                    os.environ.pop(k, None)
                else:
                    os.environ[k] = v

        print(f"SELFTEST ok ({checks_passed} checks)")
        sys.exit(0)

    except Exception as e:
        sys.stderr.write(f"SELFTEST FAIL: {e}\n")
        sys.exit(1)
    finally:
        shutil.rmtree(tmp_dir, ignore_errors=True)


def main():
    args = sys.argv[1:]

    if "--self-test" in args:
        run_self_test()
        return

    is_brief = "--brief" in args
    is_json = "--json" in args

    cli_file = None
    cli_notice = None
    cli_warn = None
    cli_crit = None
    cli_window = None

    idx = 0
    while idx < len(args):
        a = args[idx]
        if a in ("--file", "-f") and idx + 1 < len(args):
            cli_file = args[idx + 1]
            idx += 2
        elif a == "--notice" and idx + 1 < len(args):
            cli_notice = args[idx + 1]
            idx += 2
        elif a == "--warn" and idx + 1 < len(args):
            cli_warn = args[idx + 1]
            idx += 2
        elif a == "--crit" and idx + 1 < len(args):
            cli_crit = args[idx + 1]
            idx += 2
        elif a == "--window" and idx + 1 < len(args):
            cli_window = args[idx + 1]
            idx += 2
        else:
            idx += 1

    notice_t, warn_t, crit_t, win_t = get_thresholds(cli_notice, cli_warn, cli_crit, cli_window)

    target_file = find_transcript_file(cli_file)
    parsed = None
    if target_file and os.path.isfile(target_file):
        parsed = parse_transcript(target_file)

    metrics = compute_metrics(parsed, notice_t, warn_t, crit_t, win_t)
    if not metrics.get("file") and target_file:
        metrics["file"] = os.path.abspath(target_file)

    if is_brief:
        if metrics["level"] == "UNKNOWN":
            print("CTX 0k 0% UNKNOWN")
        else:
            used_k = f"{metrics['ctx'] / 1000.0:.1f}k"
            win_k = f"{format_window_k(metrics['window'])}k"
            print(f"CTX {used_k}/{win_k} {metrics['pct']:.1f}% {metrics['level']}")
        sys.exit(0)

    if is_json:
        print(json.dumps(metrics, ensure_ascii=False, indent=2))
        sys.exit(0)

    # Default 1-2 lines output
    if metrics["level"] == "UNKNOWN":
        print("CTX: 0k/1024k 0.0% UNKNOWN (không tìm thấy usage)")
    else:
        used_k = f"{metrics['ctx'] / 1000.0:.1f}k"
        win_k = f"{format_window_k(metrics['window'])}k"
        print(f"CTX: {used_k}/{win_k} ({metrics['pct']:.1f}%) [{metrics['level']}] · Turn {metrics['turn']} · Step {metrics['steps']}")
        if metrics.get("advice"):
            print(f"Khuyên: {metrics['advice']}")

    sys.exit(0)


if __name__ == "__main__":
    main()
EOF
