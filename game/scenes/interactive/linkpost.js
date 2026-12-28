import {PAL, PAL_HEX, pxText} from "../palette.js";

// A signpost the player can walk up to (or click) to open an external link.
// Uses proximity-based dismissal so holding a walk key into the signpost never
// flickers it off, and covers the full signpost + "!" cue with its click hitbox.
export class LinkPost extends Phaser.GameObjects.Zone {
    constructor(scene, x, y, text, url, label) {
        super(scene, x, y, 32, 32);
        scene.add.existing(this).setOrigin(0, 1);
        scene.physics.world.enable(this, 1);

        this.url = url;
        this.activated = false;
        this.cx = Math.round(x) + 16;
        this.by = Math.round(y);

        // --- signpost graphics ---
        scene.add.rectangle(this.cx, this.by - 2, 4, 14, 0x6b4a2b).setOrigin(0.5, 1).setDepth(4);
        scene.add.rectangle(this.cx, this.by - 14, 26, 16, PAL.cream).setStrokeStyle(2, PAL.gold)
            .setOrigin(0.5, 1).setDepth(4);
        pxText(scene, this.cx, this.by - 27, label, 6, PAL_HEX.navy, 'center').setOrigin(0.5, 0)
            .setDepth(5);

        // --- bobbing "!" cue ---
        this.cue = pxText(scene, this.cx, this.by - 34, '!', 12, PAL_HEX.gold).setOrigin(0.5, 1)
            .setDepth(103);
        scene.tweens.add({ targets: this.cue, y: this.by - 40, duration: 480, yoyo: true,
            repeat: -1, ease: 'Sine.easeInOut' });

        // --- dialogue bubble (clamped cleanly within map bounds) ---
        this.signText = pxText(scene, this.cx, this.by - 46, text, 8, PAL_HEX.navy, 'center')
            .setOrigin(0.5, 1).setDepth(101).setVisible(false);
        const boxW = this.signText.width + 14;
        const boxH = this.signText.height + 8;
        const mapW = scene.map ? scene.map.widthInPixels : 1920;
        const mapH = scene.map ? scene.map.heightInPixels : 1088;
        const clampedX = Math.round(Phaser.Math.Clamp(this.cx, boxW / 2 + 8, mapW - boxW / 2 - 8));
        const clampedY = Math.round(Phaser.Math.Clamp(this.by - 46, boxH + 8, mapH - 8));
        this.signText.setPosition(clampedX, clampedY - 4);
        this.signRect = scene.add.rectangle(clampedX, clampedY, boxW, boxH, PAL.cream)
            .setStrokeStyle(2, PAL.gold).setOrigin(0.5, 1).setDepth(100).setVisible(false);

        scene.physics.add.collider(scene.player, this, () => this.activate());

        // Interactive area in Zone-local coords (0,0 = top-left of 32x32 tile):
        // covers the bobbing "!" cue (-22), wooden board (2..18), and post (16..32).
        this.setInteractive(new Phaser.Geom.Rectangle(-4, -22, 40, 56), Phaser.Geom.Rectangle.Contains);
        if (this.input) this.input.cursor = 'pointer';
        this.on('pointerdown', () => {
            window.mouseOverMenu = true;
            this.open();
        });
    }

    activate() {
        if (this.activated) return;
        this.activated = true;
        this.signRect.setVisible(true);
        this.signText.setVisible(true);
        this.cue.setVisible(false);
        this.scene.showingSign = true;
        this.scene.activeLink = this;
    }

    open() {
        if (this.url) window.open(this.url, "_blank", "noopener");
    }

    // Dismiss smoothly once the player walks away from the signpost
    playerMovement() {
        const dist = Phaser.Math.Distance.Between(this.scene.player.x, this.scene.player.y, this.cx, this.by - 16);
        if (dist > 56) {
            this.hideSignText();
        }
    }

    hideSignText() {
        if (!this.activated) return;
        this.activated = false;
        this.signRect.setVisible(false);
        this.signText.setVisible(false);
        this.cue.setVisible(true);
        if (this.scene.activeLink === this) this.scene.activeLink = null;
        this.scene.showingSign = this.scene.signs.some(s => s.activated);
    }
}
