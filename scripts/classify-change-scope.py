import argparse
from dataclasses import dataclass
import json
from pathlib import PurePosixPath
import shlex
import subprocess

from codeowners import CodeOwners

# routine-hub 组的九个 pattern，与 docs/RELEASE-POLICY.md 的 "Narrow routine-hub robot approval" 一节相同
ROUTINE_HUB_FILES = (
    "index.html",
    "app.js",
    "styles.css",
    "data/hub-presentation.json",
    "README.md",
    "docs/PUBLISHING.md",
)
ROUTINE_HUB_FOLDERS = ("assets/hub/", "tests/hub/", "docs/hub/")

# owner-reviewed 的 path 由这个文件的 pattern 决定，pattern 的匹配交给 codeowners library
CODE_OWNERS_PATH = ".github/CODEOWNERS"

# main 的检查脚本。四个较早的 game branch 不带有它们，那里的检查来自游戏的 handover
RELEASE_GATE_TESTS = "tests/test_release_gate.py"
VALIDATE_RELEASE_SCRIPT = "scripts/validate-release.py"
SYNC_DASHBOARD_SCRIPT = "scripts/sync-dashboard.py"
MAIN_CHECK_SCRIPTS = (RELEASE_GATE_TESTS, VALIDATE_RELEASE_SCRIPT, SYNC_DASHBOARD_SCRIPT)

# 带有这个数据文件的 tree 带有公开展示的 dashboard。
# 在其他 tree 中，根目录的 index.html 与 README.md 属于游戏自己
DISPLAY_FILE = "data/source-manifest.json"

# 已经公开的目录，以及其中一个 packet 的路径由几段组成
# 例如 development/<game-id>/<version>/ 是三段，design-studies/<packet>/ 是两段
PUBLISHED_PACKET_DEPTHS = {
    "development": 3,
    "releases": 3,
    "release-candidates": 3,
    "design-studies": 2,
}
# packet 是一个 version folder 的三个目录
VERSIONED_FOLDERS = ("development/", "releases/", "release-candidates/")

DASHBOARD_FILES = ("index.html", "app.js", "styles.css")
DASHBOARD_FOLDERS = ("assets/hub/", "tests/hub/")
# app.js 与 tests/hub/browser.mjs 读取的四个数据文件
DASHBOARD_DATA_FILES = (
    "data/tasks.json",
    "data/source-manifest.json",
    "data/releases.json",
    "data/hub-presentation.json",
)
# CLAUDE.md 的 "Running things here" 一节给出的 Playwright 安装位置
PLAYWRIGHT_MODULE = "/opt/node-tools/node_modules/playwright"
PUBLICATION_FOLDERS = ("development/", "design-studies/", "projects/", "data/")
TOOL_FILES = (".gitignore",)
# agent 的规则文件在任何目录之下都属于 tools，按文件名匹配
TOOL_FILE_NAMES = ("CLAUDE.md", "AGENTS.md")
TOOL_FOLDERS = ("scripts/", "templates/", ".claude/", "tests/")

GAME_STARTER_FOLDER = "templates/game-starter/"
SCAFFOLD_SCRIPTS = (
    "scripts/new-game.sh",
    "scripts/export-development.sh",
    "scripts/write-build-manifest.py",
)
PYTHON_TEST_FOLDERS = ("scripts/", "tests/")

# 按审查深度从低到高排列
LEVELS = ("records", "tools", "publication", "owner-reviewed")

OWNER_REVIEW_STATEMENT = (
    "The owner's own review is required. An agent review cannot stand in for it."
)

# reviewer 追踪的 claim：每一条写明 claim 出自哪里，以及使用什么证据核对
CLAIMS = {
    "document-statements": (
        "each path, commit id, version, count, date and evidence class that a changed "
        "document states, traced to the committed files at the head commit"
    ),
    "tool-behaviour": (
        "each behaviour that a document or the pull request text states for a changed "
        "script, template, agent or skill, traced by running it or by reading the lines "
        "that perform it"
    ),
    "check-results": (
        "each check result that the pull request text states, traced by running that "
        "check on the head commit"
    ),
    "build-identity": (
        "each file hash, version and source commit that a build manifest or a record "
        "states for a publication, traced to the published bytes and to the source commit"
    ),
    "record-agreement": (
        "the version and source commit of a publication in the task card, the TODO, the "
        "dashboard data and the handover, traced to the build manifest"
    ),
    "human-evidence": (
        "each participant, session result, approval and date, traced to a record that "
        "a person wrote"
    ),
}

# model 与 effort 的值 "inherit" 表示 reviewer 使用当前 session 的 model 与 effort
# reads 的值 "iteration-diff" 表示 reviewer 阅读 iteration.range 的 diff，
# "whole-diff" 表示 reviewer 阅读 pull_request.range 的 diff
# traces 列出这个 level 追踪的 claim，每一项是 CLAIMS 的 key
REVIEWER_SETTINGS = {
    "records": {
        "model": "sonnet",
        "effort": "low",
        "reads": "iteration-diff",
        "traces": ("document-statements",),
        "owner_review_required": False,
    },
    "tools": {
        "model": "inherit",
        "effort": "inherit",
        "reads": "iteration-diff",
        "traces": ("document-statements", "tool-behaviour", "check-results"),
        "owner_review_required": False,
    },
    "publication": {
        "model": "inherit",
        "effort": "inherit",
        "reads": "whole-diff",
        "traces": (
            "document-statements",
            "tool-behaviour",
            "check-results",
            "build-identity",
            "record-agreement",
        ),
        "owner_review_required": False,
    },
    "owner-reviewed": {
        "model": "inherit",
        "effort": "inherit",
        "reads": "whole-diff",
        "traces": tuple(CLAIMS),
        "owner_review_required": True,
        "statement": OWNER_REVIEW_STATEMENT,
    },
}


@dataclass(frozen=True)
class TreeFacts:
    # base 与 head 两个 tree 带有什么。base 或 head 之一带有一个文件，就算带有它：
    # pull request 新增的文件只在 head 上，它删除的文件只在 base 上
    code_owners: dict  # {"base" 或 "head": CodeOwners}，只列出带有 CODEOWNERS 的 tree
    check_scripts: frozenset  # MAIN_CHECK_SCRIPTS 中带有的那些
    holds_display: bool


def matches_owner_reviewed(path, trees):
    # path 匹配任何一个 CODEOWNERS 的 pattern 就需要 owner 本人审查
    return any(owners.of(path) for owners in trees.code_owners.values())


def path_group(path, trees):
    if matches_owner_reviewed(path, trees):
        return "owner-reviewed"
    if trees.holds_display and (
        path in ROUTINE_HUB_FILES or path.startswith(ROUTINE_HUB_FOLDERS)
    ):
        return "routine-hub"
    return "governed"


def published_packet_of(path):
    # 返回 path 所属的已公开 packet（以 "/" 结尾）；path 不在任何 packet 之内时返回 None
    segments = path.split("/")
    depth = PUBLISHED_PACKET_DEPTHS.get(segments[0])
    if depth is None or len(segments) <= depth:
        return None
    return "/".join(segments[:depth]) + "/"


def published_packets_of(paths):
    packets = {published_packet_of(path) for path in paths}
    packets.discard(None)
    return packets


def count_changes(changes, line_counts):
    # line_counts: {path: (inserted_lines, deleted_lines)}，与 changes 属于同一个范围
    return {
        "files": len(changes),
        "inserted_lines": sum(line_counts[path][0] for _, path in changes),
        "deleted_lines": sum(line_counts[path][1] for _, path in changes),
    }


def classify_pull_request(changes, line_counts, existing_packets, trees):
    # changes: [(status, path)]，来自 merge-base..head
    # existing_packets: base 上已经存在的 packet 集合
    paths = [
        {"status": status, "path": path, "group": path_group(path, trees)}
        for status, path in changes
    ]
    published_bytes_changed = []
    new_publications = set()
    for status, path in changes:
        if path.split("/")[0] not in PUBLISHED_PACKET_DEPTHS:
            continue
        packet = published_packet_of(path)
        if status == "A":
            # 向已有 packet 添加文件改变了已公开的内容；新 version folder 中的文件属于新的 publication
            if packet in existing_packets:
                published_bytes_changed.append({"status": status, "path": path})
            elif packet is not None and path.startswith(VERSIONED_FOLDERS):
                new_publications.add(packet)
        # 被修改或删除的文件在 base 上已经存在。development/ 之下 version folder 之内的文件
        # 属于已公开的内容，另外三个目录之下的每个文件都属于已公开的内容
        elif packet is not None or not path.startswith("development/"):
            published_bytes_changed.append({"status": status, "path": path})
    return {
        "paths": paths,
        "counts": count_changes(changes, line_counts),
        "governed": any(entry["group"] != "routine-hub" for entry in paths),
        "owner_reviewed_paths": [
            entry["path"] for entry in paths if entry["group"] == "owner-reviewed"
        ],
        "published_bytes_changed": published_bytes_changed,
        "new_publications": sorted(new_publications),
    }


def is_dashboard_file(path):
    return path in DASHBOARD_FILES or path.startswith(DASHBOARD_FOLDERS)


def is_dashboard_input(path):
    # dashboard 的页面文件，以及页面加载的数据文件
    return is_dashboard_file(path) or path in DASHBOARD_DATA_FILES


def is_markdown(path):
    return path.lower().endswith(".md")


def path_level(path, trees):
    if matches_owner_reviewed(path, trees):
        return "owner-reviewed"
    if path.startswith(PUBLICATION_FOLDERS) or (trees.holds_display and is_dashboard_file(path)):
        return "publication"
    if (
        path in TOOL_FILES
        or PurePosixPath(path).name in TOOL_FILE_NAMES
        or path.startswith(TOOL_FOLDERS)
        or not is_markdown(path)
    ):
        return "tools"
    return "records"


def review_level(changes, trees):
    # 选取所有 path 中最高的 level；没有任何 path 时返回 None
    levels = [path_level(path, trees) for _, path in changes]
    if not levels:
        return None
    return max(levels, key=LEVELS.index)


def reviewer_settings(level, iteration_range, pull_request_range):
    # read_range 是 reviewer 阅读的 diff 的范围，由这个 level 的 reads 从两个范围中选出
    if level is None:
        return None
    settings = dict(REVIEWER_SETTINGS[level])
    settings["read_range"] = (
        pull_request_range if settings["reads"] == "whole-diff" else iteration_range
    )
    settings["traces"] = [
        {"claim": claim, "trace": CLAIMS[claim]} for claim in settings["traces"]
    ]
    return settings


def count_reason(count, description):
    noun = "path" if count == 1 else "paths"
    return f"{count} {noun} {description} changed in the iteration"


def hub_browser_command(head):
    # tests/hub/browser.mjs 要求 evidence 目录尚不存在，目录名包含 head commit 与运行时刻
    return (
        "mkdir -p .scratch && "
        f"HUB_EVIDENCE_DIR=.scratch/hub-evidence-{head[:12]}-$(date +%Y%m%dT%H%M%S) "
        f"PLAYWRIGHT_MODULE={PLAYWRIGHT_MODULE} "
        'CHROMIUM_PATH="$(node -e "console.log('
        f"require('{PLAYWRIGHT_MODULE}').chromium.executablePath()"
        ')")" '
        "node tests/hub/browser.mjs"
    )


def scaffold_command(head):
    # 每次运行把 clone 与 export 写入一个新目录，目录名由运行时刻与 shell 的 process id 组成
    return (
        "mkdir -p .scratch && "
        f'scaffold=".scratch/scaffold-{head[:12]}-$(date +%Y%m%dT%H%M%S)-$$" '
        '&& git clone . "$scaffold" && cd "$scaffold" '
        f"&& git checkout -b scope-review-game {head} "
        "&& scripts/new-game.sh scope-review-game "
        "&& (cd scope-review-game && npm install && npm run check) "
        "&& git add scope-review-game && git commit -m 'Scaffold scope-review-game' "
        "&& scripts/export-development.sh scope-review-game scope-review-game .scratch/export"
    )


def select_checks(changes, new_publications, base_ref, head, trees):
    # changes 是 iteration 的改动；new_publications 来自整个 pull request
    # 一个 check 是 kind "command"，带有固定的 command；或者是 kind "procedure"，带有 steps 与 paths。
    # pull request 中的 path 只出现在 paths 之中，作为数据交给 reviewer，从不进入 command
    paths = [path for _, path in changes]
    main_checks = {
        RELEASE_GATE_TESTS: {
            "id": "release-gate-tests",
            "kind": "command",
            "command": "python3 -m unittest discover -s tests -p 'test_release_gate.py'",
            "reason": "runs for every review of a branch that holds the script",
            "expect": "the last line is OK",
        },
        VALIDATE_RELEASE_SCRIPT: {
            "id": "validate-release",
            "kind": "command",
            "command": f"python3 scripts/validate-release.py --base-ref {shlex.quote(base_ref)}",
            "reason": "runs for every review of a branch that holds the script",
            "expect": "exit status 0",
        },
        SYNC_DASHBOARD_SCRIPT: {
            "id": "sync-dashboard",
            "kind": "command",
            "command": 'python3 scripts/sync-dashboard.py && test -z "$(git status --porcelain)"',
            "reason": "runs for every review of a branch that holds the script",
            "expect": "exit status 0: the generated dashboard data equals the committed data",
        },
    }
    checks = [
        check for script, check in main_checks.items() if script in trees.check_scripts
    ]
    checks.append({
        "id": "markdown-links",
        "kind": "procedure",
        "steps": [
            "Open each Markdown file in paths at the head commit.",
            "Follow every relative link in it to the path that the link names.",
        ],
        "paths": [
            path for status, path in changes if status in ("A", "M") and is_markdown(path)
        ],
        "reason": "runs for every review",
        "expect": (
            f"every relative link leads to a path that exists at {head}; "
            "a procedure with an empty paths list passes"
        ),
    })
    if not trees.check_scripts:
        checks.append({
            "id": "game-checks",
            "kind": "procedure",
            "steps": [
                "Find the handover of the game of the base branch in the table of "
                "docs/handover/README.md on origin/main.",
                "Take the newest section of that handover that gives check commands, and run "
                "each of them in the folder it names of a checkout of the head commit.",
            ],
            "paths": paths,
            "reason": "the base and the head hold none of the check scripts of main",
            "expect": "every command ends with exit status 0",
        })

    starter_paths = [path for path in paths if path.startswith(GAME_STARTER_FOLDER)]
    if starter_paths:
        checks.append({
            "id": "game-starter-check",
            "kind": "command",
            "command": "cd templates/game-starter && npm ci && npm run check",
            "reason": count_reason(len(starter_paths), "under templates/game-starter/"),
            "expect": "exit status 0",
        })

    scaffold_paths = [path for path in paths if path in SCAFFOLD_SCRIPTS]
    if scaffold_paths:
        checks.append({
            "id": "scaffold-and-export",
            "kind": "command",
            "command": scaffold_command(head),
            "reason": ", ".join(scaffold_paths) + " changed in the iteration",
            "expect": (
                "exit status 0, and .scratch/export inside the new scaffold folder holds "
                "development/scope-review-game/<version>/ and its build manifest"
            ),
        })

    python_paths = [
        path for path in paths
        if path.endswith(".py") and path.startswith(PYTHON_TEST_FOLDERS)
    ]
    # 没有 main 的检查脚本时，Python 测试属于 game-checks
    if python_paths and trees.check_scripts:
        checks.append({
            "id": "python-unit-tests",
            "kind": "command",
            "command": "python3 -m unittest discover -s tests -p 'test_*.py'",
            "reason": count_reason(len(python_paths), "of Python under scripts/ or tests/"),
            "expect": "the last line is OK",
        })

    dashboard_paths = [path for path in paths if is_dashboard_input(path)]
    if dashboard_paths and trees.holds_display:
        checks.append({
            "id": "hub-browser",
            "kind": "command",
            "command": hub_browser_command(head),
            "reason": count_reason(len(dashboard_paths), "of the dashboard or its data"),
            "expect": 'exit status 0, and the last line of the output holds "status":"pass"',
        })

    # 只有 development/ 之下的 publication 带有 build manifest，可以重新构建
    touched_packets = published_packets_of(paths)
    for publication in new_publications:
        if publication not in touched_packets or not publication.startswith("development/"):
            continue
        checks.append({
            "id": f"publication:{publication}",
            "kind": "procedure",
            "steps": [
                "Read the build manifest of the publication in paths, and rebuild the "
                "publication from the source commit that the manifest names into a new "
                "folder under .scratch/.",
                "Compare the sha256 of every published file and of every rebuilt file with "
                "the build manifest.",
                "Serve the repository root with python3 -m http.server 8120, open "
                "http://localhost:8120/ followed by the path of the publication, then start, "
                "play and restart the build.",
            ],
            "paths": [publication],
            "reason": "the pull request adds the publication in paths and the iteration changed it",
            "expect": (
                "every hash equals the build manifest, and the build starts, plays and "
                "restarts from its sub-path without a console error"
            ),
        })
    return checks


def classify_iteration(
    changes, line_counts, new_publications, trees,
    iteration_range, pull_request_range, base_ref, head,
):
    # changes: [(status, path)]，iteration 范围内属于这个 pull request 的改动
    # new_publications 来自整个 pull request
    level = review_level(changes, trees)
    return {
        "paths": [
            {"status": status, "path": path, "level": path_level(path, trees)}
            for status, path in changes
        ],
        "counts": count_changes(changes, line_counts),
        "level": level,
        "reviewer": reviewer_settings(level, iteration_range, pull_request_range),
        "checks": select_checks(changes, new_publications, base_ref, head, trees),
    }


def git(*arguments):
    completed = subprocess.run(
        ["git", *arguments], check=True, capture_output=True, text=True
    )
    return completed.stdout


def resolve_commit(ref):
    return git("rev-parse", "--verify", f"{ref}^{{commit}}").strip()


def null_separated(output):
    return [field for field in output.split("\0") if field]


def read_changes(old_commit, new_commit):
    # 加上 --no-renames 之后，每个 path 的 status 只会是 A、M、D、T 之一
    fields = null_separated(
        git("diff", "--name-status", "--no-renames", "-z", old_commit, new_commit)
    )
    return list(zip(fields[0::2], fields[1::2], strict=True))


def read_line_counts(old_commit, new_commit):
    line_counts = {}
    for record in null_separated(
        git("diff", "--numstat", "--no-renames", "-z", old_commit, new_commit)
    ):
        inserted, deleted, path = record.split("\t", 2)
        # binary 文件的两个计数都是 "-"，按照 0 行计算
        line_counts[path] = (
            0 if inserted == "-" else int(inserted),
            0 if deleted == "-" else int(deleted),
        )
    return line_counts


def read_existing_packets(commit):
    paths = null_separated(
        git("ls-tree", "-r", "--name-only", "-z", commit, "--", *PUBLISHED_PACKET_DEPTHS)
    )
    return published_packets_of(paths)


def holds_file(commit, path):
    return bool(git("ls-tree", "--full-tree", "--name-only", commit, "--", path))


def read_tree_facts(base, head):
    commits = {"base": base, "head": head}
    return TreeFacts(
        code_owners={
            name: CodeOwners(git("show", f"{commit}:{CODE_OWNERS_PATH}"))
            for name, commit in commits.items()
            if holds_file(commit, CODE_OWNERS_PATH)
        },
        check_scripts=frozenset(
            script for script in MAIN_CHECK_SCRIPTS
            if any(holds_file(commit, script) for commit in commits.values())
        ),
        holds_display=any(holds_file(commit, DISPLAY_FILE) for commit in commits.values()),
    )


def main():
    parser = argparse.ArgumentParser(
        description="Classify the changed paths of a pull request and of its latest iteration."
    )
    parser.add_argument("--base", default="origin/main", help="the ref the pull request targets")
    parser.add_argument("--head", default="HEAD", help="the head of the pull request")
    parser.add_argument("--since", help="the commit of the last review")
    arguments = parser.parse_args()

    head = resolve_commit(arguments.head)
    base = resolve_commit(arguments.base)
    merge_base = git("merge-base", base, head).strip()
    trees = read_tree_facts(base, head)
    pull_request_changes = read_changes(merge_base, head)
    pull_request = classify_pull_request(
        pull_request_changes,
        read_line_counts(merge_base, head),
        # base 在 merge-base 之后公开的 packet 同样已经存在
        read_existing_packets(merge_base) | read_existing_packets(base),
        trees,
    )

    if arguments.since is None:
        since = None
        diff_from = merge_base
        iteration_changes = pull_request_changes
    else:
        since = resolve_commit(arguments.since)
        git("merge-base", "--is-ancestor", since, head)
        diff_from = since
        # iteration 保留 since..head 中属于这个 pull request 的 path：
        # 在 head 上属于它的，以及在 since 上属于它、之后被删除或恢复为 base 状态的。
        # 合并 base 时带入的、只有 base 修改过的 path 不在这两个集合之内
        since_merge_base = git("merge-base", base, since).strip()
        pull_request_paths = {path for _, path in pull_request_changes} | {
            path for _, path in read_changes(since_merge_base, since)
        }
        iteration_changes = [
            (status, path)
            for status, path in read_changes(since, head)
            if path in pull_request_paths
        ]

    pull_request_range = f"{merge_base}..{head}"
    iteration_range = f"{diff_from}..{head}"
    iteration = classify_iteration(
        iteration_changes,
        read_line_counts(diff_from, head),
        pull_request["new_publications"],
        trees,
        iteration_range,
        pull_request_range,
        arguments.base,
        head,
    )
    result = {
        "base": arguments.base,
        "head": head,
        "merge_base": merge_base,
        "since": since,
        "trees": {
            "code_owners": list(trees.code_owners),
            "holds_display": trees.holds_display,
        },
        "pull_request": {"range": pull_request_range, **pull_request},
        "iteration": {"range": iteration_range, **iteration},
    }
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
