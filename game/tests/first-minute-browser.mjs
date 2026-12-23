import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES } from '../src/ink/content.ts';
const root = fileURLToPath(new URL('../', import.meta.url)), args = process.argv.slice(2);
const arg = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const out = arg('--out', null), mount = arg('--mount', '/IndiaGames/development/toms-notebook/0.3.1/');
if (!out || !mount.startsWith('/') || !mount.endsWith('/')) throw Error('Use --out /private/path and --mount /path/');
await mkdir(out, { recursive: true });
const pw = await import(process.env.NOTEBOOK_PLAYWRIGHT_MODULE || 'playwright');
const report = { status:'running', started_at:new Date().toISOString(), mount, browser_version:null, assertions:0, measurements:[], cases:[], errors:[], limitation:'Automated demo QA on scripted first-minute routes; not human comprehension or physical device evidence.' };
const build=path.join(root,'dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.ttf':'font/ttf','.webp':'image/webp','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{const uri=new URL(req.url,'http://localhost').pathname;if(!uri.startsWith(mount))throw Error('route');const file=path.resolve(build,decodeURIComponent(uri.slice(mount.length))||'index.html');if(!file.startsWith(build+path.sep))throw Error('escape');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await pw.chromium.launch({headless:true,...(process.env.NOTEBOOK_CHROMIUM_EXECUTABLE?{executablePath:process.env.NOTEBOOK_CHROMIUM_EXECUTABLE}:{})}); report.browser_version=browser.version();
const check=(value,message)=>{report.assertions++;assert.ok(value,message);};
const views=[{id:'laptop',width:1280,height:800},{id:'phone',width:390,height:844}];
const tapOrClick=async(page,locator,touch)=>touch?locator.tap():locator.click();
// 在 scroll 0 处画一笔;不调用 scrollIntoView,第一笔必须落在首屏内
async function strokeAtTop(page,points,touch){
  const r=await page.locator('#ink').boundingBox();
  const coords=points.map(([x,y])=>({x:r.x+x/840*r.width,y:r.y+y/520*r.height}));
  if(touch){const cdp=await page.context().newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...coords[0],id:1}]});for(const p of coords.slice(1)){await new Promise(resolve=>setTimeout(resolve,40));await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...p,id:1}]});}await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();}
  else{await page.mouse.move(coords[0].x,coords[0].y);await page.mouse.down();for(const p of coords.slice(1))await page.mouse.move(p.x,p.y);await page.mouse.up();}
}
const bottoms=page=>page.evaluate(()=>({scrollY,viewport:innerHeight,paper:document.querySelector('.paper').getBoundingClientRect().bottom,result:document.querySelector('.result').getBoundingClientRect().bottom,run:document.querySelector('[data-action=run]').getBoundingClientRect().bottom}));
let currentPage;
try{
  // TN-20:第一笔之后,纸页、结果行与测试按钮都在首屏内
  for(const locale of LOCALES)for(const viewport of views){
    const touch=viewport.id==='phone',context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));
    const id=`TN-20-${locale}-${viewport.id}`;await page.goto(`${origin}${mount}?lang=${locale}`,{waitUntil:'networkidle'});
    await strokeAtTop(page,[[80,260],[200,260],[320,260]],touch);
    report.measurements.push({id,...await bottoms(page)});await context.close();
  }
  console.log(JSON.stringify(report.measurements));
  for(const m of report.measurements){
    check(m.scrollY===0,`${m.id}: stroke leaves scroll at 0 (${m.scrollY})`);
    for(const part of ['paper','result','run'])check(m[part]<=m.viewport,`${m.id}: ${part} bottom ${m[part]} within ${m.viewport}`);
    report.cases.push({id:m.id,status:'passed'});
  }
  // TN-21:花园页上有一个在视口内的控件,至多两次输入回到全新的第一页,不重新加载
  const restart=[];
  for(const viewport of views)for(const remember of [true,false]){
    const touch=viewport.id==='phone',context=await browser.newContext({viewport,hasTouch:touch,isMobile:touch,reducedMotion:'reduce'}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));
    const id=`TN-21-${viewport.id}-${remember?'remembered':'unsaved'}`;await page.goto(`${origin}${mount}?lang=en`,{waitUntil:'networkidle'});
    if(remember)await tapOrClick(page,page.locator('#save'),touch);
    async function keys(moves){await page.locator('#ink').focus();await page.keyboard.press('Space');for(const[key,count]of moves)for(let i=0;i<count;i++)await page.keyboard.press(key);await page.keyboard.press('Space');await page.keyboard.press('Enter');}
    const next=()=>tapOrClick(page,page.locator('[data-action=next]'),touch);
    await keys([['ArrowUp',14],['ArrowRight',67],['ArrowDown',14]]);await next();
    await keys([['ArrowRight',29],['ArrowDown',24],['ArrowLeft',29],['ArrowUp',24]]);await next();
    await keys([['ArrowRight',68]]);await next();
    check(await page.locator('.gallery').count()===1,`${id}: garden screen reached`);
    await page.evaluate(()=>{window.sameDocument=true;});
    const control=page.locator('.gallery [data-action=restart]');
    check(await control.count()===1,`${id}: garden screen has a restart control`);
    const box=await control.evaluate(el=>{const r=el.getBoundingClientRect();return{top:r.top,bottom:r.bottom,left:r.left,right:r.right,inside:r.top>=0&&r.bottom<=innerHeight&&r.left>=0&&r.right<=innerWidth};});
    let inputs=0;page.on('dialog',dialog=>{inputs++;dialog.accept();});
    await tapOrClick(page,control,touch);inputs++;
    const state=await page.evaluate(()=>({sameDocument:window.sameDocument===true,current:document.querySelector('.folios [aria-current=page]')?.dataset.page,count:document.querySelector('.page-actions>span')?.textContent,locked:[1,2].map(i=>document.querySelector(`.folios [data-page="${i}"]`).disabled),stored:localStorage.getItem('toms-notebook.margin-garden.v2')}));
    restart.push({id,box,inputs,...state});await context.close();
  }
  console.log(JSON.stringify(restart));
  for(const r of restart){
    check(r.box.inside,`${r.id}: restart control inside viewport ${JSON.stringify(r.box)}`);
    check(r.inputs<=2,`${r.id}: ${r.inputs} inputs`);
    check(r.sameDocument,`${r.id}: no reload`);
    check(r.current==='0'&&r.count==='0 marks'&&r.locked.every(Boolean),`${r.id}: fresh first page ${JSON.stringify(r)}`);
    if(r.id.endsWith('unsaved'))check(r.stored===null,`${r.id}: nothing stored without consent`);
    else check(JSON.parse(r.stored).unlocked===0,`${r.id}: remembered garden restarts`);
    report.cases.push({id:r.id,status:'passed'});
  }
  check(report.errors.length===0,`Page errors: ${report.errors.join(';')}`);report.status='passed';
}catch(error){report.status='failed';report.failure=String(error.stack||error);if(currentPage&&!currentPage.isClosed())await currentPage.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw error;}
finally{report.finished_at=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,cases:report.cases.length,assertions:report.assertions,out}));}
