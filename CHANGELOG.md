# Changelog

All notable changes to this website are documented in this file.

## [Unreleased]

### Added
- **Indie / Researcher Minimalist Overhaul (`overhaul` branch)**:
  - Text-first 690px editorial layout inspired by personal research notebooks (unified Newsreader serif typography across headings, prose, navigation, dates, and essays; JetBrains Mono reserved strictly for code blocks) with zero card clutter, zero Font Awesome CDN overhead, and a **Monochrome Ink & Silver** dual theme (matte obsidian dark `#0e0e10` matching the new Twitter PFP & low-glare matte e-ink paper light `#eae6dd`).
  - Updated site profile picture and favicons to current `@retr0jirachi` Twitter PFP (`twitter_pfp.jpg`), while keeping `jirachi.webp` inside Trainer Mode.
  - Clean date-aligned ledgers for Experience, Writing, and Talks & Community; hairline-separated Selected Projects with real GitHub links (`atari-pixels`, `sushi-gguf`, `paper-replication-attempts`) and collapsible architecture notes; key-value Toolbox table; and click-to-copy Discord handle.
  - Quiet topic filter tabs and quick-read modal (`full page ↗`, `#slug` deep-links, live theme sync, focus restore) on `posts.html`.
  - Top 2px scroll progress hairline, collapsible TOC, and prev/next navigation on long-form essays (`residualstreams.html`, `mech_interp.html`, `graduating.html`, `hi-there.html`).
  - Instant `download pdf` / `open in new tab ↗` links and concise quick summary above the embedded PDF on `cv.html`.
- **Trainer Mode Enhancements (`game/`)**:
  - Added quick-warp links (`Route`, `About`, `Projects`, `Skills`) inside the top-left Jirachi menu, quiet bottom-right controls hint (`M` toggles music), mobile touch D-pad + `A` button, and glowing `GH ↗` / `YT ↗` cues beside indoor external-link doors.
  - Brought the Jirachi companion indoors across all four scenes.

### Changed
- Replaced `cv.pdf` with the latest resume (`himanshu_bhenwal_resume (4).pdf`, including the `cengine` C++20 tensor & autograd engine project) and synced current role (Founding ML Systems Engineer & Researcher @ Stealth — world models, simulation, 3D Gaussian splatting, neural rendering, ASR, ML for continual intelligence systems), previous Lead MLE @ PrudentBit role, GGSIPU education details, and updated toolbox across `index.html`, `cv.html`, and Trainer Mode (`research-new.json`).
- Rebuilt `blogs/residualstreamsblog/residualstreams.html` with clean semantic HTML instead of the Google Docs export wrapper, fixing inline math images, responsive diagrams, and stripping Google Redirect URLs.
- Switched `game/scenes/base.js` to read Tiled object properties by name instead of fragile positional indices, and scrubbed 31 leftover Spanish template strings (`text_es`) from the four tilemap JSONs while preserving full attribution in `game/CREDITS.md`.

### Fixed
- **Trainer Mode Bug Fixes (`game/`)**:
  - Fixed building re-entry / exit door trap where sleeping scenes left the player parked on doors and ignored `events.on('create')` inside `create()`; interiors now reset to spawn facing up and Overworld exits cleanly step south of the exact building doorway with a cooldown and smooth fade.
  - Fixed wall-sliding doorway bug (`wasTouching.none` + flush `ResearchScene` doorway at `y=576`) by expanding doorway overlap zones and replacing `wasTouching.none` with cooldown-debounced overlap triggers.
  - Fixed `LinkPost` flicker on movement key hold and expanded its interactive hitbox (in Zone-local coordinates) to cover the post, board, and bobbing `!` cue.
  - Fixed Phaser Canvas `.setTint()` no-op on Jirachi sparkles by generating dedicated gold & mint 4-point pixel star textures (`sparkle-gold`, `sparkle-mint`).
  - Fixed small interior rooms (`960x768`) sitting shoved into the top-left corner on wide monitors by dynamically centering camera bounds in `updateCameraLayout()`.
  - Fixed speech bubbles near map edges (e.g. `Jirachi! * * *` and right-wall SoftwareScene signs) clipping off-screen by clamping all `Sign` and `LinkPost` bubbles inside map bounds.
  - Fixed global `showingSign` clobber, prevented clicking `GuideBox` to dismiss from simultaneously walking the player, guarded duplicate animations and multi-scene fullscreen callbacks, and fixed the protocol-relative Phaser CDN URL.
- **Site Bug & Security Fixes**:
  - Removed compromised/defunct `polyfill.io` script from `mech_interp.html` and fixed its `<title>`, favicon, unclosed `<small>` tag, invalid `<p><div>` nesting, and 2D rotation matrix order (`W' = W R^{-1}`).
  - Fixed broken inline-math block layout and typos in `blogs/residualstreamsblog/residualstreams.html`.
  - Fixed `Immeunfiles-PII` typo on `index.html`.

### Removed
- Removed the reading section (`reading.html`) and all navigation links to it across site pages and Trainer Mode.
