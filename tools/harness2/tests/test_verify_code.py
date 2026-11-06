"""Tests cho verifier có trọng số của adapter Harness^2."""

import math
import unittest

from tools.harness2.verify_code import WEIGHTS, score


class TestScore(unittest.TestCase):
    def test_all_good_is_ten(self):
        self.assertEqual(score({"tests_pass": True, "no_regression": True,
                                "time_ratio": 0.5, "lint_clean": True}), 10.0)

    def test_tests_fail_caps_at_five(self):
        self.assertEqual(score({"tests_pass": False, "no_regression": True,
                                "time_ratio": 0.5, "lint_clean": True}), 5.0)

    def test_slow_run_loses_time_point(self):
        self.assertEqual(score({"tests_pass": True, "no_regression": True,
                                "time_ratio": 1.5, "lint_clean": True}), 9.0)

    def test_time_ratio_at_the_limit_keeps_full_credit(self):
        self.assertEqual(score({"tests_pass": True, "no_regression": True,
                                "time_ratio": 1.0, "lint_clean": True}), 10.0)

    def test_zero_time_ratio_keeps_full_credit(self):
        self.assertEqual(score({"tests_pass": True, "no_regression": True,
                                "time_ratio": 0, "lint_clean": True}), 10.0)

    def test_all_bad_is_zero(self):
        self.assertEqual(score({"tests_pass": False, "no_regression": False,
                                "time_ratio": 2.0, "lint_clean": False}), 0.0)

    def test_negative_time_ratio_is_rejected(self):
        with self.assertRaises(ValueError):
            score({"tests_pass": True, "no_regression": True,
                   "time_ratio": -0.1, "lint_clean": True})

    def test_non_finite_time_ratio_is_rejected(self):
        with self.assertRaises(ValueError):
            score({"tests_pass": True, "no_regression": True,
                   "time_ratio": math.nan, "lint_clean": True})

    def test_non_numeric_time_ratio_is_rejected(self):
        with self.assertRaises(ValueError):
            score({"tests_pass": True, "no_regression": True,
                   "time_ratio": "fast", "lint_clean": True})

    def test_missing_signal_is_rejected(self):
        with self.assertRaises(KeyError):
            score({"tests_pass": True, "no_regression": True,
                   "time_ratio": 0.5})

    def test_result_is_rounded_to_one_decimal(self):
        for signals in (
            {"tests_pass": True, "no_regression": True,
             "time_ratio": 0.9, "lint_clean": False},
            {"tests_pass": False, "no_regression": False,
             "time_ratio": 1.2, "lint_clean": True},
        ):
            with self.subTest(signals=signals):
                result = score(signals)
                self.assertIsInstance(result, float)
                self.assertEqual(result, round(result, 1))

    def test_score_always_within_range(self):
        for tests_pass in (True, False):
            for no_regression in (True, False):
                for lint_clean in (True, False):
                    for time_ratio in (0.0, 0.99, 1.0, 1.01, 3.0):
                        result = score({"tests_pass": tests_pass,
                                        "no_regression": no_regression,
                                        "time_ratio": time_ratio,
                                        "lint_clean": lint_clean})
                        self.assertGreaterEqual(result, 0.0)
                        self.assertLessEqual(result, 10.0)


class TestWeightScale(unittest.TestCase):
    """Ghim thang điểm dự án: 5 / 3 / 1 / 1.

    Ba test gốc của brief vẫn đúng trên nhiều thang khác nhau, nên các test
    dưới đây mới là thứ phân biệt được 5/3/1/1 với 3/3/3/1.
    """

    def test_weights_are_pinned(self):
        self.assertEqual(WEIGHTS["tests_pass"], 5.0)
        self.assertEqual(WEIGHTS["no_regression"], 3.0)
        self.assertEqual(WEIGHTS["lint_clean"], 1.0)
        self.assertEqual(WEIGHTS["time_ratio"], 1.0)
        self.assertEqual(sum(WEIGHTS.values()), 10.0)

    def test_lint_miss_costs_exactly_one_point(self):
        self.assertEqual(score({"tests_pass": True, "no_regression": True,
                                "lint_clean": False, "time_ratio": 0.5}), 9.0)

    def test_regression_with_green_tests_still_scores_six(self):
        self.assertEqual(score({"tests_pass": True, "no_regression": False,
                                "lint_clean": False, "time_ratio": 0.5}), 6.0)

    def test_red_tests_rank_below_green_tests_with_regression(self):
        red = score({"tests_pass": False, "no_regression": True,
                     "time_ratio": 0.5, "lint_clean": True})
        green_with_regression = score({"tests_pass": True,
                                       "no_regression": False,
                                       "time_ratio": 0.5,
                                       "lint_clean": True})
        self.assertEqual(red, 5.0)
        self.assertEqual(green_with_regression, 7.0)
        self.assertLess(red, green_with_regression)

    def test_non_bool_flag_is_rejected(self):
        for bad in ("False", 0, 1, None):
            with self.subTest(bad=bad):
                with self.assertRaises(TypeError):
                    score({"tests_pass": bad, "no_regression": True,
                           "time_ratio": 0.5, "lint_clean": True})


if __name__ == "__main__":
    unittest.main()
