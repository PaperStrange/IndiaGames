"""Read-only link and task audit for the prospective state-board publication.

Run only after coordinator integration is complete. No network requests and no
repository writes. Source/copy inventory identity is reviewed separately.
"""
import argparse
import datetime
import hashlib
import html
import json
import pathlib
import re
import subprocess
import urllib.parse
from html.parser import HTMLParser

ROOT = pathlib.Path('/workspace/IndiaGames')
BASE = '2f6a8ef75c1c807e3f75e8b865a3286d8e7fbe04'
PRIVATE = pathlib.Path('/workspace/visual-identity-bell-2026-12-03')
EXPECTED = {'SH-31': 'memorable', 'KF-38': 'vivid', 'TB-30': 'bell', 'TN-19': 'notebook'}
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output', type=pathlib.Path, default=PRIVATE / 'LINK-QA.json')
args = parser.parse_args()


def git(*cmd):
    return subprocess.check_output(['git', *cmd], cwd=ROOT)


def remove_markdown_code(text, inline=True):
    """Ignore fenced and inline code: an example URL is not a rendered link."""
    result = []
    fence = None
    for line in text.splitlines():
        marker = re.match(r'^\s{0,3}(`{3,}|~{3,})', line)
        if marker:
            run = marker.group(1)
            if fence is None:
                fence = (run[0], len(run))
                result.append('')
                continue
            if run[0] == fence[0] and len(run) >= fence[1]:
                fence = None
                result.append('')
                continue
        if fence is not None:
            result.append('')
            continue
        result.append(re.sub(r'(`+).*?\1', '', line) if inline else line)
    return '\n'.join(result)


class Links(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.ids = set()
        self.duplicates = []
        self.code_depth = 0

    def handle_starttag(self, tag, attrs):
        if tag in {'pre', 'code'}:
            self.code_depth += 1
        if self.code_depth:
            return
        values = dict(attrs)
        if values.get('id'):
            if values['id'] in self.ids:
                self.duplicates.append(values['id'])
            self.ids.add(values['id'])
        for key in ('href', 'src'):
            if values.get(key) is not None:
                self.links.append(values[key])

    def handle_endtag(self, tag):
        if tag in {'pre', 'code'} and self.code_depth:
            self.code_depth -= 1


def strings(value):
    if isinstance(value, str):
        yield value
    elif isinstance(value, list):
        for item in value:
            yield from strings(item)
    elif isinstance(value, dict):
        for item in value.values():
            yield from strings(item)


# Include untracked/prospective files as well as committed changes.
changed = git('diff', '--name-only', BASE, '--').decode().splitlines()
changed += git('ls-files', '--others', '--exclude-standard').decode().splitlines()
paths = set()
for prefix in ('docs/distinct-worlds-2026-12-03', 'design-studies/visual-identity-2026-12-03'):
    paths.update((ROOT / prefix).rglob('*'))
paths.update((ROOT / 'docs/handover').glob('*.md'))
paths.update((ROOT / 'docs/games').glob('*/TODO.md'))
paths.update(ROOT / name for name in changed)
paths.update(ROOT / name for name in ('index.html', 'data/tasks.json', 'data/source-manifest.json', 'data/releases.json'))
files = sorted(path for path in paths if path.is_file() and path.suffix.lower() in {'.md', '.html', '.json'})

current_tasks = json.loads((ROOT / 'data/tasks.json').read_text())['tasks']
baseline_tasks = json.loads(git('show', BASE + ':data/tasks.json'))['tasks']
taskids = {task['id'] for task in current_tasks}
index = Links()
index.feed((ROOT / 'index.html').read_text())
checks = []
skips = []
issues = []
gitcache = {}
htmlcache = {}


def git_object(ref, path):
    spec = ref + (':' + path if path else '^{tree}')
    if spec not in gitcache:
        kind = subprocess.run(['git', 'cat-file', '-t', spec], cwd=ROOT, capture_output=True)
        gitcache[spec] = kind.stdout.decode().strip() if kind.returncode == 0 else None
    return gitcache[spec]


def heading_ids(text):
    counts = {}
    result = set()
    for line in remove_markdown_code(text, inline=False).splitlines():
        if not re.match(r'^#{1,6}\s', line):
            continue
        heading = re.sub(r'^#{1,6}\s+', '', line).strip().rstrip('#').strip()
        heading = re.sub(r'\[([^]]+)\]\([^)]*\)', r'\1', heading)
        heading = html.unescape(re.sub('<[^>]+>', '', heading)).replace('`', '').lower()
        slug = re.sub(r'[^\w\-\s]', '', heading, flags=re.UNICODE).replace(' ', '-')
        count = counts.get(slug, 0)
        counts[slug] = count + 1
        result.add(slug + ('-' + str(count) if count else ''))
    return result


def fragment_ok(target, fragment, text=None):
    fragment = urllib.parse.unquote(fragment)
    if not fragment:
        return True
    if target == ROOT / 'index.html':
        if fragment.startswith('task-'):
            return fragment[5:] in taskids
        return fragment in index.ids
    if text is None:
        if not target.is_file():
            return False
        try:
            text = target.read_text()
        except UnicodeDecodeError:
            return False
    # GitHub source line anchors have a defined range, not arbitrary string IDs.
    line_match = re.fullmatch(r'L(\d+)(?:-L(\d+))?', fragment)
    if line_match:
        first = int(line_match.group(1))
        last = int(line_match.group(2) or first)
        return 1 <= first <= last <= len(text.splitlines())
    parsed = Links()
    parsed.feed(text)
    if fragment in parsed.ids:
        return True
    if target.suffix.lower() == '.md':
        return fragment in heading_ids(text)
    # Existing Vivid preview hashes select story IDs through its JS router.
    # Admission is bounded to the two explicit published story routes, not any
    # missing fragment. A real index and story-bearing local JS must be present.
    if target.name == 'index.html' and 'development/keepers-frame/' in str(target.relative_to(ROOT)) and fragment in {'iona', 'mara'}:
        return any(re.search(r'\b' + fragment + r'\b', p.read_text()) for p in target.parent.rglob('*.js'))
    return False


def page_target(relative_path):
    target = (ROOT / relative_path).resolve()
    if not target.is_relative_to(ROOT):
        return target, False
    if target.is_dir():
        target = target / 'index.html'
    return target, target.is_file()


def record(source, raw):
    raw = html.unescape(raw.strip('<>'))
    if not raw or raw.startswith('data:'):
        return
    url = urllib.parse.urlsplit(raw)
    row = {'source': source, 'target': raw}
    target = None
    if url.scheme or url.netloc:
        prefix = '/PaperStrange/IndiaGames/'
        if url.netloc == 'github.com' and url.path.startswith(prefix):
            rest = urllib.parse.unquote(url.path[len(prefix):]).rstrip('/')
            parts = rest.split('/', 2)
            if len(parts) >= 2 and parts[0] in {'blob', 'tree'}:
                kind, ref = parts[:2]
                name = parts[2] if len(parts) > 2 else ''
                if re.fullmatch('[a-f0-9]{40}', ref):
                    object_kind = git_object(ref, name)
                    passed = object_kind == ('blob' if kind == 'blob' else 'tree')
                    if passed and url.fragment:
                        text = git('show', ref + ':' + name).decode() if kind == 'blob' else None
                        passed = kind == 'blob' and fragment_ok(ROOT / name, url.fragment, text)
                    row.update(kind='pinned_github_object', status='pass' if passed else 'fail')
                elif ref == 'main':
                    target = (ROOT / name).resolve()
                    passed = target.is_relative_to(ROOT) and (target.is_file() if kind == 'blob' else target.is_dir())
                    passed = passed and (not url.fragment or fragment_ok(target, url.fragment))
                    row.update(kind='prospective_main_path', status='pass' if passed else 'fail')
                else:
                    skips.append({**row, 'reason': 'Unpinned branch; not treated as immutable evidence'})
                    return
            else:
                skips.append({**row, 'reason': 'GitHub issue/PR/service link; not a local-path check'})
                return
        elif url.netloc == 'paperstrange.github.io' and (url.path == '/IndiaGames' or url.path.startswith('/IndiaGames/')):
            relative = urllib.parse.unquote(url.path.removeprefix('/IndiaGames').lstrip('/'))
            target, exists = page_target(relative)
            row.update(kind='prospective_pages_path_and_fragment', resolved_path=str(target.relative_to(ROOT)) if target.is_relative_to(ROOT) else str(target), status='pass' if exists and fragment_ok(target, url.fragment) else 'fail')
        else:
            skips.append({**row, 'reason': 'External URL; no network availability claim'})
            return
    else:
        target = ((ROOT / source).parent / urllib.parse.unquote(url.path) if url.path else ROOT / source).resolve()
        if target.is_dir() and source.endswith('.html'):
            target = target / 'index.html'
        passed = target.is_relative_to(ROOT) and target.exists() and fragment_ok(target, url.fragment)
        row.update(kind='local_path_and_fragment', status='pass' if passed else 'fail')
        if source.endswith('.md') and url.fragment.startswith('task-') and target == ROOT / 'index.html':
            row.update(status='fail', reason='GitHub Markdown would open the code file; use the public dashboard task URL.')
    checks.append(row)
    if row['status'] == 'fail':
        issues.append(row)


for path in files:
    name = str(path.relative_to(ROOT))
    text = path.read_text()
    if path.suffix == '.md':
        text = remove_markdown_code(text)
        for url in re.findall(r'!?\[[^\]]*\]\(([^\s)]+)(?:\s+"[^"]*")?\)', text):
            record(name, url)
        for url in re.findall(r'<(https?://[^>]+)>', text):
            record(name, url)
        for url in re.findall(r'^\s{0,3}\[[^\]]+\]:\s*<?([^\s>]+)>?', text, re.MULTILINE):
            record(name, url)
        parsed = Links()
        parsed.feed(text)
        for url in parsed.links:
            record(name, url)
    elif path.suffix == '.html':
        parsed = Links()
        parsed.feed(text)
        for url in parsed.links:
            record(name, url)
        if parsed.duplicates:
            issues.append({'source': name, 'kind': 'duplicate_static_html_id', 'ids': parsed.duplicates})
    elif path.suffix == '.json':
        for value in strings(json.loads(text)):
            if value.startswith(('https://', 'http://')):
                record(name, value)

invariants = []

def invariant(name, passed, detail):
    row = {'name': name, 'status': 'pass' if passed else 'fail', 'detail': detail}
    invariants.append(row)
    if not passed:
        issues.append(row)

by_id = {task['id']: task for task in current_tasks}
base_by_id = {task['id']: task for task in baseline_tasks}
old = {key: value for key, value in base_by_id.items() if key not in EXPECTED}
changed_old = [key for key, value in old.items() if by_id.get(key) != value]
invariant('old_114_tasks_unchanged', len(old) == 114 and not changed_old, {'old_count': len(old), 'changed_ids': changed_old})
invariant('same_118_task_ids', len(current_tasks) == len(by_id) == 118 and set(by_id) == set(base_by_id), {'total': len(current_tasks), 'unique': len(by_id)})
invariant('74_done', sum(task['status'] == 'done' for task in current_tasks) == 74, {'done': sum(task['status'] == 'done' for task in current_tasks)})
for task_id, lane in EXPECTED.items():
    task = by_id.get(task_id, {})
    invariant(task_id + '_active_not_completed', task.get('lane') == lane and task.get('status') == 'active' and task.get('human_participants_required') is True and not task.get('completion_evidence'), {'lane': task.get('lane'), 'status': task.get('status'), 'human_participants_required': task.get('human_participants_required'), 'completion_evidence': task.get('completion_evidence')})
    invariant(task_id + '_dashboard_anchor', '#task-' + task_id in index.links, 'Main index links the actual generated task ID')
authored = []
for path in sorted((ROOT / 'docs/games').glob('*/tasks.json')):
    authored.extend(json.loads(path.read_text()))
invariant('generated_authored_task_parity', len(authored) == len(current_tasks) and {task['id']: task for task in authored} == by_id, 'Generated snapshot matches all authored lane task objects')
invariant('release_registry_unchanged', (ROOT / 'data/releases.json').read_bytes() == git('show', BASE + ':data/releases.json'), 'No official release row or qualification added')
old_exports = git('ls-tree', '-r', '--name-only', BASE, '--', 'development', 'release-candidates', 'design-studies/ui-art-2026-12-03').decode().splitlines()
changed_exports = [name for name in old_exports if not (ROOT / name).is_file() or (ROOT / name).read_bytes() != git('show', BASE + ':' + name)]
invariant('historical_exports_unchanged', not changed_exports, {'compared': len(old_exports), 'changed': changed_exports})

report = {
    'observed_at': datetime.datetime.now(datetime.timezone.utc).isoformat(),
    'head': git('rev-parse', 'HEAD').decode().strip(),
    'base': BASE,
    'scope': 'Read-only prospective-main links and task invariants: new board docs and study HTML/Markdown/JSON, changed handovers/TODOs/templates/data, main index. Fenced/inline code excluded; local/own-Pages paths and fragments resolve to actual files; pinned GitHub source objects checked. No network or public deployment claim. Source-copy inventory identity handled by separate asset audit.',
    'status': 'pass' if not issues else 'fail',
    'authored_files': len(files),
    'checked_links': len(checks),
    'unique_targets': len({row['target'] for row in checks}),
    'pinned_git_targets': sum(row['kind'] == 'pinned_github_object' for row in checks),
    'invariants': invariants,
    'issues': issues,
    'checks': checks,
    'excluded_external_or_service_links': skips,
    'input_sha256': {str(path.relative_to(ROOT)): hashlib.sha256(path.read_bytes()).hexdigest() for path in files},
}
args.output.parent.mkdir(parents=True, exist_ok=True)
args.output.write_text(json.dumps(report, indent=2, ensure_ascii=False) + '\n')
print(json.dumps({key: report[key] for key in ('status', 'authored_files', 'checked_links', 'unique_targets', 'pinned_git_targets', 'invariants', 'issues')}, ensure_ascii=False))
raise SystemExit(bool(issues))
