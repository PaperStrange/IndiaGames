import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url)), args = process.argv.slice(2);
const arg = (name, fallback) => args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const out = arg('--out', null), mount = arg('--mount', '/IndiaGames/development/toms-notebook/0.3.1/');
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
    // SVG 文字画在屏幕上(即使所在 svg 对读屏器隐藏):颜色取实际 fill,字号按 getScreenCTM 换算成 CSS px
    const svgText=el instanceof SVGTextElement;
    // font-size 为 0 的文字不在屏幕上显示(只给读屏器),不计入屏幕文字
    if(own&&(svgText||!el.closest('[aria-hidden=true]'))&&parseFloat(getComputedStyle(el).fontSize)>0){const s=getComputedStyle(el),ctm=svgText?el.getScreenCTM():null;texts.push({tag:el.tagName.toLowerCase(),cls:el.className&&typeof el.className==='string'?el.className:'',text:own.slice(0,40),fontPx:parseFloat(s.fontSize)*(ctm?Math.min(Math.abs(ctm.a),Math.abs(ctm.d)):1),color:hex(svgText?s.fill:s.color),ground:ground(el)});}
    if(el.matches('button,a[href],select,input:not([type=hidden]),summary,[role=button],[tabindex]:not([tabindex="-1"])')){
      // 隐藏的原生 checkbox 以其 label 作为触控目标
      const box=(el.matches('input[type=checkbox],input[type=radio]')&&el.labels&&el.labels[0])?el.labels[0].getBoundingClientRect():el.getBoundingClientRect();
      targets.push({tag:el.tagName.toLowerCase(),id:el.id||el.getAttribute('data-action')||'',width:box.width,height:box.height});
    }
  }
  return {texts,targets,overflowX:document.documentElement.scrollWidth>window.innerWidth};
}

// 在页面内收集画出的每个颜色:HTML 元素的文字、背景与边框色,SVG 形状的 fill 与 stroke,以及 #ink canvas 的像素。
// canvas 的抗锯齿边缘会混出两种油墨之间的颜色,所以像素可以是调色板颜色,也可以落在两种调色板颜色的连线上
function paletteScreen(palette){
  const rgb=value=>{const m=value.match(/rgba?\(([^)]+)\)/);if(!m)return null;const p=m[1].split(/[ ,/]+/).filter(Boolean).map(Number);if(p.length===4&&p[3]===0)return null;return p.slice(0,3).map(Math.round);};
  const hexOf=c=>'#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');
  const inks=palette.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)));
  const exact=c=>inks.some(k=>k.every((v,i)=>Math.abs(v-c[i])<=1));
  const blend=(c,tolerance)=>inks.some((a,i)=>inks.some((b,j)=>{if(j<=i)return false;const d=b.map((v,n)=>v-a[n]),span=d.reduce((s,v)=>s+v*v,0);const u=Math.max(0,Math.min(1,d.reduce((s,v,n)=>s+v*(c[n]-a[n]),0)/span));return a.every((v,n)=>Math.abs(v+u*d[n]-c[n])<=tolerance);}));
  const off=[];
  const visible=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none';};
  for(const el of document.body.querySelectorAll('*')){
    if(!visible(el)||el.closest('defs,mask,clipPath'))continue;
    const s=getComputedStyle(el),props=[];
    if(el instanceof SVGElement){
      if(el instanceof SVGGeometryElement||el instanceof SVGTextElement){props.push(['fill',s.fill],['stroke',s.stroke]);if(Number(s.opacity)<1||Number(s.fillOpacity)<1||Number(s.strokeOpacity)<1)off.push({where:el.tagName,prop:'opacity',value:`${s.opacity}/${s.fillOpacity}/${s.strokeOpacity}`});}
    }else{
      props.push(['color',s.color],['background-color',s.backgroundColor]);
      for(const side of ['Top','Right','Bottom','Left'])if(parseFloat(s[`border${side}Width`])>0&&s[`border${side}Style`]!=='none')props.push([`border-${side.toLowerCase()}`,s[`border${side}Color`]]);
    }
    for(const[prop,value]of props){if(!value||value==='none'||value.startsWith('url('))continue;const c=rgb(value);if(c&&!exact(c))off.push({where:el.tagName+(el.id?'#'+el.id:''),prop,value:hexOf(c)});}
  }
  const canvas=document.querySelector('#ink');let pixels=0,blended=0;
  if(canvas){const data=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;const foreign=new Map();
    for(let i=0;i<data.length;i+=4){if(data[i+3]<128)continue;pixels++;const c=[data[i],data[i+1],data[i+2]];if(exact(c))continue;if(blend(c,data[i+3]===255?3:8)){blended++;continue;}const h=hexOf(c);foreign.set(h,(foreign.get(h)||0)+1);}
    for(const[value,count]of foreign)off.push({where:'canvas#ink',prop:`pixels ${count}`,value});}
  return {off,pixels,blended};
}
const PALETTE=['#E7E5DE','#FF4FA3','#00878F','#002A5B','#1C1C1C'];

// 第一页的水沿玩家的线流:在纸页的屏幕截图里沿 #water 的轨迹取样,数出最上层印着 overprint 或 teal(或两者之间的抗锯齿颜色)的点
const MIN_WATER_SHARE=0.95,WATER_SAMPLES=400;
async function waterShare(page){
  const png=(await page.locator('.paper').screenshot()).toString('base64');
  return page.evaluate(async({png,samples})=>{
    const image=new Image();image.src=`data:image/png;base64,${png}`;await image.decode();
    const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
    const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
    // #page-marks 与 #water 的 viewBox 相同,没有 teal 印版的 2px 偏移
    const box=document.querySelector('.paper').getBoundingClientRect(),toScreen=document.querySelector('#page-marks').getScreenCTM();
    // 失败时叉号立在水的终点上,半宽 8 个页面单位;取样到叉号为止
    const CROSS_HALF=8,trail=document.querySelector('#water .flow'),length=trail.getTotalLength()-(trail.classList.contains('leak')?CROSS_HALF:0),dark=[0,42,91],teal=[0,135,143];
    const span=dark.reduce((sum,v,i)=>sum+(teal[i]-v)**2,0);
    let seen=0;
    for(let i=0;i<samples;i++){
      const spot=trail.getPointAtLength(length*i/(samples-1)).matrixTransform(toScreen);
      const c=ctx.getImageData(Math.floor(spot.x-box.left),Math.floor(spot.y-box.top),1,1).data;
      const u=Math.max(0,Math.min(1,dark.reduce((sum,v,n)=>sum+(teal[n]-v)*(c[n]-v),0)/span));
      if(dark.every((v,n)=>Math.abs(v+u*(teal[n]-v)-c[n])<=8))seen++;
    }
    return {share:seen/samples,length};
  },{png,samples:WATER_SAMPLES});
}

let currentPage;
const failures=[];
try{
  for(const locale of LOCALES)for(const viewport of VIEWPORTS){
    const context=await browser.newContext({viewport,reducedMotion:'reduce'}),page=await context.newPage();currentPage=page;
    page.on('pageerror',e=>report.errors.push(e.message));await page.goto(`${origin}${mount}?lang=${locale}`,{waitUntil:'networkidle'});
    const screens=[];
    const record=async name=>{const m=await page.evaluate(measureScreen),palette=await page.evaluate(paletteScreen,PALETTE);screens.push({name,...m,palette});await page.screenshot({path:path.join(out,`${locale}-${viewport.width}x${viewport.height}-${name}.png`),fullPage:true});};
    // 路线与 words-browser.mjs 相同:三页各画一条能通过的线,运行,翻页,最后到花园页
    const routes=[[['ArrowUp',14],['ArrowRight',67],['ArrowDown',14]],[['ArrowRight',29],['ArrowDown',24],['ArrowLeft',29],['ArrowUp',24]],[['ArrowRight',68]]];
    // 第一页先试一条走不到种子的线并运行,再画能通过的线:试过的路线必须以自己的虚线形状留在纸页上
    const triedMark=()=>page.evaluate(()=>{const el=document.querySelector('#page-marks .tried-route');if(!el)return null;const s=getComputedStyle(el);return {stroke:s.stroke,width:s.strokeWidth,dash:s.strokeDasharray,effect:s.vectorEffect,length:el.getTotalLength()};});
    const expectTried=async name=>{const mark=await triedMark();report.measurements.push({where:`${locale} ${viewport.width}x${viewport.height} ${name}`,triedRoute:mark});report.assertions++;if(!mark||mark.stroke!=='rgb(28, 28, 28)'||mark.width!=='2px'||mark.dash!=='6px, 4px'||mark.effect!=='non-scaling-stroke'||!(mark.length>0))failures.push(`${locale} ${viewport.width}x${viewport.height} ${name}: tried route mark ${JSON.stringify(mark)}`);};
    const expectWater=async name=>{const water=await waterShare(page);report.measurements.push({where:`${locale} ${viewport.width}x${viewport.height} ${name}`,water});report.assertions++;if(!(water.length>0)||water.share<MIN_WATER_SHARE)failures.push(`${locale} ${viewport.width}x${viewport.height} ${name}: water visible on ${(water.share*100).toFixed(1)}% of its trail`);};
    for(const [index,moves] of routes.entries()){
      await record(`folio-${index+1}`);
      if(index===0){
        await line(page,[['ArrowRight',20]]);await page.locator('[data-action=run]').click();await record('folio-1-tried-result');await expectWater('folio-1-tried-result');
        // 画到一半时记录一次:笔尖一端是粉色网点
        await page.locator('#ink').focus();for(let i=0;i<20;i++)await page.keyboard.press('ArrowLeft');await page.keyboard.press('Space');for(const[key,count]of moves)for(let i=0;i<count;i++)await page.keyboard.press(key);
        await record('folio-1-drawing');await page.keyboard.press('Space');await record('folio-1-drawn');await expectTried('folio-1-drawn');
        await page.locator('[data-action=run]').click();await record('folio-1-result');await expectTried('folio-1-result');await expectWater('folio-1-result');
        await page.locator('[data-action=next]').click();continue;
      }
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
      report.measurements.push({where,smallestText,smallestTarget,overflowX:s.overflowX,small,tiny,dim,offPair:offPair.map(t=>({text:t.text,color:t.color,ground:t.ground})),canvasPixels:s.palette.pixels,canvasBlendPixels:s.palette.blended,offPalette:s.palette.off});
      for(const [ok,label,items] of [[s.palette.off.length===0,'colour outside the palette',s.palette.off],[small.length===0,'text under 14 CSS px',small],[tiny.length===0,'target under 44 x 44 CSS px',tiny],[dim.length===0,'text contrast under 4.5 to 1',dim],[offPair.length===0,'text colour outside the text pairs',offPair],[!s.overflowX,'horizontal overflow',[]]]){
        report.assertions++;if(!ok)failures.push(`${where}: ${label} (${items.length}) ${JSON.stringify(items.slice(0,3))}`);
      }
      report.cases.push({id:where,status:failures.some(f=>f.startsWith(where+':'))?'failed':'passed'});
    }
  }
  // 鼠标画的斜线与弯线:一条碰到墨斑,一条绕过墨斑到达种子;水道在两种结果里都要看得见
  const WAVE=[[80,260],[150,330],[230,390],[330,420],[430,415],[530,400],[600,340],[660,300],[750,260]],THROUGH=[[80,260],[200,200],[330,240],[560,300],[750,260]];
  for(const viewport of VIEWPORTS)for(const[name,route,reason]of [['curve',WAVE,'watered'],['through-blot',THROUGH,'spill']]){
    const page=await browser.newPage({viewport,reducedMotion:'reduce'});currentPage=page;page.on('pageerror',e=>report.errors.push(e.message));
    await page.goto(`${origin}${mount}?lang=en`,{waitUntil:'networkidle'});await page.locator('#ink').scrollIntoViewIfNeeded();
    const box=await page.locator('#ink').boundingBox(),at=([x,y])=>[box.x+x*box.width/840,box.y+y*box.height/520];
    await page.mouse.move(...at(route[0]));await page.mouse.down();for(const corner of route.slice(1))await page.mouse.move(...at(corner),{steps:12});await page.mouse.up();
    await page.locator('[data-action=run]').click();
    const where=`en ${viewport.width}x${viewport.height} mouse-${name}`,result=await page.locator('.result').getAttribute('data-result'),water=await waterShare(page),palette=await page.evaluate(paletteScreen,PALETTE);
    report.measurements.push({where,result,water,offPalette:palette.off});report.assertions+=3;
    if(result!==reason)failures.push(`${where}: result ${result}, expected ${reason}`);
    if(!(water.length>0)||water.share<MIN_WATER_SHARE)failures.push(`${where}: water visible on ${(water.share*100).toFixed(1)}% of its trail`);
    if(palette.off.length)failures.push(`${where}: colour outside the palette ${JSON.stringify(palette.off.slice(0,3))}`);
    report.cases.push({id:where,status:failures.some(f=>f.startsWith(where+':'))?'failed':'passed'});await page.close();
  }
  check(report.errors.length===0,`Page errors: ${report.errors.join(';')}`);
  check(failures.length===0,`A-4 floors and text pairs of toms-notebook-b:\n${failures.join('\n')}`);
  report.status='passed';
}catch(error){report.status='failed';report.failure=String(error.stack||error);if(currentPage&&!currentPage.isClosed())await currentPage.screenshot({path:path.join(out,'failure.png'),fullPage:true}).catch(()=>{});throw error;}
finally{report.finished_at=new Date().toISOString();report.failures=failures;await writeFile(path.join(out,'report.json'),JSON.stringify(report,null,2)+'\n');await browser.close();await new Promise(resolve=>server.close(resolve));console.log(JSON.stringify({status:report.status,cases:report.cases.length,assertions:report.assertions,failures:failures.length,out}));}
