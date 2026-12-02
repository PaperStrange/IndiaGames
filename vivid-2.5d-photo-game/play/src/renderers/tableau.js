const silhouettes = {
  repair: ['M5 2 H10 V20 H25 V25 H10 V32 H5 Z','M25 20 H30 V32 H25 Z','M22 3 L27 8 L19 16 L15 12 Z'],
  meet: ['M4 7 H17 V22 H4 Z','M17 10 H22 V17 H17 Z','M24 7 H36 V22 H24 Z','M2 25 H38 V28 H2 Z'],
  unfinished: ['M10 10 H35 L30 23 H15 Z','M4 3 H9 L15 23 H11 Z','M15 27 H21 V32 H15 Z','M27 27 H33 V32 H27 Z'],
  boat: ['M3 22 H37 L31 30 H10 Z','M12 13 H27 V22 H12 Z','M19 4 H22 V13 H19 Z'],
  lamp: ['M17 2 H23 L28 9 H12 Z','M12 11 H28 V25 H12 Z','M17 26 H23 V30 H17 Z'],
  table: ['M3 8 H37 V14 H3 Z','M7 14 H11 V30 H7 Z','M29 14 H33 V30 H29 Z'],
  bench: ['M4 16 H36 V21 H4 Z','M7 21 H11 V30 H7 Z','M29 21 H33 V30 H29 Z','M13 4 H24 V13 H13 Z','M24 6 H29 V10 H24 Z'],
  person: ['M16 3 H24 V11 H16 Z','M13 13 H27 L30 24 H24 V31 H16 V24 H10 Z'],
};
function silhouette(kind) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox','0 0 40 34'); svg.setAttribute('aria-hidden','true');
  for(const d of silhouettes[kind] || []) {const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',d);svg.append(path);}
  return svg;
}
// Pack-authored live diagrams. This renderer never infers a story outcome.
export function renderTableau(container, model, dispatch) {
  const focused = container.contains(document.activeElement) ? document.activeElement.dataset.tableau : null;
  container.replaceChildren();
  container.hidden = !model;
  if (!model) return;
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
  for (const node of model.nodes || []) {
    const el = document.createElement(node.event ? 'button' : 'div');
    if (node.event) { el.type = 'button'; el.addEventListener('click', () => dispatch(node.event)); }
    el.className = `tableau-node ${node.kind || ''}${node.selected ? ' selected' : ''}`;
    el.dataset.tableau = node.id;
    el.style.left = `${node.x}%`; el.style.top = `${node.y}%`;
    if (node.event && typeof node.selected === 'boolean') el.setAttribute('aria-pressed', String(node.selected));
    const icon = document.createElement('span'); icon.className = 'tableau-icon'; icon.textContent = node.icon || ''; icon.setAttribute('aria-hidden', 'true');
    if (node.art) icon.replaceChildren(silhouette(node.art));
    const label = document.createElement('span'); label.textContent = node.label;
    el.append(icon, label); board.append(el);
  }
  const status = document.createElement('p'); status.className = 'tableau-status'; status.setAttribute('role', 'status'); status.textContent = model.status;
  container.append(title, board, status);
  if (focused) [...container.querySelectorAll('[data-tableau]')].find(el => el.dataset.tableau === focused)?.focus({preventScroll:true});
}
