"""Chấm điểm có trọng số cho verifier của adapter Harness^2.

Điểm vào duy nhất là :func:`score`: nhận dict "signals" do bước kiểm tra code
sinh ra, trả về điểm 0..10 (làm tròn 1 chữ số thập phân).

Trọng số (tổng 10):

===================  =======  =============================================
Tín hiệu             Điểm     Điều kiện lấy điểm
===================  =======  =============================================
``tests_pass``       5.0      bộ test của task chạy xanh
``no_regression``    3.0      không làm hỏng test cũ
``lint_clean``       1.0      lint sạch
``time_ratio``       1.0      ``time_ratio <= 1.0``
===================  =======  =============================================

Thang này giữ đúng thứ hạng của dự án: test là tín hiệu nặng nhất. Task đỏ
test không thể vượt 5.0 (5 điểm test đã mất, còn tối đa 3 + 1 + 1), trong khi
task xanh test mà có regression vẫn được 6.0. Vì vậy không cần một luật cap
riêng: trần 5.0 của task đỏ test là hệ quả tự nhiên của trọng số.

``time_ratio`` âm, không phải số, hoặc NaN bị từ chối bằng ``ValueError``;
``time_ratio`` dương vô cực được chấp nhận và chỉ đơn giản là mất 1 điểm thời
gian. Ba cờ ``tests_pass`` / ``no_regression`` / ``lint_clean`` phải là
``bool`` thật, mọi giá trị khác bị từ chối bằng ``TypeError``.
"""

from __future__ import annotations

import math
from typing import Any, Mapping

__all__ = [
    "WEIGHTS",
    "TIME_RATIO_LIMIT",
    "MIN_SCORE",
    "MAX_SCORE",
    "score",
]

#: Trọng số từng tín hiệu, tổng đúng bằng 10.
WEIGHTS = {
    "tests_pass": 5.0,
    "no_regression": 3.0,
    "lint_clean": 1.0,
    "time_ratio": 1.0,
}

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
    :raises TypeError: một cờ không phải ``bool`` thật.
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

    return round(min(MAX_SCORE, max(MIN_SCORE, total)), 1)


def _flag(signals: Mapping[str, Any], key: str) -> bool:
    """Đọc một tín hiệu boolean thật; thiếu khoá thì ``KeyError``."""
    if key not in signals:
        raise KeyError("signals thiếu khoá bắt buộc: {0!r}".format(key))

    value = signals[key]
    if not isinstance(value, bool):
        raise TypeError(
            "{0} phải là bool thật, nhận được {1!r}".format(key, value)
        )
    return value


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
