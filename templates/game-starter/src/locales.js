// 玩家能看到的全部文字。三个 locale 的 key 与 {{placeholder}} 必须完全一致。
// ja 与 zh-Hans 是 agent 写的草稿，发布前需要母语者审阅。
export const LOCALES = ['en', 'ja', 'zh-Hans'];

export const LOCALE_NAMES = { en: 'English', ja: '日本語', 'zh-Hans': '简体中文' };

export const resources = {
  en: {
    translation: {
      title: 'SPARK',
      tagline: 'Gather the light. Dash through the dark.',
      start: 'Press Space or tap to start',
      controls: 'Move: arrows / WASD / hold a finger   Dash: Space / quick tap   Pause: P   Mute: M',
      language: 'Language (L): {{name}}',
      hintMove: 'Move to gather the motes',
      hintDash: 'Dash THROUGH a shade to break it',
      score: 'Score {{score}}',
      playerScore: 'P{{number}}  {{score}}',
      time: 'Time {{seconds}}',
      combo: 'Combo ×{{multiplier}}',
      paused: 'Paused',
      resume: 'Press P or tap to continue',
      timeUp: 'Time!',
      caught: 'The dark caught you',
      result: 'Score {{score}}   Motes {{collected}}   Shades broken {{smashed}}',
      again: 'Press Space or tap to play again',
    },
  },
  ja: {
    translation: {
      title: 'SPARK',
      tagline: '光を集めて、闇を突き抜けよう。',
      start: 'スペースキーかタップでスタート',
      controls: '移動: 矢印 / WASD / 指で長押し   ダッシュ: スペース / 短くタップ   ポーズ: P   ミュート: M',
      language: '言語 (L): {{name}}',
      hintMove: '動いて光の粒を集めよう',
      hintDash: 'ダッシュで影を突き抜けると壊せる',
      score: 'スコア {{score}}',
      playerScore: '{{number}}P  {{score}}',
      time: '残り {{seconds}}',
      combo: 'コンボ ×{{multiplier}}',
      paused: 'ポーズ中',
      resume: 'P キーかタップで再開',
      timeUp: 'タイムアップ！',
      caught: '闇につかまった',
      result: 'スコア {{score}}   光の粒 {{collected}}   壊した影 {{smashed}}',
      again: 'スペースキーかタップでもう一度',
    },
  },
  'zh-Hans': {
    translation: {
      title: 'SPARK',
      tagline: '收集光点，冲破黑暗。',
      start: '按空格键或点击屏幕开始',
      controls: '移动：方向键 / WASD / 按住屏幕   冲刺：空格 / 轻点   暂停：P   静音：M',
      language: '语言 (L)：{{name}}',
      hintMove: '移动来收集光点',
      hintDash: '冲刺穿过暗影就能击碎它',
      score: '得分 {{score}}',
      playerScore: '玩家{{number}}  {{score}}',
      time: '剩余 {{seconds}}',
      combo: '连击 ×{{multiplier}}',
      paused: '已暂停',
      resume: '按 P 键或点击屏幕继续',
      timeUp: '时间到！',
      caught: '被黑暗抓住了',
      result: '得分 {{score}}   光点 {{collected}}   击碎暗影 {{smashed}}',
      again: '按空格键或点击屏幕再来一局',
    },
  },
};
