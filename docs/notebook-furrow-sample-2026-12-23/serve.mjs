// 本地服务器与浏览器：探针目录或样张目录都由这里打开；/three/ 给出从 cdnjs 取回的两个文件
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const { chromium } = createRequire(import.meta.url)('/opt/node-tools/node_modules/playwright');
const LIBRARY = { 'three.module.js': 'three.module.min.js', 'three.core.js': 'three.core.min.js' };

export async function serve(folder) {
  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url, 'http://localhost');
    const name = path.basename(pathname) || 'index.html';
    const file = pathname.startsWith('/three/') ? path.join(import.meta.dirname, 'cdn', LIBRARY[name]) : path.join(folder, name);
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': file.endsWith('.html') ? 'text/html' : 'text/javascript' });
    response.end(body);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return { address: `http://127.0.0.1:${server.address().port}/`, close: () => server.close() };
}
export const launch = (options) => chromium.launch(options);
