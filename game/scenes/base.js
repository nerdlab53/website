import {Jirachi, makeJirachiTexture} from './interactive/jirachi.js';

export class BaseScene extends Phaser.Scene {

  constructor(key) {
    super(key);
  }

  // --------------------------------------------------------------------------------------------------
  // CREATE
  create(tilemapKey) {
    ['TilesetImage', 'atlas', 'anims_ui', 'pixelop', 'jirachi', 'sparkle-gold', 'sparkle-mint'].forEach(k => {
      if (this.textures.exists(k)) this.textures.get(k).setFilter(Phaser.Textures.FilterMode.NEAREST);
    });

    // ----------------
    // MAP AND TILESET
    this.map = this.make.tilemap({key: tilemapKey});
    const tileset = this.map.addTilesetImage("tileset", "TilesetImage", 32, 32, 1, 2);

    this.map.createLayer("Ground1", tileset, 0, 0);
    this.map.createLayer("Ground2", tileset, 0, 0);
    this.map.createLayer("Collision1", tileset, 0, 0);
    this.map.createLayer("Collision2", tileset, 0, 0);
    this.map.createLayer("Above", tileset, 0, 0).setDepth(10);
    this.LayerToCollide = this.map.createLayer("CollisionLayer", tileset, 0, 0);
    this.LayerToCollide.setVisible(false);

    // ----------------
    // PLAYER & JIRACHI COMPANION (follows player into every scene!)
    this.spawnPoint = this.map.findObject("Objects", obj => obj.name === "Spawn Point");
    this.player = this.add.player(this.spawnPoint.x, this.spawnPoint.y, "atlas", "ariel-front");

    makeJirachiTexture(this);
    this.jirachi = new Jirachi(this, this.player);

    // ----------------
    // CAMERA & CONTROLS
    const camera = this.cameras.main;
    camera.setBackgroundColor('#080d1a');
    camera.startFollow(this.player, true, 0.16, 0.16);
    this.updateCameraLayout();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd = {
      w: this.input.keyboard.addKey('W'),
      a: this.input.keyboard.addKey('A'),
      s: this.input.keyboard.addKey('S'),
      d: this.input.keyboard.addKey('D'),
    };

    this.doorCooldownUntil = this.time.now + 500;
    this.guideDismissedAt = 0;

    this.scale.on('resize', this.resize, this);

    // ENTER / SPACE / touch A opens the active signpost link
    const openActiveLink = () => {
      if (this.activeLink && !this.guideOpen) this.activeLink.open();
    };
    this.input.keyboard.on('keydown-ENTER', openActiveLink);
    this.input.keyboard.on('keydown-SPACE', openActiveLink);
    this._onTrainerAction = () => {
      if (!this.scene.isActive()) return;
      if (this.guide && this.guide.visible) {
        this.guide.hide();
      } else {
        openActiveLink();
      }
    };
    window.addEventListener('trainer-action', this._onTrainerAction);

    // M toggles background chiptune music
    this.input.keyboard.on('keydown-M', () => {
      if (this.musicButton) this.musicButton.clickButton(this.musicButton, this);
    });

    // ----------------
    // INTERACTIVE OBJECTS
    this.signs = [];
    this.showingSign = false;
    this.activeLink = null;
    this.map.filterObjects("Objects", obj => {
      const p = {};
      (obj.properties || []).forEach(pr => { p[pr.name] = pr.value; });

      if (obj.name === 'door') {
        this.add.door(Math.round(obj.x), Math.round(obj.y), obj.width, obj.height, p.destination, p.link);
      }
      else if (obj.name === 'linkPost') {
        this.signs.push(this.add.linkPost(Math.round(obj.x), Math.round(obj.y), p.text, p.url, p.label));
      }
      else if (obj.name === 'bigSign') {
        this.bigSign = this.add.bigSign(Math.round(obj.x), Math.round(obj.y), obj.width, obj.height,
          p.signX, p.signY, p.sm_signX, p.sm_signY, p.text);
      }
      else if (obj.name === 'sign') {
        this.signs.push(this.add.sign(obj.x, obj.y, p.text, p.direction));
      }
    });

    // ----------------
    // JIRACHI THEME: subtle warm gold atmosphere wash
    this.add.rectangle(0, 0, 6000, 6000, 0xF4D03F)
      .setOrigin(0, 0).setScrollFactor(0).setDepth(50)
      .setAlpha(0.08).setBlendMode(Phaser.BlendModes.SCREEN);

    // ----------------
    // UI BUTTONS (PLAY MUSIC AND FULLSCREEN)
    this.musicButton = this.add.musicButton(106, 42, 'mute', 'play');
    if (this.sys.game.device.fullscreen.available) {
      this.fullscreenButton = this.add.fullscreenButton(160, 42, 'fullscreen', 'fullscreen2');
    }

    // Sync HUD active location pill & camera fade on initial entry and every wake
    if (window.__setActiveSceneHud) window.__setActiveSceneHud(this.scene.key);
    this.cameras.main.fadeIn(220, 8, 13, 26);

    this.events.on('wake', () => {
      this.doorCooldownUntil = this.time.now + 700;
      this.updateCameraLayout();
      if (this.player && this.player.body) this.player.body.setVelocity(0);
      if (this.jirachi) this.jirachi.snapToPlayer();
      this.hideAllSigns();
      if (window.__setActiveSceneHud) window.__setActiveSceneHud(this.scene.key);
      this.cameras.main.fadeIn(220, 8, 13, 26);
    });
  }

  // Center maps smaller than the viewport (e.g. 960x768 interiors on desktop monitors)
  updateCameraLayout() {
    if (!this.cameras || !this.cameras.main || !this.map) return;
    const sw = this.scale.width;
    const sh = this.scale.height;
    const mw = this.map.widthInPixels;
    const mh = this.map.heightInPixels;
    const ox = mw < sw ? -Math.floor((sw - mw) / 2) : 0;
    const oy = mh < sh ? -Math.floor((sh - mh) / 2) : 0;
    this.cameras.main.setBounds(ox, oy, Math.max(mw, sw), Math.max(mh, sh));
  }

  hideAllSigns() {
    if (this.signs) {
      this.signs.forEach((s) => { if (s.activated) s.hideSignText(); });
    }
    this.showingSign = false;
    this.activeLink = null;
    if (this.bigSign && this.bigSign.activated) {
      this.bigSign.forceHide();
    }
  }

  cleanupBeforeSwitch() {
    if (this.player && this.player.body) this.player.body.setVelocity(0);
    if (this.guide && this.guide.visible) this.guide.hide();
    this.hideAllSigns();
  }

  // ---------------------------------------------------
  resize(gameSize) {
    if (!this.cameras || !this.cameras.main) return;
    this.cameras.resize(gameSize.width, gameSize.height);
    this.updateCameraLayout();
    if (this.bigSign && this.bigSign.activated) {
      this.bigSign.reposition();
    }
    if (this.guide && this.guide.visible) {
      this.guide.reposition();
    }
  }

  collide_with_world() {
    this.physics.world.setBounds(0, 0, this.map.widthInPixels, this.map.heightInPixels);
    this.physics.add.collider(this.player, this.LayerToCollide);
    this.LayerToCollide.setCollisionBetween(40, 41);

    this.player.body.setCollideWorldBounds(true);
    this.player.body.onWorldBounds = true;
  }

  // --------------------------------------------------------------------------------------------------
  // UPDATE
  update(time, delta) {
    if (this.jirachi) this.jirachi.update(time, delta);

    // Pause walking while Jirachi's guide box is open
    if (this.guideOpen) {
      this.player.update(false, false, false, false);
      return;
    }

    let moveleft = false;
    let moveright = false;
    let moveup = false;
    let movedown = false;

    // ----------------
    // MOUSE MOVEMENT (with brief grace window after dismissing GuideBox)
    const pointer = this.input.activePointer;
    const pastGuideGrace = (time - (this.guideDismissedAt || 0)) > 240;
    if (pointer.primaryDown && !window.mouseOverMenu && pastGuideGrace) {
      const menuEl = document.getElementById("game-menu");
      if (menuEl) menuEl.style.display = 'none';
      const picBtn = document.getElementById("pic-btn");
      if (picBtn) picBtn.setAttribute("aria-expanded", "false");

      const pointerPosition = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      if (Math.abs(pointerPosition.x - this.player.x) > 15) {
        if (pointerPosition.x > this.player.x) moveright = true;
        else if (pointerPosition.x < this.player.x) moveleft = true;
      }
      if (Math.abs(pointerPosition.y - this.player.y) > 15) {
        if (pointerPosition.y > this.player.y) movedown = true;
        else if (pointerPosition.y < this.player.y) moveup = true;
      }
    }

    // ----------------
    // KEYBOARD & TOUCH D-PAD MOVEMENT
    const td = window.touchDirs || {};
    if (this.cursors.left.isDown || this.wasd.a.isDown || td.left) {
      moveleft = true;
    } else if (this.cursors.right.isDown || this.wasd.d.isDown || td.right) {
      moveright = true;
    }

    if (this.cursors.up.isDown || this.wasd.w.isDown || td.up) {
      moveup = true;
    } else if (this.cursors.down.isDown || this.wasd.s.isDown || td.down) {
      movedown = true;
    }

    this.player.update(moveleft, moveright, moveup, movedown);

    // ---------------------
    // INTERACTIVE OBJECTS
    if (this.showingSign) {
      this.signs.forEach((sign) => {
        if (sign.activated) sign.playerMovement(moveleft, moveright, moveup, movedown);
      });
    }
    if (this.bigSign) {
      this.bigSign.hideSignText(this.player);
    }
  }

}
