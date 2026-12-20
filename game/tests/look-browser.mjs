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
const report = { status:'running', started_at:new Date().toISOString(), mount, browser_version:null, assertions:0, measurements:[], cases:[], errors:[], limitation:'Automated demo QA of the floors of card A-4 for the look toms-notebook-b; viewport emulation is emulation, and the owner judges the look.' };
const build=path.join(root,'dist');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.ttf':'font/ttf','.webp':'image/webp','.txt':'text/plain'};
const server=createServer(async(req,res)=>{try{const uri=new URL(req.url,'http://localhost').pathname;if(!uri.startsWith(mount))throw Error('route');const file=path.resolve(build,decodeURIComponent(uri.slice(mount.length))||'index.html');if(!file.startsWith(build+path.sep))throw Error('escape');res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream'});res.end(await readFile(file));}catch{res.writeHead(404);res.end();}});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await pw.chromium.launch({headless:true,...(process.env.NOTEBOOK_CHROMIUM_EXECUTABLE?{executablePath:process.env.NOTEBOOK_CHROMIUM_EXECUTABLE}:{})}); report.browser_version=browser.version();
const check=(value,message)=>{report.assertions++;assert.ok(value,message);};
async function line(page,moves){await page.locator('#ink').focus();await page.keyboard.press('Space');for(const[key,count]of moves)for(let i=0;i<count;i++)await page.keyboard.press(key);await page.keyboard.press('Space');}

// toms-notebook-b 可承载文字的颜色组合(LOOK-TN-29.md);#00878F 只用于标记
const TEXT_PAIRS=[['#1c1c1c','#e7e5de'],['#002a5b','#e7e5de'],['#1c1c1c','#ff4fa3']];
const VIEWPORTS=[{width:390,height:844},{width:844,height:390},{width:1280,height:800}];
const LOCALES=['en','ja','zh-Hans'];
const MIN_TEXT_PX=14,MIN_TARGET_PX=44,MIN_CONTRAST=4.5;
const luminance=hex=>{const c=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255).map(v=>v<=0.03928?v/12.92:((v+0.055)/1.055)**2.4);return 0.2126*c[0]+0.7152*c[1]+0.0722*c[2];};
const contrast=(a,b)=>{const[x,y]=[luminance(a),luminance(b)].sort((p,q)=>q-p);return (x+0.05)/(y+0.05);};

// 在页面内读取每个可见文字元素的字号、文字颜色与最近的不透明背景色,以及每个可操作控件的尺寸
function measureScreen(){
  const hex=rgb=>{const m=rgb.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);if(p.length===4&&p[3]===0)return null;return '#'+p.slice(0,3).map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');};
  const visible=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&Number(s.opacity)>0;};
  const ground=el=>{for(let n=el;n;n=n.parentElement){const c=hex(getComputedStyle(n).backgroundColor);if(c)return c;}return '#ffffff';};
  const texts=[],targets=[];
  for(const el of document.body.querySelectorAll('*')){
    if(!visible(el))continue;
    const own=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent.trim()).join(' ').trim();
    // font-size 为 0 的文字不在屏幕上显示(只给读屏器),不计入屏幕文字
    if(own&&!el.closest('[aria-hidden=true]')&&parseFloat(getComputedStyle(el).fontSize)>0){const s=getComputedStyle(el);texts.push({tag:el.tagName.toLowerCase(),cls:el.className&&typeof el.className==='string'?el.className:'',text:own.slice(0,40),fontPx:parseFloat(s.fontSize),color:hex(s.color),ground:ground(el)});}
    if(el.matches('button,a[href],select,input:not([type=hidden]),summary,[role=button],[tabindex]:not([tabindex="-1"])')){
      // 隐藏的原生 checkbox 以其 label 作为触控目标
      const box=(el.matches('input[type=checkbox],input[type=radio]')&&el.labels&&el.labels[0])?el.labels[0].getBoundingClientRect():el.getBoundingClientRect();
      targets.push({tag:el.tagName.toLowerCase(),id:el.id||el.getAttribute('data-action')||'',width:box.width,height:box.height});
    }
  }
  return {texts,targets,overflowX:document.documentElement.scrollWidth>window.innerWidth};
}

let currentPage;
const failures=[];
try{
  for(const locale of LOCALES)for(const viewport of VIEWPORTS){
    const context=await browser.newContext({viewport,reducedMotion:'reduce'}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));await page.goto(`${origin}${mount}?lang=${locale}`,{waitUntil:'networkidle'});
    const screens=[];
    const record=async name=>{const m=await page.evaluate(measureScreen);screens.push({name,...m});await page.screenshot({path:path.join(out,`${locale}-${viewport.width}x${viewport.height}-${name}.png`),fullPage:true});};
    // 路线与 words-browser.mjs 相同:三页各画一条能通过的线,运行,翻页,最后到花园页
    const routes=[[['ArrowUp',14],['ArrowRight',67],['ArrowDown',14]],[['ArrowRight',29],['ArrowDown',24],['ArrowLeft',29],['ArrowUp',24]],[['ArrowRight',68]]];
    for(const [index,moves] of routes.entries()){
      await record(`folio-${index+1}`);
      await line(page,moves);await record(`folio-${index+1}-drawn`);
      await page.locator('[data-action=run]').click();await record(`folio-${index+1}-result`);
      await page.locator('[data-action=next]').click();
    }
    await record('garden');
    await context.close();
    for(const s of screens){
      const where=`${locale} ${viewport.width}x${viewport.height} ${s.name}`;
      const small=s.texts.filter(t=>t.fontPx<MIN_TEXT_PX);
      const tiny=s.targets.filter(t=>t.width<MIN_TARGET_PX||t.height<MIN_TARGET_PX);
      const dim=s.texts.filter(t=>!t.color||contrast(t.color,t.ground)<MIN_CONTRAST);
      const offPair=s.texts.filter(t=>!TEXT_PAIRS.some(([c,g])=>c===t.color&&g===t.ground));
      const smallestText=Math.min(...s.texts.map(t=>t.fontPx)),smallestTarget=Math.min(...s.targets.map(t=>Math.min(t.width,t.height)));
      report.measurements.push({where,smallestText,smallestTarget,overflowX:s.overflowX,small,tiny,dim,offPair:offPair.map(t=>({text:t.text,color:t.color,ground:t.ground}))});
      for(const [ok,label,items] of [[small.length===0,'text under 14 CSS px',small],[tiny.length===0,'target under 44 x 44 CSS px',tiny],[dim.length===0,'text contrast under 4.5 to 1',dim],[offPair.length===0,'text colour outside the text pairs',offPair],[!s.overflowX,'horizontal overflow',[]]]){
        report.assertions++;if(!ok)failures.push(`${where}: ${label} (${items.length}) ${JSON.stringify(items.slice(0,3))}`);
      }
      report.cases.push({id:where,status:failures.some(f=>f.startsWith(where+':'))?'failed':'passed'});
    }
  }
  check(report.errors.length===0,`Page errors: ${report.errors.join(';')}`);
  check(failures.length===0,`A-4 floors and text pairs of toms-notebook-b:\n${failures.join('\n')}`);
  report.status='passed';
}catch(error){report.status='failed';report.failure=String(error.stack||error);if(currentPage&&!currentPage.isClosed())await currentPage.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw error;}
finally{report.finished_at=new Date().toISOString();report.failures=failures;await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,cases:report.cases.length,assertions:report.assertions,failures:failures.length,out}));}
