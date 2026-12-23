import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LOCALES, CATALOGS } from '../src/ink/content.ts';
const root = fileURLToPath(new URL('../', import.meta.url)), args = process.argv.slice(2);
const arg = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const out = arg('--out', null), mount = arg('--mount', '/IndiaGames/development/toms-notebook/0.3.1/'), engine = arg('--engine','chromium');
if (!out || !mount.startsWith('/') || !mount.endsWith('/')) throw Error('Use --out /private/path and --mount /path/');
await mkdir(out, { recursive: true });
const pw = await import(process.env.NOTEBOOK_PLAYWRIGHT_MODULE || 'playwright');
const report = { status:'running', started_at:new Date().toISOString(), engine, mount, browser_version:null, assertions:0, cases:[], errors:[], external_requests:[], limitation:'Agent-operated and automated browser observations; not human enjoyment, fluent-language review, physical device or release qualification.' };
const build=path.join(root,'dist'), files={};
async function inventory(dir,prefix=''){for(const e of await readdir(dir,{withFileTypes:true})){const rel=prefix+e.name;if(e.isDirectory())await inventory(path.join(dir,e.name),rel+'/');else files[rel]=createHash('sha256').update(await readFile(path.join(dir,e.name))).digest('hex');}}
await inventory(build); report.build_files=Object.fromEntries(Object.entries(files).sort(([a],[b])=>a.localeCompare(b))); report.build_info=JSON.parse(await readFile(path.join(build,'build-info.json'),'utf8'));
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.ttf':'font/ttf','.webp':'image/webp','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{const uri=new URL(req.url,'http://localhost').pathname;if(!uri.startsWith(mount))throw Error('route');const file=path.resolve(build,decodeURIComponent(uri.slice(mount.length))||'index.html');if(!file.startsWith(build+path.sep))throw Error('escape');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await pw[engine].launch({headless:true,...(engine==='chromium'&&process.env.NOTEBOOK_CHROMIUM_EXECUTABLE?{executablePath:process.env.NOTEBOOK_CHROMIUM_EXECUTABLE}:{} )}); report.browser_version=browser.version();
const check=(value,message)=>{report.assertions++;assert.ok(value,message);};
const views=[{id:'desktop',width:1440,height:1050},{id:'phone',width:390,height:844},{id:'tablet',width:820,height:1180}];
const click=async(page,action)=>{ const target=page.locator(`[data-action="${action}"]`); if(await page.evaluate(()=>navigator.maxTouchPoints>0)) await target.tap(); else await target.click(); };
const focused=async(page,selector)=>page.locator(selector).evaluate(el=>document.activeElement===el);
// Browser focus scrolling rounds to CSS pixels; allow one pixel of subpixel edge rounding.
const focusVisible=async(page,selector)=>page.locator(selector).evaluate(el=>{const r=el.getBoundingClientRect();return document.activeElement===el&&r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1;});
async function tabTo(page,selector){for(let i=0;i<30;i++){if(await focused(page,selector))return;await page.keyboard.press('Tab');}throw Error(`Tab did not reach ${selector}`);}
async function result(page,expected){await click(page,'run');check(await page.locator('.result').getAttribute('data-result')===expected,`Expected ${expected}: ${await page.locator('.result').textContent()}`);}
async function stroke(page,points,touch=false){
  await page.locator('#ink').scrollIntoViewIfNeeded();const r=await page.locator('#ink').boundingBox();
  const coords=points.map(([x,y])=>({x:r.x+x/840*r.width,y:r.y+y/520*r.height}));
  const expanded=[coords[0]];for(let i=1;i<coords.length;i++){const a=coords[i-1],b=coords[i],n=Math.max(1,Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/10));for(let j=1;j<=n;j++)expanded.push({x:a.x+(b.x-a.x)*j/n,y:a.y+(b.y-a.y)*j/n});}
  if(touch&&engine==='chromium'){
    const cdp=await page.context().newCDPSession(page);
    // Pace the actual motion like a finger: 10px steps at40ms (~250px/s).
    // An instant CDP move stream suppresses the next tap even in a static
    // handler-free browser fixture. Never delay after release or retry Test.
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{...expanded[0],radiusX:4,radiusY:4,force:.5,id:1}]});
    for(const p of expanded.slice(1)){
      await new Promise(resolve=>setTimeout(resolve,40));
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{...p,radiusX:4,radiusY:4,force:.5,id:1}]});
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
  }
  else{await page.mouse.move(expanded[0].x,expanded[0].y);await page.mouse.down();for(const p of expanded.slice(1))await page.mouse.move(p.x,p.y);await page.mouse.up();}
}
let currentPage;
try{
  for(const locale of LOCALES.filter(l=>!arg('--locale',null)||l===arg('--locale',null)))for(const viewport of views.filter(v=>!arg('--viewport',null)||v.id===arg('--viewport',null))){
    const context=await browser.newContext({viewport,reducedMotion:'reduce'}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));
    const id=`${locale}-${viewport.id}-keyboard-control-focus`;
    await page.goto(`${origin}${mount}?lang=${locale}`);
    await tabTo(page,'[data-action=erase]');await page.keyboard.press('Enter');
    check(await focused(page,'[data-action=erase]'),`${id}: selected toolbar tool retains keyboard focus`);
    check(await page.locator('[data-action=erase]').getAttribute('aria-pressed')==='true',`${id}: Eraser selected`);
    await page.keyboard.press('Tab');check(await focused(page,'[data-action=reset]'),`${id}: next Tab follows local toolbar order`);
    await tabTo(page,'#ink');await page.keyboard.press('Space');await page.keyboard.press('ArrowRight');await page.keyboard.press('Space');
    await tabTo(page,'[data-action=undo]');await page.keyboard.press('Enter');
    check(await page.locator('[data-action=undo]').isDisabled(),`${id}: last Undo disables empty history`);
    check(await focusVisible(page,'#ink'),`${id}: last Undo returns visible focus to editable page`);
    await tabTo(page,'#save');await page.keyboard.press('Space');
    check(await focused(page,'#save')&&await page.locator('#save').isChecked(),`${id}: Save toggle keeps focus and state`);
    await page.keyboard.press('Tab');check(await focused(page,'#motion'),`${id}: Save continues to motion preference`);
    await page.keyboard.press('Space');check(await focused(page,'#motion')&&!await page.locator('#motion').isChecked(),`${id}: motion toggle keeps focus and state`);
    if(id==='en-desktop-keyboard-control-focus'){
      await page.evaluate(()=>localStorage.setItem('toms-notebook.margin-garden.v2','{"schema":99}'));
      await tabTo(page,'#save');await page.keyboard.press('Space');await page.keyboard.press('Space');
      check(await page.locator('#save').isDisabled()&&await focusVisible(page,'#ink'),'new protected save uses visible available canvas fallback');
      check(await page.evaluate(()=>localStorage.getItem('toms-notebook.margin-garden.v2'))==='{"schema":99}','focus repair does not overwrite newer save');
    }
    report.cases.push({id,input:'native browser keyboard events',status:'passed'});await context.close();
  }
  for(const locale of LOCALES.filter(l=>!arg('--locale',null)||l===arg('--locale',null)))for(const viewport of views.filter(v=>!arg('--viewport',null)||v.id===arg('--viewport',null))){
    const context=await browser.newContext({viewport,hasTouch:viewport.id!=='desktop',reducedMotion:'reduce'}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text());});page.on('request',r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith(`blob:${origin}/`))report.external_requests.push(r.url());});// Tone.js 的时钟 Worker 由页面自己生成的 blob URL 载入,不经过网络
    const id=`${locale}-${viewport.id}`,touch=viewport.id!=='desktop';await page.goto(`${origin}${mount}?lang=${locale}`,{waitUntil:'networkidle'});
    check(await page.locator('h1').textContent()===CATALOGS[locale].title,`${id}: title`);check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${id}: no horizontal overflow`);
    await result(page,'dry');await stroke(page,[[80,260],[750,260]],touch);await result(page,'spill');
    if(id==='en-desktop')await page.screenshot({path:path.join(out,'water-spill.png'),fullPage:true});
    await click(page,'erase');await stroke(page,[[80,260],[750,260]],touch);await click(page,'draw');await stroke(page,[[80,260],[160,260],[240,120],[630,120],[750,260]],touch);await result(page,'watered');
    if(id==='en-desktop')await page.screenshot({path:path.join(out,'water-recovered.png'),fullPage:true});
    await page.locator('#save').check();await click(page,'next');await result(page,'exposed');
    await stroke(page,[[280,150],[570,150],[570,390],[280,390]],touch);await result(page,'exposed');await stroke(page,[[280,390],[280,150]],touch);await result(page,'sheltered');
    await click(page,'erase');await stroke(page,[[400,120],[400,180]],touch);await result(page,'exposed');await click(page,'draw');await stroke(page,[[365,150],[435,150]],touch);await result(page,'sheltered');
    await click(page,'next');await result(page,'closed');await stroke(page,[[260,230],[340,230]],touch);await result(page,'closed');await stroke(page,[[510,230],[590,230]],touch);await result(page,'free');
    await stroke(page,[[650,365],[790,365]],touch);await result(page,'bank');check(await page.locator('#feedback rect').count()>0,`${id}: damaged bank highlighted`);await click(page,'undo');await result(page,'free');
    await page.screenshot({path:path.join(out,`${id}-flight.png`),fullPage:true});await click(page,'next');check(await page.locator('.gallery-pages button').count()===3,`${id}: retains three player-made folios`);
    check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${id}: gallery fits`);
    await page.reload({waitUntil:'networkidle'});check(await page.locator('[data-page="2"]').getAttribute('aria-current')==='page',`${id}: local save resumes current folio`);await result(page,'free');
    const before=await page.evaluate(()=>localStorage.getItem('toms-notebook.margin-garden.v2'));await page.locator('#language').selectOption(locale==='en'?'ja':'en');check(await page.evaluate(()=>localStorage.getItem('toms-notebook.margin-garden.v2'))===before,`${id}: translation does not rewrite marks`);
    report.cases.push({id,input:touch&&engine==='chromium'?'browser touch events':'mouse',journey:['dry','spill','erase','watered','exposed','sheltered','gap','repair','closed','erase two walls','free','bank damaged','undo','free','gallery','resume','locale switch'],status:'passed'});await context.close();
  }
  for(const viewport of views){
  const context=await browser.newContext({viewport,reducedMotion:'reduce'}),page=await context.newPage();currentPage=page;await page.goto(`${origin}${mount}?lang=en`);
  async function keys(moves){await page.locator('#ink').focus();await page.keyboard.press('Space');for(const[key,count]of moves)for(let i=0;i<count;i++)await page.keyboard.press(key);await page.keyboard.press('Space');await page.keyboard.press('Enter');}
  async function turnPage(expectedFocus){check(await focusVisible(page,'[data-action=run]'),'Test preserves explicit visible run focus');await page.keyboard.press('Tab');check(await focused(page,'[data-action=next]'),'Next follows Test in keyboard order');await page.keyboard.press('Enter');check(await focusVisible(page,expectedFocus),`${viewport.id}: page transition visibly focuses ${expectedFocus}`);}
  await keys([['ArrowUp',14],['ArrowRight',67],['ArrowDown',14]]);check(await page.locator('.result').getAttribute('data-result')==='watered','keyboard water');await turnPage('#ink');
  await keys([['ArrowRight',29],['ArrowDown',24],['ArrowLeft',29],['ArrowUp',24]]);check(await page.locator('.result').getAttribute('data-result')==='sheltered','keyboard shelter');await turnPage('#ink');
  await keys([['ArrowRight',68]]);check(await page.locator('.result').getAttribute('data-result')==='free','keyboard erasure');await turnPage('#gallery-title');
  await page.keyboard.press('Tab');check(await focused(page,'.gallery-pages [data-page="0"]'),'gallery heading continues to first gallery folio, not duplicate navigation tab');
  await page.keyboard.press('Enter');check(await focusVisible(page,'#ink'),'gallery revisit returns visible focus to page');check(await page.locator('[data-page="0"]').getAttribute('aria-current')==='page','gallery revisit opens selected folio');
  await tabTo(page,'.folios [data-page="2"]');await page.keyboard.press('Enter');check(await focused(page,'#ink'),'folio navigation focuses selected page');await page.keyboard.press('Enter');await turnPage('#gallery-title');
  await page.screenshot({path:path.join(out,`${viewport.id}-keyboard-gallery-focus.png`)});
  await tabTo(page,'[data-action=return]');await page.keyboard.press('Enter');check(await focusVisible(page,'#ink'),'gallery return visibly focuses current page');
  report.cases.push({id:`keyboard-all-folios-${viewport.id}`,status:'passed'});await context.close();
  }
  const tabContext=await browser.newContext(),tabPage=await tabContext.newPage();currentPage=tabPage;await tabPage.goto(origin+mount);await tabPage.locator('#save').check();await tabPage.locator('#ink').focus();await tabPage.keyboard.press('Space');await tabPage.keyboard.press('ArrowRight');await tabPage.keyboard.press('Tab');check(await tabPage.locator('[data-action=undo]').isEnabled(),'Tab commit updates Undo');check((await tabPage.locator('.page-actions>span').textContent()).startsWith('1 '),'Tab commit updates mark count');check(await tabPage.locator('[data-action=run]').evaluate(el=>document.activeElement===el),'Tab keeps focus on run');await tabContext.close();report.cases.push({id:'keyboard-tab-commit',status:'passed'});
  const protectedContext=await browser.newContext();await protectedContext.addInitScript(()=>{localStorage.setItem('toms-notebook.margin-garden.v2','{"schema":99}');localStorage.setItem('toms-notebook.borrowed-words.save.v1','old-version-fixture');});const protectedPage=await protectedContext.newPage();currentPage=protectedPage;await protectedPage.goto(origin+mount);check(await protectedPage.locator('#save').isDisabled(),'future save protected');await stroke(protectedPage,[[80,260],[240,120],[630,120],[750,260]]);await result(protectedPage,'watered');check(await protectedPage.evaluate(()=>localStorage.getItem('toms-notebook.margin-garden.v2'))==='{"schema":99}','future save unchanged');check(await protectedPage.evaluate(()=>localStorage.getItem('toms-notebook.borrowed-words.save.v1'))==='old-version-fixture','legacy save untouched');await protectedContext.close();report.cases.push({id:'future-save-and-legacy-isolation',status:'passed'});
  check(report.errors.length===0,`Console errors: ${report.errors.join(';')}`);check(report.external_requests.length===0,'Standalone runtime makes no external requests');report.status='passed';
}catch(error){report.status='failed';report.failure=String(error.stack||error);if(currentPage&&!currentPage.isClosed())await currentPage.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw error;}
finally{report.finished_at=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,cases:report.cases.length,assertions:report.assertions,out}));}
