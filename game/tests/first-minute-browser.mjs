import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES } from '../src/ink/content.ts';
const root = fileURLToPath(new URL('../', import.meta.url)), args = process.argv.slice(2);
const arg = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const out = arg('--out', null), mount = arg('--mount', '/IndiaGames/development/toms-notebook/0.2.1/');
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
  check(report.errors.length===0,`Page errors: ${report.errors.join(';')}`);report.status='passed';
}catch(error){report.status='failed';report.failure=String(error.stack||error);if(currentPage&&!currentPage.isClosed())await currentPage.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw error;}
finally{report.finished_at=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,cases:report.cases.length,assertions:report.assertions,out}));}
