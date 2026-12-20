import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES } from '../src/ink/content.ts';
const root = fileURLToPath(new URL('../', import.meta.url)), args = process.argv.slice(2);
const arg = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const out = arg('--out', null), mount = arg('--mount', '/IndiaGames/development/toms-notebook/0.3.0/');
if (!out || !mount.startsWith('/') || !mount.endsWith('/')) throw Error('Use --out /private/path and --mount /path/');
await mkdir(out, { recursive: true });
const pw = await import(process.env.NOTEBOOK_PLAYWRIGHT_MODULE || 'playwright');
const report = { status:'running', started_at:new Date().toISOString(), mount, browser_version:null, assertions:0, measurements:[], cases:[], errors:[], limitation:'Automated demo QA in emulated phone viewports; not physical-device comfort or human evidence.' };
const build=path.join(root,'dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.ttf':'font/ttf','.webp':'image/webp','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{const uri=new URL(req.url,'http://localhost').pathname;if(!uri.startsWith(mount))throw Error('route');const file=path.resolve(build,decodeURIComponent(uri.slice(mount.length))||'index.html');if(!file.startsWith(build+path.sep))throw Error('escape');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await pw.chromium.launch({headless:true,...(process.env.NOTEBOOK_CHROMIUM_EXECUTABLE?{executablePath:process.env.NOTEBOOK_CHROMIUM_EXECUTABLE}:{})}); report.browser_version=browser.version();
const check=(value,message)=>{report.assertions++;assert.ok(value,message);};
const views=[{id:'portrait',width:390,height:844},{id:'landscape',width:844,height:390}];
// 测量规则与触屏审计相同;复选框以包住它的 label 为点按区域。
// 功能文字指玩家阅读后要操作的文字:版本号、引言小标题与 .fine 说明文字以及纸页插图里的标注不计入
const measure=page=>page.evaluate(()=>{
  const visible=node=>node.checkVisibility({opacityProperty:true,visibilityProperty:true})&&node.getBoundingClientRect().width>1&&node.getBoundingClientRect().height>1;
  const name=node=>`${node.tagName.toLowerCase()}${node.id?'#'+node.id:''}${node.dataset.action?'['+node.dataset.action+']':''}${node.className&&typeof node.className==='string'?'.'+node.className.split(' ')[0]:''}`;
  const small=[];
  for(const node of document.querySelectorAll('button,a[href],input,select,summary,canvas')){
    if(!visible(node))continue;const box=((node.matches('input[type=checkbox]')&&node.closest('label'))||node).getBoundingClientRect();
    if(Math.min(box.width,box.height)<44)small.push(`${name(node)} ${Math.round(box.width)}x${Math.round(box.height)}`);
  }
  const tiny=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  for(let text=walker.nextNode();text;text=walker.nextNode()){
    const parent=text.parentElement;if(!text.textContent.trim()||!parent||parent.closest('svg,.edition,.intro .eyebrow,.fine')||!visible(parent))continue;
    const range=document.createRange();range.selectNodeContents(text);const rect=range.getBoundingClientRect();if(rect.width<=1||rect.height<=1)continue;
    const size=parseFloat(getComputedStyle(parent).fontSize);if(size<14)tiny.push(`${name(parent)} ${size}px "${text.textContent.trim().slice(0,24)}"`);
  }
  const scroller=document.scrollingElement;
  return{small,tiny,overflow:scroller.scrollWidth-scroller.clientWidth,paperWidth:Math.round(document.querySelector('.paper')?.getBoundingClientRect().width??-1)};
});
let currentPage;
try{
  // TN-25:手机竖放与横放,三种语言,沿审计路线的每个画面测量文字、控件、纸页宽度与水平溢出
  for(const locale of LOCALES)for(const viewport of views){
    const context=await browser.newContext({viewport,hasTouch:true,isMobile:true,reducedMotion:'reduce'}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));
    const id=`TN-25-${locale}-${viewport.id}`;await page.goto(`${origin}${mount}?lang=${locale}`,{waitUntil:'networkidle'});
    const states=[];const record=async step=>states.push({step,...await measure(page)});
    async function keys(moves){await page.locator('#ink').focus();await page.keyboard.press('Space');for(const[key,count]of moves)for(let i=0;i<count;i++)await page.keyboard.press(key);await page.keyboard.press('Space');await page.locator('[data-action=run]').tap();}
    await record('page-1-start');await page.locator('summary').tap();await record('hints-open');
    await keys([['ArrowUp',14],['ArrowRight',67],['ArrowDown',14]]);await record('page-1-watered');await page.locator('[data-action=next]').tap();
    await keys([['ArrowRight',29],['ArrowDown',24],['ArrowLeft',29],['ArrowUp',24]]);await record('page-2-sheltered');await page.locator('[data-action=next]').tap();
    await keys([['ArrowRight',68]]);await record('page-3-free');await page.locator('[data-action=next]').tap();await record('garden');
    report.measurements.push({id,states});await context.close();
  }
  console.log(JSON.stringify(report.measurements.map(m=>({id:m.id,small:[...new Set(m.states.flatMap(s=>s.small))],tiny:[...new Set(m.states.flatMap(s=>s.tiny))].slice(0,12),overflow:Math.max(...m.states.map(s=>s.overflow)),paperWidth:m.states[0].paperWidth}))));
  for(const m of report.measurements){
    for(const s of m.states){
      check(s.tiny.length===0,`${m.id} ${s.step}: text under 14 px ${s.tiny.join('; ')}`);
      check(s.small.length===0,`${m.id} ${s.step}: controls under 44 px ${s.small.join('; ')}`);
      check(s.overflow===0,`${m.id} ${s.step}: ${s.overflow} px horizontal overflow`);
    }
    if(m.id.endsWith('portrait'))check(m.states[0].paperWidth>=351,`${m.id}: page ${m.states[0].paperWidth} px wide`);
    report.cases.push({id:m.id,status:'passed'});
  }
  // TN-26:成功放水 4 秒后 flow 动画全部停下;reduce 时一个也不开始
  const flows=[];
  for(const reducedMotion of ['no-preference','reduce']){
    const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));await page.goto(`${origin}${mount}?lang=en`,{waitUntil:'networkidle'});
    await page.locator('#ink').focus();await page.keyboard.press('Space');
    for(const[key,count]of[['ArrowUp',14],['ArrowRight',67],['ArrowDown',14]])for(let i=0;i<count;i++)await page.keyboard.press(key);
    await page.keyboard.press('Space');await page.locator('[data-action=run]').click();
    const running=()=>page.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='flow'&&a.playState==='running').length);
    const started=await page.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='flow').length);
    const atStart=await running();await page.waitForTimeout(4000);
    flows.push({reducedMotion,result:await page.locator('.result').getAttribute('data-result'),started,atStart,after4s:await running()});await context.close();
  }
  console.log(JSON.stringify(flows));
  for(const f of flows){
    check(f.result==='watered',`TN-26 ${f.reducedMotion}: water reached the seed`);
    if(f.reducedMotion==='reduce')check(f.started===0,`TN-26 reduce: ${f.started} flow animations started`);
    else check(f.atStart>0&&f.after4s===0,`TN-26 no-preference: ${f.atStart} running at release, ${f.after4s} after 4 s`);
    report.cases.push({id:`TN-26-${f.reducedMotion}`,status:'passed'});
  }
  check(report.errors.length===0,`Page errors: ${report.errors.join(';')}`);report.status='passed';
}catch(error){report.status='failed';report.failure=String(error.stack||error);if(currentPage&&!currentPage.isClosed())await currentPage.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw error;}
finally{report.finished_at=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,cases:report.cases.length,assertions:report.assertions,out}));}
