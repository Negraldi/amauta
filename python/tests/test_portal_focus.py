"""Today's first viewport (0.8.1): where to resume work and the ODD tasks marked blocked, read from the fixture repo."""
import os
import time
from datetime import date
from unittest import mock

from python.amauta.portal import api
from python.tests import portal_fixtures as fx
from python.tests.test_portal_wiki import WikiBase


class FocusTest(WikiBase):
    def home(self):
        with mock.patch.object(api, "datetime", fx.fixed_now(date(2026, 10, 5))):
            return self.get("/api/wiki/home")

    def write_doc(self, name, text, age=0):
        f = self.f["repo"] / "odd" / "tasks" / f"{name}.md"
        f.write_text(text)
        stamp = time.time() - age
        os.utime(f, (stamp, stamp))

    def test_resume_names_the_project_its_next_open_task_and_progress(self):
        focus = self.home()["focus"]
        self.assertEqual(focus["resume_total"], 1)
        row = focus["resume"][0]
        self.assertEqual(row["project"], "repo")
        self.assertEqual(row["next"], {"feature": "repo/feat", "feature_title": "feat", "title": "T2 Open thing",
                                       "task": 2, "done": 2, "total": 3, "blocked": False})

    def test_the_newest_document_wins_and_a_ready_task_comes_before_a_blocked_one(self):
        self.write_doc("old", "- [ ] O1 Old open\n", age=3600)
        self.write_doc("new", "- [!] N1 Waiting on access\n- [ ] N2 Ready now\n- [x] N3 Done\n")
        focus = self.home()["focus"]
        self.assertEqual(focus["resume"][0]["next"]["title"], "N2 Ready now")
        self.assertEqual(focus["blocked_total"], 1)
        self.assertEqual(focus["blocked"], [{"project": "repo", "feature": "repo/new", "feature_title": "new", "title": "N1 Waiting on access", "task": 1}])

    def test_blocked_tasks_are_capped_but_counted(self):
        self.write_doc("many", "".join(f"- [!] B{i} Blocked\n" for i in range(8)))
        focus = self.home()["focus"]
        self.assertEqual((len(focus["blocked"]), focus["blocked_total"]), (5, 8))

    def test_a_project_with_nothing_open_and_no_sessions_is_not_listed(self):
        self.write_doc("feat", "- [x] T1 Done\n")
        focus = self.home()["focus"]
        self.assertEqual((focus["resume"], focus["resume_total"], focus["blocked"]), ([], 0, []))
