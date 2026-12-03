const fs=require('fs');
const path=require('path');
const http=require('http');
const crypto=require('crypto');
const {chromium}=require('/workspace/indiagames-env/toms-notebook-deps/node_modules/playwright');
const root='/workspace/IndiaGames';
const galleryPath='/IndiaGames/design-studies/visual-identity-2026-12-03/';
const out='/workspace/visual-identity-bell-2026-12-03/resumed/gallery-final-v2';
fs.mkdirSync(out,{recursive:true});
const types={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.png':'image/png','.json':'application/json','.md':'text/plain'};
function localPath(url){const p=decodeURIComponent(new URL(url,'http://local').pathname).replace(/^\/IndiaGames\//,'/');let f=path.resolve(root,'.'+p);if(!f.startsWith(root+'/')&&f!==root)throw new Error('outside root');if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');return f;}
const server=http.createServer((req,res)=>{try{const f=localPath(req.url);if(!fs.existsSync(f)){res.writeHead(404);return res.end('Not found');}res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));}catch(e){res.writeHead(400);res.end('Bad path');}});
(async()=>{let browser;const report={source_files:{},checks:[],requests:[],errors:[]};try{
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const origin='http://127.0.0.1:'+server.address().port;
for(const relative of ['index.html','design-studies/visual-identity-2026-12-03/index.html','design-studies/visual-identity-2026-12-03/styles.css','projects/shopkeeper-wilderness-rpg/index.html','projects/shopkeeper-wilderness-rpg/styles.css']){const data=fs.readFileSync(path.join(root,relative));report.source_files[relative]={bytes:data.length,sha256:crypto.createHash('sha256').update(data).digest('hex')};}
browser=await chromium.launch({executablePath:'/usr/bin/chromium',headless:true,args:['--no-sandbox']});
for(const route of [galleryPath,'/design-studies/visual-identity-2026-12-03/','/IndiaGames/projects/shopkeeper-wilderness-rpg/'])for(const width of [320,390,768,1440]){
 const page=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});
 page.on('pageerror',error=>report.errors.push(String(error)));page.on('requestfailed',req=>report.errors.push(req.url()+': '+req.failure()?.errorText));
 page.on('request',req=>{if(!req.url().startsWith(origin)&&!req.url().startsWith('data:'))report.requests.push({external:req.url()});});
 await page.goto(origin+route,{waitUntil:'networkidle'});for(const img of await page.locator('img').all()){await img.scrollIntoViewIfNeeded();await img.evaluate(el=>el.decode());}await page.evaluate(()=>scrollTo(0,0));
 const before=await page.evaluate(()=>({viewport:innerWidth,scrollWidth:document.documentElement.scrollWidth,bodyWidth:document.body.scrollWidth,images:[...document.images].map(i=>({src:i.getAttribute('src'),loaded:i.complete&&i.naturalWidth>0,width:i.getBoundingClientRect().width,height:i.getBoundingClientRect().height,alt:i.alt})),links:[...document.querySelectorAll('a[href]')].map(a=>({text:a.textContent.trim(),href:a.href,rect:{width:a.getBoundingClientRect().width,height:a.getBoundingClientRect().height}}))}));
 report.checks.push({name:route+'normal-'+width,...before,pass:before.scrollWidth<=width&&before.bodyWidth<=width&&before.images.every(i=>i.loaded&&i.alt.trim())});
 await page.screenshot({path:path.join(out,route.replace(/[^a-zA-Z]/g,'-')+'-'+width+'.png'),fullPage:true});
 if(width===390){let focusPass=true;const focused=[];await page.evaluate(()=>document.activeElement.blur());for(let i=0;i<before.links.length;i++){await page.keyboard.press('Tab');const f=await page.evaluate(()=>{const e=document.activeElement,r=e.getBoundingClientRect();return{text:e.textContent.trim(),visible:r.width>0&&r.height>0&&r.x>=-.5&&r.right<=innerWidth+.5&&r.y>=-.5&&r.bottom<=innerHeight+.5}});focused.push(f);if(!f.visible)focusPass=false;}report.checks.push({name:route+'keyboard-focus',pass:focusPass,focused});const links=[];for(const a of before.links){const u=new URL(a.href);if(u.origin===origin){const f=localPath(a.href);links.push({text:a.text,href:a.href,exists:fs.existsSync(f)});}}report.checks.push({name:route+'local-links',links,pass:links.every(a=>a.exists)});}
 if(width===320||width===390){await page.evaluate(()=>{const nodes=[...document.querySelectorAll('body,body *')].filter(el=>el instanceof HTMLElement);const styles=nodes.map(el=>{const c=getComputedStyle(el);return{el,font:parseFloat(c.fontSize),line:parseFloat(c.lineHeight)}});for(const{el,font,line}of styles){el.style.setProperty('font-size',font*2+'px','important');if(Number.isFinite(line))el.style.setProperty('line-height',line*2+'px','important');}});const doubled=await page.evaluate(()=>({width:innerWidth,document:document.documentElement.scrollWidth,body:document.body.scrollWidth}));report.checks.push({name:route+'text-200-'+width,...doubled,pass:doubled.document<=width&&doubled.body<=width});await page.screenshot({path:path.join(out,route.replace(/[^a-zA-Z]/g,'-')+'-'+width+'-text200.png'),fullPage:true});}
 await page.close();
}
report.status=report.checks.every(c=>c.pass)&&report.errors.length===0&&report.requests.length===0?'pass':'fail';
}catch(e){report.status='error';report.errors.push(e.stack);}finally{if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,checks:report.checks.map(c=>({name:c.name,pass:c.pass})),errors:report.errors,externalRequests:report.requests}));if(report.status!=='pass')process.exitCode=1;}})();
