// Agent engineering play through visible controls; no hidden state or save seeds.
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
const base=process.env.GAME_URL||'http://127.0.0.1:8131/';
const output=process.env.EVIDENCE_DIR||'/tmp/vivid-tableau-qa'; await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const report={scope:'Visible-control agent engineering play, not a human enjoyment or language approval.',cases:[],errors:[]};
try {
 for(const lang of ['en','ja','zh-Hans']) {
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const page=await context.newPage();page.setDefaultTimeout(10000);page.on('pageerror',e=>report.errors.push(e.message));
  const action=id=>page.locator(`[data-action="${id}"]`).tap();
  const spatial=async id=>{const node=page.locator(`[data-tableau="${id}"]`);await node.scrollIntoViewIfNeeded();const r=await node.boundingBox();assert.ok(r.width>=44&&r.height>=44);await node.tap();};
  await page.goto(`${base}?flat=1&lang=${lang}#iona`);await action('start');
  await spatial('ledger');await spatial('plate');await spatial('west');await action('rhythm-sls');await action('signal');
  const west=await page.locator('[data-tableau="ferry"]').getAttribute('style');
  await spatial('east');assert.equal(await page.locator('[data-tableau="ferry"]').getAttribute('style'),west);
  await action('rhythm-sss');await action('signal');
  const waiting=await page.locator('[data-tableau="ferry"]').getAttribute('style');assert.notEqual(waiting,west);
  await page.reload();await page.locator('[data-tableau="ferry"]').waitFor();assert.equal(await page.locator('[data-tableau="ferry"]').getAttribute('style'),waiting);
  await action('rhythm-sls');await action('signal');assert.notEqual(await page.locator('[data-tableau="ferry"]').getAttribute('style'),waiting);
  await page.screenshot({path:`${output}/${lang}-harbour-phone.png`,fullPage:true});
  await page.locator('#back').tap();await page.locator('[data-story="mara"]').tap();await action('start');
  for(const id of ['postcard','timetable','sketches'])await action(id);
  for(let i=0;i<3;i++)await action('align-plus');await action('reveal');
  await action('preview-room');assert.equal(await page.locator('[data-action="open-room"]').isDisabled(),true);
  await page.screenshot({path:`${output}/${lang}-blocked-phone.png`,fullPage:true});
  await spatial('piece-table');await spatial('zone-window');
  assert.equal(await page.locator('[data-action="open-room"]').isDisabled(),true);
  await action('preview-room');await action('open-room');
  const first=await page.locator('.tableau-status').innerText();
  await action('revise-room');await spatial('piece-table');await spatial('zone-wall'); // swaps table/bench
  await action('preview-room');await action('open-room');
  const revised=await page.locator('.tableau-status').innerText();assert.notEqual(revised,first);
  await page.reload();await page.locator('[data-action="revise-room"]').waitFor();assert.equal(await page.locator('.tableau-status').innerText(),revised);
  await page.screenshot({path:`${output}/${lang}-workshop-phone.png`,fullPage:true});
  report.cases.push({lang,passed:true,firstOutcome:first,revisedOutcome:revised});await context.close();
 }
 assert.deepEqual(report.errors,[]);
} catch(error) {report.failure=error.stack;throw error;}
finally {await writeFile(`${output}/report.json`,JSON.stringify(report,null,2)+'\n');await browser.close();}
