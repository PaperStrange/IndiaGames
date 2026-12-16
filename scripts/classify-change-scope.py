import argparse
import json
import subprocess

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

# 与 .github/CODEOWNERS 的 pattern 逐条相同；以 "/" 结尾的条目代表整个目录
OWNER_REVIEWED_PATTERNS = (
    "/.github/CODEOWNERS",
    "/.github/workflows/",
    "/scripts/validate-release.py",
    "/scripts/publish-releases.py",
    "/tests/test_release_gate.py",
    "/docs/RELEASE-POLICY.md",
    "/templates/release-candidate/",
    "/data/releases.json",
    "/releases/",
    "/release-candidates/",
)

# 已经公开的目录，以及其中一个 packet 的路径由几段组成
# 例如 development/<game-id>/<version>/ 是三段，design-studies/<packet>/ 是两段
PUBLISHED_PACKET_DEPTHS = {
    "development": 3,
    "releases": 3,
    "release-candidates": 3,
    "design-studies": 2,
}

DASHBOARD_FILES = ("index.html", "app.js", "styles.css")
DASHBOARD_FOLDERS = ("assets/hub/", "tests/hub/")
PUBLICATION_FOLDERS = ("development/", "design-studies/", "projects/", "data/")
TOOL_FILES = ("CLAUDE.md", "AGENTS.md", ".gitignore")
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

# "inherit" 表示 reviewer 使用当前 session 的 model 与 effort
REVIEWER_SETTINGS = {
    "records": {"model": "sonnet", "effort": "low", "owner_review_required": False},
    "tools": {"model": "inherit", "effort": "inherit", "owner_review_required": False},
    "publication": {"model": "inherit", "effort": "inherit", "owner_review_required": False},
    "owner-reviewed": {
        "model": "inherit",
        "effort": "inherit",
        "owner_review_required": True,
        "statement": OWNER_REVIEW_STATEMENT,
    },
}


def matches_owner_reviewed(path):
    for pattern in OWNER_REVIEWED_PATTERNS:
        target = pattern.removeprefix("/")
        if pattern.endswith("/"):
            if path.startswith(target):
                return True
        elif path == target:
            return True
    return False


def path_group(path):
    if matches_owner_reviewed(path):
        return "owner-reviewed"
    if path in ROUTINE_HUB_FILES or path.startswith(ROUTINE_HUB_FOLDERS):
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


def classify_pull_request(changes, existing_packets):
    # changes: [(status, path)]，来自 merge-base..head
    # existing_packets: merge-base 上已经存在的 packet 集合
    paths = [
        {"status": status, "path": path, "group": path_group(path)}
        for status, path in changes
    ]
    published_bytes_changed = []
    new_publications = set()
    for status, path in changes:
        if path.split("/")[0] not in PUBLISHED_PACKET_DEPTHS:
            continue
        packet = published_packet_of(path)
        # 修改或删除已公开的文件、向已有 packet 添加文件，都改变了已公开的内容
        if status != "A" or packet in existing_packets:
            published_bytes_changed.append({"status": status, "path": path})
        elif packet is not None and path.startswith("development/"):
            new_publications.add(packet)
    return {
        "paths": paths,
        "governed": any(entry["group"] != "routine-hub" for entry in paths),
        "owner_reviewed_paths": [
            entry["path"] for entry in paths if entry["group"] == "owner-reviewed"
        ],
        "published_bytes_changed": published_bytes_changed,
        "new_publications": sorted(new_publications),
    }


def is_dashboard_file(path):
    return path in DASHBOARD_FILES or path.startswith(DASHBOARD_FOLDERS)


def is_markdown(path):
    return path.lower().endswith(".md")


def path_level(path):
    if matches_owner_reviewed(path):
        return "owner-reviewed"
    if path.startswith(PUBLICATION_FOLDERS) or is_dashboard_file(path):
        return "publication"
    if path in TOOL_FILES or path.startswith(TOOL_FOLDERS) or not is_markdown(path):
        return "tools"
    return "records"


def review_level(changes):
    # 取所有 path 中最高的 level；没有任何 path 时返回 None
    levels = [path_level(path) for _, path in changes]
    if not levels:
        return None
    return max(levels, key=LEVELS.index)


def reviewer_settings(level):
    if level is None:
        return None
    return dict(REVIEWER_SETTINGS[level])


def count_reason(count, description):
    noun = "path" if count == 1 else "paths"
    return f"{count} {noun} {description} changed in the iteration"


def select_checks(changes, new_publications, base_ref, diff_from, head):
    # diff_from..head 是 iteration 的范围；new_publications 来自整个 pull request
    paths = [path for _, path in changes]
    checks = [
        {
            "id": "release-gate-tests",
            "command": "python3 -m unittest discover -s tests -p 'test_release_gate.py'",
            "reason": "runs for every review",
            "expect": "the last line is OK",
        },
        {
            "id": "validate-release",
            "command": f"python3 scripts/validate-release.py --base-ref {base_ref}",
            "reason": "runs for every review",
            "expect": "exit status 0",
        },
        {
            "id": "sync-dashboard",
            "command": 'python3 scripts/sync-dashboard.py && test -z "$(git status --porcelain)"',
            "reason": "runs for every review",
            "expect": "exit status 0: the generated dashboard data equals the committed data",
        },
        {
            "id": "markdown-links",
            "command": (
                "git diff --name-only --no-renames --diff-filter=AM "
                f"{diff_from} {head} -- '*.md'"
            ),
            "reason": "runs for every review",
            "expect": (
                "every relative link in each listed file leads to a path "
                f"that exists at {head}; a list without entries passes"
            ),
        },
    ]

    starter_paths = [path for path in paths if path.startswith(GAME_STARTER_FOLDER)]
    if starter_paths:
        checks.append({
            "id": "game-starter-check",
            "command": "cd templates/game-starter && npm ci && npm run check",
            "reason": count_reason(len(starter_paths), "under templates/game-starter/"),
            "expect": "exit status 0",
        })

    scaffold_paths = [path for path in paths if path in SCAFFOLD_SCRIPTS]
    if scaffold_paths:
        checks.append({
            "id": "scaffold-and-export",
            "command": (
                f"git clone . .scratch/scaffold-{head[:12]} && cd .scratch/scaffold-{head[:12]} "
                f"&& git checkout -b scope-review-game {head} "
                "&& scripts/new-game.sh scope-review-game "
                "&& (cd scope-review-game && npm install && npm run check) "
                "&& git add scope-review-game && git commit -m 'Scaffold scope-review-game' "
                "&& scripts/export-development.sh scope-review-game scope-review-game "
                f"../scaffold-export-{head[:12]}"
            ),
            "reason": ", ".join(scaffold_paths) + " changed in the iteration",
            "expect": (
                "exit status 0, and the export folder holds "
                "development/scope-review-game/<version>/ and its build manifest"
            ),
        })

    python_paths = [
        path for path in paths
        if path.endswith(".py") and path.startswith(PYTHON_TEST_FOLDERS)
    ]
    if python_paths:
        checks.append({
            "id": "python-unit-tests",
            "command": "python3 -m unittest discover -s tests -p 'test_*.py'",
            "reason": count_reason(len(python_paths), "of Python under scripts/ or tests/"),
            "expect": "the last line is OK",
        })

    dashboard_paths = [path for path in paths if is_dashboard_file(path)]
    if dashboard_paths:
        checks.append({
            "id": "hub-browser",
            "command": "node tests/hub/browser.mjs",
            "reason": count_reason(len(dashboard_paths), "of the dashboard"),
            "expect": "exit status 0",
        })

    touched_packets = published_packets_of(paths)
    for publication in new_publications:
        if publication not in touched_packets:
            continue
        checks.append({
            "id": f"publication:{publication}",
            "command": (
                f"rebuild {publication} from the source commit that its build manifest names "
                "into a new folder under .scratch/, compare the sha256 of every file with the "
                "build manifest, then serve the repository root with "
                f"`python3 -m http.server 8120` and play http://localhost:8120/{publication}"
            ),
            "reason": f"the pull request adds {publication} and the iteration changed it",
            "expect": (
                "every hash equals the build manifest, and the build starts, plays and "
                "restarts from its sub-path without a console error"
            ),
        })
    return checks


def classify_iteration(changes, line_counts, new_publications, base_ref, diff_from, head):
    # changes: [(status, path)]，来自 diff_from..head
    # line_counts: {path: (inserted_lines, deleted_lines)}
    level = review_level(changes)
    return {
        "paths": [
            {"status": status, "path": path, "level": path_level(path)}
            for status, path in changes
        ],
        "counts": {
            "files": len(changes),
            "inserted_lines": sum(line_counts[path][0] for _, path in changes),
            "deleted_lines": sum(line_counts[path][1] for _, path in changes),
        },
        "level": level,
        "reviewer": reviewer_settings(level),
        "checks": select_checks(changes, new_publications, base_ref, diff_from, head),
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
    # --no-renames 使每个 path 的 status 只会是 A、M、D、T 之一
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
        # binary 文件的两个计数都是 "-"，按 0 行计算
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


def main():
    parser = argparse.ArgumentParser(
        description="Classify the changed paths of a pull request and of its latest iteration."
    )
    parser.add_argument("--base", default="origin/main", help="the ref the pull request targets")
    parser.add_argument("--head", default="HEAD", help="the head of the pull request")
    parser.add_argument("--since", help="the commit of the last review")
    arguments = parser.parse_args()

    head = resolve_commit(arguments.head)
    merge_base = git("merge-base", arguments.base, head).strip()
    pull_request_changes = read_changes(merge_base, head)
    pull_request = classify_pull_request(
        pull_request_changes, read_existing_packets(merge_base)
    )

    if arguments.since is None:
        since = None
        diff_from = merge_base
        iteration_changes = pull_request_changes
    else:
        since = resolve_commit(arguments.since)
        git("merge-base", "--is-ancestor", since, head)
        diff_from = since
        # 把 base 合并进来时，since..head 会带上 base 自己的改动；
        # iteration 只保留属于这个 pull request 的 path
        pull_request_paths = {path for _, path in pull_request_changes}
        iteration_changes = [
            (status, path)
            for status, path in read_changes(since, head)
            if path in pull_request_paths
        ]

    iteration = classify_iteration(
        iteration_changes,
        read_line_counts(diff_from, head),
        pull_request["new_publications"],
        arguments.base,
        diff_from,
        head,
    )
    result = {
        "base": arguments.base,
        "head": head,
        "merge_base": merge_base,
        "since": since,
        "pull_request": {"range": f"{merge_base}..{head}", **pull_request},
        "iteration": {"range": f"{diff_from}..{head}", **iteration},
    }
    print(json.dumps(result, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
