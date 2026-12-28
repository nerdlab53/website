import {PAL, PAL_HEX, pxText} from "../palette.js";

export class Door extends Phaser.GameObjects.Zone
{
	constructor(scene, x, y, width, height, destination, link) {
		// Expand thin/flush door zones slightly inward so walking or sliding along
		// building walls (like the ResearchScene door flush at y=576 or the 9px
		// exit mat in SoftwareScene) reliably triggers overlap before wall collision.
		let zx = x, zy = y, zw = width, zh = height;
		if (!link && scene.scene.key === 'OverworldScene') {
			zy += 6;
			zh += 6;
		} else if (!link && destination === 'OverworldScene') {
			zh = Math.max(height, 20);
		} else if (link) {
			if (x <= 4) zw = Math.max(width, 22);
			else {
				const extra = Math.max(0, 22 - width);
				zx -= extra;
				zw += extra;
			}
		}

		super(scene, zx, zy, zw, zh);
		this.setOrigin(0, 1);

		scene.add.existing(this);
		scene.physics.world.enable(this, 1);

		this.doorX = x;
		this.doorY = y;
		this.doorW = width;
		this.destination = destination;
		this.link = link;
		this.lastLinkOpen = 0;

		// Use overlap + cooldown instead of fragile collider + wasTouching.none so
		// sliding along a wall into a doorway always works.
		scene.physics.add.overlap(scene.player, this, () => this.enterDoor(scene));

		// Render a glowing pixel badge beside hidden indoor link doors (GitHub / YouTube)
		if (link) {
			const label = /youtube|youtu\.be/i.test(destination) ? 'YT ↗' : 'GH ↗';
			const onLeft = x <= 16;
			const bx = onLeft ? x + zw + 22 : x - 22;
			const by = y - height / 2;
			const txt = pxText(scene, bx, by, label, 6, PAL_HEX.navy, 'center')
				.setOrigin(0.5, 0.5).setDepth(101);
			const bg = scene.add.rectangle(bx, by, txt.width + 10, txt.height + 6, PAL.cream)
				.setStrokeStyle(2, PAL.gold).setOrigin(0.5, 0.5).setDepth(100);
			scene.tweens.add({
				targets: [bg, txt],
				y: by - 4,
				duration: 650,
				yoyo: true,
				repeat: -1,
				ease: 'Sine.easeInOut'
			});
			bg.setInteractive({ useHandCursor: true }).on('pointerdown', () => {
				window.mouseOverMenu = true;
				this.openLink(scene);
			});
		}
	}

	openLink(scene) {
		const now = scene.time.now;
		if (now - this.lastLinkOpen < 1500) return;
		this.lastLinkOpen = now;
		const dest = this.destination;
		window.open(/^https?:\/\//.test(dest) ? dest : "../" + dest, "_blank", "noopener");
	}

	enterDoor(scene) {
		if (scene.guideOpen) return;
		const now = scene.time.now;
		if (now < (scene.doorCooldownUntil || 0)) return;

		if (this.link) {
			this.openLink(scene);
			// Nudge player gently back from the portal edge so it doesn't keep firing
			if (this.doorX <= 16) scene.player.x += 18;
			else scene.player.x -= 18;
			scene.doorCooldownUntil = now + 900;
		} else {
			if (scene.scene.key === 'OverworldScene') {
				scene.lastDoorExit = {
					x: Math.round(this.doorX + this.doorW / 2),
					y: Math.round(this.doorY + 28)
				};
			} else if (this.destination === 'OverworldScene') {
				const overworld = scene.scene.get('OverworldScene');
				if (overworld && overworld.setExitFromInterior) {
					overworld.setExitFromInterior(scene.scene.key);
				}
			}
			scene.doorCooldownUntil = now + 800;
			if (scene.cleanupBeforeSwitch) scene.cleanupBeforeSwitch();
			scene.scene.switch(this.destination);
		}
	}
}
