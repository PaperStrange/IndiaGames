import * as Phaser from 'phaser';
import { FACE_TEXTURES, PALETTE, PLAYER_LOOKS } from './art.js';
import { FACE_PLACES, PERSON_FIGURE } from './looks/people.js';
import { kickCount } from './rules.js';
import { TUNING } from './tuning.js';

// 场地上的一个玩家：身体，以及放在身体上面、随着蓄力变红的脸
const FACE_COLOR_STEPS = 10;
const HOT_FACE_SCALE = 1.25;

// 规则里的状态（src/rules.js 的 state）与身体的姿势
export const POSE_OF_STATE = { foot: 'normal', pushed: 'normal', dashing: 'dash', standing: 'tired', flying: 'fly', snow: 'snow' };

// 返回 { body, face, show }。show({ x, y, state, direction }, heat)：前一项是规则里的玩家，
// heat 从 0（平常的脸）到 1（蓄满，脸是红色的，也变大）
export function addPerson(scene, index, depth) {
  const { ValueToColor, GetColor, Interpolate } = Phaser.Display.Color;
  const calmColor = ValueToColor(PALETTE.face);
  const hotColor = ValueToColor(PALETTE.faceHot);
  const { width, height, centre } = PERSON_FIGURE;
  const body = scene.add.image(0, 0, PLAYER_LOOKS[index].normal).setOrigin(centre.x / width, centre.y / height).setDepth(depth);
  const face = scene.add.image(0, 0, FACE_TEXTURES[index]).setDepth(depth);

  const show = ({ x, y, state, direction, snowSeconds }, heat) => {
    const pose = POSE_OF_STATE[state];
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
    const { r, g, b } = Interpolate.ColorWithColor(calmColor, hotColor, FACE_COLOR_STEPS, Math.floor(heat * FACE_COLOR_STEPS));
    face
      .setPosition(x + fromCentre.x, y + fromCentre.y)
      .setTint(GetColor(Math.round(r), Math.round(g), Math.round(b)))
      .setScale(heat === 1 ? HOT_FACE_SCALE : 1);
  };
  return { body, face, show };
}
