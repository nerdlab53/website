import {PAL, PAL_HEX, pxText} from "../palette.js";

export class Sign extends Phaser.GameObjects.Zone
{
	constructor(scene, x, y, text, direction) {
		super(scene, x, y, 32, 32);

		scene.add.existing(this).setOrigin(0, 1);
		scene.physics.world.enable(this, 1);

		this.direction = direction;
		this.cx = Math.round(x) + 16;
		this.cy = Math.round(y) - 16;

		let offsetX = 16, offsetY = -44;
		if (direction === "down") {
			offsetY = 30;
		} else if (direction === "center") {
			offsetY = -4;
		}

		// Create text first to measure, then clamp inside map bounds so corner
		// signs (like Jirachi! at top-right or right-wall signs) never clip off-screen.
		this.signText = pxText(scene, x + offsetX, y + offsetY, text, 8, PAL_HEX.navy, 'center')
			.setOrigin(0.5, 1)
			.setDepth(101)
			.setVisible(false);

		const boxW = this.signText.width + 14;
		const boxH = this.signText.height + 8;
		const mapW = scene.map ? scene.map.widthInPixels : 1920;
		const mapH = scene.map ? scene.map.heightInPixels : 1088;
		let bx = Phaser.Math.Clamp(Math.round(x + offsetX), Math.ceil(boxW / 2) + 8, mapW - Math.ceil(boxW / 2) - 8);
		let by = Math.round(y + offsetY);
		// Flip below the sign if drawing above would clip off the top edge of the map
		if (by - boxH < 8) {
			by = Math.min(mapH - 8, Math.round(y) + boxH + 14);
		}
		by = Phaser.Math.Clamp(by, boxH + 8, mapH - 8);

		this.signText.setPosition(bx, by - 4);
		this.signRect = scene.add.rectangle(bx, by, boxW, boxH, PAL.cream)
			.setStrokeStyle(2, PAL.gold)
			.setOrigin(0.5, 1)
			.setDepth(100)
			.setVisible(false);

		scene.physics.add.collider(scene.player, this, () => this.collideSign(scene.player));

		this.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
			window.mouseOverMenu = true;
			this.clickSign();
		});
		this.clickRadius = 110;
		this.showByClick = false;
		this.activated = false;
	}

	collideSign(player) {
		if (!this.activated) {
			if (this.direction === 'center') {
				this.showSignText();
			} else if (this.direction === 'up' && player.body.touching.up) {
				this.showSignText();
			} else if (this.direction === 'down' && player.body.touching.down) {
				this.showSignText();
			}
		}
	}

	clickSign() {
		if (!this.activated) {
			const distance = Phaser.Math.Distance.BetweenPoints(this.getCenter(), this.scene.player);
			if (distance < this.clickRadius) {
				if (this.scene.scene.key === 'UniversityScene') {
					this.scene.signs.forEach((other_sign) => other_sign.hideSignText());
				}
				this.showSignText();
				this.showByClick = true;
			}
		}
	}

	showSignText() {
		this.signRect.setVisible(true);
		this.signText.setVisible(true);
		this.scene.showingSign = true;
		this.activated = true;
	}

	playerMovement() {
		const threshold = this.showByClick ? this.clickRadius : 58;
		const dist = Phaser.Math.Distance.Between(this.scene.player.x, this.scene.player.y, this.cx, this.cy);
		if (dist > threshold) {
			this.hideSignText();
		}
	}

	hideSignText() {
		if (!this.activated) return;
		this.signRect.setVisible(false);
		this.signText.setVisible(false);
		this.showByClick = false;
		this.activated = false;
		this.scene.showingSign = this.scene.signs.some(s => s.activated);
	}
}
