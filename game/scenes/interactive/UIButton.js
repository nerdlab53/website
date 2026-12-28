// License-safe original WebAudio chiptune (no external audio assets).
const Chiptune = {
  ctx: null, timer: null, step: 0, playing: false,
  notes: [523, 659, 784, 659, 587, 698, 880, 698, 523, 784, 659, 988, 880, 784, 659, 587],
  ensure() { if (!this.ctx) { const A = window.AudioContext || window.webkitAudioContext; if (A) this.ctx = new A(); } },
  _tone(f, d, v, type) {
    if (!this.ctx || document.hidden) return;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime;
    o.type = type; o.frequency.value = f; o.connect(g); g.connect(this.ctx.destination);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.start(t); o.stop(t + d);
  },
  start() {
    this.ensure(); if (!this.ctx || this.timer) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();
    this.playing = true;
    this.timer = setInterval(() => {
      const n = this.notes[this.step % this.notes.length];
      this._tone(n, 0.18, 0.03, 'square');
      if (this.step % 4 === 0) this._tone(n / 2, 0.36, 0.02, 'triangle');
      this.step++;
    }, 200);
  },
  stop() { if (this.timer) { clearInterval(this.timer); this.timer = null; } this.playing = false; }
};

class UIButton extends Phaser.GameObjects.Image
{
  constructor(scene, x, y, texture1, texture2) {
    super(scene, x, y, "anims_ui", texture1);

    scene.add.existing(this);
    this.setScrollFactor(0).setDepth(105);

    this.initialX = x;
    this.texture1 = texture1;
    this.texture2 = texture2;
    this.activated = false;

    const self = this;
    this.setInitialTexture(self);
    scene.events.on('wake', () => this.setInitialTexture(self));

    this.setInteractive({useHandCursor: true}).on('pointerdown', () => this.clickButton(self, scene));
  }

  clickButton(self, scene) {
    window.mouseOverMenu = true;
    if (!self.activated) {
      self.activateButton(self, scene);
    } else {
      self.deactivateButton(self, scene);
    }
  }
}


export class FullscreenButton extends UIButton {
  constructor(scene, x, y, texture1, texture2) {
    super(scene, x, y, texture1, texture2);
    scene.scale.on('enterfullscreen', () => this.enterFullScreen(this));
    scene.scale.on('leavefullscreen', () => this.leaveFullScreen(this));
  }

  setInitialTexture(self) {
    if (!self.scene || !self.scene.musicButton) return;
    if (self.scene.scale.isFullscreen) {
      self.setTexture("anims_ui", self.texture2);
      self.x = self.initialX - 66;
      self.scene.musicButton.x = self.scene.musicButton.initialX - 66;
      self.activated = true;
    } else {
      self.setTexture("anims_ui", self.texture1);
      self.x = self.initialX;
      self.scene.musicButton.x = self.scene.musicButton.initialX;
      self.activated = false;
    }
  }

  activateButton(self) {
    if (self.scene && self.scene.scale) self.scene.scale.startFullscreen();
  }

  enterFullScreen(self) {
    if (!self.scene || !self.scene.musicButton) return;
    self.setTexture("anims_ui", self.texture2);
    self.x = self.initialX - 66;
    self.scene.musicButton.x = self.scene.musicButton.initialX - 66;
    self.activated = true;
  }

  deactivateButton(self) {
    if (self.scene && self.scene.scale) self.scene.scale.stopFullscreen();
  }

  leaveFullScreen(self) {
    if (!self.scene || !self.scene.musicButton) return;
    self.setTexture("anims_ui", self.texture1);
    self.x = self.initialX;
    self.scene.musicButton.x = self.scene.musicButton.initialX;
    self.activated = false;
  }
}


export class MusicButton extends UIButton {
  setInitialTexture(self) {
    self.activated = Chiptune.playing;
    self.setTexture("anims_ui", Chiptune.playing ? self.texture2 : self.texture1);
  }

  activateButton(self) {
    Chiptune.start();
    self.setTexture("anims_ui", self.texture2);
    self.activated = true;
  }

  deactivateButton(self) {
    Chiptune.stop();
    self.setTexture("anims_ui", self.texture1);
    self.activated = false;
  }
}
