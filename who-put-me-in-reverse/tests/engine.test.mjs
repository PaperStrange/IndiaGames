import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import packageInfo from '../package.json' with { type: 'json' };

const { phaser: version } = packageInfo.devDependencies;
const readText = (path) => readFileSync(new URL(path, import.meta.url), 'utf8');

test('the engine and its licence file are of the Phaser version in package.json', () => {
  assert.ok(readText('../engine/phaser.esm.min.js').startsWith(`/*! Phaser ${version} `), `run npm run build:engine for Phaser ${version}`);
  assert.ok(readText('../public/phaser-parts-licenses.txt').startsWith(`Phaser ${version}\n`), `read the authors named in Phaser ${version} for public/phaser-parts-licenses.txt`);
});
