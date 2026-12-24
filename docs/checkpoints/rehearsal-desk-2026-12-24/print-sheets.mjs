import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { basename } from 'node:path';

const { chromium } = createRequire('/opt/node-tools/node_modules/')('playwright');
const [outputFolder, fontSizePt, ...sheets] = process.argv.slice(2);
const STYLE = `
  body { font: ${fontSizePt}pt/1.25 "Noto Sans", "Noto Sans CJK SC", sans-serif; margin: 0; }
  h1 { font-size: 1.5em; margin: 0 0 .3em; } p, ul, ol { margin: .35em 0; }
  table { border-collapse: collapse; width: 100%; margin: .3em 0; }
  td, th { border: .5pt solid #666; padding: .15em .4em; text-align: left; vertical-align: top; }
  h2 { font-size: 1.2em; break-before: page; } ul { padding-left: 1.4em; } a { color: inherit; }`;

mkdirSync(outputFolder, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage();
for (const sheet of sheets) {
  const body = execFileSync('pandoc', ['--from=gfm', '--to=html', sheet], { encoding: 'utf8' });
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>${STYLE}</style>${body}`);
  const pdf = `${outputFolder}/${basename(sheet, '.md')}.pdf`;
  writeFileSync(pdf, await page.pdf({ format: 'A4', margin: { top: '9mm', bottom: '9mm', left: '10mm', right: '10mm' } }));
  const pages = execFileSync('pdfinfo', [pdf], { encoding: 'utf8' }).match(/Pages:\s+(\d+)/)[1];
  const heightPx = await page.evaluate(() => document.body.scrollHeight);
  console.log(basename(sheet), 'pages', pages, 'height at 1280 px', heightPx, 'characters', readFileSync(sheet, 'utf8').length);
}
await browser.close();
