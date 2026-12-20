import { viable } from './stories/mara/room.js';

// 从一次 dispatch 的 event 和前后两个 state 得出声音 id 与音高的级数 step。
// 只读 state，不改 state；规则代码不知道声音的存在。Iona 的 state 有 clues，Mara 的 state 有 inspected
export function soundForEvent(event, before, after, { alignmentTarget } = {}) {
  const changed = JSON.stringify(before) !== JSON.stringify(after);
  switch (event.type) {
    case 'SELECT_PIECE': return { id: 'select' };
    case 'MOVE_PIECE':
      if (!changed) return { id: 'same-place' };
      return { id: before.previewed ? 'plan-changed' : 'piece-moved' };
    case 'REVEAL': return { id: after.phase === 'reveal' && before.phase !== 'reveal' ? 'picture-revealed' : 'not-yet' };
    case 'SIGNAL':
      if (before.clues.length !== 2 || !before.bearing || !before.rhythm) return { id: 'not-yet' };
      return { id: { shoals: 'signal-shoals', holding: 'signal-buoy', safe: 'signal-home' }[after.lastSignal] };
  }
  if (!changed) return { id: 'same-place' };
  switch (event.type) {
    case 'START': return { id: 'begin' };
    case 'VIEW': return { id: 'view', step: after.view + 1 };
    case 'SURVEY':
    case 'INSPECT': {
      const found = Array.isArray(after.clues) ? after.clues : after.inspected;
      const earlier = Array.isArray(before.clues) ? before.clues : before.inspected;
      return found.length > earlier.length ? { id: 'mark-found', step: found.length } : { id: 'inspect' };
    }
    case 'SET_BEARING': return { id: 'aim', step: event.value === 'east' ? 1 : 0 };
    case 'SET_RHYTHM': return { id: `rhythm-${event.value}` };
    case 'BEGIN_RECOLLECTION': return { id: 'recollection' };
    case 'BRACE': return { id: 'brace' };
    case 'PLACE_WEDGE': return { id: 'wedge-placed' };
    case 'FINISH_RECOLLECTION': return { id: 'present' };
    case 'REMEMBER': return { id: 'promise' };
    case 'RETURN': return { id: 'another-evening' };
    case 'PLACE_MEMORY': return { id: 'memory-placed' };
    case 'ALIGN': return after.alignment === alignmentTarget ? { id: 'alignment-reached' } : { id: 'align', step: after.alignment };
    case 'PREVIEW_ROOM': return { id: viable(after.layout) ? 'rehearsal-clear' : 'rehearsal-blocked' };
    case 'OPEN_ROOM': return { id: 'room-opened' };
    case 'REVISE_ROOM': return { id: 'rearrange' };
  }
  throw new Error(`No sound for story event ${event.type}`);
}
