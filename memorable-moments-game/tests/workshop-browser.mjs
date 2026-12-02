import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import path from 'node:path';
import { LOCALES, message, graphemes } from '../play/locales.js';
const require = createRequire(import.meta.url);
let chromium; try { ({chromium}=require('playwright')); } catch { ({chromium}=require(process.env.PLAYWRIGHT_PATH)); }
const out=path.resolve(process.env.EVIDENCE_DIR); await mkdir(out);
const report={method:'Automated pointer/keyboard and synthetic touch viewport journeys. One operator controls both roles. No human-pair, fluent language, physical-device or enjoyment claim.',cases:[],checks:0,errors:[],knownDiagnostics:[]};
let browser;
const check=(value,label)=>{assert(value,label);report.checks++;};
try {
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',headless:true,args:['--no-sandbox']});report.browser=browser.version();
  for (const locale of LOCALES) for (const [sceneIndex,scene] of ['museum','postcard','weather'].entries()) {
    const width=[1365,390,768][sceneIndex], mode=sceneIndex===1?'solo':'pair';
    const row={locale,scene,width,mode,actions:[]}; report.cases.push(row);
    const context=await browser.newContext({viewport:{width,height:1000},hasTouch:sceneIndex!==0,isMobile:sceneIndex===1,reducedMotion:'reduce',acceptDownloads:true});
    const page=await context.newPage();page.setDefaultTimeout(8000);
    page.on('pageerror',e=>report.errors.push(e.message));
    page.on('response',r=>{if(r.status()>=400)(r.url().endsWith('/favicon.ico')?report.knownDiagnostics:report.errors).push({url:r.url(),status:r.status()});});
    page.on('requestfailed',r=>report.errors.push({url:r.url(),failure:r.failure()}));
    const click=async(action)=>{await page.locator(`[data-action="${action}"]`).click();row.actions.push(action);};
    const fits=async(label)=>check(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),label+' fits viewport');
    try {
      await page.goto(process.env.PLAY_URL);await page.locator('#language').selectOption(locale);
      await click('start-'+mode);await page.locator(`[data-index="${sceneIndex}"]`).click();await click('start-scene');
      check(await page.locator('[data-action="contribute"]').isDisabled(),'empty object cannot advance');
      check((await page.locator('.workshop-goal').innerText())===message(locale,`workshop.${scene}.goal`),'scene stake available before first contribution');
      const a=locale==='ja'?'小さな紙の舟':locale==='zh-Hans'?'一只纸船':'a paper boat';
      const b=locale==='ja'?'赤いリボン':locale==='zh-Hans'?'一条红丝带':'a red ribbon';
      await page.locator('#object-name').fill(a);
      await page.locator('#object-name').evaluate(el=>{el.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true}));el.value+='仮'.repeat(45);el.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}));});
      check(await page.locator('[data-action="contribute"]').isDisabled(),'composition cannot accidentally submit object');
      check((await page.locator('#object-name').inputValue()).length>40,'active object composition remains intact');
      await page.locator('#object-name').evaluate((el,text)=>{el.value=text;el.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true}));},a);
      check(await page.locator('#object-name').inputValue()===a,'cancelled conversion preserves committed object');
      await fits('A contribution');await click('contribute');await click('ready-build-b');
      check((await page.locator('#app').innerText()).includes(a),'B intentionally sees A contribution');
      await page.locator('#object-name').fill('👩🏽‍🚀'.repeat(41));
      check(graphemes(await page.locator('#object-name').inputValue()).length===40,'committed object limit preserves emoji graphemes');
      await page.locator('#object-name').fill(b);await click('contribute');
      check(await page.locator('[data-action="test-invention"]').isDisabled(),'unplaced objects cannot run');
      check(await page.locator('[data-action="seal-invention"]').isDisabled(),'untested objects cannot seal');
      if (sceneIndex===0) {
        const from=await page.locator('#moving-object').boundingBox(),to=await page.locator('[data-position="beside"].drop-spot').boundingBox();
        await page.mouse.move(from.x+from.width/2,from.y+from.height/2);await page.mouse.down();
        await page.mouse.move(to.x+to.width/2,to.y+to.height/2,{steps:8});await page.mouse.up();
        check(await page.locator('.workshop-stage').getAttribute('data-position')==='beside','actual pointer drag selects target');
        row.actions.push('mouse drag B onto beside');
      } else if (sceneIndex===1) {
        await page.locator('#moving-object').scrollIntoViewIfNeeded();
        const from=await page.locator('#moving-object').boundingBox(),to=await page.locator('[data-position="beside"].drop-spot').boundingBox();
        const start=[from.x+from.width/2,from.y+from.height/2],end=[to.x+to.width/2,to.y+to.height/2];
        const cdp=await context.newCDPSession(page);
        // Pace the motion itself (at least400ms), using real/default timestamps.
        // An effectively instantaneous CDP stroke suppresses the next tap even
        // on a plain static control. There is NO post-release delay or retry.
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:start[0],y:start[1],id:1}]});
        for (let step=1;step<=10;step++) {
          await new Promise(resolve=>setTimeout(resolve,40));
          await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:start[0]+(end[0]-start[0])*step/10,y:start[1]+(end[1]-start[1])*step/10,id:1}]});
        }
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await cdp.detach();
        check(await page.locator('.workshop-stage').getAttribute('data-position')==='beside','Chromium touch drag places B');
        // First subsequent tap: no retry or arbitrary pause in the observer.
        await page.locator('[data-action="test-invention"]').tap();
        check((await page.locator('#invention-result').innerText())===message(locale,`workshop.${scene}.beside.result`,{a,b}),'first tap after touch drag tests the invention');
        check(await page.locator('[data-action="seal-invention"]').isEnabled(),'touch drag followed by one test tap enables agreement');
        row.actions.push('Chromium touchStart/move/end, then first Test tap without retry');
      } else {
        await page.locator('[data-position="beside"].drop-spot').tap();
        check(await page.locator('.workshop-stage').getAttribute('data-position')==='beside','touch tap target selects relationship');
        row.actions.push('touch tap beside target');
      }
      const routes=[];
      for (const [position,key] of [['over','ArrowUp'],['beside','ArrowRight'],['under','ArrowDown']]) {
        await page.locator('#moving-object').focus();await page.keyboard.press(key);
        check(await page.locator('[data-action="seal-invention"]').isDisabled(),'movement invalidates old test');
        await click('test-invention');
        check((await page.locator('#invention-result').innerText())===message(locale,`workshop.${scene}.${position}.result`,{a,b}),'authored consequence uses both actual objects');
        routes.push(await page.locator('.stage-traveler').getAttribute('style'));
        await fits('tested '+position);
      }
      check(new Set(routes).size===3,'three placements change the rendered travel path');
      await page.locator('[data-action="edit-object"][data-person="0"]').click();await page.locator('#object-name').fill('discard me');await click('cancel-object');
      check((await page.locator('.object-summary').innerText()).includes(a),'cancel restores previous object without loss');
      await page.locator('[data-action="edit-object"][data-person="1"]').click();await page.locator('#object-name').fill(b+' <&>');await click('contribute');
      check(await page.locator('[data-action="seal-invention"]').isDisabled(),'contribution revision invalidates stale outcome');
      await click('test-invention');await fits('edited assembly');
      await page.screenshot({path:path.join(out,`${locale}-${scene}-assembly.png`),fullPage:true});
      await click('seal-invention');check(await page.locator('[data-action="start-mystery"]').count()===1,'private mystery is optional after actual shared work');
      await click('write');await click('ready-write-a');await page.locator('#memory').fill('A · a quiet moment');await click('seal-line');
      check(!(await page.locator('#app').innerText()).includes('a quiet moment'),'private A memory not shown during handoff');
      await click('ready-write-b');await page.locator('#memory').fill('B · our strange little invention');await click('seal-line');
      let card=await page.locator('.keepsake-card').innerText();
      check(card.includes(a)&&card.includes(b+' <&>'),'keepsake contains both real contributions');
      check(card.includes(message(locale,`workshop.${scene}.under.label`)),'keepsake records final shared decision');
      check(card.includes(message(locale,mode==='solo'?'keepsake.solo':'keepsake.pair')),'rehearsal is clearly labelled');
      await click('revise-invention');await page.locator('#moving-object').focus();await page.keyboard.press('ArrowRight');await click('test-invention');await click('seal-invention');
      card=await page.locator('.keepsake-card').innerText();
      check(card.includes('A · a quiet moment')&&card.includes('B · our strange little invention'),'post-keepsake revision preserves both memory lines');
      check(card.includes(message(locale,`workshop.${scene}.beside.label`)),'revised keepsake has new outcome');
      const pending=page.waitForEvent('download');await click('download');const download=await pending;
      const filename=path.join(out,`${locale}-${scene}.svg`);await download.saveAs(filename);const svg=await readFile(filename,'utf8');
      check(svg.includes('&lt;&amp;&gt;'),'actual download escapes contributed markup');
      check(svg.includes(message(locale,`workshop.${scene}.beside.label`)),'actual download preserves agreed arrangement');
      check(await page.evaluate(text=>!new DOMParser().parseFromString(text,'image/svg+xml').querySelector('parsererror'),svg),'download parses as SVG');
      await fits('keepsake');await page.screenshot({path:path.join(out,`${locale}-${scene}-keepsake.png`),fullPage:true});
      await page.reload();check(await page.locator('[data-action="start-pair"]').count()===1,'reload forgets shared state');
      check(await page.evaluate(()=>Object.keys(localStorage).every(key=>key==='small-hours.locale.v1')),'authored objects never enter storage');
      row.status='pass';
    } catch(error) {row.status='fail';row.failure=error.stack;await page.screenshot({path:path.join(out,`${locale}-${scene}-failure.png`),fullPage:true}).catch(()=>{});throw error;}
    finally {await context.close();}
  }
  assert.deepEqual(report.errors,[]);report.status='pass';
} catch(error) {report.status='fail';report.failure=error.stack;process.exitCode=1;}
finally {await browser?.close();await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,cases:report.cases.length,checks:report.checks,evidence:out,failure:report.failure}));}
