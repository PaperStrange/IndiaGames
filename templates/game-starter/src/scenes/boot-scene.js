import * as Phaser from 'phaser';
import { addPictures, createTextures } from '../art.js';
import { PICTURES, RECORDINGS } from '../assets.js';
import { loadRecordings } from '../sounds.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  // 标题画面在全部图画与录音都可以使用之后才出现
  async create() {
    createTextures(this);
    await Promise.all([addPictures(this, PICTURES), loadRecordings(RECORDINGS)]);
    this.scene.start('title');
  }
}
