import {OverworldScene} from "./scenes/overworld.js";
import {ResearchScene} from "./scenes/research.js";
import {UniversityScene} from "./scenes/university.js";
import {SoftwareScene} from "./scenes/software.js";

const config = {
  type: Phaser.CANVAS,
  parent: "game-container",
  backgroundColor: "#0d1322",
  pixelArt: true,
  autoRound: true,
  scale: {
    mode: Phaser.Scale.NONE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: window.innerWidth,
    height: window.innerHeight
  },
  physics: {
    default: "arcade",
    arcade: { debug: false, gravity: { y: 0 } }
  },
  scene: [OverworldScene, ResearchScene, UniversityScene, SoftwareScene]
};

let gameInstance = null;

function boot() {
  gameInstance = new Phaser.Game(config);
  window.__game = gameInstance;
  window.addEventListener("resize", () => {
    gameInstance.scale.resize(window.innerWidth, window.innerHeight);
  });
}

if (document.fonts && document.fonts.load) {
  document.fonts.load('16px "Press Start 2P"').then(boot, boot);
} else {
  boot();
}

// ---------------------------------------------------------------------------
// TOP-LEFT MENU (with fast-travel warp), CONTROLS HINT & TOUCH D-PAD
const picBtn = document.getElementById("pic-btn");
const menu = document.getElementById("game-menu");
const controlsHud = document.getElementById("controls-hud");
const controlsClose = document.getElementById("controls-close");
const warpButtons = Array.from(document.querySelectorAll(".warp-btn[data-scene]"));

window.mouseOverMenu = false;
window.touchDirs = { left: false, right: false, up: false, down: false };

function setMenuOpen(open) {
  menu.style.display = open ? "block" : "none";
  picBtn.setAttribute("aria-expanded", String(open));
}

window.__setActiveSceneHud = (sceneKey) => {
  warpButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.getAttribute("data-scene") === sceneKey);
  });
};

warpButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    setMenuOpen(false);
    if (!gameInstance) return;
    const targetKey = btn.getAttribute("data-scene");
    const activeScenes = gameInstance.scene.getScenes(true);
    const current = activeScenes[0];
    if (!current || current.scene.key === targetKey) return;
    if (current.cleanupBeforeSwitch) current.cleanupBeforeSwitch();
    current.scene.switch(targetKey);
  });
});

document.addEventListener("pointerdown", (ev) => {
  const overUi = Boolean(
    ev.target && ev.target.closest &&
    ev.target.closest("#game-menu-container, #controls-hud, #touch-dpad")
  );
  window.mouseOverMenu = overUi;
  if (!overUi && menu.style.display !== "none") {
    setMenuOpen(false);
  }
});

picBtn.addEventListener("click", () => {
  setMenuOpen(menu.style.display === "none");
});

document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape" && menu.style.display !== "none") {
    setMenuOpen(false);
    picBtn.focus();
  }
});

if (controlsClose && controlsHud) {
  controlsClose.addEventListener("click", () => {
    controlsHud.style.display = "none";
  });
}

document.querySelectorAll(".dpad-btn[data-dir]").forEach((btn) => {
  const dir = btn.getAttribute("data-dir");
  const start = (ev) => { ev.preventDefault(); window.mouseOverMenu = true; window.touchDirs[dir] = true; };
  const stop = () => { window.touchDirs[dir] = false; };
  btn.addEventListener("pointerdown", start);
  btn.addEventListener("pointerup", stop);
  btn.addEventListener("pointercancel", stop);
  btn.addEventListener("pointerleave", stop);
});

const touchAction = document.getElementById("touch-action");
if (touchAction) {
  touchAction.addEventListener("pointerdown", (ev) => {
    ev.preventDefault();
    window.mouseOverMenu = true;
    window.dispatchEvent(new CustomEvent("trainer-action"));
  });
}
