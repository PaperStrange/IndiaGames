import * as Phaser from 'phaser';
import { createTextures } from '../art.js';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('boot');
  }

  create() {
    createTextures(this);
    this.scene.start('title');
  }
}
