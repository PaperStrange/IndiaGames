// 两个故事，每个有三个 beat：ask（邻居问，玩家回答）、turn（邻居回来说出秘密，玩家再回答一次）、end（邻居留下一样东西）。
// 纯函数，不依赖 Phaser。保存的只有标识，没有文字；文字在 locales.js 里，这里写出它们的 key。
//
//   answers    两个回答，第 0 个是上面的牌子，第 1 个是下面的
//   nights     每个 beat 最早在第几夜出现
//   slots      每个 beat 用这一夜的第几个时刻（TUNING.visits.seconds）
//   gifts      turn 的回答决定留下什么，从结束之后的一夜开始起作用
//   lines      [beat][之前的回答]：邻居说的话。ask 只有一句
//   replies    [回答]：第一次回答之后邻居说的话
//   ledger     [turn 的回答]：结束之后账本上的一行
export const STORIES = [
  {
    id: 'hand',
    person: 'baker',
    nameKey: 'nameBaker',
    answers: ['sealed', 'wild'],
    signKeys: { sealed: 'signSealed', wild: 'signWild' },
    nights: { ask: 1, turn: 2, end: 3 },
    slots: { ask: 1, turn: 0, end: 0 },
    gifts: { sealed: 'roof-box', wild: 'cutting-hand' },
    lines: {
      ask: { none: 'handAsk' },
      turn: { sealed: 'handTurnSealed', wild: 'handTurnWild' },
      end: { sealed: 'handEndSealed', wild: 'handEndWild' },
    },
    replies: { sealed: 'handReplySealed', wild: 'handReplyWild' },
    ledger: { sealed: 'handLedgerSealed', wild: 'handLedgerWild' },
  },
  {
    id: 'meter',
    person: 'reader',
    nameKey: 'nameReader',
    answers: ['serve', 'refuse'],
    signKeys: { serve: 'signServe', refuse: 'signRefuse' },
    nights: { ask: 2, turn: 4, end: 5 },
    slots: { ask: 1, turn: 0, end: 0 },
    gifts: { serve: 'warning-bell', refuse: 'rival-stall' },
    lines: {
      ask: { none: 'meterAsk' },
      turn: { serve: 'meterTurnServe', refuse: 'meterTurnRefuse' },
      end: { serve: 'meterEndServe', refuse: 'meterEndRefuse' },
    },
    replies: { serve: 'meterReplyServe', refuse: 'meterReplyRefuse' },
    ledger: { serve: 'meterLedgerServe', refuse: 'meterLedgerRefuse' },
  },
];

export const ENDING_COUNT = STORIES.length * 2;

export const storyById = (id) => STORIES.find((story) => story.id === id);

// 一个故事进行到哪里：下一个 beat，与到现在为止的两个回答
export const createProgress = () => Object.fromEntries(STORIES.map(({ id }) => [id, { beat: 'ask', ask: null, turn: null }]));

// 这个 beat 之前的回答；ask 之前没有回答
const answerBefore = ({ beat, ask, turn }) => ({ ask: 'none', turn: ask, end: turn })[beat];

// 第 nightNumber 夜（从 1 开始）的来访，按时刻排列。每一项是 { second, story, beat, person, lineKey, answers }
export function visitsOfNight(progress, nightNumber, tuning) {
  const visits = STORIES.flatMap((story) => {
    const { beat } = progress[story.id];
    if (beat === 'done' || nightNumber < story.nights[beat]) return [];
    return [
      {
        second: tuning.visits.seconds[story.slots[beat]],
        story: story.id,
        beat,
        person: story.person,
        lineKey: story.lines[beat][answerBefore(progress[story.id])],
        answers: beat === 'end' ? [] : story.answers,
      },
    ];
  });
  return visits.toSorted((first, second) => first.second - second.second);
}

// told 是一夜里说出了的 beat：[{ story, beat, answer }]，end 的 answer 是 null。返回新的 progress
const NEXT_BEAT = { ask: 'turn', turn: 'end', end: 'done' };
export function advanceStories(progress, told) {
  const next = { ...progress };
  for (const { story, beat, answer } of told) {
    const current = next[story];
    next[story] = { ...current, beat: NEXT_BEAT[beat], ...(answer === null ? {} : { [beat]: answer }) };
  }
  return next;
}

// 说完了的故事留下的东西
export const giftsOf = (progress) => STORIES.flatMap(({ id, gifts }) => (progress[id].beat === 'done' ? [gifts[progress[id].turn]] : []));

// 说完了的故事的结局，写成 'hand-wild' 这样的标识
export const endingsOf = (progress) => STORIES.flatMap(({ id }) => (progress[id].beat === 'done' ? [`${id}-${progress[id].turn}`] : []));
