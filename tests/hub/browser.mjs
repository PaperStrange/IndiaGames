// Dashboard integration: no game playthrough, human participant or physical-device claim.
// PLAYWRIGHT_MODULE=/path/to/playwright HUB_EVIDENCE_DIR=/tmp/new-run node tests/hub/browser.mjs
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile, stat, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, isAbsolute, join, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = resolve(process.env.HUB_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '../..'));
const observedAt = new Date().toISOString();
const out = resolve(process.env.HUB_EVIDENCE_DIR || join(tmpdir(), 'indiagames-hub-' + observedAt.replaceAll(':', '-')));
const githubRoot = 'https://github.com/PaperStrange/IndiaGames/';
const publicSite = 'https://paperstrange.github.io/IndiaGames/';
const siteName = 'the Dream Of a Quantum';
const laneIds = ['memorable', 'vivid', 'bell', 'notebook'];
const gameIds = { memorable: 'small-hours', vivid: 'keepers-frame', bell: 'thirteenth-bell', notebook: 'toms-notebook' };
const previewVersions = { memorable: '0.4.0', vivid: '0.4.0', bell: '0.5.0', notebook: '0.3.1' };
const restingSince = { utc: '2027-01-01', text: '1 January 2027' };
const restingSentence = `The four games have been resting since ${restingSince.text}.`;
const gameFolders = ['small-hours', 'keepers-frame', 'thirteenth-bell', 'toms-notebook'];
const git = args => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const blob = object => execFileSync('git', ['show', object], { cwd: root, maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const inputFiles = ['index.html', 'app.js', 'styles.css', 'data/hub-presentation.json', 'data/tasks.json', 'data/source-manifest.json', 'data/releases.json', 'tests/hub/browser.mjs', 'docs/origin/README.md', ...gameFolders.map(folder => `docs/games/${folder}/tasks.json`)];
const report = { observed_at: observedAt, method: 'Local Chromium dashboard integration, direct/project mounts, responsive layouts, keyboard and navigation, immutable asset/source checks. No human session, game regression, physical-device or deployed-site claim.', viewport_groups: [], extra_scenarios: [], static_checks: [], images: [], links: [], errors: [], screenshots: [], input_sha256: {} };
let server, browser, activePage, created = false;
const allLinks = new Map();
const pass = (id, detail) => report.static_checks.push({ id, status: 'pass', detail });
const json = async path => JSON.parse(await readFile(join(root, path), 'utf8'));

async function loadPlaywright() {
  const candidates = process.env.PLAYWRIGHT_MODULE ? [process.env.PLAYWRIGHT_MODULE] : ['playwright', join(root, 'vivid-2.5d-photo-game/play/node_modules/playwright'), '/workspace/indiagames-env/toms-notebook-deps/node_modules/playwright'];
  for (const candidate of candidates) {
    try {
      const module = isAbsolute(candidate) ? pathToFileURL(createRequire(import.meta.url).resolve(candidate)).href : candidate;
      const loaded = await import(module);
      report.playwright_module = module;
      return loaded.chromium ? loaded : loaded.default;
    } catch { /* Try the next installed module; never install or change lockfiles. */ }
  }
  throw new Error('Playwright not found. Set PLAYWRIGHT_MODULE to an installed module.');
}

async function hashes() {
  return Object.fromEntries(await Promise.all(inputFiles.map(async name => [name, digest(await readFile(join(root, name)))])));
}

async function verifyIdentity(tasks, manifest, presentation, releases) {
  const authored = (await Promise.all(gameFolders.map(folder => readFile(join(root, 'docs/games', folder, 'tasks.json'), 'utf8').then(JSON.parse)))).flat();
  const previous = JSON.parse(blob('f73d95d3874e9c1c2a2f1a8b307cbcc47498f971:data/tasks.json')).tasks;
  assert.equal(previous.length, 84);
  const historicalIds = new Set(previous.map(task => task.id));
  assert.deepEqual(authored.filter(task => historicalIds.has(task.id)), previous, 'Existing 84 task contracts or statuses changed');
  assert.deepEqual(manifest.sources.map(source => source.lane), laneIds);
  assert.deepEqual(tasks.tasks, authored);
  assert.equal(tasks.tasks.length, authored.length);
  assert.equal(new Set(tasks.tasks.map(task => task.id)).size, authored.length);
  assert.deepEqual(releases.releases, []);
  assert.equal(manifest.research.human_participant_rows, 0);
  const lanes = Object.fromEntries(laneIds.map(lane => [lane, authored.filter(task => task.lane === lane).length]));
  for (const [lane, count] of Object.entries(lanes)) {
    assert.equal(tasks.tasks.filter(task => task.lane === lane).length, count);
    const source = manifest.sources.find(source => source.lane === lane);
    assert.equal(source.human_participant_rows, 0);
    assert.equal(source.official_release, false);
    const sourceRef = 'origin/' + source.branch;
    assert.equal(git(['rev-parse', sourceRef]), source.reviewed_head, 'Fetched remote game branch changed since the source manifest review');
    // Historical evidence was committed after Vivid's executable QA source; it is not runtime.
    const exclusions = lane === 'vivid' ? [':(exclude)vivid-2.5d-photo-game/play/evidence/**'] : [];
    if (source.qa_source_commit) git(['diff', '--exit-code', source.qa_source_commit, sourceRef, '--', ...source.runtime_scope, ...exclusions]);
    else assert.equal(source.qa_status, 'new_game_verification_pending', 'Missing QA source must remain explicitly pending');
  }
  pass('human-and-runtime-boundaries', 'All four authored lanes match the snapshot; previous 84 tasks unchanged; human counts zero; registry empty; fetched remote heads equal review. Verified runtime scopes match QA sources; missing new-game QA remains explicitly pending.');
  report.candidates = [];
  for (const source of manifest.sources.filter(source => source.candidate_manifest)) {
    const path = new URL(source.candidate_manifest).pathname.split('/').slice(5).join('/');
    const candidate = JSON.parse(blob(source.candidate_master_commit + ':' + path));
    const prefix = path.slice(0, -'candidate.json'.length);
    const sortedFiles = Object.fromEntries(Object.entries(candidate.build.files).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
    assert.equal(digest(JSON.stringify(sortedFiles)), candidate.build.sha256);
    assert.equal(candidate.build.sha256, source.candidate_build_sha256);
    for (const [name, hash] of Object.entries(sortedFiles)) assert.equal(digest(blob(source.candidate_master_commit + ':' + prefix + 'build/' + name)), hash, name);
    git(['diff', '--exit-code', source.candidate_master_commit, 'origin/master', '--', prefix]);
    const human = JSON.parse(blob(source.candidate_master_commit + ':' + prefix + 'human-playtest.json'));
    const rows = (human.sessions || []).length + [...(human.story_reports || []), ...(human.study_reports || [])].reduce((n, record) => n + (record.sessions || []).length, 0);
    assert.equal(rows, 0); assert.equal(human.human_approval.approved, false);
    report.candidates.push({ game: candidate.game, version: candidate.version, build_sha256: candidate.build.sha256, files: Object.keys(sortedFiles).length, source_commit: candidate.source_commit });
  }
  pass('candidate-identity', 'Current master candidate trees and file hashes equal their pinned packets; no human report populated or approval granted.');
  assert.equal(presentation.projects.length, laneIds.length);
  let imageBytes = 0;
  for (const project of presentation.projects) {
    const art = project.image;
    if (!art) {
      assert.ok(project.image_pending_reason?.trim(), 'Missing capture must be explicitly pending');
      continue;
    }
    assert.ok(art.src.startsWith('assets/hub/') && !art.src.includes('..'));
    assert.ok(art.alt.trim() && art.caption.trim());
    assert.match(art.source_commit, /^[0-9a-f]{40}$/);
    const bytes = await readFile(join(root, art.src));
    assert.equal(digest(bytes), art.sha256);
    assert.equal(digest(blob(art.source_commit + ':' + art.source_path)), art.sha256);
    assert.equal(bytes.byteLength, art.bytes);
    imageBytes += bytes.byteLength;
    report.images.push({ lane: project.lane, path: art.src, sha256: art.sha256, bytes: art.bytes, source_commit: art.source_commit, source_path: art.source_path, kind: art.kind });
  }
  assert.ok(imageBytes <= 4 * 1024 * 1024, 'Original hub images exceed the 4 MiB budget');
  pass('genuine-images', `${report.images.length} displayed assets are byte-identical to pinned game captures/art; total ${imageBytes} bytes. Missing captures are explicitly pending, never substituted as game evidence.`);
  git(['diff', '--exit-code', 'f7bf48fdb2737e685c895190b52b5ab421672753', '--', 'development/toms-notebook/0.1.0', 'data/releases.json']);
  pass('preserved-notebook-baseline', 'Notebook 0.1.0 and official registry remain byte-identical to the pre-redesign main snapshot.');
  const previousPreviews = ['development/small-hours/0.3.0', 'development/keepers-frame/0.3.0', 'development/thirteenth-bell/0.3.0', 'development/toms-notebook/0.2.0'];
  git(['diff', '--exit-code', 'd2d8ce7d9b24eb281456d6014e1c8e237b843387', '--', ...previousPreviews, 'docs/next-iteration-2026-12-02/session-pack', 'docs/next-iteration-2026-12-02/human-session-pack.zip']);
  pass('preserved-comparison-builds-and-session-packet', 'All four previous development previews and the earlier human packet remain byte-identical to PR37 main.');
  assert.deepEqual(manifest.sources.filter(source => source.development_preview_path).map(source => source.lane), laneIds, 'Every game keeps the record of its archived build');
  report.development_previews = [];
  for (const source of manifest.sources.filter(source => source.development_preview_path)) {
    assert.equal(source.resting_since_utc, restingSince.utc, source.lane + ' rests since the day of the decision');
    assert.equal(source.development_version, previewVersions[source.lane], 'Last published development version required');
    const prefix = 'development/' + gameIds[source.lane] + '/';
    assert.ok(source.development_preview_path.startsWith(prefix));
    assert.match(source.development_preview_path.slice(prefix.length), /^\d+\.\d+\.\d+\/$/);
    assert.equal(source.development_preview_query || '', source.lane === 'bell' ? '?mode=contrast' : '');
    const directory = join(root, source.development_preview_path);
    const names = [];
    async function walk(path = '') {
      for (const entry of await readdir(join(directory, path), { withFileTypes: true })) {
        const name = path + entry.name;
        if (entry.isDirectory()) await walk(name + '/');
        else { assert.ok(entry.isFile(), 'Preview contains nonregular file'); names.push(name); }
      }
    }
    await walk();
    const expected = source.development_build_files;
    assert.ok(expected && typeof expected === 'object');
    assert.deepEqual(names.sort(), Object.keys(expected).sort(), 'Preview inventory differs, including extra files');
    const sorted = Object.fromEntries(Object.entries(expected).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0));
    assert.equal(digest(JSON.stringify(sorted)), source.development_build_sha256);
    let totalBytes = 0;
    for (const name of names) {
      const bytes = await readFile(join(directory, name));
      assert.equal(digest(bytes), expected[name], name);
      totalBytes += bytes.byteLength;
    }
    assert.equal(names.length, source.development_file_count);
    assert.equal(totalBytes, source.development_build_bytes);
    const catalog = JSON.parse(await readFile(join(directory, 'locale-catalog.json'), 'utf8'));
    assert.equal(catalog.game, gameIds[source.lane]);
    assert.equal(source.development_preview_path, prefix + source.development_version + '/');
    assert.deepEqual([...catalog.locales].sort(), ['en', 'ja', 'zh-Hans'].sort());
    if (source.lane === 'notebook') {
      const info = JSON.parse(await readFile(join(directory, 'build-info.json'), 'utf8'));
      assert.equal(source.development_source_inputs_sha256, info.source_inputs_sha256, 'Current Notebook compiled-input fingerprint must match shipped build-info');
    }
    report.development_previews.push({ path: source.development_preview_path, source_commit: source.development_source_commit, reviewed_head: source.reviewed_head, files: names.length, build_sha256: source.development_build_sha256 });
  }
  pass('development-preview-identity', `${report.development_previews.length} archived builds of resting games match complete inventories, hashes and game catalogs; official registry remains separate.`);
}

const leadsToBuild = url => url.pathname.includes('/development/');

// 从 dashboard 出发访问同源的每个 link。publicSite 提供与本地 mount 相同的文件，所以指向它的 link 换成本地地址访问
async function walkSite(page, start, { javaScript = true } = {}) {
  const visited = new Set();
  const queue = [start];
  while (queue.length) {
    const address = queue.shift();
    if (visited.has(address)) continue;
    visited.add(address);
    const response = await page.goto(address, { waitUntil: 'networkidle' });
    assert.equal(response.status(), 200, address);
    if (javaScript && address === start) await ready(page);
    const hrefs = await page.locator('a[href]').evaluateAll(anchors => anchors.map(anchor => anchor.href));
    for (const href of hrefs) {
      const target = new URL(href.startsWith(publicSite) ? start + href.slice(publicSite.length) : href);
      if (target.origin !== new URL(start).origin) continue;
      assert.ok(!leadsToBuild(target), `${address} leads to the playable build ${href}`);
      target.hash = '';
      queue.push(target.href);
    }
  }
  return [...visited];
}

async function collectLinks(page) {
  const entries = await page.locator('a[href]').evaluateAll(anchors => anchors.map(a => ({ href: a.getAttribute('href'), text: a.innerText.trim(), url: a.href })));
  for (const entry of entries) if (!allLinks.has(entry.url)) allLinks.set(entry.url, entry);
  const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
  report.document_ids = [...new Set([...(report.document_ids || []), ...ids])];
}

async function verifyLinks(base) {
  for (const entry of allLinks.values()) {
    const url = new URL(entry.url);
    assert.ok(!leadsToBuild(url), 'A rendered link leads to a playable build: ' + entry.url);
    if (url.origin === new URL(base).origin) {
      let pathname = decodeURIComponent(url.pathname);
      if (pathname.startsWith('/IndiaGames/')) pathname = pathname.slice('/IndiaGames'.length);
      const path = resolve(root, '.' + pathname);
      assert.ok(path === root || path.startsWith(root + sep), entry.href);
      if (pathname === '/' || pathname === '/index.html') {
        if (url.hash) assert.ok(report.document_ids.includes(decodeURIComponent(url.hash.slice(1))), 'Missing anchor: ' + entry.href);
      } else await stat(path);
      report.links.push({ ...entry, validation: 'local file / document anchor' });
    } else if (entry.url.startsWith(githubRoot)) {
      const parts = url.pathname.split('/').filter(Boolean);
      if (['blob', 'tree'].includes(parts[2])) {
        const ref = parts[3];
        const path = decodeURIComponent(parts.slice(4).join('/'));
        if (ref === 'main') {
          if (path) {
            const file = await stat(join(root, path));
            assert.equal(parts[2] === 'tree', file.isDirectory(), entry.url);
          }
          report.links.push({ ...entry, validation: 'intended main publication working-tree target (not yet a live HTTP assertion)' });
        } else {
          const type = git(['cat-file', '-t', path ? ref + ':' + path : ref + '^{tree}']);
          assert.equal(type, parts[2] === 'blob' ? 'blob' : 'tree', entry.url);
          report.links.push({ ...entry, validation: 'existing Git object and link type' });
        }
      } else report.links.push({ ...entry, validation: 'repository service link; no remote HTTP claim' });
    } else report.links.push({ ...entry, validation: 'external destination recorded; not fetched' });
  }
  pass('navigation-targets', `${report.links.length} unique rendered destinations classified; local anchors/files and GitHub source targets resolve. The paused candidate URL is not repaired or claimed successful.`);
}

async function makeServer() {
  const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.css': 'text/css; charset=utf-8', '.md': 'text/plain; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.webp': 'image/webp' };
  const instance = createServer(async (request, response) => {
    try {
      if (!['GET', 'HEAD'].includes(request.method)) { response.writeHead(405).end(); return; }
      let pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
      if (pathname === '/IndiaGames') { response.writeHead(302, { Location: '/IndiaGames/' }).end(); return; }
      if (pathname.startsWith('/IndiaGames/')) pathname = pathname.slice('/IndiaGames'.length);
      if (pathname === '/favicon.ico') { response.writeHead(204).end(); return; }
      if (pathname.split('/').some(part => part.startsWith('.'))) { response.writeHead(403).end(); return; }
      let path = resolve(root, '.' + pathname);
      if (path !== root && !path.startsWith(root + sep)) { response.writeHead(403).end(); return; }
      if ((await stat(path)).isDirectory()) path = join(path, 'index.html');
      const bytes = await readFile(path);
      response.writeHead(200, { 'Content-Type': types[extname(path)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      response.end(request.method === 'HEAD' ? undefined : bytes);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise((done, fail) => { instance.once('error', fail); instance.listen(0, '127.0.0.1', done); });
  return instance;
}

async function ready(page) {
  await page.waitForFunction(() => Number(document.querySelector('#task-count')?.textContent) > 0);
  assert.equal(await page.locator('#load-error').isVisible(), false);
}

async function noOverflow(page, label) {
  const bounds = await page.evaluate(() => ({ width: innerWidth, document: document.documentElement.scrollWidth, body: document.body.scrollWidth }));
  assert.ok(bounds.document <= bounds.width + 1 && bounds.body <= bounds.width + 1, label + ': horizontal overflow ' + JSON.stringify(bounds));
  return bounds;
}

const relativeLuminance = css => css.match(/[\d.]+/g).slice(0, 3).map(Number).map(value => value / 255).map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4).reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);

function contrastRatio(color, background) {
  const [lighter, darker] = [relativeLuminance(color), relativeLuminance(background)].sort((a, b) => b - a);
  return (lighter + .05) / (darker + .05);
}

const wordCount = text => text.split(/\s+/).filter(Boolean).length;

// background 取自最近一个有背景色的祖先元素，也就是文字实际所在的底色
const paintedStyles = elements => elements.evaluateAll(nodes => nodes.map(node => {
  let painted = node;
  while (getComputedStyle(painted).backgroundColor === 'rgba(0, 0, 0, 0)') painted = painted.parentElement;
  const style = getComputedStyle(node);
  return { color: style.color, background: getComputedStyle(painted).backgroundColor, fontSizePx: parseFloat(style.fontSize), heightPx: node.getBoundingClientRect().height };
}));

async function checkProjectLinks(page) {
  for (const named of await page.locator('.project-links a[aria-label]').all()) {
    assert.ok((await named.getAttribute('aria-label')).toLowerCase().includes((await named.innerText()).trim().toLowerCase()), 'Accessible project-link name includes its visible label');
  }
  for (const style of await paintedStyles(page.locator('#project-grid .project-links a'))) {
    assert.ok(contrastRatio(style.color, style.background) >= 4.5, 'Project-link text needs readable contrast against its background');
    assert.ok(style.heightPx >= 44, 'Project link must retain a usable target height');
  }
}

async function checkRestingCard(page, source, display) {
  const card = page.locator('#project-grid .project-card.' + source.lane);
  assert.equal(await card.locator('.project-kicker span').last().innerText(), `Resting since ${restingSince.text} · version ${previewVersions[source.lane]}`);
  assert.equal(await card.locator('.play-link').count(), 0, source.lane + ' rests and has no play link');
  assert.equal(await card.locator('.project-promise').innerText(), display.promise);
  assert.equal(await card.locator('.project-next').innerText(), display.next_action);
  const links = card.locator('.project-links a');
  const hrefs = await links.evaluateAll(anchors => anchors.map(anchor => anchor.href));
  assert.deepEqual(hrefs, [githubRoot + 'tree/' + source.reviewed_head, source.current_readiness_document], source.lane + ': the two links of a resting card are its source and its readiness notes');
  await card.locator('.project-image-link').focus();
  for (const stop of [links.first(), links.last(), card.locator('summary')]) {
    await page.keyboard.press('Tab');
    assert.equal(await stop.evaluate(node => node === document.activeElement), true, source.lane + ' card: the Tab key reaches picture, source, notes and provenance in this order');
  }
}

async function checkOriginStatement(page) {
  const section = page.locator('#origin');
  assert.equal(await section.isVisible(), true);
  assert.equal(await page.locator('details #origin').count(), 0, 'The statement is readable without opening a panel');
  const paragraphs = section.locator(':scope > p');
  const texts = await paragraphs.allTextContents();
  assert.equal(texts.length, 2);
  // 页面文字必须与 docs/origin/README.md 中 owner 批准的 quote 逐字相同
  const record = await readFile(join(root, 'docs/origin/README.md'), 'utf8');
  const approvedQuote = '### A line for the public demo site\n\n' + texts.map(text => '> ' + text).join('\n>\n') + '\n\n';
  assert.ok(record.includes(approvedQuote), 'The statement equals the approved wording in docs/origin/README.md');
  const recordLink = section.locator('a');
  assert.equal(await recordLink.innerText(), 'How each game was made');
  assert.equal(await recordLink.getAttribute('href'), githubRoot + 'blob/main/docs/origin/README.md');
  await page.locator('#project-grid summary').last().focus();
  await page.keyboard.press('Tab');
  assert.equal(await recordLink.evaluate(link => link === document.activeElement), true, 'The Tab key leads from the last game card to the link of the statement');
  const styles = await paintedStyles(section.locator(':scope > p, a'));
  const bodyFontSizePx = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
  for (const style of styles) {
    assert.ok(style.fontSizePx >= bodyFontSizePx, 'The statement has at least the size of the body text');
    assert.ok(contrastRatio(style.color, style.background) >= 4.5, 'The statement needs readable contrast against its background');
  }
  // 返回的词数只包含已断言的文字：标题与两个段落
  const visibleText = await section.innerText();
  assert.deepEqual(visibleText.split(/\n+/), ['Who made these games', ...texts], 'The block shows its heading and the two approved paragraphs, and no other text');
  return wordCount(visibleText);
}

async function revealImages(page) {
  // Visit the images as a scrolling reader would so lazy/async images are painted in captures.
  for (const image of await page.locator('.project-image').all()) {
    await image.scrollIntoViewIfNeeded();
    await image.evaluate(async image => { await image.decode(); await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); });
    assert.equal(await image.evaluate(image => image.complete && image.naturalWidth > 0), true);
  }
  await page.evaluate(async () => { scrollTo(0, 0); await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))); });
}

function watch(page, group, expectedFailure = false) {
  page.on('pageerror', error => report.errors.push({ group, kind: 'pageerror', message: error.message }));
  page.on('response', response => {
    if (response.status() >= 400 && !(expectedFailure && response.status() === 503 && response.url().endsWith('/data/tasks.json'))) report.errors.push({ group, kind: 'http', status: response.status(), url: response.url() });
  });
  page.on('requestfailed', request => report.errors.push({ group, kind: 'requestfailed', url: request.url(), error: request.failure()?.errorText }));
}

async function taskIds(page) {
  return page.locator('#task-grid tr.task-row').evaluateAll(rows => rows.map(row => row.dataset.taskId || row.querySelector('.task-id')?.textContent?.trim()));
}

async function allTaskIds(page) {
  const ids = [];
  // 上限只防止无限翻页；170 个 task 每页 12 个需要 15 页
  for (let pages = 0; pages < 100; pages++) {
    const current = await taskIds(page);
    assert.ok(current.length > 0 && current.length <= 12, 'A task page must contain 1–12 rows');
    ids.push(...current);
    await collectLinks(page);
    if (await page.locator('#page-next').isDisabled()) break;
    await page.locator('#page-next').click();
  }
  return ids;
}

async function openDetails(page) {
  const toggle = page.locator('button.task-toggle').first();
  await toggle.focus();
  await page.keyboard.press('Enter');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'true');
  const controlled = await toggle.getAttribute('aria-controls');
  assert.ok(controlled);
  assert.equal(await page.locator('[id="' + controlled + '"]').isVisible(), true);
  const words = await page.locator('[id="' + controlled + '"]').innerText();
  assert.match(words, /acceptance/i);
  assert.match(words, /dependenc/i);
  await collectLinks(page);
  await toggle.focus();
  await page.keyboard.press('Enter');
  assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(await page.locator('[id="' + controlled + '"]').isVisible(), false);
}

async function checkJourney(base, tasks, manifest, presentation, releases) {
  const displayByLane = Object.fromEntries(presentation.projects.map(display => [display.lane, display]));
  const expectedIds = tasks.tasks.map(task => task.id).sort();
  for (const [mountName, mount] of [['root', '/'], ['project', '/IndiaGames/']]) {
    for (const viewport of [{ width: 1440, height: 1000 }, { width: 390, height: 844 }]) {
      const id = mountName + '-' + viewport.width;
      const group = { id, mount, viewport, status: 'running', checks: [] };
      report.viewport_groups.push(group);
      const context = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: 'reduce' });
      const page = await context.newPage(); activePage = page;
      page.setDefaultTimeout(15000);
      watch(page, id);
      await page.goto(base + mount, { waitUntil: 'networkidle' });
      await ready(page);
      assert.ok((await page.title()).startsWith(siteName + ' — '), 'The page title opens with the name of the site');
      const brand = page.locator('.site-header .brand');
      assert.equal((await brand.innerText()).split('\n')[0], siteName);
      assert.equal(await brand.getAttribute('aria-label'), siteName + ' overview');
      assert.equal(await page.locator('#overview-view').isVisible(), true);
      assert.equal(await page.locator('#tasks').isVisible(), false);
      assert.equal(await page.locator('#project-grid .project-card').count(), laneIds.length);
      assert.equal(await page.locator('#project-grid .project-image').count(), presentation.projects.filter(project => project.image).length);
      await checkProjectLinks(page);
      assert.equal(await page.locator('#preview-count').innerText(), restingSentence);
      assert.equal(await page.locator('#resting-note').innerText(), 'Resting means no work for now and no play link on this site.');
      assert.ok((await page.locator('meta[name="description"]').getAttribute('content')).includes('resting since ' + restingSince.text));
      for (const source of manifest.sources) await checkRestingCard(page, source, displayByLane[source.lane]);
      assert.equal(await page.locator('#localization-rows tr').count(), laneIds.length);
      for (const progress of manifest.release_preparation.engineering) {
        const row = page.locator(`#localization-rows tr[data-lane="${progress.lane}"]`);
        assert.deepEqual(await row.locator('td > span').allTextContents(), ['en', 'ja', 'zh-Hans'].map(locale => progress.locales[locale]));
        assert.equal(await row.locator('a').getAttribute('href'), progress.evidence_url);
        assert.match(await row.innerText(), /pending/i);
      }
      // Images below the narrow-screen fold load only when reached by the reader.
      // Exercise that journey before asserting loaded image content.
      for (const picture of await page.locator('#project-grid .project-image').all()) {
        await picture.scrollIntoViewIfNeeded();
        await page.waitForFunction(image => image.complete && image.naturalWidth > 0, await picture.elementHandle());
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      const imageStates = await page.locator('#project-grid .project-image').evaluateAll(images => images.map(image => ({ loaded: image.complete && image.naturalWidth > 0, src: image.getAttribute('src'), alt: image.getAttribute('alt') })));
      assert.ok(imageStates.every(image => image.loaded && image.alt?.trim()));
      assert.deepEqual(imageStates.map(image => image.src.replace(/^\.\//, '')).sort(), presentation.projects.filter(project => project.image).map(project => project.image.src).sort());
      group.origin_statement_words = await checkOriginStatement(page);
      group.visible_words = wordCount(await page.locator('body').innerText());
      group.overview_height_px = await page.evaluate(() => document.documentElement.scrollHeight);
      // origin statement 的 block 连同标题已逐字检查，650 词的上限适用于页面的其余文字
      const dashboardWords = group.visible_words - group.origin_statement_words;
      assert.ok(dashboardWords <= 650, `${id}: ${dashboardWords} overview words beside the origin block with its heading exceed 650`);
      await noOverflow(page, id + ' overview');
      assert.equal(await page.locator('#launch-readiness').isVisible(), true);
      assert.equal(await page.locator('#risk-date').getAttribute('datetime'), tasks.snapshot_date_utc);
      assert.equal(await page.locator('#plan-date').getAttribute('datetime'), tasks.snapshot_date_utc);
      const daysFromSnapshot = target => String(Math.round((Date.parse(target) - Date.parse(tasks.snapshot_date_utc)) / 86400000));
      const freezeDays = Number(daysFromSnapshot(manifest.launch.candidate_freeze_date_utc));
      assert.equal(await page.locator('#days-to-freeze').innerText(), freezeDays < 0 ? `${Math.abs(freezeDays)} days past target` : String(freezeDays));
      const launchInterval = Number(daysFromSnapshot(manifest.launch.target_date_utc));
      assert.equal(await page.locator('#days-to-launch').innerText(), launchInterval < 0 ? `${Math.abs(launchInterval)} days past target` : String(launchInterval));
      assert.equal(await page.locator('#human-sessions-filed').innerText(), '0');
      assert.match(await page.locator('#launch-readiness').innerText(), /November 20 passed with no official release recorded/i);
      assert.match(await page.locator('#launch-readiness').innerText(), /independent human approval remain required/i);
      assert.equal(await page.locator('.owner-actions li').count(), 3);
      const readiness = page.locator('#readiness-rows tr');
      assert.equal(await readiness.count(), laneIds.length);
      const rowWords = await readiness.allInnerTexts();
      assert.ok(rowWords.every(words => /pending/i.test(words) && /0\s*\/\s*6/.test(words)), 'Readiness must preserve zero verified release-cohort rows and pending checks');
      assert.match(rowWords.find(words => /small hours/i.test(words)), /pairs/i);
      const vividWords = rowWords.find(words => /vivid/i.test(words));
      assert.match(vividWords, /Iona/i); assert.match(vividWords, /Mara/i);
      assert.equal((vividWords.match(/0\s*\/\s*6/g) || []).length, 2);
      assert.match(await page.locator('#release-grid').innerText(), /no official releases/i);
      assert.match(await page.locator('#launch-date').innerText(), /20 November/i);
      assert.ok(await page.locator('#timeline li').count() >= 5);
      const served = await page.evaluate(async () => Object.fromEntries(await Promise.all(['tasks', 'source-manifest', 'releases', 'hub-presentation'].map(async name => [name, await (await fetch('./data/' + name + '.json')).json()]))));
      assert.deepEqual(served, { tasks, 'source-manifest': manifest, releases, 'hub-presentation': presentation });
      await collectLinks(page);
      await revealImages(page);
      const overviewShot = id + '-overview.jpg';
      await page.screenshot({ path: join(out, overviewShot), type: 'jpeg', quality: 78, fullPage: true });
      report.screenshots.push(overviewShot);
      group.checks.push('Default overview marks four projects as resting, without a play link or a request for feedback, with genuine loaded images or explicit pending capture states, correct human denominators, empty release registry, launch timeline, exact served data, the approved origin statement with its link, and <=650 visible words beside that block with its heading.');

      await page.locator('#board-link').click();
      await page.locator('#tasks').waitFor({ state: 'visible' });
      assert.equal(new URL(page.url()).hash, '#tasks');
      assert.equal(await page.locator('#tasks').isVisible(), true);
      assert.equal(await page.locator('#overview-view').isVisible(), false);
      assert.equal((await taskIds(page)).length, 12);
      assert.equal(await page.locator('#page-previous').isDisabled(), true);
      const seen = await allTaskIds(page);
      assert.equal(seen.length, tasks.tasks.length); assert.equal(new Set(seen).size, tasks.tasks.length);
      assert.deepEqual([...seen].sort(), expectedIds);
      assert.equal(await page.locator('#page-next').isDisabled(), true);
      await page.locator('#page-previous').click();
      assert.equal(await page.locator('#page-status').innerText(), `Page ${Math.ceil(tasks.tasks.length / 12) - 1} of ${Math.ceil(tasks.tasks.length / 12)}`);

      for (const [lane, count] of Object.entries(Object.fromEntries(laneIds.map(lane => [lane, tasks.tasks.filter(task => task.lane === lane).length])))) {
        await page.locator('#lane-filter').selectOption(lane);
        assert.equal(await page.locator('#page-status').innerText(), `Page 1 of ${Math.ceil(count / 12)}`);
        const filtered = await allTaskIds(page);
        assert.equal(filtered.length, count);
        assert.deepEqual(filtered.sort(), tasks.tasks.filter(task => task.lane === lane).map(task => task.id).sort());
      }
      await page.locator('#clear-filters').click();
      await page.locator('#status-filter').selectOption('blocked_human');
      const humanIds = await allTaskIds(page);
      assert.deepEqual(humanIds.sort(), tasks.tasks.filter(task => task.status === 'blocked_human').map(task => task.id).sort());
      await page.locator('#clear-filters').click();
      const perspective = tasks.tasks[0].perspective;
      await page.locator('#perspective-filter').selectOption(perspective);
      assert.deepEqual((await allTaskIds(page)).sort(), tasks.tasks.filter(task => task.perspective === perspective).map(task => task.id).sort());
      await page.locator('#clear-filters').click();
      const uxIds = ['SH-07', 'SH-10', 'KF-06', 'KF-25', 'TB-07', 'TB-09'].sort();
      const perspectiveOptions = await page.locator('#perspective-filter option').allTextContents();
      assert.deepEqual(perspectiveOptions.filter(label => label.startsWith('UX')), ['UX & accessibility'], 'One filter must include both authored UX/accessibility labels');
      for (const label of ['Design / engineering', 'Design / operations', 'Gameplay / interaction / delivery']) {
        assert.ok(perspectiveOptions.includes(label), 'Other compound disciplines must remain distinct: ' + label);
      }
      await page.locator('#perspective-filter').selectOption('UX & accessibility');
      assert.deepEqual((await allTaskIds(page)).sort(), uxIds, 'The grouped filter must not omit the one differently labelled task');
      assert.equal(await page.locator('#task-KF-25 .task-perspective').innerText(), 'UX / accessibility', 'The original authored label remains visible');
      await page.locator('#lane-filter').selectOption('vivid');
      assert.deepEqual((await allTaskIds(page)).sort(), ['KF-06', 'KF-25']);
      await page.locator('#lane-filter').selectOption('all');
      await page.locator('#status-filter').selectOption('blocked_human');
      assert.deepEqual(await allTaskIds(page), ['SH-10'], 'Grouping still intersects with status');
      await page.locator('#clear-filters').click();
      await page.locator('#task-search').fill('UX & accessibility');
      assert.deepEqual((await allTaskIds(page)).sort(), uxIds, 'The displayed category is also searchable across both authored labels');
      await page.locator('#clear-filters').click();
      await page.locator('#task-search').fill('SH-17');
      // A dependency search should also expose the downstream task that names this ID.
      assert.deepEqual(await taskIds(page), ['SH-17', 'SH-18']);
      await openDetails(page);
      await page.locator('#task-search').fill('no_such_task_qa_28971');
      assert.equal((await taskIds(page)).length, 0);
      assert.equal(await page.locator('#empty-state').isVisible(), true);
      await page.locator('#empty-clear').click();
      assert.equal((await taskIds(page)).length, 12);
      await noOverflow(page, id + ' board');
      const boardShot = id + '-board.jpg';
      await page.screenshot({ path: join(out, boardShot), type: 'jpeg', quality: 78, fullPage: true });
      report.screenshots.push(boardShot);
      group.checks.push('All authored tasks reachable in 12-row pages; previous/next boundaries, lane/status/perspective filters, grouped UX aliases with raw labels retained and lane/status intersections, ID/dependency search, empty recovery, and keyboard detail open/close.');

      await page.locator('#overview-link').click();
      await page.locator('#overview-view').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#overview-view').isVisible(), true);
      await page.goBack();
      await page.locator('#tasks').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#tasks').isVisible(), true);
      await page.goForward();
      await page.locator('#overview-view').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#overview-view').isVisible(), true);
      await page.goto(base + mount + '#sources', { waitUntil: 'networkidle' });
      await ready(page);
      await page.locator('#evidence-details[open]').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#overview-view').isVisible(), true);
      assert.equal(await page.locator('#evidence-details').getAttribute('open'), '');
      await collectLinks(page);
      await noOverflow(page, id + ' expanded evidence');
      for (const anchor of ['projects', 'origin', 'releases', 'design-kit', 'evidence']) {
        await page.evaluate(hash => { location.hash = hash; }, anchor);
        await page.waitForFunction(() => !document.querySelector('#overview-view').hidden);
        assert.equal(await page.locator('#' + anchor).isVisible(), true);
      }
      await page.goto(base + mount + '#task-TB-17', { waitUntil: 'networkidle' });
      await ready(page);
      await page.locator('#details-TB-17').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#tasks').isVisible(), true);
      assert.equal(await page.locator('#task-TB-17').isVisible(), true);
      assert.equal(await page.locator('#task-TB-17 .task-toggle').getAttribute('aria-expanded'), 'true');
      assert.equal(await page.locator('#details-TB-17').isVisible(), true);
      await collectLinks(page);
      await page.goto(base + mount + '#task-TN-10', { waitUntil: 'networkidle' });
      await ready(page);
      await page.locator('#details-TN-10').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#task-TN-10').isVisible(), true);
      await collectLinks(page);
      await page.goto(base + mount + '#bad%', { waitUntil: 'networkidle' });
      await ready(page);
      await page.locator('#overview-view').waitFor({ state: 'visible' });
      assert.equal(await page.locator('#overview-view').isVisible(), true);
      group.checks.push('Browser back/forward preserves the selected view; legacy anchors remain reachable; sources opens evidence; late-task deep links select and open the task; malformed hashes do not crash.');
      group.status = 'pass';
      await context.close(); activePage = null;
    }
  }

  for (const [id, mount] of [['site-walk-root', '/'], ['site-walk-project', '/IndiaGames/']]) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); activePage = page; watch(page, id);
    const visited = await walkSite(page, base + mount);
    assert.ok(visited.includes(base + mount + 'projects/shopkeeper-wilderness-rpg/'), 'The walk includes the overview page of Briar & Barter');
    report.extra_scenarios.push({ id, status: 'pass', visited, result: 'Every same-origin page, picture and data file linked from the dashboard opens, and no link on the way leads into development/.' });
    await context.close(); activePage = null;
  }

  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, javaScriptEnabled: false });
    const page = await context.newPage(); activePage = page; watch(page, 'no-javascript');
    const visited = await walkSite(page, base + '/IndiaGames/', { javaScript: false });
    await page.goto(base + '/IndiaGames/', { waitUntil: 'networkidle' });
    const notice = page.locator('noscript p');
    assert.equal(await notice.isVisible(), true);
    assert.ok((await notice.innerText()).includes(restingSentence));
    assert.equal(await page.locator('#resting-note').isVisible(), true);
    await noOverflow(page, 'overview without JavaScript');
    report.extra_scenarios.push({ id: 'no-javascript', status: 'pass', visited, result: 'The page without JavaScript states that the four games rest, and no link on the way leads into development/.' });
    await context.close(); activePage = null;
  }

  // 不在 resting 状态的游戏保留 play link；数据是改动后的副本，仓库中的记录保持原样
  for (const [id, activeLanes, status] of [
    ['one-game-not-resting', ['bell'], '1/4 development previews, 3/4 games resting.'],
    ['no-game-resting', laneIds, '4/4 development previews.']
  ]) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); activePage = page; watch(page, id);
    const fixture = structuredClone(manifest);
    for (const source of fixture.sources) if (activeLanes.includes(source.lane)) delete source.resting_since_utc;
    await page.route('**/data/source-manifest.json', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fixture) }));
    await page.goto(base + '/IndiaGames/', { waitUntil: 'networkidle' }); await ready(page);
    assert.equal(await page.locator('#preview-count').innerText(), status);
    assert.equal(await page.locator('.play-link').count(), activeLanes.length);
    await checkProjectLinks(page);
    for (const source of fixture.sources) {
      const display = displayByLane[source.lane];
      if (!activeLanes.includes(source.lane)) { await checkRestingCard(page, source, display); continue; }
      const card = page.locator('#project-grid .project-card.' + source.lane);
      const playAddress = base + '/IndiaGames/' + source.development_preview_path + (source.development_preview_query || '');
      assert.equal(await card.locator('.play-link').evaluate(link => link.href), playAddress, source.lane + ' playable development link');
      assert.equal((await page.request.get(playAddress)).status(), 200);
      assert.ok((await card.locator('.project-links a').evaluateAll(links => links.map(link => link.href))).includes(source.development_playtest_packet), source.lane + ' current playtest packet link');
      assert.equal(await card.locator('.project-kicker span').last().innerText(), source.development_status_label);
      assert.equal(await card.locator('.project-next').innerText(), 'Next: ' + display.next_action);
    }
    await noOverflow(page, id);
    await assert.rejects(walkSite(page, base + '/IndiaGames/'), /leads to the playable build/, 'The walk over the site notices a play link');
    report.extra_scenarios.push({ id, status: 'pass', result: 'Changed copy of the manifest: a game without resting_since_utc shows its play link, its feedback link and its next step; the walk over the site notices the play link.' });
    await context.close(); activePage = null;
  }

  // Exercise the historical spelling without changing source data. A different
  // UX discipline must not be swallowed by punctuation-wide normalization.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); activePage = page; watch(page, 'perspective-alias-fixture');
    const fixture = structuredClone(tasks);
    fixture.tasks.find(task => task.id === 'SH-07').perspective = 'UX and accessibility';
    fixture.tasks.find(task => task.id === 'SH-09').perspective = 'UX / research';
    await page.route('**/data/tasks.json', route => route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(fixture) }));
    await page.goto(base + '/IndiaGames/#tasks', { waitUntil: 'networkidle' }); await ready(page);
    assert.deepEqual((await page.locator('#perspective-filter option').allTextContents()).filter(label => label.startsWith('UX')), ['UX & accessibility', 'UX / research']);
    await page.locator('#perspective-filter').selectOption('UX & accessibility');
    assert.deepEqual((await allTaskIds(page)).sort(), ['SH-07', 'SH-10', 'KF-06', 'KF-25', 'TB-07', 'TB-09'].sort());
    assert.equal(await page.locator('#task-SH-07 .task-perspective').innerText(), 'UX and accessibility');
    await page.locator('#perspective-filter').selectOption('UX / research');
    assert.deepEqual(await allTaskIds(page), ['SH-09']);
    report.extra_scenarios.push({ id: 'perspective-alias-fixture', status: 'pass', result: 'Historical and/slash/& accessibility spellings share one category; raw authored labels remain visible and unrelated UX / research stays separate. Synthetic labels, not changes to task records.' });
    await context.close(); activePage = null;
  }

  // A separate context proves a visible loading failure can be recovered without a reload.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); activePage = page; watch(page, 'load-failure-retry', true);
    let failed = false;
    await page.route('**/data/tasks.json', async route => {
      if (!failed) { failed = true; await route.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"intentional QA load failure"}' }); }
      else await route.continue();
    });
    await page.goto(base + '/IndiaGames/', { waitUntil: 'domcontentloaded' });
    await page.locator('#load-error').waitFor({ state: 'visible' });
    await page.locator('#retry-load').focus(); await page.keyboard.press('Enter');
    await ready(page);
    assert.equal(await page.locator('#project-grid .project-card').count(), laneIds.length);
    await page.locator('#board-link').click();
    await page.locator('#tasks').waitFor({ state: 'visible' });
    assert.equal((await taskIds(page)).length, 12);
    await noOverflow(page, 'recovered dashboard');
    report.extra_scenarios.push({ id: 'load-failure-retry', status: 'pass', expected_fault: 'one 503 response for tasks.json', result: 'Visible error recovered through keyboard activation of Retry; four projects and the task board load.' });
    await context.close(); activePage = null;
  }

  // Invalid new-lane metadata must fail visibly before links or coverage are rendered.
  for (const fault of ['missing-notebook-language-row', 'unsafe-preview-path', 'wrong-game-preview', 'unsafe-preview-query', 'bad-resting-date', 'resting-without-version']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); activePage = page; watch(page, fault);
    let malformed = true;
    await page.route('**/data/source-manifest.json', async route => {
      if (!malformed) { await route.continue(); return; }
      const broken = structuredClone(manifest);
      if (fault === 'missing-notebook-language-row') broken.release_preparation.engineering = broken.release_preparation.engineering.filter(row => row.lane !== 'notebook');
      else if (fault === 'wrong-game-preview') broken.sources.find(source => source.lane === 'vivid').development_preview_path = 'development/small-hours/0.3.0/';
      else if (fault === 'unsafe-preview-query') broken.sources.find(source => source.lane === 'bell').development_preview_query = '?redirect=https://example.com';
      else if (fault === 'bad-resting-date') broken.sources.find(source => source.lane === 'memorable').resting_since_utc = '2027-02-30';
      else if (fault === 'resting-without-version') delete broken.sources.find(source => source.lane === 'memorable').development_version;
      else {
        const notebook = broken.sources.find(source => source.lane === 'notebook');
        notebook.development_preview_path = 'development/toms-notebook/../../other/';
        notebook.development_build_sha256 = 'a'.repeat(64);
      }
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(broken) });
    });
    await page.goto(base + '/IndiaGames/', { waitUntil: 'domcontentloaded' });
    await page.locator('#load-error').waitFor({ state: 'visible' });
    assert.equal(await page.locator('#project-grid .project-card').count(), 0);
    assert.equal(await page.locator('#localization-rows tr').count(), 0);
    malformed = false;
    await page.locator('#retry-load').click();
    await ready(page);
    assert.equal(await page.locator('#project-grid .project-card').count(), laneIds.length);
    assert.equal(await page.locator('#localization-rows tr').count(), laneIds.length);
    report.extra_scenarios.push({ id: fault, status: 'pass', result: 'Invalid language, preview or resting metadata was rejected before rendering; retry restored all four lanes.' });
    await context.close(); activePage = null;
  }

  // Check the intermediate layout independently of the desktop/narrow breakpoints.
  {
    const context = await browser.newContext({ viewport: { width: 768, height: 1024 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); activePage = page; watch(page, 'tablet-layout');
    await page.goto(base + '/IndiaGames/', { waitUntil: 'networkidle' }); await ready(page);
    await noOverflow(page, 'tablet overview');
    assert.ok(await page.locator('.project-image').evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0)));
    await revealImages(page);
    const shot = 'project-768-overview.jpg';
    await page.screenshot({ path: join(out, shot), type: 'jpeg', quality: 78, fullPage: true }); report.screenshots.push(shot);
    await page.locator('#board-link').click();
    await page.locator('#tasks').waitFor({ state: 'visible' });
    await noOverflow(page, 'tablet board');
    await openDetails(page);
    report.extra_scenarios.push({ id: 'tablet-layout', status: 'pass', viewport: { width: 768, height: 1024 }, result: 'Images loaded, overview and board have no horizontal overflow, keyboard detail works. Browser viewport only; no physical-device claim.' });
    await context.close(); activePage = null;
  }

  // Actual computed font sizes are doubled; this is not a physical device or browser zoom claim.
  {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const page = await context.newPage(); activePage = page; watch(page, 'enlarged-text');
    await page.goto(base + '/IndiaGames/', { waitUntil: 'networkidle' }); await ready(page);
    const fontChange = await page.evaluate(() => {
      const elements = [...document.body.querySelectorAll('*')].filter(node => !['SCRIPT', 'STYLE', 'SVG', 'PATH'].includes(node.tagName));
      const sizes = elements.map(node => [node, parseFloat(getComputedStyle(node).fontSize)]);
      for (const [node, size] of sizes) node.style.fontSize = size * 2 + 'px';
      const before = sizes.find(([node]) => node.id === 'page-title')[1];
      return { before, after: parseFloat(getComputedStyle(document.querySelector('#page-title')).fontSize), method: 'Doubled computed CSS font sizes at 390 CSS px; not browser zoom.' };
    });
    assert.equal(fontChange.after, fontChange.before * 2);
    await noOverflow(page, 'doubled text overview');
    await page.locator('#board-link').click();
    await page.locator('#tasks').waitFor({ state: 'visible' });
    await noOverflow(page, 'doubled text board');
    await openDetails(page);
    const shot = 'project-390-enlarged-text.jpg';
    await page.screenshot({ path: join(out, shot), type: 'jpeg', quality: 78, fullPage: true }); report.screenshots.push(shot);
    report.extra_scenarios.push({ id: 'enlarged-text', status: 'pass', ...fontChange, result: 'Overview and board reflow without horizontal overflow; keyboard task detail remains operable.' });
    await context.close(); activePage = null;
  }
}

try {
  report.checkout_before = { commit: git(['rev-parse', 'HEAD']), branch: git(['branch', '--show-current']), status: git(['status', '--porcelain=v1', '--untracked-files=all']) };
  await mkdir(out, { recursive: false }); created = true;
  report.input_sha256 = await hashes();
  const [tasks, manifest, presentation, releases] = await Promise.all(['data/tasks.json', 'data/source-manifest.json', 'data/hub-presentation.json', 'data/releases.json'].map(json));
  await verifyIdentity(tasks, manifest, presentation, releases);
  server = await makeServer();
  const base = 'http://127.0.0.1:' + server.address().port;
  const pw = await loadPlaywright();
  browser = await pw.chromium.launch({ executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium', headless: true, args: ['--no-sandbox'] });
  report.browser_version = browser.version();
  await checkJourney(base, tasks, manifest, presentation, releases);
  await verifyLinks(base);
  assert.deepEqual(await hashes(), report.input_sha256, 'Inputs changed while QA was running; rerun against one stable revision.');
  assert.deepEqual(report.errors, []);
  report.status = 'pass';
} catch (error) {
  report.status = 'fail'; report.failure = error.stack; process.exitCode = 1;
  if (activePage) try { await activePage.screenshot({ path: join(out, 'failure.png'), fullPage: true }); report.screenshots.push('failure.png'); } catch { /* Original error remains authoritative. */ }
} finally {
  if (browser) await browser.close();
  if (server) await new Promise(done => server.close(done));
  if (created) { report.completed_at = new Date().toISOString(); await writeFile(join(out, 'report.json'), JSON.stringify(report, null, 2) + '\n'); }
  console.log(JSON.stringify({ status: report.status, groups: report.viewport_groups.filter(group => group.status === 'pass').length, static_checks: report.static_checks.length, output: out, failure: report.failure }));
}
