import {BaseScene} from "./base.js";
import './interactive/factory.js';  // Must run before the first scene to register custom GameObjects
import {GuideBox} from './interactive/jirachi.js';


export class OverworldScene extends BaseScene {

  constructor() {
    super('OverworldScene');
  }

  preload() {
    this.load.image("TilesetImage", "./assets/prod/tilesets_and_maps/tileset_extruded.png");
    this.load.tilemapTiledJSON("OverworldMap", "./assets/prod/tilesets_and_maps/overworld-new.json");
    this.load.atlas("atlas", "./assets/prod/atlas/player.png", "./assets/prod/atlas/player.json");
    this.load.bitmapFont('pixelop', 'assets/prod/fonts/pixelop.png', 'assets/prod/fonts/pixelop.xml');
    this.load.atlas("anims_ui", "./assets/prod/atlas/anims_ui.png", "./assets/prod/atlas/anims_ui.json");
  }

  setExitFromInterior(interiorKey) {
    const exits = {
      ResearchScene:   { x: 160,  y: 604 },
      SoftwareScene:   { x: 1760, y: 862 },
      UniversityScene: { x: 1600, y: 286 },
    };
    if (exits[interiorKey]) {
      this.lastDoorExit = exits[interiorKey];
    }
  }

  create() {
    super.create("OverworldMap");

    // Step safely south of the door when returning from any building so the player
    // never re-triggers the building entrance on wake.
    this.events.on('wake', () => {
      if (this.lastDoorExit) {
        this.player.setPosition(this.lastDoorExit.x, this.lastDoorExit.y);
      }
      this.player.setTexture("atlas", "ariel-front");
      if (this.jirachi) this.jirachi.snapToPlayer();
    }, this);

    this.collide_with_world();

    // ---- Jirachi guide dialogue ----
    this.guide = new GuideBox(this);

    this.seenHints = new Set();
    this.hints = [
      { x: 160,  y: 590, key: 'about',    text: "That's the Pokemon Center!\nStep inside for the trainer's story." },
      { x: 1584, y: 270, key: 'skills',   text: "The Gym! Skills are tested here -\ngo earn some badges inside." },
      { x: 1744, y: 850, key: 'projects', text: "The Poke Mart holds the projects.\nTake a look inside!" },
      { x: 288,  y: 544, key: 'posts',    text: "See the ! signposts? Walk up and\npress ENTER (or click) to visit!" },
    ];

    if (!window.__jirachiIntro) {
      window.__jirachiIntro = true;
      this.guide.show("Hi, I'm Jirachi! I'll explore with you.\nWalk into any building (or warp from the\ntop-left menu!) and check ! signposts to\nconnect with Himanshu elsewhere!");
    }

    document.getElementById('loading').style.display = 'none';
  }

  update(time, delta) {
    super.update(time, delta);
    if (this.guide && !this.guide.visible) {
      for (const h of this.hints) {
        if (this.seenHints.has(h.key)) continue;
        if (Phaser.Math.Distance.Between(this.player.x, this.player.y, h.x, h.y) < 120) {
          this.seenHints.add(h.key);
          this.guide.show(h.text);
          break;
        }
      }
    }
  }

}
