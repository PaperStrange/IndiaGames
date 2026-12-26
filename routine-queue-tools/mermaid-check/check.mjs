// 用 mermaid 本身解析一个 Markdown 文件里的每一张图。用法: node check.mjs <file.md>
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import MarkdownIt from 'markdown-it';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const charts = new MarkdownIt().parse(readFileSync(process.argv[2], 'utf8'), {})
  .filter((token) => token.type === 'fence' && token.info.trim() === 'mermaid')
  .map((token) => token.content);

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(pathToFileURL(new URL('blank.html', import.meta.url).pathname).href);
await page.addScriptTag({ path: new URL('node_modules/mermaid/dist/mermaid.min.js', import.meta.url).pathname });
for (const chart of charts) {
  const { type, tasks } = await page.evaluate(async (text) => {
    const parsed = await window.mermaid.parse(text);
    const { svg } = await window.mermaid.render('chart', text);
    const texts = [...new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('text')].map((node) => node.textContent.trim()).filter(Boolean);
    return { type: parsed.diagramType, tasks: texts.length };
  }, chart);
  console.log(`${type}: parsed and rendered, ${tasks} texts`);
}
await browser.close();
