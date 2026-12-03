/* Presentation regression using native controls against a fresh portable export.
 * No state injection. CSS viewports/motion preferences are emulation, not human/device approval.
 * PLAYWRIGHT_MODULE=/path/to/playwright node tests/presentation-journey.cjs
 */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),cp=require('node:child_process'),crypto=require('node:crypto');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const root=path.resolve(__dirname,'..'),out=process.env.BELL_PRESENTATION_EVIDENCE||fs.mkdtempSync(path.join(os.tmpdir(),'bell-presentation-'));
fs.mkdirSync(out,{recursive:true});const build=path.join(out,'build');fs.mkdirSync(build,{recursive:true});
cp.execFileSync(process.execPath,[path.join(root,'build.mjs'),'--output',path.join(build,'index.html')]);
const report={kind:'automated-export-presentation',human:false,physical_device:false,source:cp.execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),export_sha256:crypto.createHash('sha256').update(fs.readFileSync(path.join(build,'index.html'))).digest('hex'),cases:[]};
const server=http.createServer((req,res)=>{const file=path.join(build,new URL(req.url,'http://localhost').pathname.endsWith('.json')?'locale-catalog.json':'index.html');res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'application/json');res.end(fs.readFileSync(file))});
let browser;
async function geometry(page,selector){const result=await page.locator(selector).evaluate(el=>{const b=el.getBoundingClientRect();return {top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,height:b.height,focused:el===document.activeElement,inViewport:b.top>=0&&b.bottom<=innerHeight&&b.left>=0&&b.right<=innerWidth}});assert.ok(result.inViewport,selector+' fully visible '+JSON.stringify(result));return result}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});report.browser=browser.version();
 for(const [locale,width,height] of [['en',1365,900],['ja',390,844],['zh-Hans',820,1180]])for(const motion of ['no-preference','reduce']){
  const context=await browser.newContext({viewport:{width,height},reducedMotion:motion}),page=await context.newPage(),entry={locale,width,height,motion,errors:[]};report.cases.push(entry);page.on('pageerror',e=>entry.errors.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port+'/?mode=contrast&lang='+locale);await page.locator('#startBtn').click();
  await page.evaluate(()=>{window.clockStarts=0;document.addEventListener('animationstart',e=>{if(e.target.id==='mapClock'&&e.animationName==='chimeWave')window.clockStarts++})});
  assert.equal(await page.locator('#forecastDisclosure').evaluate(e=>e.open),false);assert.equal(await page.locator('#squareCrowd').evaluate(e=>getComputedStyle(e).opacity),'0');
  assert.equal(await page.locator('.place').count(),6);await page.locator('#forecastSummary').click();await page.locator('#predictionChoices button').first().click();await page.waitForTimeout(80);assert.equal(await page.evaluate(()=>window.clockStarts),0,'forecast must not chime');
  await page.locator('#forecastSummary').click();assert.equal(await page.locator('#forecastDisclosure').evaluate(e=>e.open),false);
  await page.locator('[data-place="bell-square"]').click();await page.locator('[data-action="square-flowers"]').click();entry.plan=await geometry(page,'#planTitle');assert.equal(entry.plan.focused,true);
  await page.locator('#continueBtn').scrollIntoViewIfNeeded();entry.commit=await geometry(page,'#continueBtn');assert.equal(await page.locator('#actionMetric').textContent(),'0');
  await page.locator('#revisePlan').click();assert.equal(await page.locator('[data-action="square-flowers"]').evaluate(e=>e===document.activeElement),true);await page.locator('[data-action="square-deliveries"]').click();await page.locator('#closeEncounter').click();assert.equal(await page.locator('#actionMetric').textContent(),'0');
  await page.locator('[data-place="north-gate"]').click();await page.locator('#closeEncounter').click();await page.locator('[data-place="bell-square"]').click();await page.locator('[data-action="square-flowers"]').click();await page.locator('#continueBtn').click();
  assert.equal(await page.locator('#batchSquareScene').getAttribute('data-status'),'blocked');assert.equal(await page.locator('#batchSquareScene').getAttribute('data-provenance'),'witnessed');assert.equal(await page.locator('#squareClue').getAttribute('data-known'),'true');
  await page.waitForTimeout(250);assert.equal(await page.evaluate(()=>window.clockStarts),motion==='reduce'?0:1,'only committed bell chimes once');assert.equal(await page.locator('#batchSquareScene').evaluate(e=>e.classList.contains('crossing-blocked')),motion!=='reduce');
  await page.locator('#batchContinue').click();await page.locator('#forecastSummary').click();await page.locator('#predictionChoices button').first().click();await page.waitForTimeout(80);assert.equal(await page.evaluate(()=>window.clockStarts),motion==='reduce'?0:1,'later forecast must not replay bell');
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);await page.screenshot({path:path.join(out,locale+'-'+motion+'.png'),fullPage:true});
  await page.locator('#originalMode').click();assert.equal(await page.locator('#forecastDisclosure').count(),0);assert.equal(await page.locator('.original-map-art').isVisible(),true);assert.equal(await page.locator('.nocturne-map-art').isVisible(),false);assert.equal(await page.locator('#mapClock').evaluate(e=>!!e.closest('.map-canvas')),true);
  if(motion==='reduce')assert.equal(await page.locator('#mapClock').evaluate(e=>getComputedStyle(e,'::after').animationName),'none','Original pseudo motion is also suppressed');
  await page.locator('#startBtn').click();await page.locator('#contrastMode').click();assert.equal(await page.locator('#planDock').count(),1);assert.equal(await page.locator('#actionMetric').textContent(),'1');assert.deepEqual(entry.errors,[]);entry.status='pass';await context.close();
 }
})().catch(e=>{report.failure=String(e.stack||e);process.exitCode=1}).finally(async()=>{if(browser)await browser.close();server.close();fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify(report,null,2))});
