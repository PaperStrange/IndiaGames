import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url)), args = process.argv.slice(2);
const arg = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const out = arg('--out', null), mount = arg('--mount', '/IndiaGames/development/toms-notebook/0.3.0/');
if (!out || !mount.startsWith('/') || !mount.endsWith('/')) throw Error('Use --out /private/path and --mount /path/');
await mkdir(out, { recursive: true });
const pw = await import(process.env.NOTEBOOK_PLAYWRIGHT_MODULE || 'playwright');
const report = { status:'running', started_at:new Date().toISOString(), mount, browser_version:null, assertions:0, measurements:[], cases:[], errors:[], limitation:'Automated demo QA of feedback events; the look of the motion is for the owner to judge.' };
const build=path.join(root,'dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.ttf':'font/ttf','.webp':'image/webp','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{const uri=new URL(req.url,'http://localhost').pathname;if(!uri.startsWith(mount))throw Error('route');const file=path.resolve(build,decodeURIComponent(uri.slice(mount.length))||'index.html');if(!file.startsWith(build+path.sep))throw Error('escape');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await pw.chromium.launch({headless:true,...(process.env.NOTEBOOK_CHROMIUM_EXECUTABLE?{executablePath:process.env.NOTEBOOK_CHROMIUM_EXECUTABLE}:{})}); report.browser_version=browser.version();
const check=(value,message)=>{report.assertions++;assert.ok(value,message);};
// 记录点击测试按钮的时刻与之后开始的 CSS 动画
const watchAnimations=page=>page.addInitScript(()=>{window.animationLog=[];document.addEventListener('click',event=>{if(event.target.closest('[data-action=run]'))window.testClickAt=performance.now();},true);document.addEventListener('animationstart',event=>window.animationLog.push({name:event.animationName,at:performance.now()}),true);});
const startedWithin=(page,ms)=>page.evaluate(limit=>window.animationLog.filter(a=>a.at>=window.testClickAt&&a.at-window.testClickAt<=limit).map(a=>a.name),ms);
async function keys(page,moves){await page.locator('#ink').focus();await page.keyboard.press('Space');for(const[key,count]of moves)for(let i=0;i<count;i++)await page.keyboard.press(key);await page.keyboard.press('Space');}
const test=async page=>{await page.evaluate(()=>{window.animationLog=[];});await page.locator('[data-action=run]').click();await page.waitForTimeout(350);};
let currentPage;
try{
  // TN-22:灰的成功(第 2 页)与蛾的失败(第 3 页)在 300 ms 内各开始至少一个动画;reduce 时为 0
  for(const reducedMotion of ['no-preference','reduce']){
    const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));await watchAnimations(page);await page.goto(`${origin}${mount}?lang=en`,{waitUntil:'networkidle'});
    await keys(page,[['ArrowUp',14],['ArrowRight',67],['ArrowDown',14]]);await test(page);await page.locator('[data-action=next]').click();
    await keys(page,[['ArrowRight',29],['ArrowDown',24],['ArrowLeft',29],['ArrowUp',24]]);await test(page);
    const ash={result:await page.locator('.result').getAttribute('data-result'),started:await startedWithin(page,300)};
    await page.locator('[data-action=next]').click();await test(page);
    const moth={result:await page.locator('.result').getAttribute('data-result'),started:await startedWithin(page,300)};
    report.measurements.push({reducedMotion,ash,moth});await context.close();
  }
  console.log(JSON.stringify(report.measurements));
  for(const m of report.measurements){
    check(m.ash.result==='sheltered'&&m.moth.result==='closed',`TN-22 ${m.reducedMotion}: route reached ash success and moth failure`);
    const expected=m.reducedMotion==='reduce'?0:1;
    for(const part of ['ash','moth'])check(expected?m[part].started.length>=1:m[part].started.length===0,`TN-22 ${m.reducedMotion} ${part}: ${m[part].started.length} animations within 300 ms`);
    report.cases.push({id:`TN-22-${m.reducedMotion}`,status:'passed'});
  }
  // TN-23:每个测试结果只在一个 live region 中出现;翻页后与花园页上 #save-status 不留前一页的结果
  const announcements=[];
  for(const remember of [false,true]){
    const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));await page.goto(`${origin}${mount}?lang=en`,{waitUntil:'networkidle'});
    if(remember)await page.locator('#save').click();
    const sentences=[];
    const regionsHolding=()=>page.evaluate(()=>{const sentence=document.querySelector('.result p').textContent;return{sentence,regions:[...document.querySelectorAll('[role=status],[aria-live]')].filter(el=>el.textContent.includes(sentence)).length};});
    const tested=async step=>{await page.locator('[data-action=run]').click();const r=await regionsHolding();sentences.push(r.sentence);announcements.push({remember,step,...r});};
    const lower=async step=>{const text=await page.locator('#save-status').textContent();announcements.push({remember,step,saveStatus:text,stale:sentences.filter(s=>text.includes(s))});};
    await tested('water-dry');await keys(page,[['ArrowUp',14],['ArrowRight',67],['ArrowDown',14]]);await tested('water-ok');
    await page.locator('[data-action=next]').click();await lower('turn-to-2');
    await tested('ash-exposed');await keys(page,[['ArrowRight',29],['ArrowDown',24],['ArrowLeft',29],['ArrowUp',24]]);await tested('ash-ok');
    await page.locator('[data-action=next]').click();await lower('turn-to-3');
    await tested('moth-closed');await keys(page,[['ArrowRight',68]]);await tested('moth-ok');
    await page.locator('[data-action=next]').click();await lower('garden');
    await context.close();
  }
  console.log(JSON.stringify(announcements));
  for(const a of announcements){
    if(a.regions!==undefined)check(a.regions===1,`TN-23 ${a.remember?'remembered':'unsaved'} ${a.step}: result in ${a.regions} live regions`);
    else check(a.stale.length===0,`TN-23 ${a.remember?'remembered':'unsaved'} ${a.step}: save status holds "${a.saveStatus}"`);
  }
  report.cases.push({id:'TN-23-unsaved',status:'passed'},{id:'TN-23-remembered',status:'passed'});
  check(report.errors.length===0,`Page errors: ${report.errors.join(';')}`);report.status='passed';
}catch(error){report.status='failed';report.failure=String(error.stack||error);if(currentPage&&!currentPage.isClosed())await currentPage.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw error;}
finally{report.finished_at=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,cases:report.cases.length,assertions:report.assertions,out}));}
