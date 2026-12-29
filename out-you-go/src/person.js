import * as Phaser from 'phaser';
import { FACE_TEXTURES, PALETTE, PLAYER_LOOKS } from './art.js';
import { FACE_PLACES, PERSON_FIGURE } from './looks/people.js';
import { holdOf, kickCount, steamOf } from './rules.js';
import { TUNING } from './tuning.js';

// 场地上的一个玩家：身体，以及放在身体上面、随着蓄力变红的脸
const FACE_COLOR_STEPS = 10;
const UNCHANGED_COLOR = { r: 255, g: 255, b: 255 };
const HOT_FACE_SCALE = 1.2;
const HOTTEST_FACE_SCALE = 1.7;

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

// 这一刻的脸的 texture：蓄满之前是 calm，蓄满之后按照蒸汽的团数
function faceTextureOf({ calm, red, redder }, player) {
  const steam = steamOf(player, TUNING);
  return steam === -1 ? calm : [red, ...redder][steam];
}

// 返回 { body, face, show }。show(player)：player 是规则里的玩家。脸随着 heatOf 变红，蓄满之后越来越大，蒸汽越来越多
export function addPerson(scene, index, depth) {
  const { ValueToColor, GetColor, Interpolate } = Phaser.Display.Color;
  const calmColor = ValueToColor(PALETTE.face);
  const hotColor = ValueToColor(PALETTE.faceHot);
  const { width, height, centre } = PERSON_FIGURE;
  const body = scene.add.image(0, 0, PLAYER_LOOKS[index].normal).setOrigin(centre.x / width, centre.y / height).setDepth(depth);
  const face = scene.add.image(0, 0, FACE_TEXTURES[index].calm).setDepth(depth);

  const show = (player) => {
    const { x, y, direction, snowSeconds } = player;
    const heat = heatOf(player, TUNING.runUp);
    const pose = poseOf(player);
    if (body.texture.key !== PLAYER_LOOKS[index][pose]) body.setTexture(PLAYER_LOOKS[index][pose]);
    // 冲撞的图形画成向右；向左的时候左右翻转，再转到冲撞的方向
    const isDash = pose === 'dash';
    const side = isDash && direction.x < 0 ? -1 : 1;
    const turn = isDash ? side * Math.atan2(direction.y, Math.abs(direction.x)) : 0;
    // 在雪里的两条腿每踢一次就左右翻转
    const isKickedOver = pose === 'snow' && kickCount(snowSeconds, TUNING) % 2 === 1;
    body.setPosition(x, y).setFlipX(side === -1 || isKickedOver).setRotation(turn);
    const place = FACE_PLACES[index][pose];
    face.setVisible(place !== undefined);
    if (place === undefined) return;
    const fromCentre = new Phaser.Math.Vector2((place.x - centre.x) * side, place.y - centre.y).rotate(turn);
    // 蓄满的脸自己就是红色的，蓄满之前的脸由 tint 上色
    const { r, g, b } = steamOf(player, TUNING) === -1 ? Interpolate.ColorWithColor(calmColor, hotColor, FACE_COLOR_STEPS, Math.floor(heat * FACE_COLOR_STEPS)) : UNCHANGED_COLOR;
    face
      .setTexture(faceTextureOf(FACE_TEXTURES[index], player))
      .setPosition(x + fromCentre.x, y + fromCentre.y)
      .setTint(GetColor(Math.round(r), Math.round(g), Math.round(b)))
      .setScale(heat < 1 ? 1 : HOT_FACE_SCALE + (HOTTEST_FACE_SCALE - HOT_FACE_SCALE) * (heat - 1));
  };
  return { body, face, show };
}
