// Verify emitted HTML and third-party notices, including an exported build when a directory is supplied.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const packageJson = JSON.parse(await readFile(resolve(root, "package.json"), "utf8"));
const lock = JSON.parse(await readFile(resolve(root, "package-lock.json"), "utf8"));
assert.equal(lock.version, packageJson.version, "Lockfile version must match the package");
assert.equal(lock.packages[""].version, packageJson.version, "Root lock package must match the package");
const directory = resolve(process.argv[2] || resolve(root, "dist"));
const html = await readFile(resolve(directory, "index.html"), "utf8");
const badges = [...html.matchAll(/<span id="build-version">([^<]+)<\/span>/g)];
assert.equal(badges.length, 1, "Built HTML needs one visible version badge");
assert.equal(badges[0][1], `Work in progress · ${packageJson.version}`, "Built badge must match the package version");
assert.equal(html.includes("%PACKAGE_VERSION%"), false, "Version placeholder must be transformed");
console.log(`Verified built version badge: ${packageJson.version}`);
// bundle 里打包了 Tone.js，notices 必须带上所装 tone package 的 LICENSE.md 全文
const toneVersion = JSON.parse(await readFile(resolve(root, "package-lock.json"), "utf8")).packages["node_modules/tone"].version;
const toneLicense = await readFile(resolve(root, "node_modules/tone/LICENSE.md"), "utf8");
const notices = await readFile(resolve(directory, "third-party-notices.txt"), "utf8");
assert.ok(notices.includes(`tone ${toneVersion}\n${toneLicense}`), "Notices must carry the Tone.js licence text");
console.log(`Verified Tone.js ${toneVersion} licence in third-party-notices.txt`);
