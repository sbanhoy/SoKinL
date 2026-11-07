"""Runner một lệnh cho Harness^2 (Task 4).

Chạy một vòng ``run_domain`` cho từng task của adapter rồi in một JSON tổng kết
ra stdout. Có trần chi phí (``--max-usd``) và chế độ ``--dry`` chỉ in kế hoạch:
không dựng ``run_domain``, không dựng proposer, không ghi gì ra đĩa.
"""

from __future__ import annotations

import argparse
import contextlib
import json
import sys
import time
from pathlib import Path

from tools.harness2.adapter_code import TASK_IDS, CodeAdapter
from tools.harness2.proposer_llm import LLMProposer

__all__ = [
    "MODES",
    "DEFAULT_K",
    "DEFAULT_MAX_USD",
    "DEFAULT_SEED",
    "proposer_cost",
    "main",
]

#: Hai chế độ upstream; ``both`` mở cả hai.
MODES = ("agg", "seq")

DEFAULT_K = 2
DEFAULT_MAX_USD = 2.0
DEFAULT_SEED = 7


def _default_out() -> Path:
    """Thư mục gốc mặc định cho một vòng chạy thật."""
    return Path("/tmp/h2-run") / time.strftime("%Y%m%d-%H%M%S")


def proposer_cost(prop: object) -> float:
    """Tổng ``cost_usd`` của mọi lần gọi proposer, làm tròn 4 chữ số.

    Đọc ``prop._calls``; phần tử thiếu ``cost_usd`` hoặc không phải số bị bỏ qua.
    Không bao giờ ném exception.
    """
    calls = getattr(prop, "_calls", None)
    if not isinstance(calls, (list, tuple)):
        return 0.0
    total = 0.0
    for call in calls:
        value = getattr(call, "cost_usd", None)
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            continue
        total += float(value)
    return round(total, 4)


def _modes(mode: str) -> tuple[str, ...]:
    """``both`` thành hai chế độ, còn lại giữ nguyên một chế độ."""
    return MODES if mode == "both" else (mode,)


def _parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        prog="harness2.run",
        description="Chạy một vòng Harness^2 cho các task của repo Content Creater.",
    )
    parser.add_argument("--k", type=int, default=DEFAULT_K, help="số rollout mỗi task (≥ 1)")
    parser.add_argument(
        "--mode",
        choices=(*MODES, "both"),
        default="both",
        help="chế độ chạy (mặc định: both)",
    )
    parser.add_argument(
        "--dry",
        action="store_true",
        help="chỉ in kế hoạch, không gọi model và không ghi đĩa",
    )
    parser.add_argument(
        "--max-usd",
        type=float,
        default=DEFAULT_MAX_USD,
        help="trần chi phí USD của cả vòng (> 0)",
    )
    parser.add_argument(
        "--tasks",
        default=",".join(TASK_IDS),
        help="danh sách task id cách nhau dấu phẩy (mặc định: cả %d task)" % len(TASK_IDS),
    )
    parser.add_argument("--seed", type=int, default=DEFAULT_SEED, help="seed của vòng chạy")
    parser.add_argument(
        "--out",
        default=None,
        help="thư mục gốc (mặc định: /tmp/h2-run/<YYYYmmdd-HHMMSS>)",
    )
    return parser


def _split_tasks(raw: str, known: list[str], parser: argparse.ArgumentParser) -> list[str]:
    """Tách ``--tasks`` thành danh sách id, giữ thứ tự người dùng nhập."""
    picked = [item.strip() for item in raw.split(",") if item.strip()]
    if not picked:
        parser.error("--tasks rỗng: cần ít nhất một task id")
    unknown = [item for item in picked if item not in known]
    if unknown:
        parser.error(f"--tasks có id không có trong adapter: {unknown}; hợp lệ: {known}")
    return picked


def _plan(args: argparse.Namespace, tasks: list[str]) -> dict:
    """Object JSON của chế độ ``--dry``."""
    return {
        "dry": True,
        "k": args.k,
        "mode": args.mode,
        "max_usd": args.max_usd,
        "tasks": tasks,
        "execution_count": args.k * len(tasks),
        "cost_usd": 0.0,
        "rollout_cost_usd": 0.0,
        "proposer_cost_usd": 0.0,
    }


def _run_task(
    adapter: CodeAdapter,
    prop: LLMProposer,
    out_root: Path,
    task: str,
    args: argparse.Namespace,
) -> dict:
    """Chạy một task; lỗi được ghi thành ``status="exception"`` thay vì ném ra."""
    from harness2.core.schedule import run_domain

    try:
        with contextlib.redirect_stdout(sys.stderr):
            result = run_domain(
                "repo",
                [task],
                args.k,
                adapter=adapter,
                prop=prop,
                runs_root=out_root / "runs",
                library_root=out_root / "library",
                modes=_modes(args.mode),
                seed=args.seed,
                tag=task,
            )
    except Exception as exc:
        return {
            "task": task,
            "status": "exception",
            "error": f"{type(exc).__name__}: {exc}",
            "cost_usd_after": round(adapter.cost_usd + proposer_cost(prop), 4),
            "done": 0,
            "failed": 0,
        }

    rows = result.get("tasks") if isinstance(result, dict) else None
    row = rows[0] if isinstance(rows, list) and rows else {}
    return {
        "task": task,
        "status": str(row.get("status") or "unknown"),
        "cost_usd_after": round(adapter.cost_usd + proposer_cost(prop), 4),
        "done": int(result.get("done") or 0),
        "failed": int(result.get("failed") or 0),
    }


def main(argv: list[str] | None = None) -> int:
    """Chạy một vòng; trả mã thoát (0 khi xong, kể cả có task lỗi)."""
    parser = _parser()
    args = parser.parse_args(argv)
    if args.k < 1:
        parser.error(f"--k phải ≥ 1, nhận {args.k}")
    if args.max_usd <= 0:
        parser.error(f"--max-usd phải > 0, nhận {args.max_usd}")

    tasks = _split_tasks(args.tasks, list(TASK_IDS), parser)

    if args.dry:
        print(json.dumps(_plan(args, tasks), ensure_ascii=False, indent=2))
        return 0

    out_root = Path(args.out).expanduser() if args.out else _default_out()
    out_root.mkdir(parents=True, exist_ok=True)
    try:
        adapter = CodeAdapter(out_root / "adapter")
        prop = LLMProposer()
    except Exception as exc:
        print(f"không dựng được adapter/proposer: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1

    wanted = set(tasks)
    rows: list[dict] = []
    aborted = False
    for task in adapter.tasks():
        if task not in wanted:
            continue
        if adapter.cost_usd + proposer_cost(prop) >= args.max_usd:
            aborted = True
            break
        rows.append(_run_task(adapter, prop, out_root, task, args))

    rollout_usd = round(adapter.cost_usd, 4)
    proposer_usd = round(proposer_cost(prop), 4)
    summary = {
        "dry": False,
        "k": args.k,
        "mode": args.mode,
        "max_usd": args.max_usd,
        "tasks": rows,
        "execution_count": args.k * len(rows),
        "cost_usd": round(rollout_usd + proposer_usd, 4),
        "rollout_cost_usd": rollout_usd,
        "proposer_cost_usd": proposer_usd,
        "aborted": aborted,
        "out": str(out_root),
    }
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
