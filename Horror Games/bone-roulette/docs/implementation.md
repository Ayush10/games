# Bone Roulette — Implementation Documentation

## Overview
Bone Roulette is a horror-themed shell game where players track a skull hidden under one of three cups as they shuffle with increasing speed and complexity. Players aim to survive as many rounds as possible; wrong guesses trigger gruesome death sequences with multi-phase visual and audio effects.

## Architecture Decisions

### Pure Vanilla Stack
- **HTML + CSS + JS** — no frameworks, bundlers, or build tools
- Chosen for zero-dependency deployment (just open `index.html`)
- Multi-file JS architecture using a shared `BR` namespace object (`window.BR`)
- 10 JS modules loaded in dependency order via `<script>` tags

### Procedural Audio (Web Audio API)
- All sound is generated at runtime — no audio files needed
- Layered ambient drone (3 oscillators + filtered noise)
- Heartbeat system with variable BPM
- Whisper system using bandpass-filtered noise
- Multi-phase death sound (screech + distorted rumble + reverberant decay)
- Rationale: Zero file size overhead, instant loading, dynamic parameter control

### CSS-Art Approach
- Cups built from `clip-path`, gradients, pseudo-elements, and box-shadows
- Skull constructed from nested divs (cranium, eye sockets, nose, jaw, teeth)
- Fog rendered on `<canvas>` for smooth animation
- Rationale: No image dependencies, fully scalable, responsive

## File Inventory

### Root
| File | Description |
|------|-------------|
| `index.html` | Single entry point with full HTML structure |

### CSS (`css/`)
| File | Description |
|------|-------------|
| `reset.css` | CSS variables, box-sizing reset, base body styles |
| `typography.css` | Font imports (Nosifer, Creepster, Eater, Special Elite), text styles for all screens |
| `animations.css` | All `@keyframes` (20+ animations: pulse, flicker, glitch, drip, shake, etc.) |
| `layout.css` | Screen layouts, HUD, buttons, table area, responsive breakpoints |
| `cups.css` | CSS-art cups (goblet shape), skull art, cup states (correct/wrong/clickable) |
| `effects.css` | Fog canvas, vignette, scanlines, glitch overlay, blood drips, shadow figures, eye dots, jumpscare, vignette darkness levels |

### JS (`js/`)
| File | Description |
|------|-------------|
| `utils.js` | Helper functions: `$()`, `sleep()`, `randomFrom()`, `lerp()`, `clamp()`, easing functions |
| `state.js` | Central game state object with localStorage persistence (`load()`/`save()`/`reset()`) |
| `messages.js` | 25 death messages, 12 win messages, 10 shuffle/choose messages, milestones, taunts |
| `audio.js` | Full Web Audio engine: ambient drone, heartbeat, whispers, 8 SFX methods |
| `effects.js` | Visual effects controller: canvas fog, shadow figures, watching eyes, particles, glitch, blood, jumpscare, cup shake, screen darkening |
| `difficulty.js` | Round-based difficulty curve: logarithmic shuffle growth, feint chance, speed variation, distraction levels |
| `cups.js` | Cup DOM management: lift/lower, show/hide skull, enable/disable choosing, click handling |
| `shuffle.js` | Shuffle choreography: sequence generation, feint moves, tempo variation, position application |
| `screens.js` | Game flow controller: start, round, reveal, win, multi-phase death, milestones, typewriter |
| `main.js` | Entry point: module initialization, event listeners, keyboard/mouse/visibility handlers |

## Key Technical Choices

### Shuffle System
- **Feint moves**: Cups move 35% toward a swap then snap back — visually deceptive without changing positions
- **Tempo variation**: Random rush/pause markers in pre-generated sequences break rhythmic tracking
- **Logarithmic difficulty**: `shuffleCount = min(5 + log2(round+1) * 4, 30)` prevents unbearable length at high rounds

### Difficulty Curve
| Round | Shuffles | Speed (ms) | Feints | Distractions |
|-------|----------|-----------|--------|-------------|
| 1 | 5 | 400 | 0% | None |
| 5 | 10 | 310 | 12.5% | Level 1 (fog, shadows) |
| 10 | 14 | 220 | 25% | Level 3 (eyes, whispers) |
| 15 | 16 | 130 | 35% | Level 5 (full atmosphere) |
| 20+ | 18-22 | 100 | 35% | Level 5 + cup shake |

### Audio Architecture
- Master gain → ambient gain + SFX gain (separate volume control)
- Ambient: 3 layers (55Hz sawtooth, 82.5Hz sine with LFO, bandpass noise)
- Heartbeat: dual-thud at 60Hz/55Hz, interval-driven BPM control
- Death: 3-phase (0-0.8s screech, 0.2-2.5s distorted rumble, 1-3s reverberant decay)

### Visual Effects System
- Canvas fog: 6 cloud objects with radial gradients, animated via `requestAnimationFrame`
- Shadow figures: CSS-positioned, opacity/transform scales with difficulty
- Watching eyes: dynamically spawned/despawned pairs with CSS fade animation
- Glitch: `clip-path` slicing + `hue-rotate` + `translate` jitter
- Multi-phase death: corruption (body.corrupted) → flash → blood drips → screen transition

## Game States (Phase Machine)
```
title → showing → shuffling → choosing → revealing → winning → showing (loop)
                                                    → dying → dead → title
```

## localStorage Schema
```json
{
  "highScore": 0,
  "bestStreak": 0,
  "totalGamesPlayed": 0,
  "totalDeaths": 0
}
```
Key: `boneRoulette_save`

## Setup Instructions
1. Open `index.html` in any modern browser (Chrome, Firefox, Safari, Edge)
2. No server required — works from filesystem (`file://` protocol)
3. Audio requires user interaction to start (browser autoplay policy)

## What's NOT Included
- Multiplayer/online features
- Difficulty mode selection (always progressive)
- Achievement/badge system
- Leaderboard
- Mobile app wrapper
- Backend/server
