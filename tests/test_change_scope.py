import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import unittest

REPOSITORY = Path(__file__).resolve().parents[1]
SCRIPT = REPOSITORY / "scripts" / "classify-change-scope.py"

# main 的 first-parent 历史中两个相邻的 merge commit：
# 后一个合并了发布 development/thirteenth-bell/0.4.0/ 的 pull request
BEFORE_BELL_PREVIEW_COMMIT = "2f6a8ef75c1c807e3f75e8b865a3286d8e7fbe04"
MAIN_COMMIT = "c48e9a26079d960900331ad940a4b5107cd5f380"

ALWAYS_SELECTED = ["release-gate-tests", "validate-release", "sync-dashboard", "markdown-links"]


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


scope = load("scope", SCRIPT)


def check_ids(changes, new_publications=()):
    checks = scope.select_checks(changes, list(new_publications), "origin/main", "bbbb")
    return [check["id"] for check in checks]


class PathGroupTests(unittest.TestCase):
    def test_routine_hub_holds_exactly_the_nine_patterns(self):
        for path in ("index.html", "app.js", "styles.css", "assets/hub/icons/bell.svg",
                     "data/hub-presentation.json", "tests/hub/browser.mjs",
                     "docs/hub/requirements-and-evidence.md", "README.md", "docs/PUBLISHING.md"):
            self.assertEqual(scope.path_group(path), "routine-hub", path)

    def test_paths_near_the_routine_hub_patterns_are_governed(self):
        for path in ("assets/shared/bell.svg", "data/source-manifest.json", "docs/README.md",
                     "docs/hub.md", "projects/index.html", "templates/game-starter/index.html",
                     "tests/test_change_scope.py", "CLAUDE.md", ".claude/skills/pr-review/SKILL.md",
                     "development/demo/0.1.0/index.html", "scripts/sync-dashboard.py"):
            self.assertEqual(scope.path_group(path), "governed", path)

    def test_codeowners_paths_are_owner_reviewed(self):
        for path in (".github/CODEOWNERS", ".github/workflows/release.yml",
                     "scripts/validate-release.py", "scripts/publish-releases.py",
                     "tests/test_release_gate.py", "docs/RELEASE-POLICY.md",
                     "templates/release-candidate/notes.md", "data/releases.json",
                     "releases/demo/1.0.0/build/index.html",
                     "release-candidates/demo/1.0.0/notes.md"):
            self.assertEqual(scope.path_group(path), "owner-reviewed", path)

    def test_paths_near_the_codeowners_patterns_are_governed(self):
        for path in (".github/ISSUE_TEMPLATE/bug.md", "scripts/validate-release.py.md",
                     "docs/releases/notes.md", "docs/release-candidates/demo/notes.md",
                     "templates/release-candidate.md", "templates/game-demo/release-candidate/notes.md",
                     "data/releases.json.md", "development/demo/0.1.0/data/releases.json"):
            self.assertEqual(scope.path_group(path), "governed", path)


class PullRequestTests(unittest.TestCase):
    def test_a_change_inside_the_routine_hub_group_is_not_governed(self):
        result = scope.classify_pull_request([("M", "index.html"), ("A", "docs/hub/notes.md")], set())
        self.assertFalse(result["governed"])
        self.assertEqual(result["owner_reviewed_paths"], [])

    def test_one_governed_path_governs_the_pull_request(self):
        result = scope.classify_pull_request([("M", "index.html"), ("M", "CLAUDE.md")], set())
        self.assertTrue(result["governed"])
        self.assertEqual(
            result["paths"],
            [{"status": "M", "path": "index.html", "group": "routine-hub"},
             {"status": "M", "path": "CLAUDE.md", "group": "governed"}],
        )

    def test_owner_reviewed_paths_are_listed_and_govern(self):
        result = scope.classify_pull_request(
            [("M", "README.md"), ("M", ".github/workflows/release.yml")], set())
        self.assertTrue(result["governed"])
        self.assertEqual(result["owner_reviewed_paths"], [".github/workflows/release.yml"])

    def test_modified_and_deleted_published_files_are_violations(self):
        changes = [("M", "development/demo/0.1.0/index.html"),
                   ("D", "design-studies/board-2026-12-03/board.html"),
                   ("M", "releases/demo/1.0.0/build/index.html"),
                   ("D", "release-candidates/demo/1.0.0/notes.md"),
                   ("M", "docs/TEAM.md")]
        result = scope.classify_pull_request(changes, set())
        self.assertEqual(
            result["published_bytes_changed"],
            [{"status": status, "path": path} for status, path in changes[:4]],
        )
        self.assertEqual(result["new_publications"], [])

    def test_a_file_added_to_an_existing_packet_is_a_violation(self):
        existing = {"development/demo/0.1.0/", "design-studies/board-2026-12-03/"}
        changes = [("A", "development/demo/0.1.0/extra.json"),
                   ("A", "design-studies/board-2026-12-03/extra.html")]
        result = scope.classify_pull_request(changes, existing)
        self.assertEqual(
            result["published_bytes_changed"],
            [{"status": "A", "path": path} for _, path in changes],
        )
        self.assertEqual(result["new_publications"], [])

    def test_added_versions_are_new_publications(self):
        existing = {"development/demo/0.1.0/"}
        changes = [("A", "development/demo/0.2.0/index.html"),
                   ("A", "development/demo/0.2.0/assets/bell.svg"),
                   ("A", "development/other/0.1.0/index.html"),
                   ("A", "design-studies/board-2026-12-16/board.html")]
        result = scope.classify_pull_request(changes, existing)
        self.assertEqual(result["published_bytes_changed"], [])
        self.assertEqual(
            result["new_publications"],
            ["development/demo/0.2.0/", "development/other/0.1.0/"],
        )

    def test_packets_are_found_at_their_depth(self):
        self.assertEqual(scope.published_packet_of("development/demo/0.1.0/index.html"),
                         "development/demo/0.1.0/")
        self.assertEqual(scope.published_packet_of("design-studies/board/a/b.html"),
                         "design-studies/board/")
        self.assertIsNone(scope.published_packet_of("development/demo/README.md"))
        self.assertIsNone(scope.published_packet_of("docs/TEAM.md"))


class LevelTests(unittest.TestCase):
    def test_markdown_documents_are_records(self):
        for path in ("docs/TEAM.md", "docs/handover/small-hours.md", "README.md",
                     "docs/PUBLISHING.md", "docs/hub/requirements-and-evidence.md"):
            self.assertEqual(scope.path_level(path), "records", path)

    def test_tools(self):
        for path in ("scripts/sync-dashboard.py", "templates/game-starter/README.md",
                     ".claude/agents/independent-reviewer.md", "tests/test_change_scope.py",
                     "CLAUDE.md", "AGENTS.md", ".gitignore", "docs/hub/capture.png",
                     "docs/games/small-hours/tasks.json"):
            self.assertEqual(scope.path_level(path), "tools", path)

    def test_publication(self):
        for path in ("development/demo/0.2.0/index.html", "design-studies/board/board.html",
                     "projects/demo/index.html", "data/source-manifest.json",
                     "data/hub-presentation.json", "index.html", "app.js", "styles.css",
                     "assets/hub/icons/bell.svg", "tests/hub/browser.mjs"):
            self.assertEqual(scope.path_level(path), "publication", path)

    def test_owner_reviewed(self):
        for path in (".github/CODEOWNERS", "data/releases.json", "docs/RELEASE-POLICY.md",
                     "tests/test_release_gate.py", "releases/demo/1.0.0/notes.md"):
            self.assertEqual(scope.path_level(path), "owner-reviewed", path)

    def test_the_highest_level_of_any_path_is_the_review_level(self):
        records = [("M", "docs/TEAM.md")]
        tools = records + [("M", "scripts/sync-dashboard.py")]
        publication = tools + [("A", "development/demo/0.2.0/index.html")]
        owner_reviewed = publication + [("M", "docs/RELEASE-POLICY.md")]
        self.assertEqual(scope.review_level(records), "records")
        self.assertEqual(scope.review_level(tools), "tools")
        self.assertEqual(scope.review_level(publication), "publication")
        self.assertEqual(scope.review_level(owner_reviewed), "owner-reviewed")
        self.assertEqual(scope.review_level(list(reversed(owner_reviewed))), "owner-reviewed")

    def test_an_iteration_without_paths_has_no_level(self):
        self.assertIsNone(scope.review_level([]))
        self.assertIsNone(scope.reviewer_settings(None))


class ReviewerSettingsTests(unittest.TestCase):
    def test_records_use_the_small_model_at_low_effort(self):
        settings = scope.reviewer_settings("records")
        self.assertEqual((settings["model"], settings["effort"]), ("sonnet", "low"))
        self.assertFalse(settings["owner_review_required"])

    def test_tools_and_publication_use_the_session_model(self):
        for level in ("tools", "publication"):
            settings = scope.reviewer_settings(level)
            self.assertEqual((settings["model"], settings["effort"]), ("inherit", "inherit"), level)
            self.assertFalse(settings["owner_review_required"])

    def test_owner_reviewed_states_that_the_owner_reviews(self):
        settings = scope.reviewer_settings("owner-reviewed")
        self.assertEqual(settings["model"], "inherit")
        self.assertTrue(settings["owner_review_required"])
        self.assertEqual(settings["statement"], scope.OWNER_REVIEW_STATEMENT)


class CheckTests(unittest.TestCase):
    def test_four_checks_run_for_every_review(self):
        self.assertEqual(check_ids([("M", "docs/TEAM.md")]), ALWAYS_SELECTED)
        self.assertEqual(check_ids([]), ALWAYS_SELECTED)

    def test_every_check_carries_command_reason_and_expectation(self):
        changes = [("M", "templates/game-starter/src/rules.js"), ("M", "scripts/new-game.sh"),
                   ("M", "scripts/sync-dashboard.py"), ("M", "app.js"),
                   ("A", "development/demo/0.2.0/index.html")]
        checks = scope.select_checks(changes, ["development/demo/0.2.0/"], "origin/main", "bbbb")
        self.assertEqual(len(checks), 9)
        for check in checks:
            self.assertEqual(sorted(check), ["command", "expect", "id", "reason"])
            for value in check.values():
                self.assertTrue(value.strip())

    def test_validate_release_names_the_base(self):
        checks = {check["id"]: check for check in scope.select_checks(
            [("M", "docs/TEAM.md")], [], "origin/master", "bbbb")}
        self.assertEqual(checks["validate-release"]["command"],
                         "python3 scripts/validate-release.py --base-ref origin/master")

    def test_markdown_links_lists_the_added_and_modified_markdown_of_the_iteration(self):
        changes = [("M", "docs/TEAM.md"), ("A", "docs/hub/new note.md"), ("D", "docs/old.md"),
                   ("M", "app.js"), ("A", ".claude/skills/pr-review/SKILL.md")]
        command = scope.markdown_list_command(changes)
        listed = subprocess.run(
            ["bash", "-c", command], check=True, capture_output=True, text=True
        ).stdout.splitlines()
        self.assertEqual(
            listed, ["docs/TEAM.md", "docs/hub/new note.md", ".claude/skills/pr-review/SKILL.md"])

    def test_markdown_links_lists_nothing_for_an_iteration_without_markdown(self):
        for changes in ([], [("M", "app.js")], [("D", "docs/old.md")]):
            command = scope.markdown_list_command(changes)
            listed = subprocess.run(
                ["bash", "-c", command], check=True, capture_output=True, text=True
            ).stdout
            self.assertEqual(listed, "", changes)

    def test_game_starter_check(self):
        self.assertIn("game-starter-check", check_ids([("M", "templates/game-starter/src/rules.js")]))
        self.assertNotIn("game-starter-check", check_ids([("M", "templates/game-demo/PROMPT.md")]))

    def test_scaffold_and_export(self):
        for path in ("scripts/new-game.sh", "scripts/export-development.sh",
                     "scripts/write-build-manifest.py"):
            self.assertIn("scaffold-and-export", check_ids([("M", path)]), path)
        self.assertNotIn("scaffold-and-export", check_ids([("M", "scripts/sync-dashboard.py")]))

    def test_python_unit_tests(self):
        for path in ("scripts/classify-change-scope.py", "tests/test_change_scope.py"):
            self.assertIn("python-unit-tests", check_ids([("M", path)]), path)
        for path in ("scripts/new-game.sh", "templates/tools/build.py", "tests/hub/browser.mjs"):
            self.assertNotIn("python-unit-tests", check_ids([("M", path)]), path)

    def test_hub_browser(self):
        for path in ("index.html", "app.js", "styles.css", "assets/hub/icons/bell.svg",
                     "tests/hub/browser.mjs", "data/tasks.json", "data/source-manifest.json",
                     "data/releases.json", "data/hub-presentation.json"):
            self.assertIn("hub-browser", check_ids([("M", path)]), path)
        for path in ("docs/hub/notes.md", "data/notes.json", "docs/games/small-hours/tasks.json"):
            self.assertNotIn("hub-browser", check_ids([("M", path)]), path)

    def test_hub_browser_command_carries_the_evidence_folder_and_the_browser_paths(self):
        checks = {check["id"]: check for check in scope.select_checks(
            [("M", "app.js")], [], "origin/main", "0123456789abcdef0123")}
        command = checks["hub-browser"]["command"]
        self.assertIn("HUB_EVIDENCE_DIR=.scratch/hub-evidence-0123456789ab-", command)
        self.assertIn(f"PLAYWRIGHT_MODULE={scope.PLAYWRIGHT_MODULE} ", command)
        self.assertIn('CHROMIUM_PATH="$(node -e ', command)
        self.assertTrue(command.endswith(" node tests/hub/browser.mjs"))

    def test_each_new_publication_that_the_iteration_changed_is_rebuilt_and_played(self):
        publications = ["development/demo/0.2.0/", "development/other/0.1.0/"]
        both = [("A", "development/demo/0.2.0/index.html"),
                ("A", "development/other/0.1.0/index.html")]
        self.assertEqual(
            check_ids(both, publications),
            ALWAYS_SELECTED + ["publication:development/demo/0.2.0/",
                               "publication:development/other/0.1.0/"],
        )
        self.assertEqual(
            check_ids([("M", "development/other/0.1.0/index.html")], publications),
            ALWAYS_SELECTED + ["publication:development/other/0.1.0/"],
        )
        self.assertEqual(check_ids([("M", "docs/TEAM.md")], publications), ALWAYS_SELECTED)

    def test_iteration_counts_files_and_lines(self):
        changes = [("M", "docs/TEAM.md"), ("A", "docs/hub/capture.png")]
        line_counts = {"docs/TEAM.md": (12, 3), "docs/hub/capture.png": (0, 0), "app.js": (9, 9)}
        result = scope.classify_iteration(changes, line_counts, [], "origin/main", "bbbb")
        self.assertEqual(result["counts"], {"files": 2, "inserted_lines": 12, "deleted_lines": 3})
        self.assertEqual(result["level"], "tools")
        self.assertEqual(
            result["paths"],
            [{"status": "M", "path": "docs/TEAM.md", "level": "records"},
             {"status": "A", "path": "docs/hub/capture.png", "level": "tools"}],
        )


def run_classifier(repository, *arguments):
    completed = subprocess.run(
        [sys.executable, str(SCRIPT), *arguments],
        cwd=repository, check=True, capture_output=True, text=True,
    )
    return json.loads(completed.stdout)


class ThisRepositoryTests(unittest.TestCase):
    def test_everything_since_the_main_commit_is_governed_and_keeps_published_bytes(self):
        result = run_classifier(REPOSITORY, "--base", MAIN_COMMIT, "--head", "HEAD")
        self.assertEqual(result["merge_base"], MAIN_COMMIT)
        self.assertTrue(result["pull_request"]["governed"])
        self.assertEqual(result["pull_request"]["published_bytes_changed"], [])

    def test_the_bell_preview_range_is_reviewed_at_level_publication(self):
        result = run_classifier(
            REPOSITORY, "--base", BEFORE_BELL_PREVIEW_COMMIT, "--head", MAIN_COMMIT)
        self.assertEqual(result["merge_base"], BEFORE_BELL_PREVIEW_COMMIT)
        self.assertEqual(result["head"], MAIN_COMMIT)
        self.assertTrue(result["pull_request"]["governed"])
        self.assertEqual(result["pull_request"]["owner_reviewed_paths"], [])
        self.assertEqual(result["pull_request"]["published_bytes_changed"], [])
        self.assertEqual(
            result["pull_request"]["new_publications"], ["development/thirteenth-bell/0.4.0/"])
        self.assertEqual(result["iteration"]["level"], "publication")
        self.assertEqual(
            result["iteration"]["counts"],
            {"files": 79, "inserted_lines": 16753, "deleted_lines": 98},
        )
        self.assertEqual(
            [check["id"] for check in result["iteration"]["checks"]],
            ALWAYS_SELECTED + ["hub-browser", "publication:development/thirteenth-bell/0.4.0/"],
        )


class SyntheticRepositoryTests(unittest.TestCase):
    # 在 .scratch/ 下新建一个 Git 仓库，让 classifier 通过真实的 git 读取每个范围

    def setUp(self):
        self.root = REPOSITORY / ".scratch" / f"change-scope-{os.getpid()}-{self.id()}"
        self.root.mkdir(parents=True)
        self.addCleanup(shutil.rmtree, self.root)
        self.git("init", "-b", "main")
        self.git("config", "user.email", "synthetic-test@example.invalid")
        self.git("config", "user.name", "Synthetic Test Fixture")
        self.write("development/demo/0.1.0/index.html", "<p>demo 0.1.0</p>\n")
        self.write("docs/TEAM.md", "team\n")
        self.write("data/source-manifest.json", "{}\n")
        self.main_commit = self.commit("Synthetic main fixture")
        self.git("checkout", "-b", "work")

    def git(self, *arguments):
        return subprocess.check_output(
            ["git", "-C", str(self.root), *arguments], stderr=subprocess.DEVNULL
        ).decode().strip()

    def write(self, path, text):
        target = self.root / path
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8")

    def commit(self, message):
        self.git("add", ".")
        self.git("commit", "-m", message)
        return self.git("rev-parse", "HEAD")

    def test_since_narrows_the_iteration_to_the_commits_after_the_last_review(self):
        self.write("scripts/tool.py", "print('tool')\n")
        self.write("docs/note.md", "one\ntwo\n")
        reviewed = self.commit("Synthetic tool and note")
        self.write("docs/note.md", "one\nthree\nfour\n")
        head = self.commit("Synthetic note change")

        whole = run_classifier(self.root, "--base", "main", "--head", "work")
        self.assertEqual(whole["since"], None)
        self.assertEqual(whole["iteration"]["range"], f"{self.main_commit}..{head}")
        self.assertEqual(whole["iteration"]["level"], "tools")
        self.assertEqual(whole["iteration"]["counts"]["files"], 2)

        latest = run_classifier(self.root, "--base", "main", "--head", "work", "--since", reviewed)
        self.assertEqual(latest["since"], reviewed)
        self.assertEqual(latest["iteration"]["range"], f"{reviewed}..{head}")
        self.assertEqual(
            latest["iteration"]["paths"],
            [{"status": "M", "path": "docs/note.md", "level": "records"}],
        )
        self.assertEqual(
            latest["iteration"]["counts"],
            {"files": 1, "inserted_lines": 2, "deleted_lines": 1},
        )
        self.assertEqual(latest["iteration"]["level"], "records")
        self.assertEqual(latest["iteration"]["reviewer"]["model"], "sonnet")
        self.assertEqual([check["id"] for check in latest["iteration"]["checks"]], ALWAYS_SELECTED)
        self.assertEqual(len(latest["pull_request"]["paths"]), 2)
        self.assertTrue(latest["pull_request"]["governed"])

    def test_publications_and_published_bytes_are_read_from_the_base(self):
        self.write("development/demo/0.2.0/index.html", "<p>demo 0.2.0</p>\n")
        self.write("development/demo/0.1.0/extra.json", "{}\n")
        self.write("development/demo/0.1.0/index.html", "<p>demo 0.1.0 edited</p>\n")
        self.commit("Synthetic publication with changed published bytes")

        result = run_classifier(self.root, "--base", "main", "--head", "work")
        self.assertEqual(result["pull_request"]["new_publications"], ["development/demo/0.2.0/"])
        self.assertEqual(
            result["pull_request"]["published_bytes_changed"],
            [{"status": "A", "path": "development/demo/0.1.0/extra.json"},
             {"status": "M", "path": "development/demo/0.1.0/index.html"}],
        )
        self.assertEqual(result["iteration"]["level"], "publication")
        self.assertIn("publication:development/demo/0.2.0/",
                      [check["id"] for check in result["iteration"]["checks"]])

    def test_a_file_removed_after_the_last_review_stays_in_the_iteration(self):
        self.write("scripts/tool.py", "VALUE = 1\n")
        self.write("tests/test_tool.py", "import unittest\n")
        self.write("docs/TEAM.md", "team\nwith a tool\n")
        reviewed = self.commit("Synthetic tool, test and record")
        self.git("rm", "scripts/tool.py")
        self.write("docs/TEAM.md", "team\n")
        head = self.commit("Synthetic removal of the tool and of the record change")

        result = run_classifier(self.root, "--base", "main", "--head", "work", "--since", reviewed)
        self.assertEqual(
            [entry["path"] for entry in result["pull_request"]["paths"]], ["tests/test_tool.py"])
        self.assertEqual(result["iteration"]["range"], f"{reviewed}..{head}")
        self.assertEqual(
            result["iteration"]["paths"],
            [{"status": "M", "path": "docs/TEAM.md", "level": "records"},
             {"status": "D", "path": "scripts/tool.py", "level": "tools"}],
        )
        self.assertEqual(
            result["iteration"]["counts"],
            {"files": 2, "inserted_lines": 0, "deleted_lines": 2},
        )
        self.assertEqual(result["iteration"]["level"], "tools")
        self.assertEqual(result["iteration"]["reviewer"]["model"], "inherit")
        self.assertIn("python-unit-tests",
                      [check["id"] for check in result["iteration"]["checks"]])

    def test_a_merge_of_the_base_adds_no_path_of_the_base_to_the_iteration(self):
        self.write("docs/note.md", "one\n")
        reviewed = self.commit("Synthetic note")
        self.git("checkout", "main")
        self.write("data/source-manifest.json", '{"projects": []}\n')
        self.write("docs/base-only.md", "base document\n")
        self.commit("Synthetic change on main")
        self.git("checkout", "work")
        self.git("merge", "--no-edit", "main")
        self.write("docs/note.md", "one\ntwo\n")
        self.commit("Synthetic note after the merge")

        result = run_classifier(self.root, "--base", "main", "--head", "work", "--since", reviewed)
        self.assertEqual(
            result["iteration"]["paths"],
            [{"status": "M", "path": "docs/note.md", "level": "records"}],
        )
        self.assertEqual(result["iteration"]["level"], "records")
        self.assertEqual(
            result["iteration"]["counts"],
            {"files": 1, "inserted_lines": 1, "deleted_lines": 0},
        )
        checks = {check["id"]: check for check in result["iteration"]["checks"]}
        listed = subprocess.run(
            ["bash", "-c", checks["markdown-links"]["command"]],
            cwd=self.root, check=True, capture_output=True, text=True,
        ).stdout.splitlines()
        self.assertEqual(listed, ["docs/note.md"])
        self.assertNotIn("hub-browser", checks)

    def test_a_since_commit_outside_the_history_of_the_head_stops_the_script(self):
        self.write("docs/note.md", "one\n")
        self.commit("Synthetic note")
        self.git("checkout", "main")
        self.write("docs/TEAM.md", "team changed\n")
        unrelated = self.commit("Synthetic change on main")
        completed = subprocess.run(
            [sys.executable, str(SCRIPT), "--base", "main", "--head", "work", "--since", unrelated],
            cwd=self.root, capture_output=True, text=True,
        )
        self.assertNotEqual(completed.returncode, 0)
        self.assertEqual(completed.stdout, "")


if __name__ == "__main__":
    unittest.main()
