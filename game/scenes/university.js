import {BaseScene} from "./base.js";

export class UniversityScene extends BaseScene {

  constructor() {
    super('UniversityScene');
  }

  preload() {
    document.getElementById('loading').style.display = 'flex';
    this.load.tilemapTiledJSON("UniversityMap", "./assets/prod/tilesets_and_maps/university-new.json");
  }

  create() {
    super.create("UniversityMap");

    this.player.setTexture("atlas", "ariel-back");
    this.events.on('wake', () => {
      this.player.setPosition(this.spawnPoint.x, this.spawnPoint.y);
      this.player.setTexture("atlas", "ariel-back");
      if (this.jirachi) this.jirachi.snapToPlayer();
    }, this);

    if (!this.anims.exists("fountain-anim")) {
      this.anims.create({
        key: "fountain-anim",
        frames: this.anims.generateFrameNames("anims_ui", {
          prefix: "fountain.",
          start: 1,
          end: 3,
          zeroPad: 3
        }),
        frameRate: 5,
        repeat: -1
      });
    }
    const fountain = this.add.sprite(928, 608, "anims_ui", "fountain.000");
    fountain.playReverse("fountain-anim");

    this.collide_with_world();
    document.getElementById('loading').style.display = 'none';
  }

}
