export class Player extends Phaser.GameObjects.Sprite
{
  constructor(scene, x, y, texture, frame) {
    super(scene, x, y, texture, frame);

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(5);
    this.body.setSize(26, 41);

    this.createAnims(scene);
    this.speed = 180;
  }

  createAnims(scene) {
    const anims = scene.anims;
    const defs = [
      ["ariel-left-walk",  "ariel-left-walk.",  0, 3],
      ["ariel-right-walk", "ariel-right-walk.", 0, 3],
      ["ariel-front-walk", "ariel-front-walk.", 0, 3],
      ["ariel-back-walk",  "ariel-back-walk.",  0, 3],
      ["ariel-wave",       "ariel-wave.",       0, 4],
    ];
    defs.forEach(([key, prefix, start, end]) => {
      if (anims.exists(key)) return;
      anims.create({
        key,
        frames: anims.generateFrameNames("atlas", { prefix, start, end, zeroPad: 3 }),
        frameRate: 10,
        repeat: -1
      });
    });
  }

  update(moveleft, moveright, moveup, movedown) {
    const prevVelocity = this.body.velocity.clone();

    this.body.setVelocity(0);

    if (moveleft) {
      this.body.setVelocityX(-this.speed);
      this.anims.play("ariel-left-walk", true);
    } else if (moveright) {
      this.body.setVelocityX(this.speed);
      this.anims.play("ariel-right-walk", true);
    }
    if (moveup) {
      this.body.setVelocityY(-this.speed);
      if (!(moveleft || moveright)) {
        this.anims.play("ariel-back-walk", true);
      }
    } else if (movedown) {
      this.body.setVelocityY(this.speed);
      if (!(moveleft || moveright)) {
        this.anims.play("ariel-front-walk", true);
      }
    }

    this.body.velocity.normalize().scale(this.speed);

    if (!(moveleft || moveright || moveup || movedown) &&
      !(this.anims.currentAnim == null || this.anims.currentAnim.key === 'ariel-wave'))
    {
      this.anims.stop();
      if (prevVelocity.x < 0) this.setTexture("atlas", "ariel-left");
      else if (prevVelocity.x > 0) this.setTexture("atlas", "ariel-right");
      else if (prevVelocity.y < 0) this.setTexture("atlas", "ariel-back");
      else if (prevVelocity.y > 0) this.setTexture("atlas", "ariel-front");
    }
  }
}
