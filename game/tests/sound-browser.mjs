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
const report = { status:'failed', started_at:new Date().toISOString(), mount, browser_version:null, assertions:0, measurements:{}, cases:[], errors:[], limitation:'Automated demo QA: counts audio sources the page starts. Whether any sound is pleasant, audible or fitting is for the owner to judge by ear.' };
const build=path.join(root,'dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.ttf':'font/ttf','.webp':'image/webp','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{const uri=new URL(req.url,'http://localhost').pathname;if(!uri.startsWith(mount))throw Error('route');const file=path.resolve(build,decodeURIComponent(uri.slice(mount.length))||'index.html');if(!file.startsWith(build+path.sep))throw Error('escape');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(Number(arg('--port',0)),'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await pw.chromium.launch({headless:true,...(process.env.NOTEBOOK_CHROMIUM_EXECUTABLE?{executablePath:process.env.NOTEBOOK_CHROMIUM_EXECUTABLE}:{})}); report.browser_version=browser.version();
const check=(value,message)=>{report.assertions++;assert.ok(value,message);};
// 与审计的 instrument.js 相同的计数方式:页面脚本之前包装 AudioContext、source start 与 media play;另记第一次可信的用户手势
const instrument=()=>{
  const log=window.__sound={starts:[],contexts:0,firstGestureAt:null};
  for(const name of ['AudioContext','webkitAudioContext']){const Original=window[name];if(!Original)continue;window[name]=class extends Original{constructor(...a){super(...a);log.contexts++;}};}
  // Chromium 的 AudioBufferSourceNode 有自己的 start,不经过 AudioScheduledSourceNode.prototype.start,所以两处都包装
  for(const proto of [AudioScheduledSourceNode.prototype,AudioBufferSourceNode.prototype]){
    if(!Object.hasOwn(proto,'start'))continue;const start=proto.start;
    proto.start=function(...a){log.starts.push({t:performance.now(),kind:this.constructor.name});return start.apply(this,a);};
  }
  const play=HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play=function(...a){log.starts.push({t:performance.now(),kind:'media'});return play.apply(this,a);};
  for(const type of ['pointerdown','keydown','mousedown','touchstart'])window.addEventListener(type,event=>{if(event.isTrusted&&log.firstGestureAt===null)log.firstGestureAt=performance.now();},true);
};
const starts=page=>page.evaluate(()=>window.__sound.starts.length);
async function open(context,lang='en'){const page=await context.newPage();page.on('pageerror',e=>report.errors.push(e.message));await page.addInitScript(instrument);await page.goto(`${origin}${mount}?lang=${lang}`,{waitUntil:'networkidle'});return page;}
async function keys(page,moves){await page.locator('#ink').focus();await page.keyboard.press('Space');for(const[key,count]of moves)for(let i=0;i<count;i++)await page.keyboard.press(key);await page.keyboard.press('Space');}
// 鼠标在纸页坐标(840 × 520)上画一笔
async function stroke(page,points){
  const box=await page.locator('#ink').boundingBox(),at=([x,y])=>[box.x+x*box.width/840,box.y+y*box.height/520];
  await page.mouse.move(...at(points[0]));await page.mouse.down();
  for(const p of points.slice(1))await page.mouse.move(...at(p),{steps:12});
  await page.mouse.up();
}
// 走完审计的路线;每一步记下这一步开始的 source 数量。
// PolySynth 用 setTimeout 安排未来的音符,最晚的一个在 0.42 s 之后,所以每步等待 700 ms
async function route(page){
  const steps=[];
  const step=async(id,action)=>{const before=await starts(page);await action();await page.waitForTimeout(700);steps.push({id,sources:await starts(page)-before,result:await page.locator('.result').getAttribute('data-result').catch(()=>null)});};
  await step('hints-open',()=>page.locator('summary').click());
  await step('nib-down',async()=>{await page.locator('#ink').focus();await page.keyboard.press('Space');});
  await step('nib-scratch',async()=>{for(let i=0;i<5;i++)await page.keyboard.press('ArrowRight');});
  await step('nib-lift',()=>page.keyboard.press('Space'));
  await step('ink-stroke',()=>stroke(page,[[80,260],[750,260]]));
  await step('water-fail',()=>page.locator('[data-action=run]').click());
  await step('undo',()=>page.locator('[data-action=undo]').click());
  await step('undo-keyboard-mark',()=>page.locator('[data-action=undo]').click());
  await step('ink-route',()=>stroke(page,[[80,260],[80,120],[750,120],[750,260]]));
  await step('water-pass',()=>page.locator('[data-action=run]').click());
  await step('page-turn',()=>page.locator('[data-action=next]').click());
  await step('ash-fail',()=>page.locator('[data-action=run]').click());
  await step('ink-shelter',()=>stroke(page,[[280,150],[570,150],[570,390],[280,390],[280,150]]));
  await step('ash-pass',()=>page.locator('[data-action=run]').click());
  await step('page-turn-2',()=>page.locator('[data-action=next]').click());
  await step('moth-fail',()=>page.locator('[data-action=run]').click());
  await step('eraser-stroke',()=>stroke(page,[[80,230],[760,230]]));
  await step('moth-pass',()=>page.locator('[data-action=run]').click());
  await step('garden-reached',()=>page.locator('[data-action=next]').click());
  return steps;
}
const muteButton=page=>page.locator('header [data-action=mute]');
const storageKeys=page=>page.evaluate(()=>Object.keys(localStorage));
try{
  // 第一次手势之前 0 个 source;路线上每个事件至少开始一个 source
  {
    const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'}),page=await open(context);
    await page.waitForTimeout(1500);
    const beforeGesture=await page.evaluate(()=>window.__sound.starts.length);
    const steps=await route(page);
    const early=await page.evaluate(()=>window.__sound.starts.filter(s=>window.__sound.firstGestureAt===null||s.t<window.__sound.firstGestureAt).length);
    report.measurements.route={beforeGesture,startedBeforeFirstGesture:early,contexts:await page.evaluate(()=>window.__sound.contexts),steps};
    await context.close();
  }
  // 共用一个 source 的事件在同一个 task 里连续触发:笔尖、橡皮、测试结果与撤销,每轮之间只隔一帧
  {
    const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'}),page=await open(context);
    await page.locator('[data-action=draw]').click();
    const errorsBefore=report.errors.length;
    const rounds=await page.evaluate(async rounds=>{
      // render() 会换掉 #ink,所以每次按键都重新查找;Shift + 方向键一步 50 px,每步发出一粒摩擦声
      const key=(k,shiftKey=false)=>document.querySelector('#ink').dispatchEvent(new KeyboardEvent('keydown',{key:k,shiftKey,bubbles:true,cancelable:true}));
      const stroke=()=>{key(' ');for(let k=0;k<4;k++)key('ArrowRight',true);for(let k=0;k<4;k++)key('ArrowLeft',true);key(' ');};
      const press=action=>document.querySelector(`[data-action=${action}]`).click();
      for(let r=0;r<rounds;r++){
        key('d');stroke();key('Enter');key('Enter');
        key('e');stroke();key('d');
        press('undo');press('undo');
        await new Promise(resolve=>requestAnimationFrame(resolve));
      }
      return rounds;
    },40);
    await page.waitForTimeout(700);
    report.measurements.burst={rounds,pageErrors:report.errors.length-errorsBefore,sources:await starts(page)};
    await context.close();
  }
  // 头部的静音按钮:尺寸、键盘可达、点按可切换;静音时整条路线 0 个 source
  {
    const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'}),page=await open(context);
    const present=await muteButton(page).count();
    const m={present};
    if(present){
      const box=await muteButton(page).boundingBox();m.size=[Math.round(box.width),Math.round(box.height)];
      let tabs=0;for(;tabs<10;tabs++){await page.keyboard.press('Tab');if(await page.evaluate(()=>document.activeElement?.dataset.action==='mute'))break;}
      m.tabsToReach=tabs+1;await page.keyboard.press('Enter');m.pressedAfterKey=await muteButton(page).getAttribute('aria-pressed');
      m.focusKeptAfterKey=await page.evaluate(()=>document.activeElement?.dataset.action??null);
      const sources=(await route(page)).reduce((sum,s)=>sum+s.sources,0);m.sourcesWhileMuted=sources;
    }
    report.measurements.mute=m;await context.close();
  }
  {
    const context=await browser.newContext({viewport:{width:1280,height:800},hasTouch:true,reducedMotion:'reduce'}),page=await open(context);
    const present=await muteButton(page).count();const m={present};
    if(present){await muteButton(page).tap();m.pressedAfterTap=await muteButton(page).getAttribute('aria-pressed');await muteButton(page).tap();m.pressedAfterSecondTap=await muteButton(page).getAttribute('aria-pressed');}
    report.measurements.tap=m;await context.close();
  }
  // 静音选择与语言一样:不勾选保存时不写入任何 key;勾选后随花园保留;"Forget" 一并删除
  {
    const context=await browser.newContext({viewport:{width:1280,height:800},reducedMotion:'reduce'}),page=await open(context);
    const present=await muteButton(page).count();const m={present};
    if(present){
      await muteButton(page).click();await page.reload({waitUntil:'networkidle'});
      m.unsaved={keys:await storageKeys(page),pressedAfterReload:await muteButton(page).getAttribute('aria-pressed')};
      await page.locator('#save').click();await muteButton(page).click();await page.reload({waitUntil:'networkidle'});
      m.remembered={keys:await storageKeys(page),pressedAfterReload:await muteButton(page).getAttribute('aria-pressed')};
      page.once('dialog',dialog=>dialog.accept());await page.locator('[data-action=forget]').click();
      m.forgotten={keys:await storageKeys(page)};
    }
    report.measurements.persistence=m;await context.close();
  }
  console.log(JSON.stringify(report.measurements));
  const r=report.measurements.route;
  check(r.beforeGesture===0&&r.startedBeforeFirstGesture===0,`sources before the first gesture: ${r.beforeGesture} on load, ${r.startedBeforeFirstGesture} in all`);
  check(r.steps.find(s=>s.id==='water-fail').result==='spill'&&r.steps.find(s=>s.id==='water-pass').result==='watered'&&r.steps.find(s=>s.id==='ash-fail').result==='exposed'&&r.steps.find(s=>s.id==='ash-pass').result==='sheltered'&&r.steps.find(s=>s.id==='moth-fail').result==='closed'&&r.steps.find(s=>s.id==='moth-pass').result==='free','route reached every test outcome');
  for(const s of r.steps.filter(s=>s.id!=='hints-open'))check(s.sources>=1,`${s.id}: ${s.sources} sources started`);
  report.cases.push({id:'sound-route',status:'passed'});
  const burst=report.measurements.burst;
  check(burst.pageErrors===0&&burst.sources>0,`same-frame bursts: ${burst.rounds} rounds, ${burst.sources} sources, ${burst.pageErrors} page errors`);
  report.cases.push({id:'sound-burst',status:'passed'});
  const mute=report.measurements.mute;
  check(mute.present===1,`mute control in the header: ${mute.present}`);
  check(mute.size[0]>=44&&mute.size[1]>=44,`mute control ${mute.size.join(' x ')} CSS px`);
  check(mute.tabsToReach<=10&&mute.pressedAfterKey==='true'&&mute.focusKeptAfterKey==='mute',`mute by key: ${mute.tabsToReach} Tab, pressed ${mute.pressedAfterKey}, focus on ${mute.focusKeptAfterKey}`);
  check(mute.sourcesWhileMuted===0,`sources while muted: ${mute.sourcesWhileMuted}`);
  const tap=report.measurements.tap;
  check(tap.pressedAfterTap==='true'&&tap.pressedAfterSecondTap==='false',`mute by tap: ${tap.pressedAfterTap}, then ${tap.pressedAfterSecondTap}`);
  report.cases.push({id:'sound-mute',status:'passed'});
  const p=report.measurements.persistence;
  check(p.unsaved.keys.length===0&&p.unsaved.pressedAfterReload==='false',`unsaved reload: keys ${JSON.stringify(p.unsaved.keys)}, pressed ${p.unsaved.pressedAfterReload}`);
  check(p.remembered.keys.includes('toms-notebook.margin-garden.sound.v1')&&p.remembered.pressedAfterReload==='true',`remembered reload: keys ${JSON.stringify(p.remembered.keys)}, pressed ${p.remembered.pressedAfterReload}`);
  check(p.forgotten.keys.length===0,`after forget: keys ${JSON.stringify(p.forgotten.keys)}`);
  report.cases.push({id:'sound-persistence',status:'passed'});
  check(report.errors.length===0,`Page errors: ${report.errors.join(';')}`);report.status='passed';
}
finally{report.finished_at=new Date().toISOString();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,cases:report.cases.length,assertions:report.assertions,out}));}
