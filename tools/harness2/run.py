"""Runner một lệnh cho Harness^2 (Task 4).

Chạy **một** vòng ``run_domain`` cho cả danh sách task đã chọn rồi in một JSON
tổng kết ra stdout. Trần chi phí (``--max-usd``) được giữ bằng ``CostGuard``
chặn ngay trước mỗi lần ``execute``; chế độ ``--dry`` chỉ in kế hoạch: không
dựng ``run_domain``, không dựng proposer, không ghi gì ra đĩa.

Gọi ``run_domain`` một lần cho cả danh sách là điều kiện đúng: ``run_domain``
mở đầu mỗi task bằng ``lib.retain(task_ids[: i - 1])``, nên gọi nó với danh sách
một phần tử sẽ ``retain([])`` và xoá sạch library trước mỗi task.
"""

from __future__ import annotations

import argparse
import contextlib
import json
import sys
import time
from pathlib import Path
from typing import Any, Sequence

from tools.harness2.adapter_code import TASK_IDS, CodeAdapter
from tools.harness2.proposer_llm import LLMProposer

__all__ = [
    "MODES",
    "DEFAULT_K",
    "DEFAULT_MAX_USD",
    "DEFAULT_SEED",
    "CostGuard",
    "proposer_cost",
    "run_domain",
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


class CostGuard:
    """Bọc adapter, chặn ``execute`` khi tổng tiền đã vượt trần.

    Mọi thuộc tính khác chuyển nguyên sang adapter thật qua ``__getattr__``;
    ``cost_usd`` là property đọc/ghi thẳng vào adapter. Khi tổng
    (``adapter.cost_usd + proposer_cost(prop)``) vượt ``max_usd``,
    ``execute`` ném ``SystemExit``; ``run_domain`` chỉ bắt ``Exception`` nên
    tín hiệu này thoát ra ngoài cho ``main`` in JSON tổng kết.
    """

    def __init__(self, adapter: Any, prop: Any, max_usd: float) -> None:
        self._adapter = adapter
        self._prop = prop
        self._max_usd = float(max_usd)

    @property
    def cost_usd(self) -> float:
        return self._adapter.cost_usd

    @cost_usd.setter
    def cost_usd(self, value: float) -> None:
        self._adapter.cost_usd = value

    def __getattr__(self, name: str) -> Any:
        return getattr(self._adapter, name)

    def execute(self, *args: Any, **kwargs: Any) -> Any:
        total = round(self._adapter.cost_usd + proposer_cost(self._prop), 4)
        if total > self._max_usd:
            raise SystemExit(
                f"h2-abort: vượt trần {self._max_usd} USD (đã {total} USD)"
            )
        return self._adapter.execute(*args, **kwargs)


def run_domain(domain: str, task_ids: Sequence[str], k: int, **kwargs: Any) -> dict:
    """Lớp mỏng để test patch ``tools.harness2.run.run_domain``.

    Tra upstream lúc gọi (không import ở đầu module) để cả patch
    ``tools.harness2.run.run_domain`` lẫn ``harness2.core.schedule.run_domain``
    đều có tác dụng.
    """
    from harness2.core.schedule import run_domain as _run_domain

    return _run_domain(domain, task_ids, k, **kwargs)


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


def _rows(result: object, adapter: Any, prop: object) -> list[dict]:
    """Dòng JSON từ ``result["tasks"]`` của upstream, thêm ``cost_usd_after``."""
    raw = result.get("tasks") if isinstance(result, dict) else None
    if not isinstance(raw, list):
        return []
    total = round(adapter.cost_usd + proposer_cost(prop), 4)
    rows: list[dict] = []
    for item in raw:
        row = dict(item) if isinstance(item, dict) else {"status": str(item)}
        row["cost_usd_after"] = total
        rows.append(row)
    return rows


def main(argv: list[str] | None = None) -> int:
    """Chạy một vòng; trả mã thoát (0 khi xong, kể cả khi bị chặn trần)."""
    parser = _parser()
    args = parser.parse_args(argv)
    if args.k < 1:
        parser.error(f"--k phải ≥ 1, nhận {args.k}")
    if args.max_usd <= 0:
        parser.error(f"--max-usd phải > 0, nhận {args.max_usd}")

    picked = _split_tasks(args.tasks, list(TASK_IDS), parser)

    if args.dry:
        print(json.dumps(_plan(args, picked), ensure_ascii=False, indent=2))
        return 0

    out_root = Path(args.out).expanduser() if args.out else _default_out()
    out_root.mkdir(parents=True, exist_ok=True)
    try:
        adapter = CodeAdapter(out_root / "adapter")
        prop = LLMProposer()
    except Exception as exc:
        print(f"không dựng được adapter/proposer: {type(exc).__name__}: {exc}", file=sys.stderr)
        return 1

    wanted = set(picked)
    selected = [task for task in adapter.tasks() if task in wanted]

    guard = CostGuard(adapter, prop, args.max_usd)
    result: object = None
    aborted = False
    try:
        with contextlib.redirect_stdout(sys.stderr):
            result = run_domain(
                "repo",
                selected,
                args.k,
                adapter=guard,
                prop=prop,
                runs_root=out_root / "runs",
                library_root=out_root / "library",
                modes=_modes(args.mode),
                seed=args.seed,
            )
    except SystemExit as exc:
        aborted = True
        message = str(exc) or "h2-abort"
        print(message, file=sys.stderr)

    rows = _rows(result, adapter, prop)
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
