import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url)), args = process.argv.slice(2);
const arg = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const out = arg('--out', null), mount = arg('--mount', '/IndiaGames/development/toms-notebook/0.2.1/');
if (!out || !mount.startsWith('/') || !mount.endsWith('/')) throw Error('Use --out /private/path and --mount /path/');
await mkdir(out, { recursive: true });
const pw = await import(process.env.NOTEBOOK_PLAYWRIGHT_MODULE || 'playwright');
const report = { status:'running', started_at:new Date().toISOString(), mount, browser_version:null, assertions:0, measurements:[], cases:[], errors:[], limitation:'Automated demo QA of on-screen words; ja and zh-Hans remain drafts until a fluent reader reviews them.' };
const build=path.join(root,'dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.ttf':'font/ttf','.webp':'image/webp','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{const uri=new URL(req.url,'http://localhost').pathname;if(!uri.startsWith(mount))throw Error('route');const file=path.resolve(build,decodeURIComponent(uri.slice(mount.length))||'index.html');if(!file.startsWith(build+path.sep))throw Error('escape');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await pw.chromium.launch({headless:true,...(process.env.NOTEBOOK_CHROMIUM_EXECUTABLE?{executablePath:process.env.NOTEBOOK_CHROMIUM_EXECUTABLE}:{})}); report.browser_version=browser.version();
const check=(value,message)=>{report.assertions++;assert.ok(value,message);};
async function line(page,moves){await page.locator('#ink').focus();await page.keyboard.press('Space');for(const[key,count]of moves)for(let i=0;i<count;i++)await page.keyboard.press(key);await page.keyboard.press('Space');}
let currentPage;
try{
  // TN-27:英文计数器单复数;花园页一笔的纸页写 "1 mark · Revisit";ja 与 zh-Hans 的计数不变
  const counters=[];
  for(const [locale,unit] of [['en',null],['ja','筆'],['zh-Hans','笔']]){
    const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));await page.goto(`${origin}${mount}?lang=${locale}`,{waitUntil:'networkidle'});
    const counter=()=>page.locator('.page-actions>span').textContent();
    await line(page,[['ArrowRight',3]]);const one=await counter();
    await line(page,[['ArrowRight',3]]);const two=await counter();
    // 未勾选保存,重新加载得到全新的花园,笔尖回到第一页起点
    await page.reload({waitUntil:'networkidle'});
    await line(page,[['ArrowUp',14],['ArrowRight',67],['ArrowDown',14]]);await page.locator('[data-action=run]').click();await page.locator('[data-action=next]').click();
    await line(page,[['ArrowRight',29],['ArrowDown',24],['ArrowLeft',29],['ArrowUp',24]]);await page.locator('[data-action=run]').click();await page.locator('[data-action=next]').click();
    await line(page,[['ArrowRight',68]]);await page.locator('[data-action=run]').click();await page.locator('[data-action=next]').click();
    const garden=await page.locator('.gallery-pages span').allTextContents();
    counters.push({locale,unit,one,two,garden});await context.close();
  }
  console.log(JSON.stringify(counters));
  for(const c of counters){
    if(c.locale==='en'){check(c.one==='1 mark'&&c.two==='2 marks',`TN-27 en counter: "${c.one}", "${c.two}"`);check(c.garden.every(s=>s==='1 mark · Revisit'),`TN-27 en garden: ${c.garden.join(' | ')}`);}
    else check(c.one===`1 ${c.unit}`&&c.two===`2 ${c.unit}`&&c.garden.every(s=>s.startsWith(`1 ${c.unit} · `)),`TN-27 ${c.locale} counters unchanged: ${JSON.stringify(c)}`);
    report.cases.push({id:`TN-27-${c.locale}`,status:'passed'});
  }
  // TN-28:英文浏览器选择简体中文;勾选保存后重新加载仍为 zh-Hans,不勾选则不写入任何存储键
  const kept=[];
  for(const remember of [true,false]){
    const context=await browser.newContext({viewport:{width:1280,height:800},locale:'en-US'}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));await page.goto(`${origin}${mount}`,{waitUntil:'networkidle'});
    const initial=await page.evaluate(()=>document.documentElement.lang);
    await page.locator('#language').selectOption({label:'简体中文'});
    if(remember)await page.locator('#save').click();
    await page.reload({waitUntil:'networkidle'});
    kept.push({remember,initial,afterReload:await page.evaluate(()=>document.documentElement.lang),keys:await page.evaluate(()=>Object.keys(localStorage))});await context.close();
  }
  console.log(JSON.stringify(kept));
  for(const k of kept){
    check(k.initial==='en',`TN-28: English browser opens in en (${k.initial})`);
    if(k.remember)check(k.afterReload==='zh-Hans',`TN-28 remembered: reload shows ${k.afterReload}`);
    else check(k.keys.length===0,`TN-28 unsaved: storage keys ${k.keys.join(',')}`);
    report.cases.push({id:`TN-28-${k.remember?'remembered':'unsaved'}`,status:'passed'});
  }
  check(report.errors.length===0,`Page errors: ${report.errors.join(';')}`);report.status='passed';
}catch(error){report.status='failed';report.failure=String(error.stack||error);if(currentPage&&!currentPage.isClosed())await currentPage.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw error;}
finally{report.finished_at=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,cases:report.cases.length,assertions:report.assertions,out}));}
