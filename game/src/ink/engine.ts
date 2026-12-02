/** Geometry is the rule: all input methods write the same 84 × 52 material grid. */
export const WIDTH = 840, HEIGHT = 520, CELL = 10, COLS = 84, ROWS = 52;
export const SAVE_KEY = 'toms-notebook.margin-garden.v2';
export type Point = { x: number; y: number; pressure: number };
export type Mark = { tool: 'draw' | 'erase'; points: Point[] };
export type Folio = { marks: Mark[] };
export type Garden = { schema: 2; page: number; unlocked: number; folios: Folio[] };
export type Result = { ok: boolean; reason: 'dry' | 'spill' | 'watered' | 'exposed' | 'covered' | 'sheltered' | 'closed' | 'bank' | 'free'; path: number[]; damaged?: number[]; integrity?: number };
export const SCENARIOS = [
  { id: 'channel', family: 'material', start: [80, 260], goal: [750, 260], blot: [420, 260, 76] },
  { id: 'shelter', family: 'restoration', start: [280, 150], plants: [[370, 270], [470, 270]] },
  { id: 'flight', family: 'constructive-erasure', start: [80, 230], goal: [760, 230], bank: [720, 410, 54] },
] as const;
export function newGarden(): Garden { return { schema: 2, page: 0, unlocked: 0, folios: [{ marks: [] }, { marks: [] }, { marks: [] }] }; }
export function point(x: number, y: number, pressure = .5): Point { return { x: Math.max(0, Math.min(WIDTH - 1, x)), y: Math.max(0, Math.min(HEIGHT - 1, y)), pressure: Math.max(0, Math.min(1, pressure)) }; }
export const indexAt = (x: number, y: number) => Math.min(ROWS - 1, Math.max(0, Math.floor(y / CELL))) * COLS + Math.min(COLS - 1, Math.max(0, Math.floor(x / CELL)));
export const center = (index: number) => ({ x: (index % COLS) * CELL + CELL / 2, y: Math.floor(index / COLS) * CELL + CELL / 2 });
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function deposit(grid: Uint8Array, mark: Mark): void {
  const radius = mark.tool === 'draw' ? 13 : 25, value = mark.tool === 'draw' ? 1 : 0;
  const stamp = (x: number, y: number) => {
    for (let row = Math.max(0, Math.floor((y - radius) / CELL)); row <= Math.min(ROWS - 1, Math.floor((y + radius) / CELL)); row++)
      for (let col = Math.max(0, Math.floor((x - radius) / CELL)); col <= Math.min(COLS - 1, Math.floor((x + radius) / CELL)); col++)
        if (Math.hypot(col * CELL + 5 - x, row * CELL + 5 - y) <= radius) grid[row * COLS + col] = value;
  };
  mark.points.forEach((p, i) => {
    const before = mark.points[i - 1] || p, steps = Math.max(1, Math.ceil(distance(before, p) / 4));
    for (let step = 0; step <= steps; step++) stamp(before.x + (p.x - before.x) * step / steps, before.y + (p.y - before.y) * step / steps);
  });
}
export function initialMarks(page: number): Mark[] {
  if (page !== 2) return [];
  const line = (x: number): Mark => ({ tool: 'draw', points: [point(x, 0), point(x, HEIGHT - 1)] });
  const ring: Mark = { tool: 'draw', points: Array.from({ length: 65 }, (_, i) => point(720 + Math.cos(i / 64 * Math.PI * 2) * 54, 410 + Math.sin(i / 64 * Math.PI * 2) * 54)) };
  return [line(300), line(550), ring];
}
export function raster(page: number, marks: Mark[]): Uint8Array {
  const grid = new Uint8Array(COLS * ROWS);
  [...initialMarks(page), ...marks].forEach(mark => deposit(grid, mark));
  return grid;
}
function neighbors(index: number) {
  const result: number[] = [], x = index % COLS, y = Math.floor(index / COLS);
  if (x) result.push(index - 1); if (x < COLS - 1) result.push(index + 1);
  if (y) result.push(index - COLS); if (y < ROWS - 1) result.push(index + COLS);
  return result;
}
function search(grid: Uint8Array, start: number[], value: number) {
  const prev = new Int32Array(grid.length).fill(-2), queue: number[] = [];
  for (const s of start) if (grid[s] === value && prev[s] === -2) { prev[s] = -1; queue.push(s); }
  for (let cursor = 0; cursor < queue.length; cursor++) for (const next of neighbors(queue[cursor]))
    if (prev[next] === -2 && grid[next] === value) { prev[next] = queue[cursor]; queue.push(next); }
  return { prev, reached: queue };
}
function pathTo(prev: Int32Array, goal: number): number[] {
  if (prev[goal] === -2) return [];
  const path = [goal]; while (prev[path.at(-1)!] >= 0) path.push(prev[path.at(-1)!]); return path.reverse();
}
export function evaluate(page: number, marks: Mark[]): Result {
  const grid = raster(page, marks);
  if (page === 0) {
    const result = search(grid, [indexAt(80, 260)], 1);
    const spill = result.reached.find(i => { const p = center(i); return Math.hypot(p.x - 420, p.y - 260) < 76; });
    if (spill !== undefined) return { ok: false, reason: 'spill', path: pathTo(result.prev, spill) };
    const path = pathTo(result.prev, indexAt(750, 260));
    return { ok: !!path.length, reason: path.length ? 'watered' : 'dry', path: path.length ? path : result.reached.length ? pathTo(result.prev, result.reached.at(-1)!) : [] };
  }
  if (page === 1) {
    const plants = [indexAt(370, 270), indexAt(470, 270)];
    if (plants.some(i => grid[i])) return { ok: false, reason: 'covered', path: [] };
    const edges = Array.from({ length: grid.length }, (_, i) => i).filter(i => i % COLS === 0 || i % COLS === COLS - 1 || i < COLS || i >= grid.length - COLS);
    const result = search(grid, edges, 0), exposed = plants.find(i => result.prev[i] !== -2);
    return exposed === undefined ? { ok: true, reason: 'sheltered', path: [] } : { ok: false, reason: 'exposed', path: pathTo(result.prev, exposed) };
  }
  const original = raster(2, []), bank = Array.from(original.keys()).filter(i => { const p = center(i); return original[i] && Math.hypot(p.x - 720, p.y - 410) < 70; });
  // A broken bank is a repairable condition, not a consumed life or permanent loss.
  const damaged = bank.filter(i => !grid[i]), integrity = Math.round((bank.length - damaged.length) / bank.length * 100);
  if ((bank.length - damaged.length) / bank.length < .85) return { ok: false, reason: 'bank', path: [], damaged, integrity };
  const result = search(grid, [indexAt(80, 230)], 0), path = pathTo(result.prev, indexAt(760, 230));
  return { ok: !!path.length, reason: path.length ? 'free' : 'closed', path, damaged, integrity };
}
export function validateGarden(raw: unknown): Garden | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const g = raw as Garden;
  if (g.schema !== 2 || !Number.isInteger(g.page) || !Number.isInteger(g.unlocked) || g.page < 0 || g.page > g.unlocked || g.unlocked > 2 || !Array.isArray(g.folios) || g.folios.length !== 3) return null;
  let count = 0;
  for (const folio of g.folios) {
    if (!folio || !Array.isArray(folio.marks) || folio.marks.length > 120) return null;
    for (const mark of folio.marks) {
      if (!mark || !['draw', 'erase'].includes(mark.tool) || !Array.isArray(mark.points) || !mark.points.length || mark.points.length > 1200) return null;
      count += mark.points.length; if (count > 30000) return null;
      for (const p of mark.points) if (!p || ![p.x, p.y, p.pressure].every(Number.isFinite) || p.x < 0 || p.x >= WIDTH || p.y < 0 || p.y >= HEIGHT || p.pressure < 0 || p.pressure > 1) return null;
    }
  }
  return structuredClone(g);
}
export type Store = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
export function loadGarden(store: Store): { kind: 'empty' | 'protected' | 'unavailable'; garden?: never } | { kind: 'saved'; garden: Garden } {
  try { const text = store.getItem(SAVE_KEY); if (text === null) return { kind: 'empty' }; if (text.length > 3000000) return { kind: 'protected' }; const garden = validateGarden(JSON.parse(text)); return garden ? { kind: 'saved', garden } : { kind: 'protected' }; }
  catch { try { return store.getItem(SAVE_KEY) === null ? { kind: 'empty' } : { kind: 'protected' }; } catch { return { kind: 'unavailable' }; } }
}
export function saveGarden(store: Store, garden: Garden): 'saved' | 'protected' | 'unavailable' {
  const prior = loadGarden(store); if (prior.kind === 'protected' || prior.kind === 'unavailable') return prior.kind;
  if (!validateGarden(garden)) return 'unavailable';
  try { store.setItem(SAVE_KEY, JSON.stringify(garden)); return 'saved'; } catch { return 'unavailable'; }
}
