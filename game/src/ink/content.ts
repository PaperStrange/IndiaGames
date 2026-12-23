export const LOCALES = ['en', 'ja', 'zh-Hans'] as const;
export type Locale = typeof LOCALES[number];
export const STORY = { id: 'margin-garden', version: 1, cast: { keeper: 'the gardener', visitor: 'paper moth' } };
const en = {
  brand: 'Tom’s Notebook', title: 'The Margin Garden', subtitle: 'A small world, made by your hand.', preview: 'Ink experiment · 0.3.1', language: 'Language',
  premise: 'A garden is fading in the margins. Give it water, shelter its new shoots, then open a way for its first visitor. Your marks become the world.',
  page0: '01 / A way for water', page1: '02 / A little shelter', page2: '03 / An open invitation',
  story0: 'One drop remains. The thirsty seed waits on the other side of an ink blot.',
  story1: 'Two shoots have opened. Ash is drifting in from the edges of the page. Give them a place to grow.',
  story2: 'A paper moth has found your garden. Old bramble lines bar its way. Leave the seed bank intact for tomorrow.',
  task0: 'Draw a continuous ink line from the water drop to the seed. Go around the dark blot, then release the water.',
  task1: 'Draw a closed shelter around BOTH shoots. Keep their centers clear, then send the ash. Any shape can work.',
  task2: 'Erase a gap in BOTH tall bramble walls, then let the moth fly. Keep the round seed bank intact. Ink can repair it.',
  draw: 'Ink', erase: 'Eraser', undo: 'Undo last mark', reset: 'Restore this page', run0: 'Release water', run1: 'Send the ash', run2: 'Let it fly', next: 'Turn the page', finish: 'See your garden',
  ready: 'The page is waiting for your mark.', revised: 'Your revision is on the page. Test what it changes.',
  dry: 'The water stops here. Connect the water drop all the way to the seed; join any gaps in your ink.',
  spill: 'The blot drinks the water. Erase the connection to it, then draw a route around it.',
  watered: 'Water reaches the seed along YOUR line. The margin grows its first green leaf.',
  exposed: 'Ash slips through this opening. Close the shelter around both shoots, then try again.',
  covered: 'A shoot is covered in ink. Erase its center gently, keeping the surrounding shelter closed.',
  sheltered: 'The ash stays outside. Both shoots grow inside the shelter you made.',
  closed: 'The moth cannot cross the brambles yet. Make an opening through each tall wall.',
  bank: 'The seed bank is open. Undo, or draw over the missing part of its round wall to repair it.',
  free: 'The moth follows the opening you made. The garden has its first visitor — and seeds for tomorrow.',
  source: 'water', seed: 'seed', blot: 'thirsty blot', shoots: 'new shoots', ash: 'ash comes from the edges', moth: 'visitor', flower: 'garden', bankLabel: 'seed bank · preserve',
  keyboard: 'Keyboard: focus the page. Arrows move; Space lowers/lifts the nib; D draws; E erases; Enter tests. Shift + arrow moves farther.',
  pointer: 'Draw with a finger, mouse or pen. Erase only the parts you touch. A line is equally wide with a finger, a mouse or a pen.',
  canvas: 'Interactive ink page', cursor: 'Nib position', down: 'down', up: 'up',
  hints: 'How the ink works', rule0: 'Water travels through connected ink. A connected blot drinks it first. The dark trail inside your line shows where it went.',
  rule1: 'Ash enters from every edge through open paper. A closed ink boundary protects the shoots. The dashed trail shows a leak.',
  rule2: 'The moth travels through clear paper. Your eraser removes parts of existing ink. The round bank must retain at least 85% of its ink.',
  save: 'Remember this garden on this browser', saveHint: 'Optional. Saved only in this browser. No account and no upload. Your original notebook and older game saves are separate.',
  saved: 'Garden saved locally.', protected: 'An unreadable or newer garden save is protected. Play without saving, or explicitly forget it below.', unavailable: 'Saving is unavailable. You can keep playing in this tab.',
  forget: 'Forget this game’s saved garden', forgotten: 'This game’s saved garden was removed. Current marks remain until you restore a page.',
  motion: 'Reduce motion', mute: 'Mute sound', draft: 'Development experiment. English, Japanese and Simplified Chinese are draft translations; human review is still pending.',
  gallery: 'A garden in your own hand', ending: 'A waterway, a shelter, an opening. The page kept the shape of your care. Revisit any folio to try a different way.',
  return: 'Return to the page', restart: 'Begin the three pages again', confirmRestart: 'Clear the marks on all three pages and begin again from the first page?', kept: 'Your three folios', markCount: 'marks', markCountOne: 'mark', limit: 'This page is full. Undo a mark or restore this page before adding more ink.',
  strokeLimit: 'This stroke is safely kept. Lift, then start another stroke to keep drawing.',
  confirmReset: 'Restore this page to its starting state? Your other pages stay as they are.', confirmForget: 'Remove only this game’s saved garden from this browser?',
  replay: 'Revisit', origin: 'Your marks stay editable. Nothing fades away while you think.',
} as const;
type Messages = { [K in keyof typeof en]: string };
const ja: Messages = {
  brand: 'トムのノート', title: '余白の庭', subtitle: 'あなたの手から、小さな世界が生まれる。', preview: 'インクの実験 · 0.3.1', language: '言語',
  premise: '余白の庭が消えかけています。水を届け、芽を守り、最初のお客さんを迎えましょう。あなたの線が世界になります。',
  page0: '01 / 水の通り道', page1: '02 / 小さな囲い', page2: '03 / お客さんを迎える',
  story0: '残る水は一滴。インクのしみの向こうで、種が水を待っています。', story1: '二つの芽が開きました。ページの端から灰が入ってきます。育つ場所を守りましょう。', story2: '紙の蛾が庭を見つけました。古いいばらの線が道をふさいでいます。明日のために、種の囲いは残しましょう。',
  task0: '水のしずくから種まで、つながった線を描きましょう。黒いしみを避けてから、水を流します。', task1: '二つの芽を両方囲む、閉じた線を描きましょう。芽の中心は塗らずに、灰を流して試します。形は自由です。', task2: '高いいばらの壁を二つとも消して、すき間を開けましょう。丸い種の囲いは残します。インクで修復できます。',
  draw: 'インク', erase: '消しゴム', undo: '一筆戻す', reset: 'このページを復元', run0: '水を流す', run1: '灰を流す', run2: '蛾を飛ばす', next: 'ページをめくる', finish: '庭を眺める',
  ready: 'ページは、あなたの一筆を待っています。', revised: '線が変わりました。どんな結果になるか試しましょう。',
  dry: '水はここで止まりました。水のしずくから種まで、線のすき間をつないでください。', spill: 'しみが水を吸ってしまいました。しみにつながる部分を消して、回り道を描きましょう。', watered: 'あなたの線を通って、水が種に届きました。余白に最初の緑の葉が開きます。',
  exposed: '灰がこのすき間から入ります。二つの芽を囲む線を閉じて、もう一度試しましょう。', covered: '芽がインクで覆われています。囲いを壊さず、芽の中心をそっと消しましょう。', sheltered: '灰は外にとどまりました。あなたの囲いの中で、二つの芽が育ちます。',
  closed: '蛾はまだいばらを越えられません。高い壁を二つとも消して、通り道を開けましょう。', bank: '種の囲いが開いています。一筆戻すか、丸い壁の欠けた部分を描き直しましょう。', free: '蛾があなたの開けた道を進みます。庭に最初のお客さんが来ました。明日の種も守られています。',
  source: '水', seed: '種', blot: '水を吸うしみ', shoots: '新しい芽', ash: '灰は端から入る', moth: 'お客さん', flower: '庭', bankLabel: '種の囲い・残す',
  keyboard: 'キーボード：ページにフォーカス。矢印で移動、スペースでペンを下げる・上げる、Dで描く、Eで消す、Enterで試す。Shift＋矢印で大きく移動。', pointer: '指、マウス、ペンで描けます。触れた部分だけ消えます。線の幅は、指でもマウスでもペンでも同じです。', canvas: '描けるインクのページ', cursor: 'ペンの位置', down: '下げた', up: '上げた',
  hints: 'インクの仕組み', rule0: '水はつながったインクを流れます。しみにつながると、先に水を吸われます。線の中の濃い道が、流れた場所を示します。', rule1: '灰はすべての端から、白い紙の上を進みます。閉じた線が芽を守ります。破線の道がすき間を示します。', rule2: '蛾は白い紙の上を進みます。消しゴムでインクの一部を消せます。丸い種の囲いは、インクの85%以上を残してください。',
  save: 'このブラウザーに庭を保存する', saveHint: '任意です。保存先はこのブラウザーだけです。アカウントは不要で、どこにも送信しません。元のノートや以前のゲームの保存とは別です。', saved: '庭をこのブラウザーに保存しました。', protected: '読み取れない、または新しい形式の保存データを保護しています。保存せずに遊ぶか、下で明示的に削除してください。', unavailable: '保存できません。このタブでは続けて遊べます。',
  forget: 'このゲームの庭の保存を削除', forgotten: 'このゲームの保存を削除しました。現在の線は、ページを復元するまで残ります。', motion: '動きを減らす', mute: '音を消す', draft: '開発中の実験です。英語・日本語・簡体字中国語は仮訳で、人による確認は未実施です。',
  gallery: 'あなたの手で育った庭', ending: '水の道、芽の囲い、お客さんの入り口。ページは、あなたの工夫の形を覚えました。好きなページに戻り、別の方法も試せます。', return: 'ページに戻る', restart: '三つのページを最初から', confirmRestart: '三つのページの線をすべて消して、最初のページから始めますか？', kept: 'あなたの三つのページ', markCount: '筆', markCountOne: '筆', limit: 'このページはいっぱいです。一筆戻すか、このページを復元すると、また描けます。',
  strokeLimit: 'この一筆は保存されています。いったんペンを上げ、新しい一筆を始めてください。',
  confirmReset: 'このページを最初の状態に戻しますか？ほかのページはそのまま残ります。', confirmForget: 'このブラウザーから、このゲームの庭の保存だけを削除しますか？', replay: 'もう一度見る', origin: '線はいつでも直せます。考えている間に消えることはありません。',
};
const zh: Messages = {
  brand: '汤姆的笔记本', title: '页边花园', subtitle: '一个由你的手创造的小世界。', preview: '墨迹实验 · 0.3.1', language: '语言',
  premise: '页边的花园正在褪去。送去水，保护新芽，再为第一位访客打开道路。你的笔迹会成为这个世界。',
  page0: '01 / 水的道路', page1: '02 / 小小庇护所', page2: '03 / 欢迎来访',
  story0: '只剩一滴水。干渴的种子正在墨斑的另一边等待。', story1: '两株嫩芽舒展开了。灰尘从纸页边缘飘进来。为它们留一片生长的地方吧。', story2: '一只纸蛾发现了花园。旧荆棘挡住了去路。请保留圆形种子围栏，给明天留些希望。',
  task0: '从水滴到种子画一条连续的墨线。绕开深色墨斑，再放水试试。', task1: '画一个封闭的围栏，把两株嫩芽都围住。不要涂住嫩芽中心，再让灰尘进入。形状由你决定。', task2: '擦开两道高荆棘墙，让纸蛾通过。保留圆形种子围栏；擦错了可以用墨修补。',
  draw: '墨笔', erase: '橡皮', undo: '撤销上一笔', reset: '还原本页', run0: '放水', run1: '让灰尘进入', run2: '让它飞翔', next: '翻到下一页', finish: '看看你的花园',
  ready: '纸页正在等待你的第一笔。', revised: '你修改了笔迹。试试看，它会带来什么变化。',
  dry: '水停在了这里。从水滴到种子，把墨线之间的缺口接起来。', spill: '墨斑吸走了水。擦掉通向墨斑的连接，再画一条绕开的路线。', watered: '水沿着你画的线到达种子。页边长出了第一片绿叶。',
  exposed: '灰尘从这个缺口进入。把两株嫩芽周围的围栏封好，再试一次。', covered: '嫩芽被墨涂住了。轻轻擦去它中心的墨，保持周围的围栏封闭。', sheltered: '灰尘留在外面。两株嫩芽在你画的庇护所里生长。',
  closed: '纸蛾还无法穿过荆棘。请在两道高墙上都打开一个缺口。', bank: '种子围栏破了。撤销上一笔，或用墨补上圆形围栏缺失的部分。', free: '纸蛾沿着你打开的通道飞来。花园迎来了第一位访客，也留下了明天的种子。',
  source: '水', seed: '种子', blot: '吸水墨斑', shoots: '新芽', ash: '灰尘从边缘进入', moth: '访客', flower: '花园', bankLabel: '种子围栏 · 保留',
  keyboard: '键盘：先聚焦纸页。方向键移动，空格落笔或抬笔，D画线，E擦除，Enter测试。Shift＋方向键可移动更远。', pointer: '用手指、鼠标或笔绘画。只擦除触碰到的部分。无论用手指、鼠标还是笔，墨线的宽度都相同。', canvas: '可绘画的墨迹纸页', cursor: '笔尖位置', down: '落笔', up: '抬笔',
  hints: '墨迹如何运作', rule0: '水沿相连的墨线流动。相连的墨斑会先吸走水。墨线里的深色轨迹显示水经过哪里。', rule1: '灰尘从所有边缘沿空白纸面进入。封闭的墨线可以保护嫩芽。虚线轨迹显示漏口。', rule2: '纸蛾沿空白纸面飞行。橡皮可以擦去部分墨迹。圆形围栏至少要保留85%的墨迹。',
  save: '在此浏览器记住这座花园', saveHint: '完全自愿，只保存在此浏览器中。无需账号，也不会上传。与原笔记本和旧版游戏的存档相互独立。', saved: '花园已保存在本地。', protected: '无法读取或版本更新的花园存档受到保护。可以不保存继续玩，或在下方明确删除它。', unavailable: '暂时无法保存，但仍可在此标签页继续玩。',
  forget: '删除此游戏保存的花园', forgotten: '已删除此游戏的存档。当前笔迹仍会保留，直到你还原本页。', motion: '减少动态效果', mute: '关闭声音', draft: '开发中的实验。英语、日语和简体中文均为草稿，仍需人工审阅。',
  gallery: '亲手画出的花园', ending: '一条水路，一处庇护，一扇入口。纸页记住了你用心留下的形状。你可以重访任何一页，尝试别的方法。', return: '回到纸页', restart: '从头开始三张纸页', confirmRestart: '清除三张纸页上的全部笔迹，从第一页重新开始吗？', kept: '你的三张纸页', markCount: '笔', markCountOne: '笔', limit: '本页已满。撤销一笔或还原本页后，就可以继续画了。',
  strokeLimit: '这一笔已安全保留。抬笔后重新落笔，即可继续绘画。',
  confirmReset: '将本页恢复到初始状态吗？其他页面会保留。', confirmForget: '只删除此浏览器中本游戏保存的花园吗？', replay: '重访', origin: '你的笔迹随时可以修改。思考时，它们不会自行消失。',
};
export const CATALOGS: Record<Locale, Messages> = { en, ja, 'zh-Hans': zh };
export type Key = keyof Messages;
export function preferredLocale(explicit: string | null, languages: readonly string[]): Locale {
  if (LOCALES.includes(explicit as Locale)) return explicit as Locale;
  for (const lang of languages) { if (/^ja(?:-|$)/i.test(lang)) return 'ja'; if (/^zh-(?:hans|cn|sg)(?:-|$)/i.test(lang)) return 'zh-Hans'; if (/^en(?:-|$)/i.test(lang)) return 'en'; }
  return 'en';
}
