import {PAL, PAL_HEX, pxText} from "../palette.js";

// Generate tiny pixel Jirachi + dedicated gold/mint 4-point star sparkle textures
// (Canvas renderer ignores setTint, so dedicated textures render crisp pixel stars).
export function makeJirachiTexture(scene) {
    if (!scene.textures.exists('jirachi')) {
        const g = scene.make.graphics({ x: 0, y: 0, add: false });
        const cx = 17, cy = 11, spikes = 5, outer = 10, inner = 4.6;
        const pts = [];
        for (let i = 0; i < spikes * 2; i++) {
            const r = (i % 2 === 0) ? outer : inner;
            const a = (Math.PI / spikes) * i - Math.PI / 2;
            pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
        }
        // ribbons / wish tags
        g.fillStyle(0xd4af2f, 1);
        g.fillRect(2, cy + 1, 8, 2); g.fillRect(2, cy - 1, 2, 6); g.fillRect(4, cy + 3, 2, 4);
        g.fillRect(24, cy + 1, 8, 2); g.fillRect(30, cy - 1, 2, 6); g.fillRect(28, cy + 3, 2, 4);
        // star body
        g.fillStyle(PAL.gold, 1); g.fillPoints(pts, true);
        g.lineStyle(1, 0xc9a52c, 1); g.strokePoints(pts, true);
        // teal eye-band & navy eyes
        g.fillStyle(PAL.mint, 1); g.fillRect(cx - 6, cy - 1, 12, 3);
        g.fillStyle(PAL.navy, 1); g.fillRect(cx - 4, cy, 2, 2); g.fillRect(cx + 2, cy, 2, 2);
        // mouth + cream third-eye
        g.fillRect(cx - 1, cy + 4, 2, 1);
        g.fillStyle(PAL.cream, 1); g.fillRect(cx - 1, cy + 6, 2, 2);
        g.generateTexture('jirachi', 34, 22);
        scene.textures.get('jirachi').setFilter(Phaser.Textures.FilterMode.NEAREST);
        g.destroy();
    }

    const makeSparkle = (key, color) => {
        if (scene.textures.exists(key)) return;
        const s = scene.make.graphics({ x: 0, y: 0, add: false });
        s.fillStyle(color, 1);
        s.fillRect(3, 0, 1, 7);
        s.fillRect(0, 3, 7, 1);
        s.fillStyle(PAL.cream, 1);
        s.fillRect(2, 2, 3, 3);
        s.generateTexture(key, 7, 7);
        scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
        s.destroy();
    };
    makeSparkle('sparkle-gold', PAL.gold);
    makeSparkle('sparkle-mint', PAL.mint);
}

// Jirachi hovers and trails one tile behind the player in every scene, dropping
// shimmering gold & mint pixel wish-stars.
export class Jirachi {
    constructor(scene, player) {
        this.scene = scene;
        this.player = player;
        this.cont = scene.add.container(player.x - 18, player.y - 28).setDepth(6);
        this.spr = scene.add.sprite(0, 0, 'jirachi').setScale(0.85);
        this.cont.add(this.spr);
        scene.tweens.add({ targets: this.spr, y: -4, duration: 900, yoyo: true,
            repeat: -1, ease: 'Sine.easeInOut' });
        this.history = [];
        this.sparkleT = 0;
        this.sparkleFlip = false;
    }

    snapToPlayer() {
        this.history = [];
        this.cont.setPosition(this.player.x - 18, this.player.y - 28);
    }

    update(time, delta) {
        this.history.push({ x: this.player.x, y: this.player.y });
        if (this.history.length > 20) this.history.shift();
        const t = this.history[0];
        const tx = t.x - 16, ty = t.y - 30;
        this.cont.x += (tx - this.cont.x) * 0.16;
        this.cont.y += (ty - this.cont.y) * 0.16;

        this.sparkleT -= delta;
        if (this.sparkleT <= 0) {
            this.sparkleT = 260;
            this.sparkleFlip = !this.sparkleFlip;
            const key = this.sparkleFlip ? 'sparkle-gold' : 'sparkle-mint';
            const s = this.scene.add.image(
                this.cont.x + (Math.random() * 10 - 5),
                this.cont.y + 8,
                key
            ).setScale(1).setDepth(5);
            this.scene.tweens.add({
                targets: s,
                alpha: 0,
                y: '+=12',
                scale: 0.25,
                duration: 620,
                onComplete: () => s.destroy()
            });
        }
    }
}

// Bottom dialogue box for Jirachi's guidance (fixed to camera).
export class GuideBox {
    constructor(scene) {
        this.scene = scene;
        this.visible = false;
        this.lastText = '';
        this.rect = null;
        this.inner = null;
        this.face = scene.add.sprite(0, 0, 'jirachi').setScrollFactor(0)
            .setScale(1.0).setDepth(202).setVisible(false);
        this.txt = pxText(scene, 0, 0, '', 8, PAL_HEX.navy)
            .setScrollFactor(0).setDepth(202).setVisible(false);
        this.hint = pxText(scene, 0, 0, '[ENTER]', 6, PAL_HEX.amber)
            .setOrigin(1, 1).setScrollFactor(0).setDepth(202).setVisible(false);

        scene.input.keyboard.on('keydown-ENTER', () => this.hide());
        scene.input.keyboard.on('keydown-SPACE', () => this.hide());
        scene.input.keyboard.on('keydown-ESC', () => this.hide());
        scene.input.on('pointerdown', () => {
            if (this.visible && !window.mouseOverMenu) this.hide();
        });
    }

    show(text) {
        this.lastText = text;
        const sw = this.scene.scale.width, sh = this.scene.scale.height;
        const compact = sw < 480;
        const faceW = compact ? 24 : 30;
        const padX = compact ? 10 : 12;
        const padY = 8;
        const fontSize = compact ? 7 : 8;
        this.txt.setFontSize(fontSize + 'px');
        this.txt.setWordWrapWidth(Math.max(160, sw - faceW - padX * 3 - 16), true);
        this.txt.setText(text);

        const bw = Math.min(this.txt.width + faceW + padX * 3, sw - 12);
        const bh = this.txt.height + padY * 2 + 12;
        const bx = sw / 2, by = sh - (compact ? 152 : 12);

        if (this.rect) this.rect.destroy();
        if (this.inner) this.inner.destroy();
        this.rect = this.scene.add.rectangle(bx, by, bw, bh, PAL.cream)
            .setScrollFactor(0).setOrigin(0.5, 1).setStrokeStyle(3, PAL.gold).setDepth(200);
        this.inner = this.scene.add.rectangle(bx, by - 3, bw - 6, bh - 6)
            .setScrollFactor(0).setOrigin(0.5, 1).setStrokeStyle(1, PAL.mint).setDepth(200).setFillStyle();

        this.face.setScale(compact ? 0.8 : 1.0).setPosition(bx - bw / 2 + padX + 8, by - bh / 2).setVisible(true);
        this.txt.setPosition(bx - bw / 2 + padX + faceW, by - bh + padY).setVisible(true);
        this.hint.setPosition(bx + bw / 2 - 8, by - 6).setVisible(true);
        this.visible = true;
        this.scene.guideOpen = true;
    }

    reposition() {
        if (this.visible && this.lastText) this.show(this.lastText);
    }

    hide() {
        if (!this.visible) return;
        if (this.rect) { this.rect.destroy(); this.rect = null; }
        if (this.inner) { this.inner.destroy(); this.inner = null; }
        this.face.setVisible(false);
        this.txt.setVisible(false);
        this.hint.setVisible(false);
        this.visible = false;
        this.scene.guideOpen = false;
        // Brief grace window so the click that dismissed GuideBox doesn't walk the player
        this.scene.guideDismissedAt = this.scene.time.now;
    }
}
