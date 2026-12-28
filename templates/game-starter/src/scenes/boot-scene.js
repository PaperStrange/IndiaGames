import * as Phaser from 'phaser';
import { addPictures, createTextures, decodePicture } from '../art.js';
import { readFiles } from '../asset-names.js';
import { PICTURES, RECORDINGS } from '../assets.js';
import { addRecordings, decodeRecording } from '../sounds.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  // 标题画面在全部图画与录音都可以使用之后才出现
  async create() {
    createTextures(this);
    const [images, buffers] = await readFiles([
      { kind: 'picture', urls: PICTURES, read: decodePicture },
      { kind: 'recording', urls: RECORDINGS, read: decodeRecording },
    ]);
    addPictures(this, images);
    addRecordings(buffers);
    this.scene.start('title');
  }
}
