"""Chấm điểm có trọng số cho verifier của adapter Harness^2.

Điểm vào duy nhất là :func:`score`: nhận dict "signals" do bước kiểm tra code
sinh ra, trả về điểm 0..10 (làm tròn 1 chữ số thập phân).

Trọng số (tổng 10):

===============  ======  =============================================
Tín hiệu         Điểm    Điều kiện lấy điểm
===============  ======  =============================================
``tests_pass``   3.0     bộ test của task chạy xanh
``no_regression`` 3.0    không làm hỏng test cũ
``lint_clean``   3.0     lint sạch
``time_ratio``   1.0     ``time_ratio <= 1.0`` (chạy không chậm hơn baseline)
===============  ======  =============================================

Luật cứng: test fail thì điểm bị chặn trên ở 5.0, kể cả khi các tín hiệu khác
đều tốt. Vì vậy một task làm đỏ test không bao giờ vượt qua được ngưỡng 5.

``time_ratio`` âm, không phải số, hoặc NaN bị từ chối bằng ``ValueError``;
``time_ratio`` dương vô cực được chấp nhận và chỉ đơn giản là mất 1 điểm thời
gian.
"""

from __future__ import annotations

import math
from typing import Any, Mapping

__all__ = ["WEIGHTS", "TESTS_FAIL_CAP", "MAX_SCORE", "score"]

#: Trọng số từng tín hiệu, tổng đúng bằng 10.
WEIGHTS = {
    "tests_pass": 3.0,
    "no_regression": 3.0,
    "lint_clean": 3.0,
    "time_ratio": 1.0,
}

#: Điểm tối đa khi ``tests_pass`` là False.
TESTS_FAIL_CAP = 5.0

#: Điểm thấp nhất / cao nhất có thể trả về.
MIN_SCORE = 0.0
MAX_SCORE = 10.0

#: ``time_ratio`` lớn hơn ngưỡng này thì mất điểm thời gian.
TIME_RATIO_LIMIT = 1.0


def score(signals: Mapping[str, Any]) -> float:
    """Chấm điểm một lần chạy kiểm tra code.

    :param signals: mapping có 4 khoá bắt buộc ``tests_pass``,
        ``no_regression``, ``time_ratio``, ``lint_clean``.
    :returns: điểm trong khoảng 0.0..10.0, làm tròn 1 chữ số thập phân.
    :raises KeyError: thiếu một khoá bắt buộc.
    :raises ValueError: ``time_ratio`` âm, không phải số, hoặc NaN.
    """
    tests_pass = _flag(signals, "tests_pass")
    no_regression = _flag(signals, "no_regression")
    lint_clean = _flag(signals, "lint_clean")
    time_ratio = _time_ratio(signals)

    total = 0.0
    if tests_pass:
        total += WEIGHTS["tests_pass"]
    if no_regression:
        total += WEIGHTS["no_regression"]
    if lint_clean:
        total += WEIGHTS["lint_clean"]
    if time_ratio <= TIME_RATIO_LIMIT:
        total += WEIGHTS["time_ratio"]

    if not tests_pass:
        total = min(total, TESTS_FAIL_CAP)

    return round(min(MAX_SCORE, max(MIN_SCORE, total)), 1)


def _flag(signals: Mapping[str, Any], key: str) -> bool:
    """Đọc một tín hiệu boolean; thiếu khoá thì ``KeyError``."""
    if key not in signals:
        raise KeyError("signals thiếu khoá bắt buộc: {0!r}".format(key))
    return bool(signals[key])


def _time_ratio(signals: Mapping[str, Any]) -> float:
    """Đọc và kiểm tra ``time_ratio``."""
    if "time_ratio" not in signals:
        raise KeyError("signals thiếu khoá bắt buộc: 'time_ratio'")

    raw = signals["time_ratio"]
    if isinstance(raw, bool) or not isinstance(raw, (int, float)):
        raise ValueError(
            "time_ratio phải là số thực, nhận được {0!r}".format(raw)
        )

    ratio = float(raw)
    if math.isnan(ratio):
        raise ValueError("time_ratio không được là NaN")
    if ratio < 0.0:
        raise ValueError(
            "time_ratio không được âm, nhận được {0!r}".format(raw)
        )
    return ratio
