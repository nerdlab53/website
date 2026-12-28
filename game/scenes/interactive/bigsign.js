import {PAL, PAL_HEX, pxText} from "../palette.js";

// Main info panels (About / Projects / Skills / welcome). Triggered by stepping
// onto the glowing purple floor tiles; scaled cleanly on any viewport width.
export class BigSign extends Phaser.GameObjects.Zone
{
	constructor(scene, x, y, width, height, signX, signY, sm_signX, sm_signY, text) {
		super(scene, x, y, width, height);

		scene.add.existing(this).setOrigin(0, 1);
		scene.physics.world.enable(this, 1);
		scene.physics.add.overlap(scene.player, this, () => this.showSignText(scene.player));

		this.panelText = pxText(scene, 0, 0, text, 8, PAL_HEX.navy, 'center')
			.setOrigin(0.5, 0.5).setDepth(201).setScrollFactor(0).setVisible(false);
		this.baseW = this.panelText.width + 26;
		this.baseH = this.panelText.height + 22;
		this.panelRect = scene.add.rectangle(0, 0, this.baseW, this.baseH, PAL.cream)
			.setStrokeStyle(3, PAL.gold).setOrigin(0.5, 0.5).setDepth(200).setScrollFactor(0).setVisible(false);
		this.panelInner = scene.add.rectangle(0, 0, this.baseW - 10, this.baseH - 10)
			.setStrokeStyle(1, PAL.mint).setOrigin(0.5, 0.5).setDepth(200).setScrollFactor(0).setFillStyle().setVisible(false);

		if (!scene.anims.exists("purple-tile-anim")) {
			scene.anims.create({
				key: "purple-tile-anim",
				frames: scene.anims.generateFrameNames("anims_ui", { prefix: "purple.", start: 0, end: 2, zeroPad: 3 }),
				frameRate: 6, yoyo: true, delay: 400, repeatDelay: 800, repeat: -1
			});
		}
		this.purple_tiles = [];
		if (scene.scene.key === 'ResearchScene') {
			this.purple_tiles.push(scene.add.sprite(x - 30, y - 10, "anims_ui", "purple.000").setOrigin(0, 1));
		} else {
			this.purple_tiles.push(scene.add.sprite(x - 8, y, "anims_ui", "purple.000").setOrigin(0, 1));
			if (height > 32) {
				this.purple_tiles.push(scene.add.sprite(x - 8, y - 32, "anims_ui", "purple.000").setOrigin(0, 1));
				this.purple_tiles.push(scene.add.sprite(x - 8 + 32, y, "anims_ui", "purple.000").setOrigin(0, 1));
				this.purple_tiles.push(scene.add.sprite(x - 8 + 32, y - 32, "anims_ui", "purple.000").setOrigin(0, 1));
			}
		}
		this.purple_tiles.forEach((t) => t.setDepth(2).play("purple-tile-anim", true));

		this.activated = false;
	}

	reposition() {
		const sw = this.scene.scale.width, sh = this.scene.scale.height;
		const cx = sw / 2, cy = sh / 2;
		const fitScale = Math.min(1, (sw - 24) / this.baseW, (sh - 48) / this.baseH);
		this.panelRect.setPosition(cx, cy).setScale(fitScale);
		this.panelInner.setPosition(cx, cy).setScale(fitScale);
		this.panelText.setPosition(cx, cy).setScale(fitScale);
	}

	showSignText(player) {
		if (this.scene.guideOpen) return;
		if (Math.ceil(player.y + 20) <= this.y) {
			this.reposition();
			this.panelRect.setVisible(true);
			this.panelInner.setVisible(true);
			this.panelText.setVisible(true);
			this.purple_tiles.forEach((t) => t.anims.stop());
			this.activated = true;
			if (this.scene.scene.key === 'OverworldScene' && player.body.velocity.x === 0 && player.body.velocity.y === 0) {
				player.anims.play("ariel-wave", true);
			}
		}
	}

	forceHide() {
		this.panelRect.setVisible(false);
		this.panelInner.setVisible(false);
		this.panelText.setVisible(false);
		this.purple_tiles.forEach((t) => t.play("purple-tile-anim", true));
		this.activated = false;
	}

	hideSignText(player) {
		if (this.activated) {
			if ((!player.body.embedded && player.body.touching.none) || Math.ceil(player.y + 20) > this.y) {
				this.forceHide();
			}
		}
	}
}
