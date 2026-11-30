"""Regression tests for pipeline path and process lifecycle boundaries."""

import json
import subprocess
import sys
import unittest
from pathlib import Path
from unittest.mock import patch

from python.amauta.extras.pipelines import check, proc, runner
from python.tests.test_pipelines_dag import CMD, PY, Run


class PathBoundaryTest(Run):
    @unittest.skipIf(sys.platform == "win32", "symlinks need privileges on Windows")
    def test_resolved_cwd_and_declared_outputs_must_stay_inside_the_project(self):
        outside = Path(self.tmp.name) / "outside"
        outside.mkdir()
        (self.repo / "alias").symlink_to(outside, target_is_directory=True)
        for field in ({"cwd": "alias"}, {"outputs": ["alias/result.txt"]}):
            with self.subTest(field=field):
                self.define({"id": "p", "steps": [{**CMD("print('ok')"), **field}]})
                problems = check.check(self.repo, "p", python=PY)
                self.assertTrue(any(p["level"] == "error" and "outside the project" in p["message"] for p in problems))
                # Patch only the step runner's view; macOS lock ownership also uses subprocess to run ps.
                with patch.object(proc, "subprocess", wraps=subprocess) as step_subprocess:
                    code, events = self.run_events("p")
                self.assertEqual(code, 1, events)
                step_subprocess.Popen.assert_not_called()


class ProcessBoundaryTest(Run):
    def test_output_stream_is_closed_after_the_step(self):
        self.define({"id": "p", "steps": [CMD("print('ok')")]})
        calls = []
        spawn = subprocess.Popen

        def capture(*args, **kwargs):
            child = spawn(*args, **kwargs)
            calls.append(child)
            return child

        with patch.object(proc.subprocess, "Popen", side_effect=capture):
            code, events = self.run_events("p")
        self.assertEqual(code, 0, events)
        streams = [child.stdout for child in calls if child.stdout is not None]
        try:
            self.assertTrue(streams)
            self.assertTrue(all(stream.closed for stream in streams))
        finally:
            for stream in streams:
                stream.close()

    def test_cancel_before_selected_step_never_starts_a_child(self):
        self.define({"id": "p", "steps": [CMD("print('ok')")]})
        events = Path(self.tmp.name) / "p-cancel.jsonl"
        runner.cancel_path(events).touch()
        with patch.object(proc, "run", return_value="cancelled") as run_step:
            self.assertEqual(runner.run(self.repo, "p", events, python=PY, only=0), 130)
        self.assertEqual(run_step.call_count, 0)
        self.assertNotIn("step-start", [json.loads(line)["kind"] for line in events.read_text().splitlines()])
