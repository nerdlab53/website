import {BaseScene} from "./base.js";

export class ResearchScene extends BaseScene {

  constructor() {
    super('ResearchScene');
  }

  preload() {
    document.getElementById('loading').style.display = 'flex';
    this.load.tilemapTiledJSON("ResearchMap", "./assets/prod/tilesets_and_maps/research-new.json");
  }

  create() {
    super.create("ResearchMap");

    // Face up immediately on entry and always reset to spawn when re-entering
    this.player.setTexture("atlas", "ariel-back");
    this.events.on('wake', () => {
      this.player.setPosition(this.spawnPoint.x, this.spawnPoint.y);
      this.player.setTexture("atlas", "ariel-back");
      if (this.jirachi) this.jirachi.snapToPlayer();
    }, this);

    this.collide_with_world();
    document.getElementById('loading').style.display = 'none';
  }

}
