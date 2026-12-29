import * as Phaser from 'phaser';
import { FACE_CENTRES, FACE_TEXTURES, PALETTE, PLAYER_LOOKS, STITCH_SIZE } from './art.js';
import { PERSON_FIGURE } from './looks/people.js';
import { holdOf, kickCount, steamOf } from './rules.js';
import { TUNING } from './tuning.js';

// 场地上的一个玩家：身体，以及放在身体上面、随着蓄力变红的脸
const FACE_COLOR_STEPS = 10;
const UNCHANGED_COLOR = { r: 255, g: 255, b: 255 };
const HOT_FACE_SCALE = 1.2;
const HOTTEST_FACE_SCALE = 1.7;

// 以下只用于按格子画成的 look
const WALK_FRAME_SECONDS = 0.15;
const RUN_UP_FRAME_SECONDS = 0.1;
const FLIGHT_TURN_SECONDS = 0.125;
const WARM_HEAT = 0.1;
// 与水平或竖直方向相差不到 22.5 度的冲撞使用直着的图形
const DIAGONAL_SLOPE = Math.tan(Math.PI / 8);

// 规则里的状态（src/rules.js 的 state）与身体的姿势
export const POSE_OF_STATE = { foot: 'normal', pushed: 'normal', dashing: 'dash', standing: 'tired', flying: 'fly', snow: 'snow' };

// 蓄力的程度：0 是平常的脸，1 是刚刚蓄满，2 是喘不过气之前的最后一刻。冲撞的时候脸保持松开那一刻的样子，
// 所以两个人相撞时，看得出谁蓄力更久
export function heatOf(player, { fullSeconds, staysFullSeconds }) {
  const seconds = holdOf(player);
  return seconds < fullSeconds ? seconds / fullSeconds : Math.min(2, 1 + (seconds - fullSeconds) / staysFullSeconds);
}

// 冲撞被墙挡住之后，身体贴在墙上，直到这次冲撞结束
const poseOf = ({ state, dash }) => (state === 'dashing' && dash.isStoppedByWall ? 'flat' : POSE_OF_STATE[state]);

// 连续转动的 look 的身体：{ pose, flipX, flipY, turn }。冲撞的图形画成向右；向左的时候左右翻转，再转到冲撞的方向。
// 在雪里的两条腿每踢一次就左右翻转
function smoothBody(player) {
  const { direction, snowSeconds } = player;
  const pose = poseOf(player);
  const isDash = pose === 'dash';
  const side = isDash && direction.x < 0 ? -1 : 1;
  const isKickedOver = pose === 'snow' && kickCount(snowSeconds, TUNING) % 2 === 1;
  return { pose, flipX: side === -1 || isKickedOver, flipY: false, turn: isDash ? side * Math.atan2(direction.y, Math.abs(direction.x)) : 0 };
}

const frameOf = (seconds, frameSeconds) => Math.floor(seconds / frameSeconds) % 2;

// 按格子画成的 look 的身体：只翻转或者按 90 度转动，格子保持整齐
function stitchedBody(player, { isWalking, elapsedSeconds, reducedMotion }) {
  const { state, direction, facing, runUpSeconds, snowSeconds, stateSecondsLeft } = player;
  const still = { pose: poseOf(player), flipX: false, flipY: false, turn: 0 };
  if (state === 'foot' && runUpSeconds > 0) {
    const pose = frameOf(runUpSeconds, RUN_UP_FRAME_SECONDS) === 0 ? 'runUp' : 'runUpStep';
    return { ...still, pose, flipX: facing.x < 0 };
  }
  if (state === 'foot' && isWalking) {
    return { ...still, pose: frameOf(elapsedSeconds, WALK_FRAME_SECONDS) === 0 ? 'walk' : 'normal', flipX: facing.x < 0 };
  }
  if (still.pose === 'dash') {
    const [across, down] = [Math.abs(direction.x), Math.abs(direction.y)];
    if (down <= across * DIAGONAL_SLOPE) return { ...still, flipX: direction.x < 0 };
    if (across <= down * DIAGONAL_SLOPE) return { ...still, turn: (Math.sign(direction.y) * Math.PI) / 2 };
    // 斜的图形画成向右上
    return { ...still, pose: 'dashDiagonal', flipX: direction.x < 0, flipY: direction.y > 0 };
  }
  if (state === 'flying' && !reducedMotion) {
    const quarter = Math.floor((TUNING.throw.seconds - stateSecondsLeft) / FLIGHT_TURN_SECONDS) % 4;
    return { ...still, turn: (quarter * Math.PI) / 2 };
  }
  if (state === 'snow' && kickCount(snowSeconds, TUNING) % 2 === 1) return { ...still, pose: 'snowKick' };
  return still;
}

// 返回 { body, face, show }。show(player, moment)：player 是规则里的玩家，moment 是 { elapsedSeconds, reducedMotion }。
// 脸随着 heatOf 变红。连续的 look 里脸越来越大，格子的 look 里换成更大的脸
export function addPerson(scene, index, depth) {
  const { ValueToColor, GetColor, Interpolate } = Phaser.Display.Color;
  const calmColor = ValueToColor(PALETTE.face);
  const hotColor = ValueToColor(PALETTE.faceHot);
  const { width, height, centre } = PERSON_FIGURE;
  const body = scene.add.image(0, 0, PLAYER_LOOKS[index].normal).setOrigin(centre.x / width, centre.y / height).setDepth(depth);
  const face = scene.add.image(0, 0, FACE_TEXTURES[index].calm).setDepth(depth);
  let previous;
  // 蓄力超过时间之后站住的这段时间里脸是白的
  let isCold = false;

  const faceTextureOf = (player) => {
    const { calm, warm, red, redder, cold } = FACE_TEXTURES[index];
    const steam = steamOf(player, TUNING);
    if (STITCH_SIZE !== undefined) {
      if (isCold) return cold;
      if (steam === -1) return heatOf(player, TUNING.runUp) < WARM_HEAT ? calm : warm;
    }
    return steam === -1 ? calm : [red, ...redder][steam];
  };

  const show = (player, moment) => {
    const isStitched = STITCH_SIZE !== undefined;
    isCold = player.state === 'standing' && (isCold || previous?.runUpSeconds > 0);
    const isWalking = previous !== undefined && (previous.x !== player.x || previous.y !== player.y);
    previous = player;
    const { pose, flipX, flipY, turn } = isStitched ? stitchedBody(player, { ...moment, isWalking }) : smoothBody(player);
    // 格子的 look 里身体站在整格上，与规则里的位置最多相差半格
    const [x, y] = [player.x, player.y].map((value) => (isStitched ? Math.round(value / STITCH_SIZE) * STITCH_SIZE : value));
    if (body.texture.key !== PLAYER_LOOKS[index][pose]) body.setTexture(PLAYER_LOOKS[index][pose]);
    body.setPosition(x, y).setFlip(flipX, flipY).setRotation(turn);
    const place = FACE_CENTRES[index][pose];
    face.setVisible(place !== undefined);
    if (place === undefined) return;
    const fromCentre = new Phaser.Math.Vector2((place.x - centre.x) * (flipX ? -1 : 1), (place.y - centre.y) * (flipY ? -1 : 1)).rotate(turn);
    face.setTexture(faceTextureOf(player)).setPosition(x + fromCentre.x, y + fromCentre.y);
    if (isStitched) return;
    const heat = heatOf(player, TUNING.runUp);
    // 蓄满的脸自己就是红色的，蓄满之前的脸由 tint 上色
    const { r, g, b } = steamOf(player, TUNING) === -1 ? Interpolate.ColorWithColor(calmColor, hotColor, FACE_COLOR_STEPS, Math.floor(heat * FACE_COLOR_STEPS)) : UNCHANGED_COLOR;
    face
      .setTint(GetColor(Math.round(r), Math.round(g), Math.round(b)))
      .setScale(heat < 1 ? 1 : HOT_FACE_SCALE + (HOTTEST_FACE_SCALE - HOT_FACE_SCALE) * (heat - 1));
  };
  return { body, face, show };
}
