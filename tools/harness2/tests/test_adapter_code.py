"""Test cho adapter Harness^2 của repo này.

Toàn bộ test chạy trong thư mục tạm: không gọi mạng, không gọi `cc-task`, không
đọc/ghi file thật của repo (trừ việc đọc module đang được test).
"""

from __future__ import annotations

import json
import os
import subprocess
import tempfile
import time
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest import mock

from harness2.core.tree import read_tree

from tools.harness2 import adapter_code

REPO_ROOT = Path(__file__).resolve().parents[3]


def _git(repo: Path, *args: str) -> str:
    """Chạy git trong repo fixture, trả stdout dạng text."""
    env = dict(os.environ)
    env.update(
        {
            "GIT_AUTHOR_NAME": "Test",
            "GIT_AUTHOR_EMAIL": "test@example.com",
            "GIT_COMMITTER_NAME": "Test",
            "GIT_COMMITTER_EMAIL": "test@example.com",
        }
    )
    done = subprocess.run(
        ["git", "-C", str(repo), *args],
        check=True,
        capture_output=True,
        text=True,
        env=env,
    )
    return done.stdout


def _write(path: Path, text: str, *, mode: int = 0o644) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")
    path.chmod(mode)


def _run_qc(task_id: str, workspace: Path) -> subprocess.CompletedProcess:
    """Chạy đúng lệnh qc của spec trong bản sao; không mạng, không cc-task."""
    return subprocess.run(
        ["bash", "-c", adapter_code.TASKS[task_id].qc[0]],
        cwd=str(workspace),
        capture_output=True,
        text=True,
        timeout=120,
    )


class FixtureRepo(unittest.TestCase):
    """Dựng repo git tối thiểu, không dùng repo thật."""

    file_rel = ".agents/bin/cc-dsh-sync"
    broken = "#!/usr/bin/env bash\n# ban loi: rebuild lam roi input\n"
    fixed = "#!/usr/bin/env bash\n# ban da sua: co input\n"

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        base = Path(self._tmp.name)
        self.repo = base / "repo"
        self.work = base / "work"
        self.repo.mkdir()
        _git(self.repo, "init", "-q")
        _write(self.repo / self.file_rel, self.broken, mode=0o755)
        _write(self.repo / "tools/kit-gate/theme-gate.mjs", "// gate\n")
        _write(self.repo / "tools/evolve.sh", "#!/usr/bin/env bash\n# evolve\n", mode=0o755)
        # Dùng cc-task thật để test --dry chứng minh bản sao chạy được.
        _write(
            self.repo / ".agents/bin/cc-task",
            (REPO_ROOT / ".agents/bin/cc-task").read_text(encoding="utf-8"),
            mode=0o755,
        )
        _write(
            self.repo / ".agents/config/cc-routing.json",
            json.dumps(
                {
                    "default": "deepseek/deepseek-v4.1-flash",
                    "roles": {},
                    "models": {},
                    "dsh_models": [],
                }
            )
            + "\n",
        )
        _git(self.repo, "add", ".")
        _git(self.repo, "commit", "-q", "-m", "fixture broken")
        # HEAD^ = bản lỗi, HEAD = bản đã sửa.
        _write(self.repo / self.file_rel, self.fixed, mode=0o755)
        _git(self.repo, "add", ".")
        _git(self.repo, "commit", "-q", "-m", "fixture fixed")


class TestPrepareWorkspace(FixtureRepo):
    def test_restores_requested_ref_byte_for_byte(self):
        dest = adapter_code.prepare_workspace(
            "sync-input", repo_root=self.repo, work_root=self.work, git_ref="HEAD^"
        )

        restored = dest / self.file_rel
        expected = subprocess.run(
            ["git", "-C", str(self.repo), "show", f"HEAD^:{self.file_rel}"],
            check=True,
            capture_output=True,
        ).stdout
        self.assertTrue(restored.is_file())
        self.assertEqual(restored.read_bytes(), expected)
        self.assertEqual(restored.read_text(encoding="utf-8"), self.broken)
        self.assertNotEqual(restored.read_text(encoding="utf-8"), self.fixed)

    def test_git_ref_override_switches_between_broken_and_fixed(self):
        broken_dir = adapter_code.prepare_workspace(
            "sync-input",
            repo_root=self.repo,
            work_root=self.work / "broken",
            git_ref="HEAD^",
        )
        fixed_dir = adapter_code.prepare_workspace(
            "sync-input",
            repo_root=self.repo,
            work_root=self.work / "fixed",
            git_ref="HEAD",
        )

        self.assertEqual((broken_dir / self.file_rel).read_text(), self.broken)
        self.assertEqual((fixed_dir / self.file_rel).read_text(), self.fixed)

    def test_restores_directory_of_source_files(self):
        dest = adapter_code.prepare_workspace(
            "kit-gate", repo_root=self.repo, work_root=self.work, git_ref="HEAD"
        )

        self.assertTrue((dest / "tools/kit-gate/theme-gate.mjs").is_file())
        self.assertEqual(
            (dest / "tools/kit-gate/theme-gate.mjs").read_text(encoding="utf-8"),
            "// gate\n",
        )
        self.assertTrue((dest / ".agents/bin/cc-task").is_file())

    def test_twice_does_not_duplicate_files(self):
        first = adapter_code.prepare_workspace(
            "sync-input", repo_root=self.repo, work_root=self.work, git_ref="HEAD^"
        )
        before = sorted(p.relative_to(first).as_posix() for p in first.rglob("*") if p.is_file())
        content = (first / self.file_rel).read_bytes()

        second = adapter_code.prepare_workspace(
            "sync-input", repo_root=self.repo, work_root=self.work, git_ref="HEAD^"
        )
        after = sorted(p.relative_to(second).as_posix() for p in second.rglob("*") if p.is_file())

        self.assertEqual(first, second)
        self.assertEqual(before, after)
        self.assertEqual((second / self.file_rel).read_bytes(), content)

    def test_missing_source_file_fails_loudly(self):
        _write(self.repo / "tools/evolve.sh", "#!/usr/bin/env bash\n")
        (self.repo / ".agents/bin/cc-dsh-sync").unlink()
        _git(self.repo, "add", "-A")
        _git(self.repo, "commit", "-q", "-m", "drop file")

        with self.assertRaises(adapter_code.PrepareError) as ctx:
            adapter_code.prepare_workspace(
                "sync-input", repo_root=self.repo, work_root=self.work, git_ref="HEAD"
            )
        message = str(ctx.exception)
        self.assertIn("sync-input", message)
        self.assertIn(self.file_rel, message)

    def test_unknown_task_id_is_rejected(self):
        with self.assertRaises(ValueError) as ctx:
            adapter_code.prepare_workspace("khong-co", repo_root=self.repo, work_root=self.work)
        self.assertIn("sync-input", str(ctx.exception))
        self.assertFalse((self.work / "khong-co").exists())


class TestExecutorBundle(unittest.TestCase):
    """Bản sao phải mang theo executor bundle, nếu không rollout thật chết ngay.

    Repo giả dựng trong tmp; `repo_root` luôn được truyền (và `DEFAULT_REPO_ROOT`
    được patch) nên test không đọc `.agents/bin/cc-task` thật của workspace và
    không chạy `cc-task`.
    """

    task_id = "evolve-record"

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        base = Path(self._tmp.name)
        self.repo = base / "repo"
        self.work = base / "work"
        self.repo.mkdir()
        _git(self.repo, "init", "-q")
        _write(
            self.repo / ".agents/bin/cc-task",
            "#!/usr/bin/env bash\nexit 0\n",
            mode=0o755,
        )
        _write(
            self.repo / ".agents/bin/cc-khac",
            "#!/usr/bin/env bash\nexit 0\n",
            mode=0o755,
        )
        _write(self.repo / ".agents/config/cc-routing.json", '{"default": "x"}\n')
        _write(
            self.repo / "tools/evolve.sh",
            "#!/usr/bin/env bash\n# evolve\n",
            mode=0o755,
        )
        _write(self.repo / "tools/evolve-video.mjs", "// evolve video\n")
        _git(self.repo, "add", ".")
        _git(self.repo, "commit", "-q", "-m", "repo gia")

    def prepare(self, **kwargs) -> Path:
        return adapter_code.prepare_workspace(
            self.task_id, repo_root=self.repo, work_root=self.work, git_ref="HEAD", **kwargs
        )

    def test_bundle_constant_lists_executor_and_optional_config(self):
        self.assertEqual(
            adapter_code.EXECUTOR_BUNDLE,
            (
                (".agents/bin/cc-task", True),
                (".agents/config/cc-routing.json", True),
                (".agents/config.env", False),
            ),
        )

    def test_copy_carries_the_executor_bundle_and_nothing_else(self):
        dest = self.prepare()

        executor = dest / ".agents/bin/cc-task"
        self.assertTrue(executor.is_file())
        self.assertTrue(os.access(executor, os.X_OK))
        self.assertEqual(
            executor.read_bytes(), (self.repo / ".agents/bin/cc-task").read_bytes()
        )
        self.assertEqual(
            sorted(p.name for p in (dest / ".agents/bin").iterdir()), ["cc-task"]
        )
        self.assertTrue((dest / ".agents/config/cc-routing.json").is_file())
        self.assertFalse((dest / ".agents/config.env").exists())

    def test_missing_executor_fails_before_leaving_a_copy(self):
        (self.repo / ".agents/bin/cc-task").unlink()

        with self.assertRaises(adapter_code.PrepareError) as ctx:
            self.prepare()

        self.assertIn("cc-task", str(ctx.exception))
        self.assertFalse(
            (self.work / self.task_id / adapter_code.BASE_WORKSPACE).exists()
        )

    def test_missing_optional_config_env_still_prepares(self):
        self.assertFalse((self.repo / ".agents/config.env").exists())

        dest = self.prepare()

        self.assertTrue((dest / ".agents/bin/cc-task").is_file())
        self.assertTrue((dest / ".agents/config/cc-routing.json").is_file())

    def test_optional_config_env_is_copied_when_present(self):
        _write(self.repo / ".agents/config.env", "CC_MODEL=x\n")

        dest = self.prepare()

        self.assertEqual(
            (dest / ".agents/config.env").read_text(encoding="utf-8"), "CC_MODEL=x\n"
        )

    def test_second_prepare_keeps_the_bundle_identical(self):
        first = self.prepare(run_id="run-bundle")
        before = sorted(
            p.relative_to(first).as_posix() for p in first.rglob("*") if p.is_file()
        )

        second = self.prepare(run_id="run-bundle")
        after = sorted(
            p.relative_to(second).as_posix() for p in second.rglob("*") if p.is_file()
        )

        self.assertEqual(first, second)
        self.assertEqual(before, after)
        self.assertEqual(
            (second / ".agents/bin/cc-task").read_bytes(),
            (self.repo / ".agents/bin/cc-task").read_bytes(),
        )
        self.assertTrue(os.access(second / ".agents/bin/cc-task", os.X_OK))

    def test_repo_root_argument_beats_the_real_workspace(self):
        missing = Path(self._tmp.name) / "khong-co"
        with mock.patch.object(adapter_code, "DEFAULT_REPO_ROOT", missing):
            dest = self.prepare()

        self.assertTrue((dest / ".agents/bin/cc-task").is_file())


class TestTaskSpecs(unittest.TestCase):
    def test_three_tasks_in_stable_order(self):
        self.assertEqual(
            list(adapter_code.TASKS), ["sync-input", "evolve-record", "kit-gate"]
        )

    def test_every_spec_has_goal_scope_qc_and_files(self):
        for task_id, spec in adapter_code.TASKS.items():
            with self.subTest(task=task_id):
                self.assertTrue(spec.goal.strip(), "thiếu mục tiêu")
                self.assertTrue(spec.write_scope, "thiếu write_scope")
                self.assertEqual(len(spec.qc), 1, "phải có đúng 1 lệnh qc")
                self.assertTrue(spec.files, "thiếu danh sách file gốc")
                for rel in spec.files:
                    self.assertFalse(Path(rel).is_absolute(), f"file gốc phải tương đối: {rel}")

    def test_source_files_really_exist_in_this_repo(self):
        for task_id, spec in adapter_code.TASKS.items():
            for rel in spec.files:
                with self.subTest(task=task_id, file=rel):
                    self.assertTrue((REPO_ROOT / rel).exists(), f"không thấy {rel}")


class TestCodeAdapter(FixtureRepo):
    def make_adapter(self, *, dry: bool = False):
        return adapter_code.CodeAdapter(
            Path(self._tmp.name) / "runs",
            dry=dry,
            repo_root=self.repo,
            work_root=self.work,
            git_ref="HEAD^",
        )

    def test_wires_substrate_and_spec(self):
        adapter = self.make_adapter()

        self.assertEqual(adapter.substrate.name, "oc")
        self.assertEqual(adapter.spec.name, "repo")
        self.assertEqual(adapter.spec.runs_root, Path(self._tmp.name) / "runs/runs")
        self.assertFalse(adapter.spec.allow_subagents)
        self.assertEqual(adapter.cost_usd, 0.0)
        self.assertEqual(adapter.tasks(), ["sync-input", "evolve-record", "kit-gate"])
        self.assertEqual(adapter.domain_of("sync-input"), "repo")
        self.assertEqual(adapter.domain_of("bat-ky"), "repo")

    def test_task_files_materialises_the_copy(self):
        adapter = self.make_adapter()
        dest = adapter.task_files("sync-input")

        self.assertEqual(dest, self.work / "sync-input" / adapter_code.BASE_WORKSPACE)
        self.assertEqual((dest / self.file_rel).read_text(encoding="utf-8"), self.broken)
        for rel in (".agents/state", ".agents/runs", ".agents/tasks"):
            self.assertTrue((dest / rel).is_dir(), f"thiếu thư mục {rel}")

    def test_cc_task_dry_runs_inside_the_prepared_copy(self):
        adapter = self.make_adapter()
        dest = adapter.task_files("sync-input")
        task_md = Path(self._tmp.name) / "dry-task.md"
        task_md.write_text(
            "# Dry\n<!-- meta\nrole=code\nwrite_scope=.agents/bin/cc-dsh-sync\n-->\nBody\n",
            encoding="utf-8",
        )

        done = subprocess.run(
            ["bash", str(dest / ".agents/bin/cc-task"), "run", str(task_md), "--dry"],
            cwd=str(dest),
            capture_output=True,
            text=True,
            timeout=60,
        )

        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertIn("DRY", done.stdout)
        self.assertTrue((dest / ".agents/state/.cc-prompt.md").is_file())
        self.assertTrue(any((dest / ".agents/runs").iterdir()))

    def test_stale_files_are_removed_when_the_base_is_rebuilt(self):
        adapter = self.make_adapter()
        dest = adapter.task_files("sync-input")
        (dest / "stale.txt").write_text("old", encoding="utf-8")
        old_run = dest / ".agents/runs/old"
        old_run.mkdir()
        (old_run / "RESULT.md").write_text("old", encoding="utf-8")
        # Marker cũ biến mất -> bản base không còn được coi là đúng -> dựng lại.
        (dest / adapter_code.BASE_MARKER).unlink()

        again = adapter.task_files("sync-input")

        self.assertEqual(again, dest)
        self.assertFalse((again / "stale.txt").exists())
        self.assertFalse((again / ".agents/runs/old").exists())
        self.assertTrue((again / ".agents/runs").is_dir())

    def test_marker_records_ref_task_and_files(self):
        adapter = self.make_adapter()
        dest = adapter.task_files("sync-input")

        payload = json.loads(
            (dest / adapter_code.BASE_MARKER).read_text(encoding="utf-8")
        )
        self.assertEqual(payload["git_ref"], "HEAD^")
        self.assertEqual(payload["task"], "sync-input")
        self.assertEqual(payload["files"], list(adapter_code.TASKS["sync-input"].files))

    def test_second_task_files_call_reuses_the_base_without_touching_disk(self):
        adapter = self.make_adapter()
        dest = adapter.task_files("sync-input")
        marker = dest / adapter_code.BASE_MARKER
        marker_before = marker.stat().st_mtime_ns
        sentinel = dest / "sentinel.txt"
        sentinel.write_text("giữ nguyên\n", encoding="utf-8")

        again = adapter.task_files("sync-input")

        self.assertEqual(again, dest)
        self.assertEqual(marker.stat().st_mtime_ns, marker_before)
        self.assertTrue(sentinel.is_file(), "bản base bị dựng lại, mất file của stage khác")

    def test_marker_with_another_ref_triggers_a_rebuild(self):
        adapter = self.make_adapter()
        dest = adapter.task_files("sync-input")
        marker = dest / adapter_code.BASE_MARKER
        payload = json.loads(marker.read_text(encoding="utf-8"))
        payload["git_ref"] = "HEAD"
        marker.write_text(json.dumps(payload), encoding="utf-8")
        (dest / "stale.txt").write_text("old", encoding="utf-8")

        again = adapter.task_files("sync-input")

        self.assertEqual(again, dest)
        self.assertFalse((again / "stale.txt").exists())
        fresh = json.loads((again / adapter_code.BASE_MARKER).read_text(encoding="utf-8"))
        self.assertEqual(fresh["git_ref"], "HEAD^")

    def test_four_parallel_task_files_calls_build_one_base(self):
        adapter = self.make_adapter()

        with ThreadPoolExecutor(max_workers=4) as pool:
            paths = list(pool.map(lambda _: adapter.task_files("sync-input"), range(4)))

        self.assertEqual(len(set(paths)), 1)
        dest = paths[0]
        self.assertTrue(dest.is_dir())
        self.assertTrue((dest / self.file_rel).is_file())
        self.assertTrue((dest / adapter_code.BASE_MARKER).is_file())
        self.assertEqual(
            json.loads((dest / adapter_code.BASE_MARKER).read_text(encoding="utf-8"))[
                "git_ref"
            ],
            "HEAD^",
        )

    def test_marker_is_not_counted_as_a_changed_file(self):
        adapter = self.make_adapter()
        dest = adapter.task_files("sync-input")
        pristine = adapter_code.prepare_workspace(
            "sync-input",
            repo_root=self.repo,
            work_root=self.work / "pristine",
            git_ref="HEAD^",
        )
        (pristine / adapter_code.BASE_MARKER).write_text(
            json.dumps({"git_ref": "khác", "task": "x", "files": []}), encoding="utf-8"
        )

        self.assertEqual(
            adapter_code._changed_paths(
                dest, pristine, skip=adapter_code.COMPARE_SKIP
            ),
            [],
        )

    def test_composed_task_md_puts_qc_inside_meta(self):
        adapter = self.make_adapter()
        text = adapter._compose_task(adapter_code.TASKS["sync-input"], None)
        meta = text.partition("<!-- meta")[2].partition("-->")[0]

        self.assertIn("qc=" + adapter_code.TASKS["sync-input"].qc[0], meta)
        self.assertNotIn("qc: none", meta.lower())

    def test_run_cc_task_kills_child_on_timeout(self):
        workspace = Path(self._tmp.name) / "slow"
        _write(workspace / ".agents/bin/cc-task", "#!/usr/bin/env bash\nsleep 30\n", mode=0o755)
        task_md = workspace / "task.md"
        task_md.write_text("x\n", encoding="utf-8")

        started = time.monotonic()
        with self.assertRaises(subprocess.TimeoutExpired):
            adapter_code._run_cc_task(task_md, workspace, timeout=0.3)
        self.assertLess(time.monotonic() - started, 5)

    def test_task_prompt_is_the_goal_text(self):
        adapter = self.make_adapter()
        for task_id in adapter.tasks():
            with self.subTest(task=task_id):
                prompt = adapter.task_prompt(task_id)
                self.assertIn(adapter_code.TASKS[task_id].goal.strip(), prompt)

    def test_base_harness_is_a_valid_tree(self):
        adapter = self.make_adapter()
        base = adapter.base_harness()

        self.assertTrue(base.is_dir())
        for rel in adapter.substrate.surface().always_on:
            self.assertTrue((base / rel).is_file(), f"thiếu {rel}")
            self.assertTrue((base / rel).read_text(encoding="utf-8").strip(), f"{rel} rỗng")
        adapter.validate_tree(read_tree(adapter.substrate.surface(), base))
        self.assertEqual(adapter.base_harness(), base)

    def test_validate_tree_names_the_missing_part(self):
        adapter = self.make_adapter()
        with self.assertRaises(ValueError) as ctx:
            adapter.validate_tree({})
        self.assertIn("systemprompt.md", str(ctx.exception))

    def test_dry_execute_writes_empty_answer_without_calling_cc_task(self):
        adapter = self.make_adapter()
        with mock.patch.object(
            adapter_code, "_run_cc_task", side_effect=AssertionError("cc-task bị gọi")
        ):
            run_dir = adapter.execute("sync-input", None, "run-dry-1", dry=True)

        self.assertEqual(run_dir, Path(self._tmp.name) / "runs/executions/run-dry-1")
        self.assertTrue((run_dir / "answer.txt").is_file())
        self.assertEqual((run_dir / "answer.txt").read_text(encoding="utf-8"), "")
        self.assertTrue(adapter.delivered(run_dir))
        self.assertEqual(adapter.deliverable_text(run_dir), "")
        self.assertEqual(adapter.deliverable_files(run_dir), {"answer.txt": ""})
        self.assertIn("dry", adapter.trajectory(run_dir, obs_trunc=1000).lower())
        self.assertEqual(adapter.cost_usd, 0.0)
        self.assertFalse((self.work / "sync-input" / ".agents/runs").exists())

    def test_constructor_dry_flag_is_honoured_without_the_per_call_flag(self):
        adapter = self.make_adapter(dry=True)
        with mock.patch.object(
            adapter_code, "_run_cc_task", side_effect=AssertionError("cc-task bị gọi")
        ):
            run_dir = adapter.execute("sync-input", None, "run-dry-2")

        self.assertEqual((run_dir / "answer.txt").read_text(encoding="utf-8"), "")

    def test_execute_wires_cc_task_result_into_the_run_directory(self):
        adapter = self.make_adapter()
        captured = {}

        def fake_run(task_md: Path, workspace: Path, *, timeout: int):
            captured["task_md"] = Path(task_md)
            captured["workspace"] = Path(workspace)
            captured["timeout"] = timeout
            self.assertIn("# Nhiệm vụ: sync-input", Path(task_md).read_text(encoding="utf-8"))
            run = Path(workspace) / ".agents/runs/fake__1"
            run.mkdir(parents=True, exist_ok=True)
            (run / "RESULT.md").write_text("## RESULT\nfixed the tool\n", encoding="utf-8")
            (run / "meta.json").write_text(json.dumps({"cost_usd": 0.05}), encoding="utf-8")
            return subprocess.CompletedProcess(["cc-task"], 0, "OK\n", "")

        with mock.patch.object(adapter_code, "_run_cc_task", side_effect=fake_run):
            run_dir = adapter.execute("sync-input", None, "run-1", timeout=42)

        self.assertEqual(
            captured["workspace"], adapter_code.workspace_path("sync-input", "run-1", work_root=self.work)
        )
        self.assertEqual(captured["timeout"], 42 + adapter_code.QC_BUDGET)
        self.assertEqual(captured["task_md"].parent, run_dir)
        self.assertEqual(adapter.deliverable_text(run_dir), "## RESULT\nfixed the tool\n")
        self.assertIn("fixed the tool", adapter.trajectory(run_dir, obs_trunc=10_000))
        self.assertAlmostEqual(adapter.cost_usd, 0.05)

    def test_parallel_executes_do_not_share_or_wipe_a_workspace(self):
        adapter = self.make_adapter()

        def fake_run(task_md: Path, workspace: Path, *, timeout: int):
            name = Path(workspace).name
            run = Path(workspace) / ".agents/runs" / f"own-{name}"
            run.mkdir(parents=True)
            (run / "RESULT.md").write_text(f"## RESULT\n{name}\n", encoding="utf-8")
            # Thread kia phải chờ lock; nếu prepare của nó xoá bản sao này, assert dưới fail.
            time.sleep(0.3)
            target = Path(workspace) / ".agents/runs" / f"own-{name}" / "RESULT.md"
            self.assertTrue(target.is_file(), f"mất RESULT.md của {name}")
            (run / "meta.json").write_text(json.dumps({"cost_usd": 0.01}), encoding="utf-8")
            return subprocess.CompletedProcess(["cc-task"], 0, "", "")

        with mock.patch.object(adapter_code, "_run_cc_task", side_effect=fake_run):
            with ThreadPoolExecutor(max_workers=2) as pool:
                runs = list(
                    pool.map(
                        lambda i: adapter.execute("sync-input", None, f"run-{i}"),
                        (1, 2),
                    )
                )

        texts = [adapter.deliverable_text(run) for run in runs]
        self.assertEqual(len(set(texts)), 2)
        self.assertIn("run-1", texts[0])
        self.assertIn("run-2", texts[1])
        for run_id in ("run-1", "run-2"):
            workspace = adapter_code.workspace_path(
                "sync-input", run_id, work_root=self.work
            )
            names = {p.name for p in (workspace / ".agents/runs").iterdir()}
            self.assertEqual(names, {f"own-{run_id}"})
        self.assertAlmostEqual(adapter.cost_usd, 0.02)

    def test_prepare_failure_becomes_a_failed_run_not_an_exception(self):
        adapter = adapter_code.CodeAdapter(
            Path(self._tmp.name) / "bad-runs",
            repo_root=Path(self._tmp.name) / "missing-repo",
            work_root=Path(self._tmp.name) / "bad-work",
            git_ref="HEAD",
        )

        run_dir = adapter.execute("sync-input", None, "run-bad")

        self.assertTrue(run_dir.is_dir())
        self.assertFalse((run_dir / "answer.txt").exists())
        log = (run_dir / "cc-task.log").read_text(encoding="utf-8")
        self.assertIn("PrepareError", log)

    def test_failed_cc_task_is_a_failed_delivery_not_a_crash(self):
        adapter = self.make_adapter()

        def failing_run(task_md: Path, workspace: Path, *, timeout: int):
            return subprocess.CompletedProcess(["cc-task"], 3, "", "boom\n")

        with mock.patch.object(adapter_code, "_run_cc_task", side_effect=failing_run):
            run_dir = adapter.execute("sync-input", None, "run-fail")

        self.assertTrue(run_dir.is_dir())
        self.assertFalse(adapter.delivered(run_dir))
        self.assertIn("boom", adapter.trajectory(run_dir, obs_trunc=10_000))
        self.assertIn("boom", (run_dir / "cc-task.log").read_text(encoding="utf-8"))


class TestRepoTaskSpecsMatchRealFiles(unittest.TestCase):
    """Đọc spec thật, không chạy gì trong repo."""

    def test_qc_commands_are_local_and_mention_a_source_file(self):
        for task_id, spec in adapter_code.TASKS.items():
            with self.subTest(task=task_id):
                command = spec.qc[0]
                self.assertNotIn("cc-task", command)
                self.assertTrue(
                    any(rel.rstrip("/") in command for rel in spec.files),
                    f"qc không nhắc file gốc nào của {task_id}",
                )

    def test_write_scope_paths_are_inside_the_repo(self):
        for task_id, spec in adapter_code.TASKS.items():
            for rel in spec.write_scope:
                with self.subTest(task=task_id, scope=rel):
                    self.assertFalse(Path(rel).is_absolute())
                    self.assertNotIn("..", Path(rel).parts)


class TestBrokenBaselineOnRealRepo(unittest.TestCase):
    """Spec trỏ mốc trước bản sửa; qc phải fail trên mốc đó và pass trên HEAD."""

    PRE_FIX = "d4cdc68^"

    def test_all_specs_pin_the_pre_fix_ref(self):
        got = {task_id: spec.git_ref for task_id, spec in adapter_code.TASKS.items()}
        self.assertEqual(
            got,
            {"sync-input": self.PRE_FIX, "evolve-record": self.PRE_FIX, "kit-gate": self.PRE_FIX},
        )

    def test_sync_input_restores_pre_fix_and_qc_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = adapter_code.prepare_workspace(
                "sync-input", repo_root=REPO_ROOT, work_root=tmp
            )
            restored = (dest / ".agents/bin/cc-dsh-sync").read_text(encoding="utf-8")
            expected = subprocess.run(
                ["git", "-C", str(REPO_ROOT), "show", f"{self.PRE_FIX}:.agents/bin/cc-dsh-sync"],
                check=True,
                capture_output=True,
                text=True,
            ).stdout
            self.assertEqual(restored, expected)
            self.assertNotIn("input", restored)
            done = _run_qc("sync-input", dest)
            self.assertNotEqual(done.returncode, 0, done.stdout + done.stderr)

    def test_sync_input_head_is_fixed_and_qc_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = adapter_code.prepare_workspace(
                "sync-input", repo_root=REPO_ROOT, work_root=tmp, git_ref="HEAD"
            )
            restored = (dest / ".agents/bin/cc-dsh-sync").read_text(encoding="utf-8")
            self.assertIn("input:", restored)
            done = _run_qc("sync-input", dest)
            self.assertEqual(done.returncode, 0, done.stdout + done.stderr)

    def test_evolve_record_restores_pre_fix_and_qc_fails(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = adapter_code.prepare_workspace(
                "evolve-record", repo_root=REPO_ROOT, work_root=tmp
            )
            restored = (dest / "tools/evolve.sh").read_text(encoding="utf-8")
            expected = subprocess.run(
                ["git", "-C", str(REPO_ROOT), "show", f"{self.PRE_FIX}:tools/evolve.sh"],
                check=True,
                capture_output=True,
                text=True,
            ).stdout
            self.assertEqual(restored, expected)
            self.assertIn("sed -n '2p'", restored)
            done = _run_qc("evolve-record", dest)
            self.assertNotEqual(done.returncode, 0, done.stdout + done.stderr)

    def test_evolve_record_head_is_fixed_and_qc_passes(self):
        with tempfile.TemporaryDirectory() as tmp:
            dest = adapter_code.prepare_workspace(
                "evolve-record", repo_root=REPO_ROOT, work_root=tmp, git_ref="HEAD"
            )
            restored = (dest / "tools/evolve.sh").read_text(encoding="utf-8")
            self.assertNotIn("sed -n '2p'", restored)
            self.assertIn("grep -m1 -E '^(ADOPT|REJECT|NEED-MORE)'", restored)
            done = _run_qc("evolve-record", dest)
            self.assertEqual(done.returncode, 0, done.stdout + done.stderr)


class TestChangedPaths(unittest.TestCase):
    """So cây file bằng SHA-256, không cần chạy cc-task."""

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.base = Path(self._tmp.name)
        self.left = self.base / "left"
        self.right = self.base / "right"
        _write(self.left / "a.txt", "same\n")
        _write(self.right / "a.txt", "same\n")
        _write(self.left / "sub/b.txt", "same\n")
        _write(self.right / "sub/b.txt", "same\n")

    def test_identical_trees_have_no_changes(self):
        self.assertEqual(
            adapter_code._changed_paths(self.left, self.right, skip=()), []
        )

    def test_modified_file_is_reported(self):
        _write(self.left / "sub/b.txt", "changed\n")
        self.assertEqual(
            adapter_code._changed_paths(self.left, self.right, skip=()),
            ["sub/b.txt"],
        )

    def test_added_file_is_reported(self):
        _write(self.left / "new/c.txt", "new\n")
        self.assertEqual(
            adapter_code._changed_paths(self.left, self.right, skip=()),
            ["new/c.txt"],
        )

    def test_skipped_directories_are_ignored(self):
        _write(self.left / ".agents/runs/x/RESULT.md", "left\n")
        _write(self.right / ".agents/runs/y/RESULT.md", "right\n")
        _write(self.left / "pkg/__pycache__/m.pyc", "a")
        self.assertEqual(
            adapter_code._changed_paths(
                self.left, self.right, skip=(".agents/runs", "__pycache__")
            ),
            [],
        )

    def test_sha256_reads_the_file_bytes(self):
        path = self.base / "one.txt"
        _write(path, "abc")
        self.assertEqual(
            adapter_code._sha256(path),
            "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
        )


class TestScore(unittest.TestCase):
    """Chấm điểm rollout với workspace + qc + baseline giả lập trong tmp."""

    task_id = "sync-input"
    run_id = "run-1"

    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        base = Path(self._tmp.name)
        self.root = base / "harness"
        self.work = base / "work"
        self.repo = base / "repo"
        self.repo.mkdir()
        self.run_dir = self.root / "executions" / self.run_id
        self.run_dir.mkdir(parents=True)
        self.workspace = adapter_code.workspace_path(
            self.task_id, self.run_id, work_root=self.work
        )
        self.workspace.mkdir(parents=True)
        _write(self.workspace / "keep.txt", "same\n")
        self.pristine = base / "pristine"
        _write(self.pristine / "keep.txt", "same\n")

    def make_adapter(self):
        return adapter_code.CodeAdapter(
            self.root,
            repo_root=self.repo,
            work_root=self.work,
            git_ref="HEAD^",
        )

    def score_with(self, *, qc_results, baseline_checks, prepare=None):
        adapter = self.make_adapter()
        prepare = self.pristine if prepare is None else prepare
        with mock.patch.object(
            adapter_code, "_run_qc", side_effect=list(qc_results)
        ), mock.patch.object(
            adapter_code, "prepare_workspace", return_value=prepare
        ), mock.patch.object(
            adapter_code.CodeAdapter,
            "_baseline_checks",
            return_value=list(baseline_checks),
        ):
            return adapter.score(self.run_dir, self.task_id)

    def test_missing_workspace_scores_none(self):
        adapter = self.make_adapter()
        missing = self.root / "executions" / "nope"
        self.assertIsNone(adapter.score(missing, self.task_id))

    def test_unknown_task_scores_none(self):
        adapter = self.make_adapter()
        self.assertIsNone(adapter.score(self.run_dir, "khong-co"))

    def test_all_four_signals_pass_score_ten(self):
        got = self.score_with(
            qc_results=[(True, 1.0)],
            baseline_checks=[{"cmd": "qc", "ok": True, "sec": 1.0}],
        )

        self.assertEqual(got["n_criteria"], 10)
        self.assertEqual(got["n_passed"], 10)
        self.assertTrue(got["all_pass"])
        self.assertEqual(got["score"], 10.0)
        self.assertEqual(
            got["signals"],
            {
                "tests_pass": True,
                "no_regression": True,
                "time_ratio": 1.0,
                "lint_clean": True,
            },
        )
        self.assertEqual(
            got["checks"],
            [
                {
                    "cmd": adapter_code.TASKS[self.task_id].qc[0],
                    "ok": True,
                    "sec": 1.0,
                }
            ],
        )
        self.assertEqual(got["changed_paths"], [])

    def test_only_tests_pass_score_five(self):
        # Đổi một file ngoài write_scope -> lint_clean False.
        _write(self.workspace / "README.md", "extra\n")
        got = self.score_with(
            qc_results=[(True, 2.0)],
            baseline_checks=[
                {"cmd": "a", "ok": True, "sec": 0.5},
                {"cmd": "b", "ok": True, "sec": 0.5},
            ],
        )

        self.assertEqual(got["n_criteria"], 10)
        self.assertEqual(got["n_passed"], 5)
        self.assertFalse(got["all_pass"])
        self.assertEqual(got["score"], 5.0)
        self.assertEqual(
            got["signals"],
            {
                "tests_pass": True,
                "no_regression": False,
                "time_ratio": 2.0,
                "lint_clean": False,
            },
        )
        self.assertIn("README.md", got["changed_paths"])

    def test_baseline_error_degrades_instead_of_returning_none(self):
        adapter = self.make_adapter()
        with mock.patch.object(
            adapter_code, "_run_qc", return_value=(True, 1.0)
        ), mock.patch.object(
            adapter_code, "prepare_workspace", return_value=self.pristine
        ), mock.patch.object(
            adapter_code.CodeAdapter,
            "_baseline_checks",
            side_effect=adapter_code.PrepareError("không checkout được"),
        ):
            got = adapter.score(self.run_dir, self.task_id)

        self.assertIsNotNone(got)
        self.assertEqual(got["baseline_checks"], [])
        self.assertIn("không checkout được", got["baseline_error"])
        self.assertTrue(got["signals"]["no_regression"])
        self.assertTrue(got["time_ratio_fallback"])

    def test_lint_copy_error_is_not_clean(self):
        adapter = self.make_adapter()
        with mock.patch.object(
            adapter_code, "_run_qc", return_value=(True, 1.0)
        ), mock.patch.object(
            adapter_code,
            "prepare_workspace",
            side_effect=adapter_code.PrepareError("không có git"),
        ), mock.patch.object(
            adapter_code.CodeAdapter,
            "_baseline_checks",
            return_value=[{"cmd": "qc", "ok": True, "sec": 1.0}],
        ):
            got = adapter.score(self.run_dir, self.task_id)

        self.assertIsNotNone(got)
        self.assertFalse(got["signals"]["lint_clean"])
        self.assertIn("không có git", got["lint_error"])


if __name__ == "__main__":
    unittest.main()
