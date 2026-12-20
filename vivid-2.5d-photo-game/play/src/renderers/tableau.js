const silhouettes = {
  repair: ['M5 2 H10 V20 H25 V25 H10 V32 H5 Z','M25 20 H30 V32 H25 Z','M22 3 L27 8 L19 16 L15 12 Z'],
  meet: ['M4 7 H17 V22 H4 Z','M17 10 H22 V17 H17 Z','M24 7 H36 V22 H24 Z','M2 25 H38 V28 H2 Z'],
  unfinished: ['M10 10 H35 L30 23 H15 Z','M4 3 H9 L15 23 H11 Z','M15 27 H21 V32 H15 Z','M27 27 H33 V32 H27 Z'],
  // 渡船：船体、舱室、桅杆、两根帆索和三道尾迹
  boat: [['hull','M5 20 H37 L31 27 H10 Z'],'M14 13 H26 V20 H14 Z','M19 2 H21 V13 H19 Z','M21 3 L33 19 L32 20 L21 6 Z','M19 3 L7 19 L8 20 L19 6 Z',
    ['wake','M0 29 H8 V31 H0 Z'],['wake','M2 32 H12 V34 H2 Z'],['wake','M33 29 H40 V31 H33 Z']],
  // 灯：灯罩、带两道环的透镜和灯座
  lamp: ['M15 1 H25 L28 6 H12 Z','M10 7 H30 V25 H10 Z',['lens','M20 9 A7 7 0 1 0 20.01 9 Z M20 12 A4 4 0 1 1 19.99 12 Z'],['lens','M20 14 A2 2 0 1 0 20.01 14 Z'],'M15 26 H25 V31 H15 Z'],
  danger: ['M20 2 L38 32 H2 Z'],
  safe: ['M6 4 H34 V30 H6 Z'],
  table: ['M3 8 H37 V14 H3 Z','M7 14 H11 V30 H7 Z','M29 14 H33 V30 H29 Z'],
  bench: ['M4 16 H36 V21 H4 Z','M7 21 H11 V30 H7 Z','M29 21 H33 V30 H29 Z','M13 4 H24 V13 H13 Z','M24 6 H29 V10 H24 Z'],
  person: ['M16 3 H24 V11 H16 Z','M13 13 H27 L30 24 H24 V31 H16 V24 H10 Z'],
};
function silhouette(kind) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox','0 0 40 34'); svg.setAttribute('aria-hidden','true'); svg.setAttribute('class',`art-${kind}`);
  // 一条路径是字符串 d，或者 [class, d]；class 让样式表给细画的部分单独上色
  for(const entry of silhouettes[kind] || []) {
    const [part, d] = Array.isArray(entry) ? entry : [null, entry];
    const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);path.setAttribute('fill-rule','evenodd');
    if (part) path.setAttribute('class', part);
    svg.append(path);
  }
  return svg;
}
const layoutObservers = new WeakMap();
// 每个舞台容器上玩家这次拿在手里的物件 node id；规则中的选中状态不变
const heldPieces = new WeakMap();
// 每个舞台容器上次画出的 node 位置（id → {x, y}），位置变化的 node 从旧位置移过去
const lastPositions = new WeakMap();
const MOVE_MS = 700;
const DRAG_START_PX = 6;
// Keep authored positions while allowing translated/enlarged labels to take up
// more vertical room. Absolute percentage positions otherwise overlap silently.
function fitBoard(board, nodes) {
  const bounds = nodes.map(({el, node}) => ({
    x: node.x / 100, y: node.y / 100,
    width: el.getBoundingClientRect().width,
    height: el.getBoundingClientRect().height,
  }));
  const gap = 8;
  let height = 0;
  for (let i = 0; i < bounds.length; i++) {
    const a = bounds[i];
    if (a.y > 0) height = Math.max(height, (a.height / 2 + gap) / a.y);
    if (a.y < 1) height = Math.max(height, (a.height / 2 + gap) / (1 - a.y));
    for (const b of bounds.slice(i + 1)) {
      const horizontalGap = Math.abs(a.x - b.x) * board.clientWidth;
      const separation = Math.abs(a.y - b.y);
      if (separation > 0 && horizontalGap < (a.width + b.width) / 2) {
        height = Math.max(height, ((a.height + b.height) / 2 + gap) / separation);
      }
    }
  }
  const style = getComputedStyle(board);
  const border = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
  board.style.minHeight = `${Math.ceil(height + border)}px`;
}
// 物件跟随手指或鼠标移动；松开时把落点交给 onDrop，拖动后紧随的 click 被 suppress 吞掉
function draggable(el, {onDrop, suppress}) {
  el.dataset.drop = '';
  let drag = null;
  const end = () => {
    if (drag && el.hasPointerCapture(drag.id)) el.releasePointerCapture(drag.id);
    drag = null;
    el.classList.remove('dragging');
    el.style.removeProperty('transform');
  };
  el.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    suppress(false);
    drag = {id: event.pointerId, x: event.clientX, y: event.clientY, moved: false};
    el.setPointerCapture(event.pointerId);
  });
  el.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) <= DRAG_START_PX) return;
    drag.moved = true;
    el.classList.add('dragging');
    el.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  });
  el.addEventListener('pointerup', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const moved = drag.moved;
    end();
    if (!moved) return;
    suppress(true);
    onDrop(event.clientX, event.clientY);
  });
  el.addEventListener('pointercancel', event => { if (drag?.id === event.pointerId) end(); });
}
// Pack-authored live diagrams. This renderer never infers a story outcome.
// A node with `drop` is a piece the player picks up by a tap and puts down by a
// second tap, or drags onto a node with `accepts`; the drop dispatches
// {...drop, ...accepts}. `announce` writes a sentence to the page's status line;
// a node's own `announce` is written after its event is dispatched, and a
// piece's `dropAnnounce[destinationId]` after it is dropped on that destination.
export function renderTableau(container, model, dispatch, announce) {
  layoutObservers.get(container)?.disconnect();
  layoutObservers.delete(container);
  const focused = container.contains(document.activeElement) ? document.activeElement.dataset.tableau : null;
  container.replaceChildren();
  container.hidden = !model;
  if (!model) { lastPositions.delete(container); return; }
  container.className = `tableau tableau-${model.theme}`;
  const title = document.createElement('h2'); title.textContent = model.label;
  const board = document.createElement('div'); board.className = 'tableau-board';
  board.setAttribute('aria-label', model.label);
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.setAttribute('aria-hidden', 'true');
  for (const route of model.routes || []) {
    const path = document.createElementNS(svg.namespaceURI, 'path');
    path.setAttribute('d', route.path); path.setAttribute('class', `tableau-route ${route.kind || ''}`); svg.append(path);
  }
  board.append(svg);
  const nodes = [];
  const accepting = new Map();
  const isHeld = node => node.selected === true && heldPieces.get(container) === node.id;
  const pressed = node => node.drop ? isHeld(node) : node.selected;
  const showHeld = () => {
    for (const {el, node} of nodes) if (node.drop) {
      el.classList.toggle('selected', isHeld(node));
      el.setAttribute('aria-pressed', String(isHeld(node)));
    }
  };
  const tap = node => {
    if (node.drop) {
      if (isHeld(node)) { heldPieces.delete(container); showHeld(); announce(node.release); return; }
      heldPieces.set(container, node.id); showHeld(); dispatch(node.event);
      if (node.announce) announce(node.announce);
      return;
    }
    if (node.accepts) {
      if (!nodes.some(entry => entry.node.drop && isHeld(entry.node))) { announce(model.pickFirst); return; }
      // 放到新位置后物件就放下了
      heldPieces.delete(container); showHeld();
    }
    dispatch(node.event);
    if (node.announce) announce(node.announce);
  };
  const annotations = document.createElement('div'); annotations.className = 'tableau-annotations';
  for (const node of model.nodes || []) {
    const el = document.createElement(node.event ? 'button' : 'div');
    let suppressClick = false;
    if (node.event) {
      el.type = 'button';
      el.addEventListener('click', () => { if (suppressClick) { suppressClick = false; return; } tap(node); });
    }
    if (node.accepts) accepting.set(el, node.accepts);
    if (node.drop) draggable(el, {
      onDrop: (x, y) => {
        const target = document.elementsFromPoint(x, y).map(hit => hit.closest('[data-tableau]')).find(hit => accepting.has(hit));
        if (!target) return;
        heldPieces.delete(container);
        dispatch({...node.drop, ...accepting.get(target)});
        const sentence = node.dropAnnounce?.[target.dataset.tableau];
        if (sentence) announce(sentence);
      },
      suppress: value => { suppressClick = value; },
    });
    el.className = `tableau-node ${node.kind || ''}${pressed(node) ? ' selected' : ''}${node.annotation ? ' annotation' : ''}`;
    el.dataset.tableau = node.id;
    el.style.left = `${node.x}%`; el.style.top = `${node.y}%`;
    const before = lastPositions.get(container)?.get(node.id);
    // body.motion-off 跟随页面的动态设置；关闭时 node 直接出现在新位置
    if (before && (before.x !== node.x || before.y !== node.y) && !document.body.classList.contains('motion-off')) {
      el.animate([{left: `${before.x}%`, top: `${before.y}%`}, {left: `${node.x}%`, top: `${node.y}%`}], {duration: MOVE_MS, easing: 'ease-in-out'});
    }
    if (node.event && typeof node.selected === 'boolean') el.setAttribute('aria-pressed', String(pressed(node)));
    const icon = document.createElement('span'); icon.className = 'tableau-icon'; icon.textContent = node.icon || ''; icon.setAttribute('aria-hidden', 'true');
    if (node.art) icon.replaceChildren(silhouette(node.art));
    const label = document.createElement('span'); label.textContent = node.label;
    if (node.annotation) {
      // The marker keeps its causal position; its full label gets a flowing row
      // instead of sitting over a nearby control. Both use the same authored art.
      el.setAttribute('aria-hidden', 'true');
      const caption = document.createElement('p'); caption.dataset.tableauAnnotation = node.id;
      caption.append(icon.cloneNode(true), label); annotations.append(caption);
      el.append(icon);
    } else el.append(icon, label);
    board.append(el); nodes.push({el, node});
  }
  // 舞台状态每次 render 都重新插入，所以不是 live region；页面把新的状态句写进自己的状态行
  const status = document.createElement('p'); status.className = 'tableau-status'; status.textContent = model.status;
  lastPositions.set(container, new Map(model.nodes.map(node => [node.id, {x: node.x, y: node.y}])));
  container.append(title, board);
  if (annotations.childElementCount) container.append(annotations);
  container.append(status);
  fitBoard(board, nodes);
  // 改变 board 高度会再次触发 observer；放到下一帧执行，同一帧里不会形成 ResizeObserver 循环
  let fitFrame = 0;
  const observer = new ResizeObserver(() => {
    if (fitFrame) return;
    fitFrame = requestAnimationFrame(() => { fitFrame = 0; if (board.isConnected) fitBoard(board, nodes); });
  });
  observer.observe(board);
  for (const {el} of nodes) observer.observe(el);
  layoutObservers.set(container, observer);
  if (focused) [...container.querySelectorAll('[data-tableau]')].find(el => el.dataset.tableau === focused)?.focus({preventScroll:true});
}
