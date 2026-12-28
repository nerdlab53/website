import {BaseScene} from "./base.js";

export class SoftwareScene extends BaseScene {

  constructor() {
    super('SoftwareScene');
  }

  preload() {
    document.getElementById('loading').style.display = 'flex';
    this.load.tilemapTiledJSON("SoftwareMap", "./assets/prod/tilesets_and_maps/software-new.json");
  }

  create() {
    super.create("SoftwareMap");

    this.player.setTexture("atlas", "ariel-back");
    this.events.on('wake', () => {
      this.player.setPosition(this.spawnPoint.x, this.spawnPoint.y);
      this.player.setTexture("atlas", "ariel-back");
      if (this.jirachi) this.jirachi.snapToPlayer();
    }, this);

    if (!this.anims.exists("smallcomputer-anim")) {
      this.anims.create({
        key: "smallcomputer-anim",
        frames: this.anims.generateFrameNames("anims_ui", {
          prefix: "comput2.",
          start: 0,
          end: 1,
          zeroPad: 3
        }),
        frameRate: 2,
        repeat: -1
      });
    }
    const computer = this.add.sprite(880, 80, "anims_ui", "comput2.000");
    computer.play("smallcomputer-anim");

    if (!this.anims.exists("bigcomputer-anim")) {
      this.anims.create({
        key: "bigcomputer-anim",
        frames: this.anims.generateFrameNames("anims_ui", {
          prefix: "comput.",
          start: 0,
          end: 1,
          zeroPad: 3
        }),
        frameRate: 2,
        repeat: -1
      });
    }
    const bigcomputer = this.add.sprite(528, 80, "anims_ui", "comput.000");
    bigcomputer.play("bigcomputer-anim");

    this.collide_with_world();
    document.getElementById('loading').style.display = 'none';
  }

}
