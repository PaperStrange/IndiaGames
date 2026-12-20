import { ZONES, PIECES, initialLayout, roomOutcome, roomStage, viable, roomSelected, roomAlready } from './room.js';
import { defaultCast, makeContent, localizeCast } from './content.js';
import { catalogs } from './catalogs.js';
import { createTranslator } from '../../i18n/core.js';

const OBJECTS = ['timetable', 'postcard', 'sketches'];
const INTERPRETATIONS = ['repair', 'meet', 'unfinished'];
const action = (id, label, kind, event, extra = {}) => ({ id, label, kind, event, ...extra });

export function createMaraPack({ id = 'mara', cast = defaultCast, locale = 'en' } = {}) {
  const t = createTranslator(catalogs, locale);
  cast = localizeCast(cast, locale);
  const content = makeContent(cast, locale);
  const manifest = {
    id, revision: 2, saveVersion: 2, title: content.title, subtitle: content.subtitle,
    description: content.description, duration: t('duration'), cast,
    assets: [
      { id: 'workbench', src: 'art/workbench.glb', alt: t('assets.workbench') },
      { id: 'postcard', src: 'art/postcard.svg', alt: t('assets.postcard') },
      { id: 'sketch-underlay', src: 'art/sketch-underlay.svg', alt: t('assets.sketch-underlay') },
      { id: 'sketch-overlay', src: 'art/sketch-overlay.svg', alt: t('assets.sketch-overlay') },
    ],
    capabilities: ['inspect', 'choose', 'adjust'], releaseProfile: 'mara-object-v1',
  };
  function createState({ profile = 'remembered' } = {}) {
    if (!['remembered', 'neutral'].includes(profile)) throw new Error('Unknown study profile');
    return { profile, phase: 'intro', inspected: [], alignment: 0, inspection: null, interpretation: null, feedback: '', layout: initialLayout(), selectedPiece: 'table', previewed: false, opened: false, moves: 0, legacyEnding: false };
  }
  function reduce(state, event) {
    if (!event || typeof event !== 'object') return state;
    const s = { ...state, inspected: [...state.inspected], layout: {...state.layout} };
    switch (event.type) {
      case 'START':
        if (s.phase !== 'intro') return state;
        s.phase = 'investigate'; break;
      case 'INSPECT':
        if (s.phase !== 'investigate' || !OBJECTS.includes(event.id)) return state;
        if (!s.inspected.includes(event.id)) s.inspected.push(event.id);
        s.inspection = event.id; s.feedback = ''; break;
      case 'ALIGN':
        if (s.phase !== 'investigate' || !s.inspected.includes('sketches') || !Number.isInteger(event.value) || event.value < 0 || event.value > 6) return state;
        s.alignment = event.value; s.feedback = ''; break;
      case 'REVEAL':
        if (s.phase !== 'investigate') return state;
        if (s.inspected.length !== 3 || s.alignment !== 3) { s.feedback = content.notYet; break; }
        s.phase = 'reveal'; s.inspection = null; s.feedback = ''; break;
      case 'SELECT_PIECE':
        if (s.phase !== 'reveal' || !PIECES.includes(event.piece)) return state;
        s.selectedPiece = event.piece; break;
      case 'MOVE_PIECE': {
        if (s.phase !== 'reveal' || !ZONES.includes(event.zone)) return state;
        const piece = event.piece || s.selectedPiece;
        if (!PIECES.includes(piece) || s.layout[piece] === event.zone) return state;
        const other = PIECES.find(id => id !== piece);
        // Occupied positions swap, keeping every piece and destination reachable.
        if (s.layout[other] === event.zone) s.layout[other] = s.layout[piece];
        s.layout[piece] = event.zone; s.moves = Math.min(s.moves + 1, 9999);
        s.previewed = false; s.opened = false; s.feedback = ''; break;
      }
      case 'PREVIEW_ROOM':
        if (s.phase !== 'reveal') return state;
        s.previewed = true; s.feedback = t(`ui.room.${roomOutcome(s.layout)}`); break;
      case 'OPEN_ROOM':
        if (s.phase !== 'reveal' || !s.previewed || !viable(s.layout) || !s.moves) return state;
        s.opened = true; s.legacyEnding = false; s.interpretation = roomOutcome(s.layout); s.phase = 'end'; break;
      case 'REVISE_ROOM':
        if (s.phase !== 'end') return state;
        s.phase = 'reveal'; s.opened = false; s.previewed = false; s.feedback = ''; break;
      default: return state;
    }
    return s;
  }
  function getViewModel(s) {
    let text = content.welcome;
    let progress = t('ui.progress.intro');
    const actions = [];
    if (s.phase === 'intro') actions.push(action('start', t('ui.start'), 'choose', { type: 'START' }));
    if (s.phase === 'investigate') {
      text = s.feedback || (s.inspected.includes('sketches') ? s.alignment === 3 ? content.aligned : content.adjustment : content.investigate);
      progress = t('ui.progress.objects', { count: s.inspected.length, alignment: s.alignment });
      for (const id of OBJECTS) actions.push(action(id, content.objects[id].title, 'inspect', { type: 'INSPECT', id }, { group: t('ui.workbench'), hint: s.inspected.includes(id) ? t('ui.examined') : t('ui.examine') }));
      if (s.inspected.includes('sketches')) actions.push(action('align', t('ui.align'), 'adjust', { type: 'ALIGN' }, {
        value: s.alignment, min: 0, max: 6, step: 1, group: t('ui.lightbox'),
        hint: t('ui.alignHint'),
      }));
      actions.push(action('reveal', t('ui.reveal'), 'choose', { type: 'REVEAL' }, {
        group: t('ui.lightbox'), disabled: s.inspected.length !== 3 || s.alignment !== 3,
        hint: t('ui.revealHint'),
      }));
    }
    if (s.phase === 'reveal') {
      text = s.feedback || `${content.reveal} ${t('ui.room.intro')}`; progress = t('ui.room.progress');
      // hint 写出家具现在的位置；announce 是按下后状态行里的回应句
      for (const piece of PIECES) actions.push(action(`select-${piece}`, t(`ui.room.${piece}`), 'choose', {type:'SELECT_PIECE',piece}, {group:t('ui.room.select'),selected:s.selectedPiece===piece,hint:t(`ui.room.${s.layout[piece]}`),announce:roomSelected(s, t, piece)}));
      for (const zone of ZONES) actions.push(action(`move-${zone}`, t(`ui.room.${zone}`), 'choose', {type:'MOVE_PIECE',zone}, {group:t('ui.room.move'),...(s.layout[s.selectedPiece]===zone?{announce:roomAlready(s, t, s.selectedPiece)}:{})}));
      actions.push(action('preview-room', t('ui.room.preview'), 'choose', {type:'PREVIEW_ROOM'}));
      actions.push(action('open-room', t('ui.room.open'), 'choose', {type:'OPEN_ROOM'}, {disabled:!s.previewed || !viable(s.layout) || !s.moves}));
    }
    if (s.phase === 'end') {
      text = s.legacyEnding ? `${content.interpretations.find(option => option.id === s.interpretation).ending} ${t('ui.room.legacy')}` : `${t(`ui.room.${roomOutcome(s.layout)}`)} ${t('ui.room.saved')}`;
      progress = t(s.legacyEnding ? 'ui.progress.end' : 'ui.room.complete');
      actions.push(action('revise-room', t('ui.room.revise'), 'choose', {type:'REVISE_ROOM'}));
    }
    return {
      title: content.title, kicker: content.subtitle, speaker: '', text, phase: s.phase, progress, actions,
      scene: {
        ...(['reveal','end'].includes(s.phase) && !(s.phase === 'end' && s.legacyEnding) ? {tableau:roomStage(s,t)} : {}),
        kind: 'workbench', view: 0, actorId: null, light: s.phase === 'intro' ? 'low' : 'steady', placement: null,
        caption: content.subtitle, descriptionLabel: content.sceneLabels.description,
        details: s.inspected.map(id => content.objects[id].short),
        alignment: s.alignment, alignmentTarget: 3, clueCount: s.inspected.length,
        revealed: ['reveal', 'end'].includes(s.phase),
      },
      ...(s.inspection ? { inspection: { title: content.objects[s.inspection].title, text: content.objects[s.inspection].text } } : {}),
      complete: s.phase === 'end',
    };
  }
  function serialize(s) {
    return { profile: s.profile, phase: s.phase, inspected: [...s.inspected], alignment: s.alignment, interpretation: s.interpretation, layout:{...s.layout}, moves:s.moves, previewed:s.previewed, opened:s.opened, legacyEnding:s.legacyEnding };
  }
  function migrate({ version, state }) {
    if (![1,2].includes(version) || !state || typeof state !== 'object' || Array.isArray(state)) throw new Error('Unsupported Mara save');
    const s = version === 1 ? {...state,layout:initialLayout(),moves:0,previewed:false,opened:false,legacyEnding:state.phase==='end'} : state;
    const fail = () => { throw new Error('Malformed Mara checkpoint'); };
    if (!['remembered', 'neutral'].includes(s.profile) || !['intro', 'investigate', 'reveal', 'end'].includes(s.phase)) fail();
    if (!Array.isArray(s.inspected) || s.inspected.some(id => !OBJECTS.includes(id)) || new Set(s.inspected).size !== s.inspected.length) fail();
    if (!Number.isInteger(s.alignment) || s.alignment < 0 || s.alignment > 6) fail();
    if (s.alignment !== 0 && !s.inspected.includes('sketches')) fail();
    if (![null, ...INTERPRETATIONS].includes(s.interpretation)) fail();
    if (['reveal', 'end'].includes(s.phase) && (s.inspected.length !== 3 || s.alignment !== 3)) fail();
    if (s.phase === 'end' && !s.interpretation) fail();
    if (['intro','investigate'].includes(s.phase) && s.interpretation) fail();
    if (!s.layout || typeof s.layout !== 'object' || Array.isArray(s.layout) || Object.keys(s.layout).length !== 2 || PIECES.some(id => !ZONES.includes(s.layout[id]))) fail();
    if (s.layout.table === s.layout.tea) fail();
    if (!Number.isSafeInteger(s.moves) || s.moves < 0 || s.moves > 9999) fail();
    for (const key of ['previewed','opened','legacyEnding']) if (typeof s[key] !== 'boolean') fail();
    if (s.opened && (s.phase !== 'end' || !s.previewed || !s.moves || !viable(s.layout) || s.interpretation !== roomOutcome(s.layout))) fail();
    if (s.phase === 'end' && !s.opened && !s.legacyEnding) fail();
    if (s.legacyEnding && (!s.interpretation || s.opened)) fail();
    if (['intro','investigate'].includes(s.phase) && (s.moves || s.previewed || s.opened || s.legacyEnding || s.layout.table !== 'door' || s.layout.tea !== 'wall')) fail();
    if (s.phase === 'intro' && (s.inspected.length || s.alignment !== 0)) fail();
    return { ...createState({ profile: s.profile }), ...serialize(s), inspection: null, feedback: '' };
  }
  const validationStates = () => {
    let s = createState();
    const states = [s];
    for (const event of [
      { type: 'START' }, { type: 'INSPECT', id: 'sketches' }, { type: 'ALIGN', value: 3 },
      { type: 'INSPECT', id: 'postcard' }, { type: 'INSPECT', id: 'timetable' }, { type: 'REVEAL' },
      {type:'PREVIEW_ROOM'}, {type:'MOVE_PIECE',piece:'table',zone:'window'}, {type:'PREVIEW_ROOM'}, {type:'OPEN_ROOM'}, {type:'REVISE_ROOM'},
    ]) { s = reduce(s, event); states.push(s); }
    return states;
  };
  return { manifest, createState, reduce, getViewModel, serialize, migrate, validationStates };
}

export const pack = createMaraPack();
