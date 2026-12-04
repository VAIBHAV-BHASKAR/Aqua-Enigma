<p align="center">
  <img src="water-jug-game/assets/screenshots/title-screen.png" alt="Aqua Enigma Title Screen" width="700"/>
</p>

<h1 align="center">
  💧 Aqua Enigma
</h1>

<p align="center">
  <strong>Where Logic Meets Water</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Built_With-Pure_JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/Powered_By-HTML5_%26_CSS3-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5"/>
  <img src="https://img.shields.io/badge/Audio-Web_Audio_API-8B5CF6?style=for-the-badge&logo=audiomack&logoColor=white" alt="Web Audio API"/>
  <img src="https://img.shields.io/badge/No_Dependencies-Zero-00DDC0?style=for-the-badge" alt="Zero Dependencies"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/20-Handcrafted_Levels-64E8FF?style=flat-square" alt="20 Levels"/>
  &nbsp;•&nbsp;
  <img src="https://img.shields.io/badge/BFS-Optimal_Solver-FFD700?style=flat-square" alt="BFS Solver"/>
  &nbsp;•&nbsp;
  <img src="https://img.shields.io/badge/∞-Random_Puzzles-00DDC0?style=flat-square" alt="Random Puzzles"/>
  &nbsp;•&nbsp;
  <img src="https://img.shields.io/badge/📱-Fully_Responsive-8899CC?style=flat-square" alt="Responsive"/>
</p>

---

<p align="center">
  <em>A beautifully crafted water jug puzzle game. Measure exact amounts of water by pouring between jugs.<br/>No filling. No draining. Just pure logic.</em>
</p>

---

<br/>

## 🌊 What Is Aqua Enigma?

Aqua Enigma is a **constraint satisfaction puzzle** inspired by the classic Water Jug Problem — famously featured in *Die Hard 3*. You're given jugs of different capacities with a fixed amount of water. Your mission: **measure an exact target amount** using only pour operations.

> 💡 **The twist?** You can't add or remove water. Every drop is precious — you must redistribute what you have!

<br/>

## ✨ The Experience

### 🏠 Home Screen

The moment you open the game, you're greeted by an **enchanted water oasis** — an atmospheric dark theme with floating ambient particles, glowing droplet animation, and a hauntingly beautiful title.

<p align="center">
  <img src="water-jug-game/assets/screenshots/title-screen.png" alt="Title Screen" width="700"/>
</p>

<br/>

### 📖 Learn the Rules

Not sure how it works? The **How to Play** modal breaks everything down with clear icons and concise instructions.

<p align="center">
  <img src="water-jug-game/assets/screenshots/how-to-play.png" alt="How to Play" width="500"/>
</p>

<br/>

### 🎯 Choose Your Challenge

Pick a difficulty tier from three categories. Each card shows your progress — how many levels you've conquered and how many stars you've earned.

<p align="center">
  <img src="water-jug-game/assets/screenshots/category-select.png" alt="Difficulty Selection" width="700"/>
</p>

<br/>

### 🗺️ Level Select

Dive into the level grid. Each level card shows the jug configuration, target amount, and your star rating. Locked levels show a padlock — complete one to unlock the next!

<p align="center">
  <img src="water-jug-game/assets/screenshots/level-select.png" alt="Level Select Grid" width="700"/>
</p>

<br/>

### 🎮 Gameplay — The Heart of the Puzzle

Here's where the magic happens. Gorgeous glass jugs with **real-time animated water**, liter markings, golden target lines, and smooth wave effects. Pour water between jugs using the action buttons below.

<p align="center">
  <img src="water-jug-game/assets/screenshots/gameplay.png" alt="Gameplay - Start" width="700"/>
</p>

After a few moves, watch the water redistribute. The color shifts dynamically — glowing **golden** when a jug holds the target amount!

<p align="center">
  <img src="water-jug-game/assets/screenshots/gameplay-action.png" alt="Gameplay - After Moves" width="700"/>
</p>

<br/>

### 💡 Stuck? Use a Hint!

The built-in **BFS solver** calculates the optimal next move from your current state. The hint appears as an elegant golden toast, and the matching action button pulses with a glow.

<p align="center">
  <img src="water-jug-game/assets/screenshots/hint-system.png" alt="Hint System" width="700"/>
</p>

<br/>

### 🏆 Victory!

Solve the puzzle and celebrate! A **confetti explosion** erupts across the screen, stars animate in one by one with sound effects, and your stats are displayed — moves, optimal count, and time.

<p align="center">
  <img src="water-jug-game/assets/screenshots/win-screen.png" alt="Win Screen with Confetti" width="500"/>
</p>

<br/>

### ⏸️ Pause & Settings

Take a break or customize your experience. Toggle sound effects, background music, timer display, particles, and even a challenge mode with move limits.

<p align="center">
  <img src="water-jug-game/assets/screenshots/pause-modal.png" alt="Pause Modal" width="400"/>
  &nbsp;&nbsp;&nbsp;
  <img src="water-jug-game/assets/screenshots/settings.png" alt="Settings Modal" width="400"/>
</p>

<br/>

### 📱 Fully Responsive

Every screen adapts beautifully to mobile, tablet, and desktop. The jugs resize, buttons reflow, and the dark theme glows on every device.

<p align="center">
  <img src="water-jug-game/assets/screenshots/mobile-title.png" alt="Mobile Title Screen" width="280"/>
  &nbsp;&nbsp;&nbsp;&nbsp;
  <img src="water-jug-game/assets/screenshots/mobile-categories.png" alt="Mobile Categories" width="280"/>
</p>

<br/>

---

## 🧩 Features at a Glance

<table>
  <tr>
    <td align="center" width="33%">
      <h3>🏺 20 Levels</h3>
      <p>Handcrafted puzzles across<br/><strong>Easy • Medium • Hard</strong><br/>progressively unlocked</p>
    </td>
    <td align="center" width="33%">
      <h3>🎲 Random Mode</h3>
      <p>Infinite procedurally generated<br/>puzzles with guaranteed<br/>solvability</p>
    </td>
    <td align="center" width="33%">
      <h3>🧠 BFS Solver</h3>
      <p>Optimal solution engine<br/>powering hints, star ratings,<br/>and puzzle validation</p>
    </td>
  </tr>
  <tr>
    <td align="center">
      <h3>⭐ Star Ratings</h3>
      <p><strong>3★</strong> = Optimal moves<br/><strong>2★</strong> = ≤ 1.5× optimal<br/><strong>1★</strong> = Any completion</p>
    </td>
    <td align="center">
      <h3>↩️ Undo / Redo</h3>
      <p>Full move history stack.<br/>Experiment freely and<br/>retrace your steps</p>
    </td>
    <td align="center">
      <h3>🔊 Procedural Audio</h3>
      <p>Water pours, clicks, chimes<br/>all generated with the<br/><strong>Web Audio API</strong></p>
    </td>
  </tr>
  <tr>
    <td align="center">
      <h3>🎆 Confetti & Particles</h3>
      <p>Ambient floating particles<br/>background + confetti burst<br/>on every victory</p>
    </td>
    <td align="center">
      <h3>💾 Auto-Save</h3>
      <p>Progress, scores, and settings<br/>persisted in <code>localStorage</code><br/>automatically</p>
    </td>
    <td align="center">
      <h3>⌨️ Keyboard Shortcuts</h3>
      <p><kbd>Ctrl+Z</kbd> Undo &nbsp;|&nbsp; <kbd>H</kbd> Hint<br/><kbd>Ctrl+Shift+Z</kbd> Redo<br/><kbd>Esc</kbd> Pause</p>
    </td>
  </tr>
</table>

<br/>

---

## 🎮 How to Play

<table>
  <tr>
    <td width="80" align="center"><h1>1</h1></td>
    <td>
      <h3>🏺 Understand Your Jugs</h3>
      <p>Each level gives you 3–4 jugs with different capacities. Water starts pre-distributed — you can see the fill level inside each jug.</p>
    </td>
  </tr>
  <tr>
    <td width="80" align="center"><h1>2</h1></td>
    <td>
      <h3>🎯 Know Your Target</h3>
      <p>A golden target line marks the exact amount you need. Get that exact amount in <strong>any</strong> jug to win.</p>
    </td>
  </tr>
  <tr>
    <td width="80" align="center"><h1>3</h1></td>
    <td>
      <h3>💧 Pour Between Jugs</h3>
      <p>Use the action buttons (e.g., <code>8L → 5L</code>) to pour water. A pour stops when the source empties or the destination fills.</p>
    </td>
  </tr>
  <tr>
    <td width="80" align="center"><h1>4</h1></td>
    <td>
      <h3>⭐ Aim for Optimal</h3>
      <p>The fewer moves you use, the more stars you earn. Match the BFS-computed optimal to earn all 3 stars!</p>
    </td>
  </tr>
</table>

<br/>

---

## 🧮 The Algorithm Behind the Curtain

<p align="center">
  <img src="https://img.shields.io/badge/Algorithm-Breadth--First_Search_(BFS)-64E8FF?style=for-the-badge" alt="BFS"/>
</p>

At the heart of Aqua Enigma lies a **Breadth-First Search (BFS)** solver that explores the full state space of any jug configuration:

```
State: [water_in_jug_0, water_in_jug_1, ..., water_in_jug_n]

Action: Pour(jug_i → jug_j)
  └─ amount = min(water[i], capacity[j] - water[j])

Goal: any state where some jug holds the target amount
```

| Purpose | How BFS Helps |
|---------|--------------|
| **Optimal move count** | BFS guarantees shortest path = fewest moves |
| **Star ratings** | Player's moves compared to BFS optimal |
| **Hint system** | Runs BFS from current state, returns the first move of the shortest remaining sequence |
| **Puzzle validation** | Ensures every level and random puzzle is solvable before presenting it |
| **Random generation** | Generates jug configs, verifies solvability and filters by difficulty (3–20 moves) |

<br/>

---

## 🏗️ Architecture

```
water-jug-game/
│
├── 📄 index.html              ← Single-page app entry point
│
├── 🎨 css/
│   ├── style.css              ← 1200+ lines of glassmorphism, jug rendering, theming
│   ├── animations.css          ← Keyframe animations — waves, stars, entrances
│   └── responsive.css          ← Breakpoints: 360px → 480px → 768px → 1200px
│
├── ⚙️ js/
│   ├── main.js                ← Entry point — wires state machine, binds events
│   ├── game.js                ← Core logic — state machine, undo/redo, timer, win detection
│   ├── solver.js              ← BFS solver — optimal paths, hints, state-space search
│   ├── renderer.js            ← DOM rendering — SVG jugs, water animation, screen management
│   ├── levels.js              ← 20 levels + random puzzle generator
│   ├── audio.js               ← Procedural sound effects (Web Audio API oscillators + noise)
│   ├── storage.js             ← localStorage wrapper — progress, settings, scores
│   └── particles.js           ← Canvas particles — ambient floaters + confetti bursts
│
└── 📸 assets/
    └── screenshots/           ← Game screenshots for documentation
```

### Module Dependency Flow

```
         ┌──────────┐
         │  main.js │  ← Entry point
         └────┬─────┘
              │ wires callbacks & events
    ┌─────────┼──────────┬──────────┐
    ▼         ▼          ▼          ▼
┌────────┐ ┌──────┐ ┌────────┐ ┌──────────┐
│ Game   │ │Audio │ │Renderer│ │Particles │
│        │ │      │ │        │ │          │
│ state  │ │ Web  │ │ DOM    │ │ Canvas   │
│ logic  │ │Audio │ │ render │ │ effects  │
└───┬────┘ └──────┘ └────────┘ └──────────┘
    │
    ├──▶ Solver   (BFS hints & validation)
    ├──▶ Levels   (level data & random gen)
    └──▶ Storage  (save/load progress)
```

<br/>

---

## 🎨 Design Philosophy

<table>
  <tr>
    <td align="center" width="25%">
      <h3>🌙</h3>
      <h4>Dark Enchanted Theme</h4>
      <p>Deep navy gradients, glowing accents, mystical atmosphere</p>
    </td>
    <td align="center" width="25%">
      <h3>🪟</h3>
      <h4>Glassmorphism</h4>
      <p>Frosted glass panels with backdrop blur and subtle borders</p>
    </td>
    <td align="center" width="25%">
      <h3>🌊</h3>
      <h4>Living Water</h4>
      <p>Animated waves, dynamic color shifts, golden target glow</p>
    </td>
    <td align="center" width="25%">
      <h3>♿</h3>
      <h4>Accessible</h4>
      <p><code>prefers-reduced-motion</code> support, keyboard navigation, ARIA labels</p>
    </td>
  </tr>
</table>

<br/>

---

## 🚀 Quick Start

### Play Instantly

```bash
# Clone the repo
git clone https://github.com/VAIBHAV-BHASKAR/Aqua-Enigma.git
cd Aqua-Enigma

# Open in browser — that's it!
open water-jug-game/index.html
```

> 🎉 **No build steps. No dependencies. No server required.**<br/>
> Just open `index.html` in any modern browser and play!

### Or Use a Local Server

```bash
cd water-jug-game

# Python
python -m http.server 8000

# Node.js
npx serve .

# VS Code → Install "Live Server" → Click "Go Live"
```

<br/>

---

## 🌐 Deployment

<table>
  <tr>
    <td align="center" width="33%">
      <h3>GitHub Pages</h3>
      <p>Push → Settings → Pages<br/>→ Deploy from <code>main</code> branch</p>
    </td>
    <td align="center" width="33%">
      <h3>Netlify</h3>
      <p>Drag & drop the folder<br/>No build command needed</p>
    </td>
    <td align="center" width="33%">
      <h3>Vercel</h3>
      <p>Connect repo, deploy<br/>Zero-config static site</p>
    </td>
  </tr>
</table>

<br/>

---

## 🛠️ Tech Stack

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5"/>
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3"/>
  <img src="https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/Canvas_API-FF6B6B?style=for-the-badge&logo=html5&logoColor=white" alt="Canvas"/>
  <img src="https://img.shields.io/badge/Web_Audio_API-8B5CF6?style=for-the-badge&logo=audiomack&logoColor=white" alt="Web Audio"/>
  <img src="https://img.shields.io/badge/Google_Fonts-4285F4?style=for-the-badge&logo=google-fonts&logoColor=white" alt="Google Fonts"/>
  <img src="https://img.shields.io/badge/localStorage-00DDC0?style=for-the-badge" alt="localStorage"/>
</p>

| Tech | Usage |
|------|-------|
| **HTML5** | Semantic markup, SVG jugs, Canvas elements |
| **CSS3** | Glassmorphism, custom properties, animations, flexbox/grid, responsive design |
| **Vanilla JS (ES6+)** | IIFE modules, BFS algorithm, state machine, event-driven architecture |
| **Web Audio API** | Oscillators + filtered noise → procedural water sounds, clicks, chimes |
| **Canvas API** | Ambient floating particles, confetti explosion effects |
| **Google Fonts** | *Cinzel* (display headings) + *Nunito* (body text) |
| **localStorage** | Client-side persistence for progress, scores, and settings |

<br/>

---

## 📋 All 20 Levels

<details>
<summary><strong>🟢 Easy (Levels 1–7) — Click to expand</strong></summary>
<br/>

| # | Name | Jugs | Start | Target | Optimal |
|:-:|------|:----:|:-----:|:------:|:-------:|
| 1 | First Steps | 8, 5, 3 | [8, 0, 0] | **4L** | 6 moves |
| 2 | Small Sips | 7, 4, 3 | [7, 0, 0] | **2L** | 4 moves |
| 3 | Half Full | 6, 5, 1 | [6, 0, 0] | **3L** | 4 moves |
| 4 | Even Split | 10, 7, 3 | [10, 0, 0] | **5L** | 8 moves |
| 5 | Quick Pour | 6, 4, 3 | [0, 4, 3] | **2L** | 3 moves |
| 6 | Simple Share | 9, 5, 4 | [9, 0, 0] | **3L** | 4 moves |
| 7 | The Basics | 8, 5, 3 | [0, 5, 3] | **4L** | 6 moves |

</details>

<details>
<summary><strong>🟡 Medium (Levels 8–14) — Click to expand</strong></summary>
<br/>

| # | Name | Jugs | Start | Target | Optimal |
|:-:|------|:----:|:-----:|:------:|:-------:|
| 8 | Think Twice | 12, 7, 5 | [12, 0, 0] | **6L** | 10 moves |
| 9 | The Long Way | 11, 7, 4 | [11, 0, 0] | **6L** | 6 moves |
| 10 | Odd One Out | 10, 7, 3 | [0, 7, 3] | **5L** | 8 moves |
| 11 | Deep Dive | 13, 8, 7 | [13, 0, 0] | **3L** | 9 moves |
| 12 | Precision | 15, 7, 4 | [15, 0, 0] | **9L** | 7 moves |
| 13 | Cascade | 9, 7, 2 | [9, 0, 0] | **8L** | 7 moves |
| 14 | Mind Bender | 10, 7, 3 | [10, 0, 0] | **8L** | 7 moves |

</details>

<details>
<summary><strong>🔴 Hard (Levels 15–20) — Click to expand</strong></summary>
<br/>

| # | Name | Jugs | Start | Target | Optimal |
|:-:|------|:----:|:-----:|:------:|:-------:|
| 15 | Triple Threat | 12, 8, 5 | [12, 0, 0] | **11L** | 7 moves |
| 16 | Grand Master | 11, 8, 7, 4 | [11, 0, 0, 0] | **9L** | 7 moves |
| 17 | The Alchemist | 15, 11, 7, 4 | [15, 0, 0, 0] | **9L** | 7 moves |
| 18 | Four Vessels | 16, 9, 7, 3 | [16, 0, 0, 0] | **8L** | 6 moves |
| 19 | Labyrinth | 13, 12, 7, 6 | [13, 0, 0, 0] | **10L** | 8 moves |
| 20 | The Final Drop | 15, 13, 11, 2 | [15, 0, 0, 0] | **14L** | 11 moves |

</details>

<br/>

---

## 🎪 Gallery

<p align="center">
  <img src="water-jug-game/assets/screenshots/gameplay.png" alt="Gameplay" width="400"/>
  &nbsp;
  <img src="water-jug-game/assets/screenshots/gameplay-action.png" alt="Gameplay Action" width="400"/>
</p>
<p align="center">
  <img src="water-jug-game/assets/screenshots/category-select.png" alt="Categories" width="400"/>
  &nbsp;
  <img src="water-jug-game/assets/screenshots/win-screen.png" alt="Victory" width="400"/>
</p>
<p align="center">
  <img src="water-jug-game/assets/screenshots/mobile-title.png" alt="Mobile" width="200"/>
  &nbsp;&nbsp;
  <img src="water-jug-game/assets/screenshots/mobile-categories.png" alt="Mobile Categories" width="200"/>
  &nbsp;&nbsp;
  <img src="water-jug-game/assets/screenshots/hint-system.png" alt="Hint" width="400"/>
</p>

---

## 📜 License

Released under the [MIT License](LICENSE): use it, change it, share it, as long as the copyright notice comes along.

---

<br/>

<p align="center">
  <img src="https://img.shields.io/badge/Made_with-💧_&_Logic-64E8FF?style=for-the-badge" alt="Made with water and logic"/>
</p>

<h3 align="center">
  <em>Aqua Enigma — Where every drop counts.</em>
</h3>

<p align="center">
  <sub>Built with vanilla web technologies. Zero external dependencies. Pure puzzle satisfaction.</sub>
</p>
