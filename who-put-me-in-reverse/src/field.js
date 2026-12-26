import { addPlayerMark, PALETTE, PLAYER_COLORS, PLAYER_FIGURE, PLAYER_LOOKS } from './art.js';
import { gearOf, isInWater } from './rules.js';
import { TUNING } from './tuning.js';

// 一局的场地：岛、拉杆与它到每辆车的线、岛上的鸭子、两辆车与车上的一切。它只读取 round（见 rules.js）并画出来。
// 在规则里岛的中心是原点，这里把它换成 world 的位置
const { x: ISLAND_X, y: ISLAND_Y, radius: ISLAND_RADIUS } = TUNING.island;
export const toWorld = ({ x, y }) => ({ x: ISLAND_X + x, y: ISLAND_Y + y });

const SHORE_WIDTH = 8;
// 线结束在离车的中心这么远的地方
const LINE_GAP = 30;
const LINE_WIDTHS = { forward: 4, reverse: 11 };
const LEVER = { baseRadius: 24, reach: 40, knobRadius: 11 };
const GLOW_RADIUS = 50;
// 拉动拉杆的玩家的标记在拉杆的上方，两个人都拉动时并排
const GLOW_MARK = { y: -78, spacing: 60 };
const ARROW_DISTANCE = 54;
// 车顶上每只鸭子的中心离车的中心的距离，沿着车头的方向
const ROOF_DUCK_PLACES = [-17, -4, 9];
// 没有鸭子的记号在车的上方；车离画面的上边缘太近时，它在车的下方
const NO_DUCK_DISTANCE = 72;
const DUCK_RING_RADIUS = 42;

// scene 在背景与音量的那一行之后创建它。先创建的对象在下面
export function createField(scene) {
  const island = scene.add.graphics();
  island.fillStyle(PALETTE.shore).fillCircle(ISLAND_X, ISLAND_Y, ISLAND_RADIUS + SHORE_WIDTH);
  island.fillStyle(PALETTE.island).fillCircle(ISLAND_X, ISLAND_Y, ISLAND_RADIUS);

  const lever = scene.add.graphics();
  const glowMarks = PLAYER_LOOKS.map((looks, index) => addPlayerMark(scene, ISLAND_X, ISLAND_Y + GLOW_MARK.y, index));
  const duckRing = scene.add.graphics();
  const duck = scene.add.image(0, 0, 'duck');

  const cars = PLAYER_LOOKS.map((looks) => {
    const ripple = scene.add.image(0, 0, 'ripple');
    const body = scene.add.image(0, 0, looks.normal);
    body.setOrigin(PLAYER_FIGURE.centre.x / PLAYER_FIGURE.width, PLAYER_FIGURE.centre.y / PLAYER_FIGURE.height);
    const roofDucks = ROOF_DUCK_PLACES.map(() => scene.add.image(0, 0, 'roof-duck'));
    return { looks, ripple, body, roofDucks };
  });
  const arrows = cars.map(() => scene.add.image(0, 0, 'arrow'));
  const refusedMarks = cars.map(() => scene.add.image(0, 0, 'refused').setVisible(false));
  const noDuckMarks = cars.map(() => scene.add.image(0, 0, 'no-duck').setVisible(false));

  // 从拉杆到每辆车的线。倒着开的车的线更宽，手柄也倒向它
  function drawLever(round) {
    lever.clear();
    round.players.forEach(({ x, y }, index) => {
      const distance = Math.hypot(x, y);
      if (distance <= LINE_GAP) return;
      const share = (distance - LINE_GAP) / distance;
      const end = toWorld({ x: x * share, y: y * share });
      const width = gearOf(round, index) === -1 ? LINE_WIDTHS.reverse : LINE_WIDTHS.forward;
      lever.lineStyle(width, PLAYER_COLORS[index]).lineBetween(ISLAND_X, ISLAND_Y, end.x, end.y);
    });

    // 光是一个圆，颜色属于拉动它的玩家；同一刻两个人都拉动时，每人半个圆
    const pullers = round.glow.secondsLeft > 0 ? round.glow.players : [];
    pullers.forEach((player, position) => {
      const from = Math.PI / 2 + position * Math.PI;
      lever.fillStyle(PLAYER_COLORS[player]).slice(ISLAND_X, ISLAND_Y, GLOW_RADIUS, from, from + (Math.PI * 2) / pullers.length).fillPath();
    });
    glowMarks.forEach((mark, index) => {
      const position = pullers.indexOf(index);
      mark.setVisible(position !== -1).setX(ISLAND_X + (position - (pullers.length - 1) / 2) * GLOW_MARK.spacing);
    });

    const { x, y } = round.players[round.reverseIndex];
    const angle = Math.atan2(y, x);
    const knob = toWorld({ x: Math.cos(angle) * LEVER.reach, y: Math.sin(angle) * LEVER.reach });
    lever.fillStyle(PALETTE.edge).fillCircle(ISLAND_X, ISLAND_Y, LEVER.baseRadius + 4);
    lever.fillStyle(PALETTE.shore).fillCircle(ISLAND_X, ISLAND_Y, LEVER.baseRadius);
    lever.lineStyle(16, PALETTE.edge).lineBetween(ISLAND_X, ISLAND_Y, knob.x, knob.y);
    lever.fillStyle(PALETTE.edge).fillCircle(knob.x, knob.y, LEVER.knobRadius + 4);
    lever.lineStyle(8, PALETTE.sign).lineBetween(ISLAND_X, ISLAND_Y, knob.x, knob.y);
    lever.fillStyle(PALETTE.sign).fillCircle(knob.x, knob.y, LEVER.knobRadius);
  }

  // 还不能拿走的鸭子四周有一圈线，它随着剩余的时间变短
  function drawDuck({ x, y, waitSecondsLeft }) {
    const place = toWorld({ x, y });
    duck.setPosition(place.x, place.y).setTexture(waitSecondsLeft > 0 ? 'duck-waiting' : 'duck');
    duckRing.clear();
    if (waitSecondsLeft === 0) return;
    const angle = (waitSecondsLeft / TUNING.duck.waitSeconds) * Math.PI * 2;
    duckRing.lineStyle(5, PALETTE.duck).beginPath();
    duckRing.arc(place.x, place.y, DUCK_RING_RADIUS, -Math.PI / 2, -Math.PI / 2 + angle).strokePath();
  }

  function drawCar(round, index) {
    const player = round.players[index];
    const { looks, ripple, body, roofDucks } = cars[index];
    const { x, y } = toWorld(player);
    const isWet = isInWater(player);
    const isKeyAwake = round.openingSecondsLeft === 0 && player.restSecondsLeft === 0;
    const [cos, sin] = [Math.cos(player.heading), Math.sin(player.heading)];
    const texture = isKeyAwake ? looks.normal : looks.cooling;
    if (body.texture.key !== texture) body.setTexture(texture);
    body.setPosition(x, y).setRotation(player.heading);
    ripple.setPosition(x, y).setVisible(isWet);
    roofDucks.forEach((roofDuck, place) => {
      const distance = ROOF_DUCK_PLACES[place];
      roofDuck.setPosition(x + cos * distance, y + sin * distance).setRotation(player.heading).setVisible(place < player.ducks);
    });
    const gear = gearOf(round, index);
    arrows[index]
      .setPosition(x + cos * gear * ARROW_DISTANCE, y + sin * gear * ARROW_DISTANCE)
      .setRotation(player.heading + (gear === 1 ? 0 : Math.PI))
      .setVisible(!isWet);
    refusedMarks[index].setPosition(x, y);
    noDuckMarks[index].setPosition(x, y + (y > NO_DUCK_DISTANCE * 2 ? -NO_DUCK_DISTANCE : NO_DUCK_DISTANCE));
  }

  return {
    // cars[index] 是玩家 index 的车的 image
    cars: cars.map(({ body }) => body),
    arrows,
    glowMarks,
    refusedMarks,
    noDuckMarks,
    roofDucks: cars.map(({ roofDucks }) => roofDucks),
    // 其余会移动或者只出现片刻的图形
    things: [duck, ...cars.map(({ ripple }) => ripple), ...arrows, ...noDuckMarks],
    show(round) {
      drawLever(round);
      drawDuck(round.duck);
      round.players.forEach((player, index) => drawCar(round, index));
    },
  };
}
