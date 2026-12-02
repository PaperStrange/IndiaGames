// Agent geometry/input regression on a built artifact; no human/device claims.
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import os from 'node:os';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
const build = path.resolve(process.env.STAGE_BUILD || fileURLToPath(new URL('../dist', import.meta.url)));
const evidence = process.env.STAGE_EVIDENCE || fs.mkdtempSync(path.join(os.tmpdir(), 'vivid-stage-'));
fs.mkdirSync(evidence, {recursive:true});
const inventory = dir => Object.fromEntries(fs.readdirSync(dir, {recursive:true}).sort().filter(name => fs.statSync(path.join(dir,name)).isFile()).map(name=>[name,createHash('sha256').update(fs.readFileSync(path.join(dir,name))).digest('hex')]));
const report={scope:'Known-route Chromium geometry, touch and keyboard regression at emulated dimensions. Enlarged text doubles computed diagram text; it is not physical browser zoom or fluent-language review.',build,inventory:inventory(build),cases:[],errors:[]};
let server,browser;
try {
 server=http.createServer((req,res)=>{
  const pathname=decodeURIComponent(new URL(req.url,'http://local').pathname).replace(/^\/IndiaGames\/development\/keepers-frame\/0\.3\.1\//,'/');
  const file=path.resolve(build,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(build+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
  const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.glb':'model/gltf-binary'};
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(file));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base=`http://127.0.0.1:${server.address().port}/IndiaGames/development/keepers-frame/0.3.1/`;
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});report.browser=browser.version();
 for(const lang of ['en','ja','zh-Hans'])for(const width of [320,390,768])for(const textScale of [1,2]){
  const id=`${lang}-${width}-text${textScale}`,result={id,lang,width,textScale,states:[]};
  const context=await browser.newContext({viewport:{width,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});const page=await context.newPage();page.setDefaultTimeout(10000);
  page.on('pageerror',error=>report.errors.push({id,type:'pageerror',message:error.message}));
  page.on('console',message=>{if(message.type()==='error')report.errors.push({id,type:'console',message:message.text()});});
  page.on('requestfailed',request=>report.errors.push({id,type:'request',url:request.url(),message:request.failure()?.errorText}));
  if(textScale===2) await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{const style=document.createElement('style');style.textContent='.tableau-node{font-size:24px!important}.tableau-icon{font-size:44px!important}.tableau h2,.tableau-status,.tableau-annotations p{font-size:28px!important}@media(max-width:650px){.tableau-node{font-size:22px!important}}';document.head.append(style);},{once:true}));
  const action=target=>page.locator(`[data-action="${target}"]`).tap();
  const spatial=target=>page.locator(`[data-tableau="${target}"]`).tap();
  const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const inspect=async name=>{
   await settle();
   const measured=await page.locator('#tableau').evaluate(container=>{
    const board=container.querySelector('.tableau-board'),rect=board.getBoundingClientRect();
    const nodes=[...board.querySelectorAll('.tableau-node')].map(el=>{const r=el.getBoundingClientRect();return{id:el.dataset.tableau,x:r.x,y:r.y,width:r.width,height:r.height,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,button:el.tagName==='BUTTON'};});
    const collisions=[];for(let a=0;a<nodes.length;a++)for(let b=a+1;b<nodes.length;b++){const x=nodes[a],y=nodes[b];const w=Math.min(x.x+x.width,y.x+y.width)-Math.max(x.x,y.x);const h=Math.min(x.y+x.height,y.y+y.height)-Math.max(x.y,y.y);if(w>1&&h>1)collisions.push([x.id,y.id,w,h]);}
    return{height:rect.height,minHeight:board.style.minHeight,nodes,collisions,overflow:document.documentElement.scrollWidth>innerWidth};
   });
   assert.deepEqual(measured.collisions,[],`${name}: diagram labels must not overlap`);
   assert.ok(!measured.overflow,`${name}: page must fit width`);
   assert.ok(measured.height<2200,`${name}: layout must not grow without bound`);
   for(const node of measured.nodes){assert.ok(node.scrollWidth<=node.clientWidth+1,`${name}/${node.id}: text must fit`);if(node.button){assert.ok(node.width>=44&&node.height>=44);const control=page.locator(`[data-tableau="${node.id}"]`);await control.scrollIntoViewIfNeeded();const hits=await control.evaluate(el=>{const r=el.getBoundingClientRect();return[[.5,.5],[.1,.5],[.9,.5],[.5,.1],[.5,.9]].map(([x,y])=>el.contains(document.elementFromPoint(r.x+x*r.width,r.y+y*r.height)));});assert.ok(hits.every(Boolean),`${name}/${node.id}: visible target must receive input`);}}
   const before=await page.locator('.tableau-board').evaluate(el=>el.getBoundingClientRect().height);await settle();const after=await page.locator('.tableau-board').evaluate(el=>el.getBoundingClientRect().height);assert.equal(after,before,`${name}: observer layout must settle`);
   result.states.push({name,height:measured.height,nodes:measured.nodes.length});
  };
  try{
   await page.goto(`${base}?flat=1&lang=${lang}#mara`);await action('start');for(const target of ['postcard','timetable','sketches'])await action(target);for(let i=0;i<3;i++)await action('align-plus');await action('reveal');
   await inspect('initial');
   for(const table of ['window','wall','door','shelf'])for(const tea of ['window','wall','door','shelf'].filter(zone=>zone!==table)){
    await spatial('piece-table');await spatial(`zone-${table}`);await spatial('piece-tea');await spatial(`zone-${tea}`);await action('preview-room');await inspect(`table-${table}-tea-${tea}`);
    assert.equal(await page.locator('[data-action="open-room"]').isDisabled(),table==='door'||tea==='door'||table==='shelf');
   }
   // The original covered edge must now deliver an actual move, not just a hit-test.
   await spatial('piece-table');await spatial('zone-window');await spatial('piece-tea');await spatial('zone-wall');await spatial('piece-table');await action('preview-room');await inspect('repair');
   const marker=await page.locator('[data-tableau="visitor"]').getAttribute('style');assert.equal(marker,'left: 50%; top: 18%;');
   assert.ok((await page.locator('[data-tableau-annotation="visitor"]').innerText()).trim());
   const wall=page.locator('[data-tableau="zone-wall"]');await wall.scrollIntoViewIfNeeded();const r=await wall.boundingBox();await page.touchscreen.tap(r.x+r.width-5,r.y+r.height/2);assert.equal(await page.locator('[data-tableau="piece-table"]').getAttribute('style'),'left: 20%; top: 42%;');
   await action('preview-room');await inspect('edge-tap-moved');await action('open-room');const remembered=await page.locator('.tableau-status').innerText();await page.reload();await page.locator('[data-action="revise-room"]').waitFor();assert.equal(await page.locator('.tableau-status').innerText(),remembered);await action('revise-room');await spatial('piece-table');
   // Keyboard activation of the spatial destination keeps focus and equivalent rules.
   await page.locator('[data-tableau="zone-window"]').focus();await page.keyboard.press('Enter');assert.equal(await page.locator('[data-tableau="piece-table"]').getAttribute('style'),'left: 80%; top: 42%;');assert.equal(await page.locator('[data-tableau="zone-window"]').evaluate(el=>el===document.activeElement),true);
   await action('preview-room');await inspect('revised');
   // Resize the current live board across the desktop column breakpoint and back.
   await page.setViewportSize({width:width===768?390:768,height:844});await inspect('resized');await page.setViewportSize({width,height:844});await inspect('resized-back');
   await page.locator('#tableau').screenshot({path:path.join(evidence,`${id}-workshop.png`)});
   await page.locator('#back').tap();await page.locator('[data-story="iona"]').tap();await action('start');await inspect('harbour');await spatial('ledger');await spatial('plate');await spatial('west');await action('rhythm-sls');await action('signal');await inspect('shoals');const ferry=await page.locator('[data-tableau="ferry"]').getAttribute('style');await spatial('east');assert.equal(await page.locator('[data-tableau="ferry"]').getAttribute('style'),ferry);await action('rhythm-sss');await action('signal');await inspect('holding');await page.reload();await page.locator('[data-tableau="ferry"]').waitFor();await action('rhythm-sls');await action('signal');await inspect('rescued');
   result.status='PASS';
  }catch(error){result.status='FAIL';result.error=error.stack;await page.screenshot({path:path.join(evidence,`${id}-failure.png`),fullPage:true}).catch(()=>{});}
  finally{report.cases.push(result);await context.close();console.log(`${id}: ${result.status}`);fs.writeFileSync(path.join(evidence,'report.json'),JSON.stringify(report,null,2)+'\n');}
 }
 report.buildUnchanged=JSON.stringify(report.inventory)===JSON.stringify(inventory(build));report.result=report.cases.every(c=>c.status==='PASS')&&report.errors.length===0&&report.buildUnchanged?'PASS':'FAIL';
} catch(error){report.result='FAIL';report.failure=error.stack;}
finally{await browser?.close();if(server)await new Promise(resolve=>server.close(resolve));fs.writeFileSync(path.join(evidence,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({result:report.result,cases:report.cases.length,errors:report.errors.length,evidence}));if(report.result!=='PASS')process.exitCode=1;}
