from dataclasses import replace
import importlib.util
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import unittest

from codeowners import CodeOwners

REPOSITORY = Path(__file__).resolve().parents[1]
SCRIPT = REPOSITORY / "scripts" / "classify-change-scope.py"

# main 的 first-parent 历史中两个相邻的 merge commit：
# 后一个合并了发布 development/thirteenth-bell/0.4.0/ 的 pull request
BEFORE_BELL_PREVIEW_COMMIT = "2f6a8ef75c1c807e3f75e8b865a3286d8e7fbe04"
MAIN_COMMIT = "c48e9a26079d960900331ad940a4b5107cd5f380"

# main 的 first-parent 历史中另外两个相邻的 merge commit：
# 后一个合并了添加 docs/knowledge/ 的 pull request 45
BEFORE_KNOWLEDGE_BASE_COMMIT = "1dd88b4276992634bed8b3ff709428a37d39a66d"
KNOWLEDGE_BASE_COMMIT = "996ce2734f0a347902ef10b0e819ed3990e25ed7"

ALWAYS_SELECTED = ["release-gate-tests", "validate-release", "sync-dashboard", "markdown-links"]

ITERATION_RANGE = "cccc..bbbb"
PULL_REQUEST_RANGE = "aaaa..bbbb"


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


scope = load("scope", SCRIPT)

# base 与 head 都带有 main 的全部文件，pattern 来自这个仓库自己的 .github/CODEOWNERS
OWNERS = CodeOwners((REPOSITORY / ".github" / "CODEOWNERS").read_text(encoding="utf-8"))
MAIN_TREES = scope.TreeFacts(
    code_owners={"base": OWNERS, "head": OWNERS},
    check_scripts=frozenset(scope.MAIN_CHECK_SCRIPTS),
    holds_display=True,
)
# base 与 head 都没有 CODEOWNERS、main 的检查脚本和 dashboard
GAME_TREES = scope.TreeFacts(code_owners={}, check_scripts=frozenset(), holds_display=False)


def check_ids(changes, new_publications=(), trees=MAIN_TREES):
    checks = scope.select_checks(changes, list(new_publications), "origin/main", "bbbb", trees)
    return [check["id"] for check in checks]


def classify_pull_request(changes, existing_packets=()):
    # 每个 path 计为 3 行新增、1 行删除
    line_counts = {path: (3, 1) for _, path in changes}
    return scope.classify_pull_request(changes, line_counts, set(existing_packets), MAIN_TREES)


def reviewer_settings(level):
    return scope.reviewer_settings(level, ITERATION_RANGE, PULL_REQUEST_RANGE)


class PathGroupTests(unittest.TestCase):
    def test_routine_hub_holds_exactly_the_nine_patterns(self):
        for path in ("index.html", "app.js", "styles.css", "assets/hub/icons/bell.svg",
                     "data/hub-presentation.json", "tests/hub/browser.mjs",
                     "docs/hub/requirements-and-evidence.md", "README.md", "docs/PUBLISHING.md"):
            self.assertEqual(scope.path_group(path, MAIN_TREES), "routine-hub", path)

    def test_paths_near_the_routine_hub_patterns_are_governed(self):
        for path in ("assets/shared/bell.svg", "data/source-manifest.json", "docs/README.md",
                     "docs/hub.md", "projects/index.html", "templates/game-starter/index.html",
                     "tests/test_change_scope.py", "CLAUDE.md", ".claude/skills/pr-review/SKILL.md",
                     "development/demo/0.1.0/index.html", "scripts/sync-dashboard.py"):
            self.assertEqual(scope.path_group(path, MAIN_TREES), "governed", path)

    def test_codeowners_paths_are_owner_reviewed(self):
        for path in (".github/CODEOWNERS", ".github/workflows/release.yml",
                     "scripts/validate-release.py", "scripts/publish-releases.py",
                     "tests/test_release_gate.py", "docs/RELEASE-POLICY.md",
                     "templates/release-candidate/notes.md", "data/releases.json",
                     "releases/demo/1.0.0/build/index.html",
                     "release-candidates/demo/1.0.0/notes.md"):
            self.assertEqual(scope.path_group(path, MAIN_TREES), "owner-reviewed", path)

    def test_paths_near_the_codeowners_patterns_are_governed(self):
        for path in (".github/ISSUE_TEMPLATE/bug.md", "scripts/validate-release.py.md",
                     "docs/releases/notes.md", "docs/release-candidates/demo/notes.md",
                     "templates/release-candidate.md", "templates/game-demo/release-candidate/notes.md",
                     "data/releases.json.md", "development/demo/0.1.0/data/releases.json"):
            self.assertEqual(scope.path_group(path, MAIN_TREES), "governed", path)

    def test_a_path_that_any_of_several_codeowners_files_lists_is_owner_reviewed(self):
        trees = replace(MAIN_TREES, code_owners={
            "base": OWNERS, "head": CodeOwners("/docs/guarded/ @fixture-owner\n")})
        self.assertEqual(scope.path_group("docs/guarded/rule.md", trees), "owner-reviewed")
        self.assertEqual(scope.path_group("docs/RELEASE-POLICY.md", trees), "owner-reviewed")
        self.assertEqual(scope.path_group("docs/guarded/rule.md", MAIN_TREES), "governed")

    def test_without_the_display_the_files_at_the_root_belong_to_the_game(self):
        for path, level in (("index.html", "tools"), ("README.md", "records"),
                            ("app.js", "tools"), (".github/workflows/game.yml", "tools")):
            self.assertEqual(scope.path_group(path, GAME_TREES), "governed", path)
            self.assertEqual(scope.path_level(path, GAME_TREES), level, path)


class PullRequestTests(unittest.TestCase):
    def test_a_change_inside_the_routine_hub_group_is_not_governed(self):
        result = classify_pull_request([("M", "index.html"), ("A", "docs/hub/notes.md")])
        self.assertFalse(result["governed"])
        self.assertEqual(result["owner_reviewed_paths"], [])

    def test_one_governed_path_governs_the_pull_request(self):
        result = classify_pull_request([("M", "index.html"), ("M", "CLAUDE.md")])
        self.assertTrue(result["governed"])
        self.assertEqual(
            result["paths"],
            [{"status": "M", "path": "index.html", "group": "routine-hub"},
             {"status": "M", "path": "CLAUDE.md", "group": "governed"}],
        )

    def test_owner_reviewed_paths_are_listed_and_govern(self):
        result = classify_pull_request(
            [("M", "README.md"), ("M", ".github/workflows/release.yml")])
        self.assertTrue(result["governed"])
        self.assertEqual(result["owner_reviewed_paths"], [".github/workflows/release.yml"])

    def test_the_pull_request_counts_files_and_lines(self):
        result = classify_pull_request([("M", "index.html"), ("A", "docs/hub/notes.md")])
        self.assertEqual(result["counts"], {"files": 2, "inserted_lines": 6, "deleted_lines": 2})

    def test_modified_and_deleted_published_files_are_violations(self):
        published = [("M", "development/demo/0.1.0/index.html"),
                     ("D", "design-studies/board-2026-12-03/board.html"),
                     ("M", "design-studies/README.md"),
                     ("M", "releases/demo/1.0.0/build/index.html"),
                     ("D", "releases/README.md"),
                     ("D", "release-candidates/demo/1.0.0/notes.md"),
                     ("T", "release-candidates/demo/README.md")]
        outside_published_folders = [("M", "docs/TEAM.md"), ("M", "development/demo/README.md"),
                                     ("D", "development/README.md")]
        result = classify_pull_request(published + outside_published_folders)
        self.assertEqual(
            result["published_bytes_changed"],
            [{"status": status, "path": path} for status, path in published],
        )
        self.assertEqual(result["new_publications"], [])

    def test_a_file_added_to_an_existing_packet_is_a_violation(self):
        existing = {"development/demo/0.1.0/", "design-studies/board-2026-12-03/",
                    "releases/demo/1.0.0/"}
        changes = [("A", "development/demo/0.1.0/extra.json"),
                   ("A", "design-studies/board-2026-12-03/extra.html"),
                   ("A", "releases/demo/1.0.0/build/extra.js")]
        result = classify_pull_request(changes, existing)
        self.assertEqual(
            result["published_bytes_changed"],
            [{"status": "A", "path": path} for _, path in changes],
        )
        self.assertEqual(result["new_publications"], [])

    def test_added_version_folders_are_new_publications(self):
        existing = {"development/demo/0.1.0/"}
        changes = [("A", "development/demo/0.2.0/index.html"),
                   ("A", "development/demo/0.2.0/assets/bell.svg"),
                   ("A", "development/other/0.1.0/index.html"),
                   ("A", "releases/demo/1.0.0/build/index.html"),
                   ("A", "release-candidates/demo/1.0.0/notes.md"),
                   ("A", "development/demo/README.md"),
                   ("A", "design-studies/board-2026-12-16/board.html")]
        result = classify_pull_request(changes, existing)
        self.assertEqual(result["published_bytes_changed"], [])
        self.assertEqual(
            result["new_publications"],
            ["development/demo/0.2.0/", "development/other/0.1.0/",
             "release-candidates/demo/1.0.0/", "releases/demo/1.0.0/"],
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
            self.assertEqual(scope.path_level(path, MAIN_TREES), "records", path)

    def test_tools(self):
        for path in ("scripts/sync-dashboard.py", "templates/game-starter/README.md",
                     ".claude/agents/independent-reviewer.md", "tests/test_change_scope.py",
                     "CLAUDE.md", "AGENTS.md", ".gitignore", "docs/hub/capture.png",
                     "docs/games/small-hours/tasks.json"):
            self.assertEqual(scope.path_level(path, MAIN_TREES), "tools", path)

    def test_agent_instruction_files_are_tools_at_every_depth(self):
        for path in ("docs/games/AGENTS.md", "docs/games/CLAUDE.md",
                     "docs/handover/notes/AGENTS.md", "docs/hub/CLAUDE.md"):
            self.assertEqual(scope.path_level(path, MAIN_TREES), "tools", path)
        for path in ("docs/games/MY-AGENTS.md", "docs/games/CLAUDE.md.md"):
            self.assertEqual(scope.path_level(path, MAIN_TREES), "records", path)

    def test_publication(self):
        for path in ("development/demo/0.2.0/index.html", "design-studies/board/board.html",
                     "projects/demo/index.html", "data/source-manifest.json",
                     "data/hub-presentation.json", "index.html", "app.js", "styles.css",
                     "assets/hub/icons/bell.svg", "tests/hub/browser.mjs"):
            self.assertEqual(scope.path_level(path, MAIN_TREES), "publication", path)

    def test_owner_reviewed(self):
        for path in (".github/CODEOWNERS", "data/releases.json", "docs/RELEASE-POLICY.md",
                     "tests/test_release_gate.py", "releases/demo/1.0.0/notes.md"):
            self.assertEqual(scope.path_level(path, MAIN_TREES), "owner-reviewed", path)

    def test_the_highest_level_of_any_path_is_the_review_level(self):
        records = [("M", "docs/TEAM.md")]
        tools = records + [("M", "scripts/sync-dashboard.py")]
        publication = tools + [("A", "development/demo/0.2.0/index.html")]
        owner_reviewed = publication + [("M", "docs/RELEASE-POLICY.md")]
        self.assertEqual(scope.review_level(records, MAIN_TREES), "records")
        self.assertEqual(scope.review_level(tools, MAIN_TREES), "tools")
        self.assertEqual(scope.review_level(publication, MAIN_TREES), "publication")
        self.assertEqual(scope.review_level(owner_reviewed, MAIN_TREES), "owner-reviewed")
        self.assertEqual(
            scope.review_level(list(reversed(owner_reviewed)), MAIN_TREES), "owner-reviewed")

    def test_an_iteration_without_paths_has_no_level(self):
        self.assertIsNone(scope.review_level([], MAIN_TREES))
        self.assertIsNone(reviewer_settings(None))


class ReviewerSettingsTests(unittest.TestCase):
    def test_records_use_the_small_model_at_low_effort(self):
        settings = reviewer_settings("records")
        self.assertEqual((settings["model"], settings["effort"]), ("sonnet", "low"))
        self.assertFalse(settings["owner_review_required"])

    def test_tools_and_publication_use_the_session_model(self):
        for level in ("tools", "publication"):
            settings = reviewer_settings(level)
            self.assertEqual((settings["model"], settings["effort"]), ("inherit", "inherit"), level)
            self.assertFalse(settings["owner_review_required"])

    def test_owner_reviewed_states_that_the_owner_reviews(self):
        settings = reviewer_settings("owner-reviewed")
        self.assertEqual(settings["model"], "inherit")
        self.assertTrue(settings["owner_review_required"])
        self.assertEqual(settings["statement"], scope.OWNER_REVIEW_STATEMENT)

    def test_records_and_tools_read_the_iteration_diff(self):
        for level in ("records", "tools"):
            settings = reviewer_settings(level)
            self.assertEqual(settings["reads"], "iteration-diff", level)
            self.assertEqual(settings["read_range"], ITERATION_RANGE, level)

    def test_publication_and_owner_reviewed_read_the_whole_diff(self):
        for level in ("publication", "owner-reviewed"):
            settings = reviewer_settings(level)
            self.assertEqual(settings["reads"], "whole-diff", level)
            self.assertEqual(settings["read_range"], PULL_REQUEST_RANGE, level)

    def test_each_level_traces_the_claims_of_the_level_below_and_its_own(self):
        traced = {
            level: [entry["claim"] for entry in reviewer_settings(level)["traces"]]
            for level in scope.LEVELS
        }
        self.assertEqual(traced["records"], ["document-statements"])
        self.assertEqual(
            traced["tools"], ["document-statements", "tool-behaviour", "check-results"])
        self.assertEqual(
            traced["publication"], traced["tools"] + ["build-identity", "record-agreement"])
        self.assertEqual(traced["owner-reviewed"], traced["publication"] + ["human-evidence"])

    def test_each_traced_claim_carries_its_trace(self):
        for level in scope.LEVELS:
            for entry in reviewer_settings(level)["traces"]:
                self.assertEqual(sorted(entry), ["claim", "trace"])
                self.assertEqual(entry["trace"], scope.CLAIMS[entry["claim"]])
                self.assertTrue(entry["trace"].strip())

    def test_the_settings_of_one_call_leave_the_next_call_unchanged(self):
        first = reviewer_settings("tools")
        first["traces"].clear()
        self.assertEqual(len(reviewer_settings("tools")["traces"]), 3)


class CheckTests(unittest.TestCase):
    def test_four_checks_run_for_every_review(self):
        self.assertEqual(check_ids([("M", "docs/TEAM.md")]), ALWAYS_SELECTED)
        self.assertEqual(check_ids([]), ALWAYS_SELECTED)

    def test_a_branch_without_the_check_scripts_of_main_runs_the_checks_of_its_game(self):
        for changes in ([], [("M", "js/play.js")], [("M", "tests/test_pack.py")],
                        [("M", "index.html"), ("M", "README.md")]):
            self.assertEqual(
                check_ids(changes, trees=GAME_TREES), ["markdown-links", "game-checks"], changes)

    def test_a_branch_runs_each_check_of_main_whose_script_it_holds(self):
        # master 带有前两个脚本，没有 dashboard
        trees = replace(GAME_TREES, check_scripts=frozenset(
            (scope.RELEASE_GATE_TESTS, scope.VALIDATE_RELEASE_SCRIPT)))
        self.assertEqual(
            check_ids([("M", "docs/TEAM.md")], trees=trees),
            ["release-gate-tests", "validate-release", "markdown-links"])

    def test_every_check_is_a_command_or_a_procedure(self):
        changes = [("M", "templates/game-starter/src/rules.js"), ("M", "scripts/new-game.sh"),
                   ("M", "scripts/sync-dashboard.py"), ("M", "app.js"), ("M", "docs/TEAM.md"),
                   ("A", "development/demo/0.2.0/index.html")]
        checks = scope.select_checks(
            changes, ["development/demo/0.2.0/"], "origin/main", "bbbb", MAIN_TREES)
        self.assertEqual(len(checks), 9)
        kinds = {}
        for check in checks:
            kinds[check["id"]] = check["kind"]
            if check["kind"] == "command":
                self.assertEqual(sorted(check), ["command", "expect", "id", "kind", "reason"])
                self.assertTrue(check["command"].strip())
            else:
                self.assertEqual(check["kind"], "procedure")
                self.assertEqual(
                    sorted(check), ["expect", "id", "kind", "paths", "reason", "steps"])
                self.assertTrue(check["steps"])
                for step in check["steps"]:
                    self.assertTrue(step.strip())
                self.assertTrue(check["paths"])
            self.assertTrue(check["reason"].strip())
            self.assertTrue(check["expect"].strip())
        self.assertEqual(
            [check_id for check_id, kind in kinds.items() if kind == "procedure"],
            ["markdown-links", "publication:development/demo/0.2.0/"],
        )

    def test_no_command_holds_text_from_a_pull_request_path(self):
        hostile = "$(touch pwn)`id`;rm x y"
        publication = f"development/{hostile}/0.1.0/"
        markdown = f"docs/{hostile}.md"
        changes = [("A", f"{publication}index.html"), ("M", markdown),
                   ("M", "templates/game-starter/src/rules.js"), ("M", "scripts/new-game.sh"),
                   ("M", "scripts/sync-dashboard.py"), ("M", "app.js")]
        checks = {check["id"]: check for check in scope.select_checks(
            changes, [publication], "origin/main", "bbbb", MAIN_TREES)}
        self.assertEqual(checks["markdown-links"]["paths"], [markdown])
        self.assertEqual(checks[f"publication:{publication}"]["paths"], [publication])
        for check in checks.values():
            text = json.dumps({key: value for key, value in check.items()
                               if key not in ("id", "paths")})
            for part in ("touch pwn", "`id`", ";rm x", "x y", hostile):
                self.assertNotIn(part, text, check["id"])

    def test_validate_release_names_the_base(self):
        checks = {check["id"]: check for check in scope.select_checks(
            [("M", "docs/TEAM.md")], [], "origin/master", "bbbb", MAIN_TREES)}
        self.assertEqual(checks["validate-release"]["command"],
                         "python3 scripts/validate-release.py --base-ref origin/master")

    def markdown_links(self, changes):
        checks = {check["id"]: check for check in scope.select_checks(
            changes, [], "origin/main", "bbbb", MAIN_TREES)}
        return checks["markdown-links"]

    def test_markdown_links_lists_the_added_and_modified_markdown_of_the_iteration(self):
        changes = [("M", "docs/TEAM.md"), ("A", "docs/hub/new note.md"), ("D", "docs/old.md"),
                   ("M", "app.js"), ("A", ".claude/skills/pr-review/SKILL.md")]
        self.assertEqual(
            self.markdown_links(changes)["paths"],
            ["docs/TEAM.md", "docs/hub/new note.md", ".claude/skills/pr-review/SKILL.md"])

    def test_markdown_links_lists_nothing_for_an_iteration_without_markdown(self):
        for changes in ([], [("M", "app.js")], [("D", "docs/old.md")]):
            self.assertEqual(self.markdown_links(changes)["paths"], [], changes)

    def test_game_starter_check(self):
        self.assertIn("game-starter-check", check_ids([("M", "templates/game-starter/src/rules.js")]))
        self.assertNotIn("game-starter-check", check_ids([("M", "templates/game-demo/PROMPT.md")]))

    def test_scaffold_and_export(self):
        for path in ("scripts/new-game.sh", "scripts/export-development.sh",
                     "scripts/write-build-manifest.py"):
            self.assertIn("scaffold-and-export", check_ids([("M", path)]), path)
        self.assertNotIn("scaffold-and-export", check_ids([("M", "scripts/sync-dashboard.py")]))

    def test_scaffold_and_export_names_a_new_folder_for_each_run(self):
        checks = {check["id"]: check for check in scope.select_checks(
            [("M", "scripts/new-game.sh")], [], "origin/main", "0123456789abcdef0123", MAIN_TREES)}
        command = checks["scaffold-and-export"]["command"]
        # 目录名在运行时由时刻与 process id 组成，clone 与 export 都写入这个目录
        self.assertTrue(command.startswith(
            'mkdir -p .scratch && scaffold=".scratch/scaffold-0123456789ab-'
            '$(date +%Y%m%dT%H%M%S)-$$" && git clone . "$scaffold" && cd "$scaffold" '))
        self.assertNotIn("../", command)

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
            [("M", "app.js")], [], "origin/main", "0123456789abcdef0123", MAIN_TREES)}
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

    def test_a_new_release_folder_has_no_build_manifest_to_rebuild_from(self):
        publications = ["release-candidates/demo/1.0.0/", "releases/demo/1.0.0/"]
        changes = [("A", "release-candidates/demo/1.0.0/notes.md"),
                   ("A", "releases/demo/1.0.0/build/index.html")]
        self.assertEqual(check_ids(changes, publications), ALWAYS_SELECTED)

    def test_iteration_counts_files_and_lines(self):
        changes = [("M", "docs/TEAM.md"), ("A", "docs/hub/capture.png")]
        line_counts = {"docs/TEAM.md": (12, 3), "docs/hub/capture.png": (0, 0), "app.js": (9, 9)}
        result = scope.classify_iteration(
            changes, line_counts, [], MAIN_TREES,
            ITERATION_RANGE, PULL_REQUEST_RANGE, "origin/main", "bbbb")
        self.assertEqual(result["counts"], {"files": 2, "inserted_lines": 12, "deleted_lines": 3})
        self.assertEqual(result["level"], "tools")
        self.assertEqual(result["reviewer"]["read_range"], ITERATION_RANGE)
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
        self.assertEqual(result["pull_request"]["counts"], result["iteration"]["counts"])
        self.assertEqual(result["iteration"]["reviewer"]["reads"], "whole-diff")
        self.assertEqual(
            [check["id"] for check in result["iteration"]["checks"]],
            ALWAYS_SELECTED + ["hub-browser", "publication:development/thirteenth-bell/0.4.0/"],
        )

    def test_the_knowledge_base_range_holds_eight_governed_paths_at_level_tools(self):
        result = run_classifier(
            REPOSITORY, "--base", BEFORE_KNOWLEDGE_BASE_COMMIT, "--head", KNOWLEDGE_BASE_COMMIT)
        self.assertEqual(
            result["pull_request"]["paths"],
            [{"status": "A", "path": ".claude/agents/art-director.md", "group": "governed"},
             {"status": "A", "path": ".claude/agents/game-master.md", "group": "governed"},
             {"status": "A", "path": ".claude/skills/learn/SKILL.md", "group": "governed"},
             {"status": "M", "path": "CLAUDE.md", "group": "governed"},
             {"status": "A", "path": "docs/knowledge/README.md", "group": "governed"},
             {"status": "A", "path": "docs/knowledge/art-direction.md", "group": "governed"},
             {"status": "A", "path": "docs/knowledge/game-design.md", "group": "governed"},
             {"status": "A", "path": "docs/knowledge/team-craft.md", "group": "governed"}],
        )
        self.assertEqual(
            result["pull_request"]["counts"],
            {"files": 8, "inserted_lines": 230, "deleted_lines": 1},
        )
        self.assertTrue(result["pull_request"]["governed"])
        self.assertEqual(result["pull_request"]["owner_reviewed_paths"], [])
        self.assertEqual(result["pull_request"]["published_bytes_changed"], [])
        self.assertEqual(result["pull_request"]["new_publications"], [])
        self.assertEqual(result["iteration"]["level"], "tools")
        self.assertEqual(result["iteration"]["reviewer"]["reads"], "iteration-diff")
        self.assertEqual(
            [check["id"] for check in result["iteration"]["checks"]], ALWAYS_SELECTED)


# synthetic 仓库的 CODEOWNERS，pattern 与这个仓库的 CODEOWNERS 不同
FIXTURE_CODE_OWNERS = (
    "/.github/CODEOWNERS @fixture-owner\n"
    "/docs/guarded/ @fixture-owner\n"
    "/releases/ @fixture-owner\n"
    "/release-candidates/ @fixture-owner\n"
)


class SyntheticRepositoryTests(unittest.TestCase):
    # 在 .scratch/ 之下新建一个 Git 仓库，classifier 通过真实的 git 读取每个范围

    def setUp(self):
        self.root = REPOSITORY / ".scratch" / f"change-scope-{os.getpid()}-{self.id()}"
        self.root.mkdir(parents=True)
        self.addCleanup(shutil.rmtree, self.root)
        self.git("init", "-b", "main")
        self.git("config", "user.email", "synthetic-test@example.invalid")
        self.git("config", "user.name", "Synthetic Test Fixture")
        self.write(".github/CODEOWNERS", FIXTURE_CODE_OWNERS)
        self.write("README.md", "fixture\n")
        self.write("development/demo/0.1.0/index.html", "<p>demo 0.1.0</p>\n")
        self.write("design-studies/board-2026-12-03/board.html", "<p>board</p>\n")
        self.write("releases/demo/1.0.0/build/index.html", "<p>demo 1.0.0</p>\n")
        self.write("release-candidates/demo/1.0.0/notes.md", "candidate 1.0.0\n")
        self.write("docs/TEAM.md", "team\n")
        self.write("docs/guarded/rule.md", "rule\n")
        self.write("data/source-manifest.json", "{}\n")
        for path in ("tests/test_release_gate.py", "scripts/validate-release.py",
                     "scripts/sync-dashboard.py"):
            self.write(path, "CHECK = 1\n")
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

        self.assertEqual(
            whole["iteration"]["counts"],
            {"files": 2, "inserted_lines": 4, "deleted_lines": 0},
        )
        self.assertEqual(whole["pull_request"]["counts"], whole["iteration"]["counts"])

        latest = run_classifier(self.root, "--base", "main", "--head", "work", "--since", reviewed)
        self.assertEqual(latest["since"], reviewed)
        self.assertEqual(latest["pull_request"]["range"], f"{self.main_commit}..{head}")
        self.assertEqual(latest["iteration"]["range"], f"{reviewed}..{head}")
        self.assertEqual(
            latest["iteration"]["paths"],
            [{"status": "M", "path": "docs/note.md", "level": "records"}],
        )
        self.assertEqual(
            latest["iteration"]["counts"],
            {"files": 1, "inserted_lines": 2, "deleted_lines": 1},
        )
        self.assertEqual(
            latest["pull_request"]["counts"],
            {"files": 2, "inserted_lines": 4, "deleted_lines": 0},
        )
        self.assertEqual(latest["iteration"]["level"], "records")
        self.assertEqual(latest["iteration"]["reviewer"]["model"], "sonnet")
        self.assertEqual(latest["iteration"]["reviewer"]["reads"], "iteration-diff")
        self.assertEqual(latest["iteration"]["reviewer"]["read_range"], f"{reviewed}..{head}")
        self.assertEqual([check["id"] for check in latest["iteration"]["checks"]], ALWAYS_SELECTED)
        self.assertEqual(len(latest["pull_request"]["paths"]), 2)
        self.assertTrue(latest["pull_request"]["governed"])

    def test_each_path_group_follows_the_codeowners_file_at_the_head(self):
        self.write(".github/CODEOWNERS", FIXTURE_CODE_OWNERS + "/scripts/gate.py @fixture-owner\n")
        self.write("index.html", "<p>hub</p>\n")
        self.write("docs/hub/notes.md", "notes\n")
        self.write("docs/guarded/rule.md", "rule\nchanged\n")
        self.write("scripts/gate.py", "GATE = 1\n")
        self.write("scripts/tool.py", "TOOL = 1\n")
        # 这个 path 在 synthetic 仓库的 CODEOWNERS 之外
        self.write("scripts/validate-release.py", "VALIDATE = 1\n")
        self.commit("Synthetic change in every path group")

        result = run_classifier(self.root, "--base", "main", "--head", "work")
        self.assertEqual(
            result["pull_request"]["paths"],
            [{"status": "M", "path": ".github/CODEOWNERS", "group": "owner-reviewed"},
             {"status": "M", "path": "docs/guarded/rule.md", "group": "owner-reviewed"},
             {"status": "A", "path": "docs/hub/notes.md", "group": "routine-hub"},
             {"status": "A", "path": "index.html", "group": "routine-hub"},
             {"status": "A", "path": "scripts/gate.py", "group": "owner-reviewed"},
             {"status": "A", "path": "scripts/tool.py", "group": "governed"},
             {"status": "M", "path": "scripts/validate-release.py", "group": "governed"}],
        )
        self.assertTrue(result["pull_request"]["governed"])
        self.assertEqual(
            result["pull_request"]["owner_reviewed_paths"],
            [".github/CODEOWNERS", "docs/guarded/rule.md", "scripts/gate.py"],
        )
        self.assertEqual(result["pull_request"]["published_bytes_changed"], [])
        self.assertEqual(result["iteration"]["level"], "owner-reviewed")

    def test_a_pattern_that_the_pull_request_removes_keeps_its_paths_owner_reviewed(self):
        self.write(".github/CODEOWNERS", "/.github/CODEOWNERS @fixture-owner\n")
        self.write("docs/guarded/rule.md", "rule\nchanged\n")
        self.commit("Synthetic removal of a pattern")

        result = run_classifier(self.root, "--base", "main", "--head", "work")
        self.assertEqual(
            result["pull_request"]["owner_reviewed_paths"],
            [".github/CODEOWNERS", "docs/guarded/rule.md"],
        )
        self.assertEqual(result["iteration"]["level"], "owner-reviewed")

    def test_a_pull_request_inside_the_routine_hub_group_is_not_governed(self):
        self.write("README.md", "fixture\nwith a line\n")
        self.write("docs/hub/notes.md", "notes\n")
        self.commit("Synthetic routine-hub change")

        result = run_classifier(self.root, "--base", "main", "--head", "work")
        self.assertEqual(
            result["pull_request"]["paths"],
            [{"status": "M", "path": "README.md", "group": "routine-hub"},
             {"status": "A", "path": "docs/hub/notes.md", "group": "routine-hub"}],
        )
        self.assertFalse(result["pull_request"]["governed"])
        self.assertEqual(result["pull_request"]["owner_reviewed_paths"], [])
        self.assertEqual(result["iteration"]["level"], "records")

    def test_each_level_sets_what_the_reviewer_reads_and_traces(self):
        self.write("docs/note.md", "one\n")
        records = self.commit("Synthetic record")
        self.write("scripts/tool.py", "TOOL = 1\n")
        tools = self.commit("Synthetic tool")
        self.write("data/source-manifest.json", '{"projects": []}\n')
        publication = self.commit("Synthetic dashboard data")
        self.write("docs/guarded/rule.md", "rule\nchanged\n")
        owner_reviewed = self.commit("Synthetic guarded document")

        def review(head, since):
            result = run_classifier(
                self.root, "--base", "main", "--head", head, "--since", since)
            reviewer = result["iteration"]["reviewer"]
            return (
                result["iteration"]["level"],
                reviewer["reads"],
                reviewer["read_range"],
                [entry["claim"] for entry in reviewer["traces"]],
                reviewer["owner_review_required"],
            )

        tool_claims = ["document-statements", "tool-behaviour", "check-results"]
        publication_claims = tool_claims + ["build-identity", "record-agreement"]
        self.assertEqual(
            review(records, self.main_commit),
            ("records", "iteration-diff", f"{self.main_commit}..{records}",
             ["document-statements"], False),
        )
        self.assertEqual(
            review(tools, records),
            ("tools", "iteration-diff", f"{records}..{tools}", tool_claims, False),
        )
        self.assertEqual(
            review(publication, tools),
            ("publication", "whole-diff", f"{self.main_commit}..{publication}",
             publication_claims, False),
        )
        self.assertEqual(
            review(owner_reviewed, publication),
            ("owner-reviewed", "whole-diff", f"{self.main_commit}..{owner_reviewed}",
             publication_claims + ["human-evidence"], True),
        )
        # 没有 --since 时，iteration 是整个 pull request，level 选取其中最高的
        whole = run_classifier(self.root, "--base", "main", "--head", publication)
        self.assertEqual(whole["iteration"]["level"], "publication")
        self.assertEqual(
            [entry["level"] for entry in whole["iteration"]["paths"]],
            ["publication", "records", "tools"],
        )

    def test_a_new_version_folder_is_a_new_publication(self):
        self.write("development/demo/0.2.0/index.html", "<p>demo 0.2.0</p>\n")
        self.write("data/source-manifest.json", '{"projects": ["demo 0.2.0"]}\n')
        self.commit("Synthetic publication")

        result = run_classifier(self.root, "--base", "main", "--head", "work")
        self.assertEqual(result["pull_request"]["new_publications"], ["development/demo/0.2.0/"])
        self.assertEqual(result["pull_request"]["published_bytes_changed"], [])
        self.assertEqual(result["iteration"]["level"], "publication")
        self.assertEqual(
            [check["id"] for check in result["iteration"]["checks"]],
            ALWAYS_SELECTED + ["hub-browser", "publication:development/demo/0.2.0/"],
        )

    def test_changes_inside_an_existing_version_folder_are_published_bytes_changed(self):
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

    def test_changes_under_the_release_and_study_folders_are_published_bytes_changed(self):
        self.git("rm", "design-studies/board-2026-12-03/board.html")
        self.write("releases/demo/1.0.0/build/index.html", "<p>demo 1.0.0 edited</p>\n")
        self.git("rm", "release-candidates/demo/1.0.0/notes.md")
        self.write("release-candidates/demo/1.1.0/notes.md", "candidate 1.1.0\n")
        self.write("design-studies/board-2026-12-16/board.html", "<p>new board</p>\n")
        self.commit("Synthetic changes under the release and study folders")

        result = run_classifier(self.root, "--base", "main", "--head", "work")
        self.assertEqual(
            result["pull_request"]["published_bytes_changed"],
            [{"status": "D", "path": "design-studies/board-2026-12-03/board.html"},
             {"status": "D", "path": "release-candidates/demo/1.0.0/notes.md"},
             {"status": "M", "path": "releases/demo/1.0.0/build/index.html"}],
        )
        self.assertEqual(
            result["pull_request"]["new_publications"], ["release-candidates/demo/1.1.0/"])
        self.assertEqual(result["iteration"]["level"], "owner-reviewed")

    def test_a_version_that_the_base_published_after_the_branch_started_already_exists(self):
        self.write("development/demo/0.2.0/extra.json", "{}\n")
        self.commit("Synthetic file for a version of the base")
        self.git("checkout", "main")
        self.write("development/demo/0.2.0/index.html", "<p>demo 0.2.0</p>\n")
        self.commit("Synthetic publication on main")

        result = run_classifier(self.root, "--base", "main", "--head", "work")
        self.assertEqual(result["merge_base"], self.main_commit)
        self.assertEqual(
            result["pull_request"]["published_bytes_changed"],
            [{"status": "A", "path": "development/demo/0.2.0/extra.json"}],
        )
        self.assertEqual(result["pull_request"]["new_publications"], [])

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
        self.assertEqual(checks["markdown-links"]["paths"], ["docs/note.md"])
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

    def start_game_branch(self):
        # game branch 与 main 没有共同的 commit，带有游戏自己的 index.html 与 workflow，
        # 没有 CODEOWNERS、dashboard 的数据文件和 main 的检查脚本
        self.git("checkout", "--orphan", "the-game")
        self.git("rm", "-r", "-f", ".")
        self.write("README.md", "game\n")
        self.write("index.html", "<p>game</p>\n")
        self.write(".github/workflows/game.yml", "name: game\n")
        self.write("scripts/pack.py", "PACK = 1\n")
        self.commit("Synthetic game branch")
        self.git("checkout", "-b", "fix/game")

    def test_a_pull_request_to_a_game_branch_is_classified_without_the_files_of_main(self):
        self.start_game_branch()
        self.write("README.md", "game\nwith a line\n")
        self.write("index.html", "<p>game, repaired</p>\n")
        self.write(".github/workflows/game.yml", "name: game check\n")
        self.write("scripts/pack.py", "PACK = 2\n")
        self.commit("Synthetic repair of the game")

        result = run_classifier(self.root, "--base", "the-game", "--head", "fix/game")
        self.assertEqual(result["trees"], {"code_owners": [], "holds_display": False})
        self.assertEqual(
            result["pull_request"]["paths"],
            [{"status": "M", "path": ".github/workflows/game.yml", "group": "governed"},
             {"status": "M", "path": "README.md", "group": "governed"},
             {"status": "M", "path": "index.html", "group": "governed"},
             {"status": "M", "path": "scripts/pack.py", "group": "governed"}],
        )
        self.assertTrue(result["pull_request"]["governed"])
        self.assertEqual(result["pull_request"]["owner_reviewed_paths"], [])
        self.assertEqual(
            [entry["level"] for entry in result["iteration"]["paths"]],
            ["tools", "records", "tools", "tools"],
        )
        self.assertEqual(result["iteration"]["level"], "tools")
        checks = {check["id"]: check for check in result["iteration"]["checks"]}
        self.assertEqual(list(checks), ["markdown-links", "game-checks"])
        self.assertEqual(checks["game-checks"]["kind"], "procedure")
        self.assertEqual(
            checks["game-checks"]["paths"],
            [".github/workflows/game.yml", "README.md", "index.html", "scripts/pack.py"],
        )

    def test_a_codeowners_file_that_the_pull_request_adds_or_removes_is_read_from_its_tree(self):
        self.start_game_branch()
        self.write("docs/guarded/rule.md", "rule\n")
        self.write(".github/CODEOWNERS", FIXTURE_CODE_OWNERS)
        with_owners = self.commit("Synthetic CODEOWNERS on the game branch")
        added = run_classifier(self.root, "--base", "the-game", "--head", "fix/game")
        self.assertEqual(added["trees"]["code_owners"], ["head"])
        self.assertEqual(
            added["pull_request"]["owner_reviewed_paths"],
            [".github/CODEOWNERS", "docs/guarded/rule.md"],
        )

        self.git("rm", ".github/CODEOWNERS")
        self.write("docs/guarded/rule.md", "rule\nchanged\n")
        self.commit("Synthetic removal of CODEOWNERS")
        removed = run_classifier(self.root, "--base", with_owners, "--head", "fix/game")
        self.assertEqual(removed["trees"]["code_owners"], ["base"])
        self.assertEqual(
            removed["pull_request"]["owner_reviewed_paths"],
            [".github/CODEOWNERS", "docs/guarded/rule.md"],
        )
        self.assertEqual(removed["iteration"]["level"], "owner-reviewed")

    def test_a_check_stays_selected_when_the_pull_request_deletes_its_script(self):
        self.git("rm", "tests/test_release_gate.py", "scripts/validate-release.py",
                 "scripts/sync-dashboard.py")
        self.commit("Synthetic removal of the check scripts")
        result = run_classifier(self.root, "--base", "main", "--head", "work")
        self.assertEqual(result["trees"], {"code_owners": ["base", "head"], "holds_display": True})
        self.assertEqual(
            [check["id"] for check in result["iteration"]["checks"]],
            ALWAYS_SELECTED + ["python-unit-tests"],
        )


if __name__ == "__main__":
    unittest.main()
