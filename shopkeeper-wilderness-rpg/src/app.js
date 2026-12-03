import { ROLES, GOODS, GEAR, BOONS, PRICE_LEVELS, demandForDay } from './content.js';
import { createGame, transition, getStats, getPrice, getCapacity, getLoad, getCurrentCustomer } from './engine.js';
import { shopScene, forestScene, portrait, enemyArt, itemIcon } from './art.js';
import { loadGame, saveGame, clearGame } from './storage.js';

const app = document.querySelector('#app');
const announcement = document.querySelector('#announcement');
let loaded;
try { loaded = loadGame(); } catch { loaded = { state: null, warning: 'Browser storage is unavailable. You can play without saving.' }; }
let state = null;
let resume = loaded.state;
let storageWarning = loaded.warning;
let roleChoice = 'apothecary';
let target = 0;
let sound = false;
let audioContext;
let lastDamage = {};

const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const qty = (inventory, id) => inventory?.[id] || 0;
const count = inventory => Object.values(inventory || {}).reduce((a,b) => a + b, 0);
const icon = (name, size = '') => `<span class="item-icon ${size}" aria-hidden="true">${itemIcon(name)}</span>`;
const coin = '<span class="coin" aria-hidden="true">✦</span>';
const btn = (label, action, attrs = '', style = 'primary', disabled = false) => `<button class="btn ${style}" data-action="${action}" data-rev="${state?.revision ?? ''}" ${attrs} ${disabled ? 'disabled' : ''}>${label}</button>`;
const phaseNames = {morning:'A new day',route:'The wilds await',battle:'Stand your ground',reward:'A little wiser',return:'Home, at last',stock:'Set out your wares',shop:'Open for business',night:'A well-earned rest',victory:'A shop worth returning to'};
const steps = [['Prepare',['morning']],['Explore',['route','battle','reward','return']],['Trade',['stock','shop']],['Rest',['night','victory']]];

function header() {
  return `<header class="topbar"><a class="brand" href="#" data-brand aria-label="Briar and Barter home"><span class="brand-mark">❧</span><span>BRIAR <i>&</i> BARTER<small>A MERCHANT'S ADVENTURE</small></span></a>
  ${state ? `<div class="top-stats"><span class="day-label">DAY <b>${state.day.toString().padStart(2,'0')}</b></span><span class="gold-total">${coin}<b>${state.gold}</b><small>coins</small></span><span class="revenue-total"><b>${Math.min(state.revenue,150)}</b> / 150<small>sales goal</small></span></div>` : '<span class="top-tag">A tale from Briar Hollow</span>'}
  <div class="top-actions"><button class="icon-button" data-ui="sound" aria-label="${sound ? 'Mute' : 'Enable'} sound" aria-pressed="${sound}">${sound ? '♫' : '♪'}<span>${sound ? 'Sound on' : 'Sound off'}</span></button><button class="icon-button" data-ui="help" aria-label="Open field guide">?<span>Field guide</span></button>${state ? '<button class="icon-button reset-button" data-ui="reset" aria-label="Start a new game">↻</button>' : ''}</div></header>`;
}

function landing() {
  return `${header()}<main id="main" class="landing"><div class="landing-art">${shopScene('healer')}<div class="art-vignette"></div><div class="landing-copy"><p class="eyebrow light">WELCOME TO BRIAR HOLLOW</p><h1>A little shop.<br>A wild world.</h1><p>Bring home a story.<br>Sell everything else.</p><div class="landing-tags"><span>Turn-based adventure</span><span>Shopkeeping</span><span>15–20 minutes</span></div></div><span class="art-caption">Original tales, uncommon wares.</span></div>
  <section class="start-panel"><p class="eyebrow">Your story starts here</p><h2>Every merchant<br>has a calling.</h2><p class="muted">Choose your trade. Find your fortune beyond the treeline.</p>
  <div class="role-list" role="radiogroup" aria-label="Merchant background">${Object.values(ROLES).map(r => `<button class="role-choice ${roleChoice===r.id?'selected':''}" role="radio" aria-checked="${roleChoice===r.id}" data-role="${r.id}" data-focus="role-${r.id}"><span class="role-art">${portrait(r.id)}</span><span class="role-copy"><strong>${escape(r.name)}</strong><small>${escape(r.subtitle)}</small><span>${escape(r.description)}</span></span><span class="role-check" aria-hidden="true">${roleChoice===r.id?'✓':'○'}</span></button>`).join('')}</div>
  ${resume ? `<button class="btn primary wide" data-ui="resume">Continue · Day ${resume.day} <span>→</span></button><button class="btn ghost wide" data-ui="new-confirm">Begin a new story</button>` : '<button class="btn primary wide" data-ui="start">Open my shop <span>→</span></button>'}
  ${storageWarning ? `<p class="storage-warning" role="alert">${escape(storageWarning)}</p>` : '<p class="save-note"><span>◈</span> Your adventure saves automatically in this browser.</p>'}
  <p class="intro-goal">Your ambition: 150 coins in sales and one extraordinary seed.</p></section></main>${footer()}`;
}

function footer() { return `<footer class="footer"><span>BRIAR & BARTER <span class="footer-dot">·</span> A playable development demo</span><span>Made for curious merchants <span aria-hidden="true">❧</span></span></footer>`; }

function game() {
  const demand = demandForDay(state.day);
  const meta = getStats(state);
  const home = ['morning','stock','shop','night','victory'].includes(state.phase);
  return `${header()}<main id="main" class="game-shell"><div class="journey-bar"><div class="location"><span class="location-dot"></span>${home ? 'BRIAR HOLLOW' : 'THE ELDERWOOD'}<span class="slash">/</span><span>${phaseNames[state.phase]}</span></div><nav aria-label="Day progress" class="day-steps">${steps.map(([name,phases],i)=>`<span class="${phases.includes(state.phase)?'current':''}" ${phases.includes(state.phase)?'aria-current="step"':''}><b>0${i+1}</b>${name}</span>`).join('')}</nav></div>
  ${storageWarning ? `<p class="storage-warning" role="alert">${escape(storageWarning)}</p>` : ''}
  <div class="game-grid"><section class="main-stage">${renderPhase()}</section><aside class="sidebar">${goalCard()}${demandCard(demand)}${heroCard(meta)}${state.boons.length ? `<section class="panel boon-list"><p class="eyebrow">Gifts of the wild</p>${state.boons.map(id=>`<div><span>✧</span><p><strong>${escape(BOONS[id]?.name)}</strong><small>${escape(BOONS[id]?.description)}</small></p></div>`).join('')}</section>` : ''}</aside></div>
  <section class="inventory-section">${inventoryPanel()}</section>
  ${home && state.phase!=='shop' && state.phase!=='victory' ? equipmentPanel() : ''}
  <details class="journal"><summary>Merchant's journal <span>${state.log.length} recent notes</span></summary><ol>${[...state.log].reverse().map(l=>`<li>${escape(l)}</li>`).join('')}</ol></details>
  <p class="status-strip"><span class="save-indicator">${storageWarning?'○ Session only':'● Saved in this browser'}</span><span>${escape(state.message || 'Every good adventure begins with a little preparation.')}</span></p></main>${footer()}`;
}

function goalCard() {
  return `<section class="panel ambition"><div class="panel-heading"><p class="eyebrow">A shop of your own</p><span>✧</span></div><h3>Put down roots.</h3><p>Earn your place in Briar Hollow.</p><div class="goal-row"><span>Total sales</span><strong>${state.revenue} <small>/ 150 ${coin}</small></strong></div><div class="progress-track"><span style="width:${Math.min(100,state.revenue/150*100)}%"></span></div><div class="seed-goal ${state.seedBanked?'complete':''}"><span>${state.seedBanked?'✓':'◇'}</span><div><strong>The guardian's seed</strong><small>${state.seedBanked?'Safely home in Briar Hollow':'Find it in the Elderwood · Day 3+'}</small></div></div></section>`;
}

function demandCard(demand) {
  return `<section class="panel demand-card"><p class="eyebrow">The town is talking</p><h3>${escape(demand.title)}</h3><p>${escape(demand.description)}</p><div class="demand-tag"><span>→</span> ${escape({herb:'Herbal goods',supply:'Trail supplies',relic:'Relics & curios'}[demand.category] || demand.category)} in demand</div></section>`;
}

function skillPreview(meta) {
  if (state.role === 'apothecary') return `2 AP · Strike for ${3 + meta.skillPower}, apply ${4 + meta.poisonBonus} poison, and restore ${4 + meta.healBonus} health. Poison acts before enemies and fades by 1 each turn.`;
  if (state.role === 'trailwarden') return `2 AP · Shield-bash for ${3 + meta.skillPower}, gain ${2 * meta.guard + meta.skillPower} guard, and counter for ${3 + meta.skillPower} when an enemy hits your guard this round.`;
  return `2 AP · Deal ${7 + meta.skillPower} damage and mark the target. Your next basic strike deals ${4 + meta.skillPower} extra damage.`;
}

function heroCard(meta) {
  const role = ROLES[state.role];
  return `<section class="panel hero-card"><div class="hero-heading"><span class="hero-portrait">${portrait(state.role)}</span><div><p class="eyebrow">Your calling</p><h3>${escape(role.name)}</h3><span class="hero-subtitle">${escape(role.subtitle)}</span></div></div><div class="health-label"><span>♥ Vitality</span><strong>${state.hp} / ${meta.maxHp}</strong></div><div class="health-track"><span style="width:${Math.max(0,state.hp)/meta.maxHp*100}%"></span></div><div class="hero-stats"><span>⚔ <b>${meta.attack}</b> Attack</span><span>◇ <b>${meta.guard}</b> Guard</span><span>▣ <b>${getLoad(state)}/${getCapacity(state)}</b> Pack</span></div><div class="skill-note"><strong>${escape(role.skillName)}</strong><p>${escape(skillPreview(meta))}</p></div></section>`;
}

function sceneHeader(kicker,title,description) { return `<div class="scene-heading"><div><p class="eyebrow">${kicker}</p><h1>${title}</h1></div>${description?`<p>${description}</p>`:''}</div>`; }
function shopVisual(customer='healer',badge='YOUR LITTLE CORNER OF THE WORLD') { return `<div class="scene-art shop-art">${shopScene(customer)}<span class="scene-badge">${badge}</span><div class="scene-bottom"><span>❧ Briar Hollow Mercantile</span><span>Est. this very morning</span></div></div>`; }

function renderPhase() {
  switch(state.phase) {
    case 'morning': return `${sceneHeader(`DAY ${state.day} · MORNING`,'Good morning, merchant.',state.day===1?'The shelves are yours. The forest is waiting.':'A fresh day. Another story waiting beyond the gate.')}${shopVisual()}<div class="stage-body morning-body"><div><p class="eyebrow">Before you wander</p><h3>What will you bring home?</h3><p>Follow today's demand, pack a healing item, and choose your trail. Return safely to turn your finds into tomorrow's fortune.</p></div><div class="stage-actions">${btn('Venture into the wilds <span>→</span>','DEPART','data-focus="depart"')}${btn('Stay & open shop','SKIP_TRIP','','ghost')}</div></div>${professionPanel()}`;
    case 'route': return routePanel();
    case 'battle': return battlePanel();
    case 'reward': return rewardPanel();
    case 'return': return returnPanel();
    case 'stock': return `${sceneHeader('BACK AT THE COUNTER','Make a little magic.', 'Set your displays and prices. Six villagers will visit today.')}${shopVisual()}${displayPanel()}<div class="stage-body stock-actions"><p>Unsold goods stay in your stockroom. You can adjust prices between customers.</p>${btn('Turn the sign · Open shop <span>→</span>','OPEN_SHOP')}</div>${professionPanel()}`;
    case 'shop': return customerPanel();
    case 'night': return nightPanel();
    case 'victory': return victoryPanel();
    default: return '';
  }
}

function professionPanel() {
  const role = ROLES[state.role];
  const input = {apothecary:['herb',2],trailwarden:['timber',2],broker:['relic',1]}[state.role];
  return `<section class="profession-strip"><span class="profession-symbol">${icon({apothecary:'tonic',trailwarden:'provisions',broker:'treasure'}[state.role])}</span><div><p class="eyebrow">A ${role.name.toLowerCase()}'s touch</p><strong>${escape(role.tradeName)}</strong><p>${escape(role.tradeDescription)}</p></div>${btn(state.tradeUsed?'Made with care today':escape(role.tradeName),'TRADE','','outline',state.tradeUsed || qty(state.bank,input[0])<input[1])}</section>`;
}

function routePanel() {
  const options = state.route?.options || [];
  return `${sceneHeader(`EXPEDITION · ${Math.min(state.route.step,3)} / 3 CLEARINGS`,'Follow your curiosity.', 'Choose one path. After each encounter, decide whether to push on or return.')}
  <div class="scene-art route-art">${forestScene(state.day>=3?'ruins':'forest')}<div class="route-map" aria-hidden="true"><span class="route-home">⌂</span>${[0,1,2].map(i=>`<i></i><span class="route-node ${i<state.route.step?'visited':''}">${i<state.route.step?'✓':i+1}</span>`).join('')}<i></i><span class="route-node guardian-node">✦</span></div><span class="scene-badge">THE ELDERWOOD · NO NEED TO HURRY</span></div>
  <div class="path-grid">${options.map(o=>`<button class="path-card ${o.type==='boss'?'boss-path':''}" data-action="CHOOSE_ROUTE" data-id="${escape(o.id)}" data-rev="${state.revision}" data-focus="route-${escape(o.id)}"><span class="path-type"><span>${{gather:'❧',battle:'⚔',event:'✧',boss:'♜'}[o.type] || '◇'}</span>${{gather:'GATHER',battle:'BATTLE',event:'DISCOVER',boss:'GUARDIAN'}[o.type]}</span><strong>${escape(o.name)}</strong><p>${escape(o.description)}</p><span class="path-footer"><span>${escape(typeof o.danger === 'number' ? ['Safe passage','Low risk','Moderate risk','High risk'][Math.min(o.danger,3)] : (o.danger || (o.type==='gather'?'Safe passage':'Unknown')))}</span><b>→</b></span></button>`).join('')}</div>
  <div class="stage-body return-option"><div><h3>A full pack is a promise.</h3><p>${getLoad(state)} of ${getCapacity(state)} slots used. A safe return keeps every item you carry.</p></div>${btn('Return to the shop <span>←</span>','RETREAT','','outline')}</div>`;
}

function battlePanel() {
  const battle=state.battle;
  if(!battle) return '';
  const alive=battle.enemies.filter(e=>e.hp>0);
  if(!battle.enemies[target] || battle.enemies[target].hp<=0) target=battle.enemies.findIndex(e=>e.hp>0);
  return `${sceneHeader(`ENCOUNTER · ROUND ${battle.round}`,'The wild has other plans.', 'Read their intentions. Spend your two action points, then end the turn.')}
  <div class="battle-stage"><div class="battle-background">${forestScene('battle')}</div><div class="battle-top"><span class="combat-label">${alive.length===1&&alive[0]?.id==='guardian'?'THE BRIAR GUARDIAN':'ELDERWOOD ENCOUNTER'}</span><span class="guard-pill">◇ ${battle.guard} guard</span></div><div class="combatants"><div class="player-combatant"><div class="player-figure">${portrait(state.role)}</div><span>${escape(ROLES[state.role].name)}</span><div class="combat-hp">♥ ${state.hp}</div></div><span class="versus" aria-hidden="true">✧</span><div class="enemy-group">${battle.enemies.map((enemy,i)=>`<button class="enemy ${target===i?'targeted':''} ${enemy.hp<=0?'defeated':''} ${lastDamage[i]?'hit':''}" data-target="${i}" data-focus="enemy-${i}" aria-pressed="${target===i}" aria-label="Target ${escape(enemy.name)}, ${enemy.hp} of ${enemy.maxHp} health" ${enemy.hp<=0?'disabled':''}><span class="enemy-intent">${enemy.hp<=0?'Defeated':escape(enemy.intent.label)}</span><span class="enemy-figure">${enemyArt(enemy.id)}</span><strong>${escape(enemy.name)}</strong><span class="enemy-health"><i style="width:${enemy.hp/enemy.maxHp*100}%"></i></span><span class="enemy-hp-label">${enemy.hp} / ${enemy.maxHp} HP${enemy.shield ? ` · ◇ ${enemy.shield} shield` : ''}${enemy.poison ? ` · ☠ ${enemy.poison}` : ''}${enemy.marked?' · Marked':''}</span>${lastDamage[i]?`<span class="damage-number">−${lastDamage[i]}</span>`:''}</button>`).join('')}</div></div></div>
  <div class="combat-controls"><div class="ap-display"><span class="eyebrow">Action points</span><strong>${[0,1].map(i=>`<i class="${i<battle.ap?'available':''}">✦</i>`).join('')} <small>${battle.ap}/2</small></strong></div><div class="battle-buttons">${btn('<span class="action-key">1</span> Strike <small>1 AP</small>','ATTACK',`data-target="${target}" data-focus="attack"`,'outline',battle.ap<1)}${btn('<span class="action-key">2</span> Guard <small>1 AP</small>','GUARD','data-focus="guard"','outline',battle.ap<1)}${btn(`<span class="action-key">3</span> ${escape(ROLES[state.role].skillName)} <small>2 AP</small>`,'SKILL',`data-target="${target}" data-focus="skill"`,'skill-button',battle.ap<2||battle.skillUsed)}${btn('End turn <span>→</span>','END_TURN','data-focus="end-turn"','primary')}</div></div><div class="battle-supplies"><span>Field supplies</span>${['herb','tonic','provisions'].map(id=>{const full=id!=='provisions'&&state.hp>=getStats(state).maxHp;return btn(`${icon(id)} ${escape(GOODS[id].name)} ×${qty(state.haul,id)} <small>${full?'Full health':'1 AP'}</small>`,'USE_ITEM',`data-item-id="${id}" data-focus="supply-${id}"`,'tiny',qty(state.haul,id)<1||battle.ap<1||full);}).join('')}</div><div class="battle-feedback" role="status">${escape(state.message)}</div>`;
}

function rewardPanel() {
  return `${sceneHeader('VICTORY · TAKE A BREATH',escape(state.reward?.title || 'The forest remembers.'),escape(state.reward?.description || 'Your haul is packed. Choose a gift for the rest of this expedition.'))}<div class="scene-art reward-art">${forestScene('ruins')}<div class="reward-emblem">✧</div></div><div class="reward-options">${(state.reward?.choices || []).map(id=>`<button class="boon-card" data-action="CHOOSE_BOON" data-id="${id}" data-rev="${state.revision}"><span>✧</span><p class="eyebrow">A gift for this expedition</p><h3>${escape(BOONS[id]?.name)}</h3><p>${escape(BOONS[id]?.description)}</p><b>Choose this gift →</b></button>`).join('')}</div>`;
}

function returnPanel() {
  const result=state.result || {};
  const failed=result.kind==='defeat';
  return `${sceneHeader(failed?'A SETBACK, NOT THE END':'EXPEDITION COMPLETE',failed?'The village brings you home.':'A good day to come home.',escape(result.text || 'Your finds are safely in the stockroom.'))}${shopVisual('guard',failed?'THE SHOP IS STILL YOURS':'YOUR HAUL IS SAFELY BANKED')}<div class="stage-body return-summary"><div><p class="eyebrow">${failed?'What you keep':'Your expedition'}</p><h3>${failed?'Your shop. Your gear. Another chance.':'Little treasures, new possibilities.'}</h3><p>${failed?'Carried goods were lost, but your banked stock, equipment, and coins are safe. Health returns in the morning, and the meadow always offers a safe harvest.':'Display your new goods, keep something useful for tomorrow, or turn them into a specialty.'}</p><p class="haul-label">${failed ? 'Lost from your travelling pack' : 'Safely added to your stockroom'}</p><div class="haul-chips">${Object.entries(result.items || {}).filter(([,n])=>n>0).map(([id,n])=>`<span>${icon(id)}${n} ${escape(GOODS[id]?.name)}</span>`).join('')}${result.kind==='guardian'?'<span>✦ Guardian seed</span>':''}</div></div>${btn('Back to the counter <span>→</span>','CONTINUE')}</div>`;
}

function displayPanel() {
  const levels=['bargain','fair','premium'];
  return `<section class="displays"><div class="section-label"><h3>Your window display</h3><span>Three shelves. A world of possibilities.</span></div><div class="shelf-grid">${state.displays.map((display,index)=>{
    const id=display.itemId;const item=GOODS[id];
    return `<article class="shelf"><div class="shelf-top"><span>DISPLAY 0${index+1}</span><span>${item?qty(state.bank,id)+' in stock':'Empty'}</span></div><div class="shelf-item">${item?icon(id,'large'):'<span class="empty-shelf">＋</span>'}<strong>${item?escape(item.name):'Choose a good'}</strong></div><label class="sr-only" for="stock-${index}">Item on display ${index+1}</label><select id="stock-${index}" data-display="${index}" data-focus="stock-${index}"><option value="">Leave empty</option>${Object.values(GOODS).filter(g=>qty(state.bank,g.id)>0||g.id===id).map(g=>`<option value="${g.id}" ${id===g.id?'selected':''}>${escape(g.name)} · ${qty(state.bank,g.id)} available</option>`).join('')}</select><div class="price-choices" aria-label="Price on display ${index+1}">${levels.map(level=>`<button data-price="${level}" data-slot="${index}" data-focus="price-${index}-${level}" class="${display.price===level?'active':''}" aria-pressed="${display.price===level}" ${!id?'disabled':''}>${level}</button>`).join('')}</div><div class="shelf-price">${item?`${coin}<b>${getPrice(state,id,display.price)}</b><small>per item</small>`:'<small>Ready for something wonderful</small>'}</div>${state.phase==='shop'?btn('Offer this item','SELL',`data-slot="${index}" data-focus="sell-${index}"`,'outline wide',!item||qty(state.bank,id)<1||state.lastSale?.success):''}</article>`;
  }).join('')}</div></section>`;
}

function customerPanel() {
  const c=getCurrentCustomer(state);
  return `${sceneHeader(`SHOP OPEN · VISITOR ${Math.min(state.customerIndex+1,6)} OF 6`,'Good company. Fair trade.', 'A familiar face at the counter. Find something they will love.')}${shopVisual(c?.id || 'healer','OPEN · COME IN, STAY AWHILE')}<div class="customer-dialogue"><div class="customer-name"><span class="eyebrow">${escape(c?.title || 'A villager')}</span><h3>${escape(c?.name || 'Visitor')}</h3></div><blockquote>“${escape(c?.request || 'What have you brought back from the forest?')}”</blockquote><span class="customer-budget">Budget ${coin} ${c?.budget ?? '—'}</span></div>${state.lastSale?`<div class="sale-result ${state.lastSale.success?'success':'declined'}" role="status"><span>${state.lastSale.success?'✓':'◇'}</span>${escape(state.lastSale.text)}</div>`:''}${displayPanel()}<div class="stage-body customer-actions"><p>${state.lastSale?.success?'A little more gold. A little more belonging.':'Offer something from a display, adjust your prices, or let this visitor go.'}</p>${btn(state.customerIndex>=5?'Close for the evening →':state.lastSale?.success?'Next customer →':'Let them browse & next →','NEXT_CUSTOMER','','primary')}</div>`;
}

function nightPanel() {
  return `${sceneHeader(`DAY ${state.day} · DUSK`,'The shutters close.', 'Count your coins, tend your wares, and dream a little bigger.')}${shopVisual('collector','CLOSED · UNTIL TOMORROW')}<div class="night-totals"><div><span>Coins in your purse</span><strong>${coin} ${state.gold}</strong></div><div><span>Total sales earned</span><strong>${coin} ${state.revenue}</strong></div><div><span>Stock for tomorrow</span><strong>${count(state.bank)} <small>goods</small></strong></div></div><div class="stage-body"><div><h3>Make tomorrow a little brighter.</h3><p>Upgrade your equipment below or head to bed. There is always another day to find your fortune.</p></div>${btn('Rest until morning <span>☀</span>','NEXT_DAY','data-focus="next-day"')}</div>${professionPanel()}`;
}

function victoryPanel() {
  return `<div class="victory-panel"><p class="eyebrow">A NEW CHAPTER FOR BRIAR HOLLOW</p><h1>Some treasures<br>are worth keeping.</h1><div class="victory-art">${shopScene('healer')}</div><div class="victory-copy"><span class="victory-seed">❧</span><h2>Your shop has taken root.</h2><p>The guardian's seed rests by the window. Your neighbors know your name. Somewhere beyond the trees, another story is waiting.</p><div class="victory-stats"><span><b>${state.day}</b> days</span><span><b>${state.revenue}</b> coins in sales</span><span><b>${state.stats.battles}</b> battles won</span></div><button class="btn primary" data-ui="reset">A different calling · Play again →</button><p class="small">You completed the development demo. Try another profession for a different trade and battle style.</p></div></div>`;
}

function inventoryPanel() {
  const outdoors=['route','battle','reward'].includes(state.phase);
  const inventory=outdoors?state.haul:state.bank;
  const canPack=['morning','stock','night'].includes(state.phase);
  return `<div class="section-label"><div><p class="eyebrow">${outdoors?'WHAT YOU BRING BACK':'THE HEART OF YOUR BUSINESS'}</p><h2>${outdoors?'Your travelling pack':'The stockroom'}</h2></div><span>${outdoors?`${getLoad(state)} / ${getCapacity(state)} slots · Lost on defeat`:`${count(state.bank)} goods · Safe at home`}</span></div><div class="inventory-grid">${Object.values(GOODS).map(g=>{
    const n=qty(inventory,g.id), usable=['herb','tonic','provisions'].includes(g.id);
    return `<article class="inventory-item ${n?'':'empty'}">${icon(g.id)}<div><strong>${escape(g.name)}</strong><small>${escape(g.description)}</small><span class="item-value">${coin} ${g.value} base value</span></div><b class="quantity">${n}</b>${state.phase==='battle'&&usable?btn('Use · 1 AP','USE_ITEM',`data-item-id="${g.id}"`,'tiny',n<1||state.battle.ap<1||(['herb','tonic'].includes(g.id)&&state.hp>=getStats(state).maxHp)):canPack&&usable?btn('Pack one','PACK_ITEM',`data-item-id="${g.id}"`,'tiny',n<1||getLoad(state)>=getCapacity(state)):''}</article>`;
  }).join('')}</div>${canPack?`<div class="packed-row"><span><strong>Ready for the trail</strong> · ${getLoad(state)} / ${getCapacity(state)} slots</span><div>${Object.entries(state.haul).filter(([,n])=>n>0).map(([id,n])=>`<button class="packed-item" data-action="UNPACK_ITEM" data-item-id="${id}" data-rev="${state.revision}" aria-label="Unpack one ${escape(GOODS[id]?.name)}">${icon(id)}${escape(GOODS[id]?.name)} ×${n} <span>−</span></button>`).join('') || '<small>Pack herbs, tonics, or provisions for the journey.</small>'}</div></div>`:''}`;
}

function equipmentPanel() {
  const usable=['morning','stock','night'].includes(state.phase);
  if(!usable) return '';
  return `<section class="equipment-section"><div class="section-label"><div><p class="eyebrow">INVEST IN YOUR NEXT ADVENTURE</p><h2>Tools of the trade</h2></div>${btn(state.packLevel?'Pack upgraded · 8 slots':'Bigger pack · 35 coins','UPGRADE_PACK','','outline',state.packLevel>0||state.gold<35)}</div><div class="gear-grid">${Object.values(GEAR).map(g=>{
    const owned=state.ownedGear.includes(g.id), equipped=state.loadout[g.slot]===g.id;
    return `<article class="gear-card ${equipped?'equipped':''}"><span class="gear-slot">${g.slot} ${equipped?'· EQUIPPED':''}</span><div class="gear-title">${icon(g.id)}<h3>${escape(g.name)}</h3></div><p>${escape(g.description)}</p>${btn(equipped?'Equipped':owned?'Equip':`${coin} ${g.price} · Buy`,owned?'EQUIP':'BUY_GEAR',`data-id="${g.id}"`,'outline wide',equipped||(!owned&&state.gold<g.price))}</article>`;
  }).join('')}</div></section>`;
}

function render() {
  const old = document.activeElement;
  const focusKey=old?.dataset?.focus;
  app.innerHTML = state ? game() : landing();
  if(focusKey) app.querySelector(`[data-focus="${CSS.escape(focusKey)}"]`)?.focus({preventScroll:true});
}

function tone(kind) {
  if(!sound) return;
  try {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume();
    const oscillator=audioContext.createOscillator(), gain=audioContext.createGain();
    oscillator.type='sine'; oscillator.frequency.value=kind==='SELL'?660:kind==='ATTACK'?180:440;
    gain.gain.setValueAtTime(.045,audioContext.currentTime); gain.gain.exponentialRampToValueAtTime(.001,audioContext.currentTime+.16);
    oscillator.connect(gain);gain.connect(audioContext.destination);oscillator.start();oscillator.stop(audioContext.currentTime+.18);
  } catch { /* Audio is optional; gameplay has visual equivalents. */ }
}

function dispatch(action) {
  if(!state) return;
  const previous=state;
  const next=transition(state,{expectedRevision:state.revision,...action});
  if(next===state) return;
  state=next;
  lastDamage={};
  if(previous.battle&&state.battle) state.battle.enemies.forEach((e,i)=>{const damage=(previous.battle.enemies[i]?.hp||0)-e.hp;if(damage>0)lastDamage[i]=damage;});
  try { if(!saveGame(state)) storageWarning='Your browser could not save. Keep this tab open to continue this session.'; } catch { storageWarning='Saving is unavailable. Keep this tab open to continue this session.'; }
  resume=state;
  tone(action.type);
  render();
  announcement.textContent=state.message;
  if(previous.phase!==state.phase) { document.querySelector('.scene-heading, .victory-panel')?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}); }
}

function start() {
  const seed=globalThis.crypto?.getRandomValues ? crypto.getRandomValues(new Uint32Array(1))[0] : Date.now()>>>0;
  state=createGame(roleChoice,seed); target=0;lastDamage={};
  try { if(!saveGame(state)) storageWarning='Saving is unavailable. You can play this session.'; } catch { storageWarning='Saving is unavailable. You can play this session.'; }
  render();window.scrollTo(0,0);
}

app.addEventListener('click',event=>{
  const button=event.target.closest('button, [data-brand]');
  if(!button || button.disabled) return;
  if(button.hasAttribute('data-brand')) {event.preventDefault();document.querySelector('#help-dialog').showModal();return;}
  if(button.dataset.role) {roleChoice=button.dataset.role;render();return;}
  if(button.hasAttribute('data-target')&&!button.dataset.action) {target=Number(button.dataset.target);lastDamage={};render();return;}
  if(button.dataset.price) {const slot=Number(button.dataset.slot);dispatch({type:'SET_DISPLAY',slot,itemId:state.displays[slot].itemId,price:button.dataset.price});return;}
  if(button.dataset.ui) {
    switch(button.dataset.ui){
      case 'start':start();break;
      case 'resume':state=resume;render();break;
      case 'new-confirm':case 'reset':document.querySelector('#reset-dialog').showModal();break;
      case 'help':document.querySelector('#help-dialog').showModal();break;
      case 'sound':sound=!sound;tone('toggle');render();break;
    }return;
  }
  if(button.dataset.action) {
    const action={type:button.dataset.action,expectedRevision:Number(button.dataset.rev)};
    for(const key of ['id','itemId']) if(button.dataset[key]!=null) action[key]=button.dataset[key];
    for(const key of ['target','slot']) if(button.dataset[key]!=null) action[key]=Number(button.dataset[key]);
    dispatch(action);
  }
});

app.addEventListener('change',event=>{
  if(event.target.matches('[data-display]')) {
    const slot=Number(event.target.dataset.display);
    dispatch({type:'SET_DISPLAY',slot,itemId:event.target.value||null,price:state.displays[slot].price});
  }
});

document.addEventListener('click',event=>{
  const close=event.target.closest('[data-close]');
  if(close) document.getElementById(close.dataset.close).close();
  if(event.target.id==='confirm-reset') {
    try {clearGame();} catch { /* Session play remains available. */ }
    document.querySelector('#reset-dialog').close();state=null;resume=null;storageWarning=null;render();window.scrollTo(0,0);
  }
});

document.addEventListener('keydown',event=>{
  if(event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.target.matches('input,select,textarea') || document.querySelector('dialog[open]')) return;
  if(event.target.matches('[data-role]') && ['ArrowDown','ArrowUp','ArrowRight','ArrowLeft'].includes(event.key)) {
    event.preventDefault();
    const ids=Object.keys(ROLES), direction=['ArrowDown','ArrowRight'].includes(event.key)?1:-1;
    roleChoice=ids[(ids.indexOf(roleChoice)+direction+ids.length)%ids.length];
    render();app.querySelector(`[data-role="${roleChoice}"]`)?.focus();return;
  }
  if(event.key==='?') {event.preventDefault();document.querySelector('#help-dialog').showModal();return;}
  if(state?.phase==='battle') {
    const actions={'1':{type:'ATTACK',target},'2':{type:'GUARD'},'3':{type:'SKILL',target},'e':{type:'END_TURN'},'E':{type:'END_TURN'}};
    if(actions[event.key]) {event.preventDefault();dispatch(actions[event.key]);}
  }
});

render();
