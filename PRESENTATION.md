# Aqua Enigma — Full Project Presentation

**For jury and interview panel review**

---

## Table of Contents

1. [What This Project Is](#1-what-this-project-is)
2. [The Core Puzzle — The Water Jug Problem](#2-the-core-puzzle--the-water-jug-problem)
3. [The Rule That Makes It Hard](#3-the-rule-that-makes-it-hard)
4. [The Algorithm at the Heart of Everything — BFS](#4-the-algorithm-at-the-heart-of-everything--bfs)
5. [How BFS Is Actually Used in This Game](#5-how-bfs-is-actually-used-in-this-game)
6. [The Complete Game Flow — Screen by Screen](#6-the-complete-game-flow--screen-by-screen)
7. [Project Structure — Every File Explained](#7-project-structure--every-file-explained)
8. [The State Machine — How the Game Knows What to Do](#8-the-state-machine--how-the-game-knows-what-to-do)
9. [The Scoring System — Stars and Move Counting](#9-the-scoring-system--stars-and-move-counting)
10. [Undo and Redo — How the History Stack Works](#10-undo-and-redo--how-the-history-stack-works)
11. [The Hint System](#11-the-hint-system)
12. [The Random Puzzle Generator](#12-the-random-puzzle-generator)
13. [How Progress Is Saved — localStorage](#13-how-progress-is-saved--localstorage)
14. [The Visual Design — Glassmorphism and Water Animation](#14-the-visual-design--glassmorphism-and-water-animation)
15. [Sound Without Audio Files — The Web Audio API](#15-sound-without-audio-files--the-web-audio-api)
16. [The Particle Systems — Ambient and Confetti](#16-the-particle-systems--ambient-and-confetti)
17. [All 20 Levels — Design and Difficulty Curve](#17-all-20-levels--design-and-difficulty-curve)
18. [Tech Stack — What Was Used and Why](#18-tech-stack--what-was-used-and-why)
19. [Architecture Diagram](#19-architecture-diagram)
20. [Key Design Decisions](#20-key-design-decisions)

---

## 1. What This Project Is

**Aqua Enigma** is a logic puzzle video game that runs in any web browser. The player is given 3 or 4 jugs, each with a different size, and a fixed amount of water that starts inside those jugs. The goal is to get a specific, exact amount of water into any one of the jugs — by pouring water back and forth between them.

The game contains:
- **20 handcrafted puzzle levels** arranged from easy to hard
- A **random puzzle generator** that creates an unlimited number of new puzzles
- A **built-in AI solver** that finds the shortest possible solution to any puzzle
- A **hint system** that uses that same solver to show the player their next best move
- A **scoring system** based on how efficiently the player solves each puzzle
- **Full undo and redo** so the player can experiment freely
- **Sound effects** generated entirely in code — no audio files
- **Animated visuals** with glowing jugs, wave motion, and particle effects
- **Persistent progress** that remembers the player's completion history even after closing the browser

The entire game is built with just HTML, CSS, and JavaScript. There are no external libraries, no game engines, no downloaded packages. Everything — from the search algorithm to the sound synthesis — was written from scratch.

---

## 2. The Core Puzzle — The Water Jug Problem

The water jug problem is a classic logic puzzle that has appeared in mathematics, computer science, and even popular culture (the movie *Die Hard with a Vengeance* features this exact puzzle). The original formulation goes like this:

> You have a 3-litre jug and a 5-litre jug. A tap and a drain are available. Measure exactly 4 litres.

In the classic version you can fill a jug from the tap and empty a jug into the drain. This game uses a harder version:

> You have 3 jugs. There is no tap and no drain. A fixed amount of water is spread across the jugs. Redistribute it so that one jug holds exactly the target amount.

**Why is this harder?** Because you cannot create or destroy water. You are working with a closed system. Every drop you pour from one jug goes into another. You cannot add fresh water or throw water away. This makes the problem a puzzle of redistribution rather than accumulation.

### A Worked Example — Level 1: "First Steps"

- **Jugs:** 8-litre, 5-litre, 3-litre
- **Starting state:** 8L jug has 8 litres, 5L jug has 0, 3L jug has 0
- **Target:** Get exactly 4 litres into any jug

Here is the optimal solution, in 6 moves (the one the game's own solver finds):

| Move | Action | 8L jug | 5L jug | 3L jug |
|------|--------|--------|--------|--------|
| Start | — | 8 | 0 | 0 |
| 1 | Pour 8L → 5L | 3 | 5 | 0 |
| 2 | Pour 5L → 3L | 3 | 2 | 3 |
| 3 | Pour 3L → 8L | 6 | 2 | 0 |
| 4 | Pour 5L → 3L | 6 | 0 | 2 |
| 5 | Pour 8L → 5L | 1 | 5 | 2 |
| 6 | Pour 5L → 3L | 1 | **4** | 3 |

The 5-litre jug now holds exactly 4 litres. Puzzle solved.

The trick here is using the 3-litre jug as a "measuring tool". By filling it and emptying it repeatedly, you gradually isolate the exact amount you need. But the path is not obvious — there are many wrong turns, dead ends, and loops. Finding the *shortest* path requires a systematic approach, which is where the algorithm comes in.

---

## 3. The Rule That Makes It Hard

In this game, only one type of action exists: **Pour** (from one jug into another).

When you pour jug A into jug B:
- Water flows from A to B
- The pour stops the moment **either** jug A is empty **or** jug B is full — whichever comes first
- You never get to pour "half" of a jug; the physics of pouring mean you always go until you hit a limit

This is important because it means you cannot precisely control how much water moves — the sizes of the jugs control it for you. The puzzle is about choosing *which* pour to do and *in what order*.

The total amount of water in the system never changes. If all jugs together start with 8 litres, they will always together contain 8 litres, no matter how many pours you make.

---

## 4. The Algorithm at the Heart of Everything — BFS

### What is BFS?

BFS stands for **Breadth-First Search**. It is a method for exploring all possible states of a system in a guaranteed-optimal order — exploring states that are 1 step away before exploring states that are 2 steps away, and 2 steps before 3, and so on.

Think of it like this: you are standing in the centre of a city and you want to find the nearest bakery. You don't run down random streets. You spread out from your location in all directions simultaneously — first checking every building on your street, then every building on the streets adjacent to yours, then the streets adjacent to those, and so on. The first bakery you find is guaranteed to be the nearest one, because you found it before exploring anything further away.

BFS works the same way for the water jug puzzle.

### How BFS Works on the Water Jug Puzzle

**A "state"** is a snapshot of how much water is in each jug at a given moment. For a 3-jug puzzle, a state is just three numbers — for example, `[3, 2, 3]` means jug 1 has 3L, jug 2 has 2L, jug 3 has 3L.

**Starting state:** The initial distribution, for example `[8, 0, 0]`.

**Goal state:** Any state where at least one jug holds the target amount.

**An action** is a pour operation. From any state, you can generate a list of all valid pours (you cannot pour from an empty jug, or into a full jug). Each pour produces a new state.

The BFS works like this:

```
1. Start with the initial state. Put it in a queue.
2. Mark it as "visited" so we never revisit it.
3. Take the first state off the front of the queue.
4. Generate all states reachable from it (one pour each).
5. For each new state:
   a. If we've seen it before, skip it.
   b. If it is the goal (some jug has the target), we found the solution!
   c. Otherwise, add it to the back of the queue and mark it visited.
6. Go back to step 3.
```

Because BFS explores all states exactly N steps from the start before it explores any state N+1 steps from the start, **the first solution it finds is always the shortest possible solution** — it uses the minimum number of pours.

### Why BFS Is the Right Choice Here

The water jug problem belongs to a category called **constraint satisfaction problems**. The state space (all possible combinations of water levels) is finite and relatively small for puzzles with 3–4 jugs of sizes up to 16 litres. BFS is perfect for small, finite state spaces where we want an optimal path.

An alternative would be Depth-First Search (DFS), but DFS would find *a* solution, not necessarily the *shortest* one. It might wander down a 50-step path when a 7-step path exists. BFS gives us the guarantee of optimality that we need to calculate star ratings and validate puzzles.

### Solvability — When Is a Puzzle Solvable?

For the classic fill-and-empty version (with a tap and drain), there is a mathematical theorem: a target amount T is achievable with jugs of sizes A and B if and only if T is a multiple of the Greatest Common Divisor (GCD) of A and B.

For the pour-only version (this game), that formula no longer applies directly, because the constraint is different. The game therefore uses the BFS solver itself as the solvability check: if the BFS exhausts the entire state space without finding a solution, the puzzle is unsolvable. This is correct and complete — if BFS cannot find it, it does not exist.

---

## 5. How BFS Is Actually Used in This Game

The solver (`solver.js`) is not just a background curiosity. It does active work at four different moments:

### 5a. At Startup — Validating All 20 Levels

When the game first loads, before showing the player anything, it runs the BFS solver on every single one of the 20 handcrafted levels. For each level it:
- Confirms that a solution exists
- Calculates the true optimal (minimum) number of moves
- Updates the level's `optimalMoves` field with this verified number

This means even if a level was designed with an incorrect optimal move count written down, the game always uses the mathematically correct value.

```
Levels.validateLevels()  →  runs BFS on all 20 levels at startup
```

### 5b. During Gameplay — Star Rating

Every time the player completes a level, the game compares their move count to the BFS-computed optimal:
- Player used **≤ optimal moves** → 3 stars (perfect)
- Player used **≤ 1.5× optimal moves** (rounded up) → 2 stars (good)
- Player completed the puzzle at all → 1 star (completion)

For example: if optimal is 7 moves, then ≤7 moves = 3 stars, 8–11 moves = 2 stars, 12+ moves = 1 star.

### 5c. The Hint System

When the player clicks the Hint button, the game runs BFS again — but this time starting from the player's **current** state, not the beginning. The BFS finds the shortest path from where the player is right now to the goal. It then returns the very first action on that path — the single next best move the player should make.

This is returned both as:
- A **text description** shown as a pop-up toast (e.g., "Pour from 8L jug into 5L jug")
- A **highlighted button** — the matching pour button glows so the player can see exactly which button to press

### 5d. The Random Puzzle Generator

When generating a random puzzle, the generator tries random jug combinations and random targets. For each candidate, it runs BFS to check:
1. Is the puzzle solvable at all?
2. Does it take between 3 and 20 moves to solve? (Too easy or too long is rejected)

If the candidate fails either check, a new candidate is tried. Up to 200 attempts are made before falling back to a known-good puzzle. This guarantees that every random puzzle presented to the player is solvable and has a reasonable length.

---

## 6. The Complete Game Flow — Screen by Screen

The game uses a **single HTML page** with multiple "screens" that are shown and hidden as the game state changes. There is no page reload; everything happens on one page.

### Screen 1 — Title Screen

The first thing the player sees. It has:
- The game logo: an animated water droplet (drawn in SVG — scalable vector graphics, basically shapes defined by mathematical coordinates)
- The game title "Aqua Enigma" in a decorative font (Cinzel, a font inspired by classical Roman inscriptions)
- Three buttons: **Play**, **How to Play**, **Settings**
- Floating ambient particles drifting up in the background (blue, teal, and gold dots)

### Screen 2 — Difficulty Category Selection

Clicking Play goes here. Three cards appear:
- **Easy** — Levels 1 to 7
- **Medium** — Levels 8 to 14
- **Hard** — Levels 15 to 20

Each card shows a progress bar indicating how many levels in that category the player has completed, along with the exact count (e.g., "3 / 7 Completed").

There is also a **Random Puzzle** button that bypasses the handcrafted levels entirely and generates a fresh puzzle on the spot.

### Screen 3 — Level Select Grid

After choosing a difficulty, a grid of level cards appears. Each card shows:
- The level number
- The level's name
- The jug sizes and target amount (e.g., `[8, 5, 3] → 4L`)
- The player's star rating (0, 1, 2, or 3 stars)
- A padlock icon if the level is locked (it unlocks when the previous level is completed)

Only Level 1 is unlocked at the start.

### Screen 4 — The Game Screen (Gameplay)

This is the main gameplay area. It contains:

**The header:**
- Back button (returns to level select)
- Level name and number
- The target amount displayed prominently
- A pause button

**The statistics bar:**
- Move counter (how many pours the player has made)
- Optimal move count (the BFS-computed minimum, shown for comparison)
- A live timer counting up in seconds

**The jugs display:**
- Each jug is drawn as a glass container. The water inside is animated with a wave on the surface. As the player pours, the water level smoothly rises or falls.
- Each jug shows litre markings on the side (like a measuring cup). The marking that corresponds to the target amount is highlighted in gold.
- A golden horizontal line inside each jug marks the target level visually.
- The number label on the jug (e.g., "3L") shows the current water level, and it turns gold when that jug reaches the target.

**The action buttons:**
- One button for every valid pour direction (e.g., "8L → 5L", "8L → 3L", "5L → 8L", etc.)
- For 3 jugs: 6 buttons (3×2 directions). For 4 jugs: 12 buttons.

**The toolbar (bottom):**
- **Undo** — steps back one move
- **Redo** — steps forward again
- **Hint** — shows the next optimal move
- **Restart** — resets the level to its starting state

**Keyboard shortcuts:**
- `Ctrl+Z` — Undo
- `Ctrl+Shift+Z` — Redo
- `H` — Hint
- `Escape` — Pause

### Screen 5 — Win Screen (Modal Overlay)

When any jug reaches the target amount exactly, the game detects the win and shows a celebration screen. It appears as an overlay on top of the game screen (the game screen stays visible behind it):
- A confetti explosion bursts out from the centre of the modal
- Three stars appear one by one with sound effects and animation
- The player's stats are shown: moves used, optimal moves, time taken
- Buttons: **Next Level** (or **New Random Puzzle** if on the last level) and **Level Select**

### The Pause Screen (Modal Overlay)

Pressing pause or pressing Escape shows a pause menu with options to Resume, Restart, go to Level Select, or open Settings. The timer stops while paused.

### The Settings Screen (Modal Overlay)

Accessible from the title screen, level select, and pause menu. Settings include:
- **Sound Effects** — toggle the water pour sounds and click sounds
- **Background Music** — toggle the ambient drone music
- **Show Timer** — hide the timer if the player doesn't want pressure
- **Move Limit Mode** — when enabled, imposes a maximum move limit of 2× the optimal count; exceeding it ends the attempt
- **Particles** — toggle the ambient floating particles in the background

All settings are saved automatically and remembered the next time the player opens the game.

---

## 7. Project Structure — Every File Explained

```
water-jug-game/
├── index.html          ← The single HTML page
├── css/
│   ├── style.css       ← All visual styling (colours, layouts, jug appearance)
│   ├── animations.css  ← Keyframe animations (waves, stars popping in, screen transitions)
│   └── responsive.css  ← Adjustments for different screen sizes (mobile, tablet, desktop)
└── js/
    ├── solver.js       ← The BFS algorithm
    ├── levels.js       ← The 20 level definitions + random generator
    ├── game.js         ← The core game logic (state machine, undo, timer, win detection)
    ├── renderer.js     ← Draws everything on screen
    ├── storage.js      ← Saves and loads progress from the browser
    ├── audio.js        ← Generates all sound effects in code
    ├── particles.js    ← The floating particles and confetti effects
    └── main.js         ← The startup file; connects everything together
```

### `solver.js` — The Brain

Contains the BFS algorithm. Key functions:
- `solve(capacities, target, initialState)` — finds the full optimal solution path from any starting state
- `getHint(capacities, target, currentState)` — returns just the single next best action from the current state
- `getOptimalFromState(capacities, target, currentState)` — returns how many moves remain to the optimal solution
- `describeAction(action, capacities)` — converts an action like `{type: 'pour', from: 0, to: 1}` into human-readable text like "Pour from 8L jug into 5L jug"
- `gcd(a, b)` — computes the Greatest Common Divisor (used in solvability analysis)

The BFS uses a **queue** data structure (first-in, first-out). States are encoded as comma-separated strings (e.g., `"3,2,3"`) so they can be stored in a Set and looked up instantly to avoid revisiting.

### `levels.js` — The Level Data

Contains the definitions for all 20 levels as an array of objects. Each level specifies:
- `id` — level number (1–20)
- `name` — the level's name (e.g., "First Steps")
- `jugs` — array of jug capacities (e.g., `[8, 5, 3]`)
- `initialState` — how much water starts in each jug (e.g., `[8, 0, 0]`)
- `target` — the goal amount
- `optimalMoves` — the BFS solver's count; it is recomputed and overwritten at startup anyway, so a level edited without updating it still scores correctly
- `difficulty` — "easy", "medium", or "hard"
- `description` — a short flavour text shown on the level card

Also contains `generateRandom(difficulty)` — the random puzzle generator.

### `game.js` — The Core Logic

This is the central coordinator of the game. It manages:
- **Game state machine** (which screen/phase the game is in — menu, levelSelect, playing, paused, win)
- **Jug states** (the current water level in each jug)
- **Move execution** — validates and applies pour actions
- **Undo and redo stacks** — stores the full history of states
- **Move counter** — increments on each pour
- **Timer** — counts seconds since the level started
- **Win detection** — checks after every move if any jug holds the target amount
- **Star calculation** — compares move count to optimal
- **Callbacks** — notifies the renderer when something changes so it can update the display

### `renderer.js` — What the Player Sees

Handles all visual output. It reads game state and translates it into HTML elements on screen. Key responsibilities:
- Building the jug visuals with SVG/HTML elements, water fill heights, wave animations, target lines, and litre markings
- Updating water levels smoothly with CSS transitions when a pour happens
- Dynamically generating the pour action buttons based on the jug count
- Managing which screen is visible (only one screen is visible at a time)
- Showing and hiding modal overlays (win, pause, settings, how-to-play)
- Displaying the win screen with animated stars
- Highlighting the hint button when a hint is requested

### `storage.js` — Memory

A wrapper around the browser's `localStorage` system (a built-in browser feature for storing data). It handles:
- **Progress tracking:** which levels are unlocked, which are completed, and the best star/move score for each
- **Unlocking:** when a level is completed, the next level is automatically unlocked
- **Score updating:** only saves a new score if it's better than the previous best (more stars, or same stars but fewer moves)
- **Settings persistence:** stores the player's settings preferences
- **Reset:** a function to wipe all saved data (used by the "Reset All Progress" button)

Data is stored as JSON (a text format for structured data) and parsed back into usable objects when the game loads.

### `audio.js` — Sound

All sounds in the game are synthesised live using the **Web Audio API** — a browser built-in that lets JavaScript generate audio signals in real time. There are no audio files (no .mp3, no .wav). The sounds include:

- **Pour sound** — white noise (random audio signal) filtered through a bandpass filter (which lets only a middle range of frequencies through), with the frequency sweeping up and then down over 0.8 seconds to sound like liquid flowing
- **Splash sound** — a burst of high-frequency noise that decays quickly
- **Click sound** — a short 600Hz sine wave blip lasting 80 milliseconds
- **Win chime** — four notes of a C major chord played in sequence (C5, E5, G5, C6) using sine wave oscillators
- **Star reveal sound** — a triangle wave that sweeps from 880Hz to 1320Hz
- **Hint sound** — two sine tones played slightly apart (880Hz and 1108Hz) like a gentle bell
- **Background music** — three sine wave oscillators tuned to C3, G3, and C4 (a low musical chord), each with a very slow LFO (Low-Frequency Oscillator — another oscillator that makes the pitch wobble very slightly) and a lowpass filter to soften the sound, creating a gentle ambient drone

### `particles.js` — Visual Atmosphere

Two separate particle systems:

1. **Ambient particles** — 40 small dots (blue, teal, and gold) that float upward slowly across a full-screen canvas layered behind all other content. Each particle gently pulses in opacity. They reset when they drift off-screen.

2. **Confetti** — 100 particles launched from the centre of the win modal when a level is completed. Each confetti piece has a random shape (rectangle, circle, or triangle), colour, rotation speed, and initial velocity. Gravity pulls them down. They fade out and the animation stops once all particles become invisible.

### `main.js` — The Startup and Event Wiring

The entry point. When the page loads, it:
1. Runs the level validation (BFS on all 20 levels)
2. Initialises the renderer (caches references to all the HTML elements it will need)
3. Initialises the audio (sets up the audio context)
4. Initialises the ambient particles
5. Loads saved settings and applies them to the UI
6. Wires up all button click events to their corresponding game functions
7. Sets up keyboard shortcuts
8. Connects the game logic's output events (state changes, move updates, timer ticks, win events) to the renderer's input functions
9. Shows the title screen

---

## 8. The State Machine — How the Game Knows What to Do

A **state machine** is a way of structuring a system where the system is always in exactly one of a defined list of states, and it can only move between states in defined ways.

The game has five states:

```
MENU  →  LEVEL_SELECT  →  PLAYING  →  WIN
                              ↕
                           PAUSED
```

- **MENU** — title screen is shown; no level is active
- **LEVEL_SELECT** — the difficulty/level grid is shown; no level is active
- **PLAYING** — a level is active; the timer runs; actions are allowed
- **PAUSED** — a level is active but frozen; the timer is stopped; the pause modal is shown
- **WIN** — the level is complete; the win modal is shown; no more actions are accepted

Only certain transitions are valid. For example, you cannot go directly from MENU to WIN. You must go through LEVEL_SELECT and then PLAYING first. Undo and redo only work in the PLAYING state. The timer only runs in PLAYING.

When a state transition occurs, the renderer automatically responds by showing the correct screen, hiding modals, starting or stopping the timer, and so on.

---

## 9. The Scoring System — Stars and Move Counting

The move count increments by 1 for every pour. Undo does not increment the move count — in fact it restores the previous move count. This is important: undo is a learning tool, not cheating.

At the end of a level:

```
3 stars  →  player moves ≤ BFS optimal
2 stars  →  player moves ≤ ceiling(BFS optimal × 1.5)
1 star   →  player completed the level at any move count
```

Example: Level 1 optimal = 6 moves
- 6 or fewer moves → 3 stars
- 7 to 9 moves → 2 stars (ceiling of 6 × 1.5 = 9)
- 10 or more moves → 1 star

Only the player's **best** performance is saved. If they complete a level in 2 stars and replay it for 3 stars, the new score replaces the old one. If they replay and get a worse score, the old (better) score is kept.

---

## 10. Undo and Redo — How the History Stack Works

The undo/redo system uses two stacks. A **stack** is a data structure where the most recently added item is the first one removed (like a stack of plates).

**Undo stack:** every time the player makes a move, the previous jug state and move count are pushed onto the undo stack.

**Redo stack:** when the player presses Undo, the current state is pushed onto the redo stack, and the undo stack's top entry is popped and restored.

**Making a new move** clears the redo stack (you cannot redo a move if you've taken a different path since then).

This allows completely free experimentation. A player can try a pour, see it was wrong, undo it, try a different pour, undo again, and so on — with no move count penalty. Undo is intended as part of the learning experience, not a shortcut.

---

## 11. The Hint System

When the player clicks **Hint**:

1. The game calls `Solver.getHint(capacities, target, currentState)` with the player's current jug state.
2. The BFS runs from that current state (not from the beginning of the level) and finds the optimal path to the goal.
3. It returns the **first action** on that optimal path — the single next best pour.
4. `Solver.describeAction()` converts this into readable text, e.g., "Pour from 8L jug into 5L jug".
5. The renderer shows a golden toast notification at the bottom of the screen with this text.
6. Simultaneously, the renderer scans the action buttons and adds a glowing highlight class to the button that corresponds to this exact pour. The highlight automatically fades after 3 seconds.

The hint system does **not** reduce stars. It is always available and can be used as many times as the player wants.

---

## 12. The Random Puzzle Generator

The generator (`Levels.generateRandom(difficulty)`) works as follows:

1. Based on the chosen difficulty, pick a configuration:
   - Easy: 3 jugs, sizes between 5 and 10 litres
   - Medium: 3 jugs, sizes between 7 and 15 litres
   - Hard: 3 or 4 jugs (randomly chosen), sizes between 7 and 16 litres

2. Randomly pick jug sizes, making sure no two jugs have the same size.

3. Set the initial state: all water starts in the largest jug.

4. Pick a random target amount that is:
   - Not 0 (trivially solved)
   - Not equal to any jug's capacity (trivially solved by the starting state or first pour)
   - Not equal to the total water amount (trivially solved)

5. Run BFS on this candidate puzzle.

6. Accept the puzzle only if:
   - BFS found a solution (it is solvable)
   - The solution requires between 3 and 20 moves (not too trivial, not impossibly long)

7. If the candidate is rejected, try again. Up to 200 attempts are made.

8. If no valid puzzle is found after 200 attempts (very unlikely), fall back to Level 1 (the classic 8-5-3 puzzle).

9. Assign the puzzle a random atmospheric name from a list (e.g., "Mystic Flow", "Tidal Wave", "Whirlpool").

This means the Random Puzzle button can generate thousands of unique, guaranteed-solvable puzzles.

---

## 13. How Progress Is Saved — localStorage

The browser has a built-in storage called `localStorage`. It works like a simple dictionary: you store key-value pairs, and they persist even after the tab is closed and the browser is restarted.

The game stores three things in localStorage:

**Progress** (key: `aqua_enigma_progress`):
```json
{
  "unlockedLevels": [1, 2, 3, 4],
  "completedLevels": {
    "1": { "stars": 3, "moves": 7, "time": 45 },
    "2": { "stars": 2, "moves": 9, "time": 62 }
  }
}
```

**Settings** (key: `aqua_enigma_settings`):
```json
{
  "sfx": true,
  "music": false,
  "timer": true,
  "moveLimit": false,
  "particles": true
}
```

The storage module reads and writes these as JSON strings. It handles potential failures gracefully (e.g., if the browser's storage is full or disabled in private mode, the game simply doesn't save — it doesn't crash).

---

## 14. The Visual Design — Glassmorphism and Water Animation

### Colour Theme

The game uses a dark navy colour scheme — deep blue-black backgrounds that evoke depth and water. The colour palette:
- **Background:** Deep navy (`#0a0e27`) to dark midnight blue (`#0d1333`)
- **Accent blue:** Bright cyan (`#64e8ff`) — used for highlights, borders, and glows
- **Accent gold:** Golden yellow (`#ffd700`) — used for the target indicators and stars
- **Text:** Soft white-blue (`#e8f0ff`) — easy to read against dark backgrounds

### Glassmorphism

The modals, category cards, and info panels use a design style called **glassmorphism**. This means they appear to be made of frosted glass: semi-transparent, with a subtle blur effect behind them, a thin light-coloured border, and a soft glow. This is achieved in CSS with:
- `background: rgba(...)` — a partially transparent background colour
- `backdrop-filter: blur(...)` — a blur applied to whatever is behind the element
- `border: 1px solid rgba(...)` — a thin, slightly transparent border

### Jug Rendering

Each jug is built from HTML elements styled with CSS:
- A tall rectangular container represents the glass
- An inner `div` represents the water. Its **height** property is set as a percentage (e.g., 50% height = half full). When a pour happens, the height changes, and a CSS transition smoothly animates the water rising or falling.
- A `div` layered on top of the water represents the wave. It is animated using `requestAnimationFrame` (the browser's high-frequency animation loop), moving back and forth slightly using a sine wave formula to simulate a realistic water surface.
- The water colour dynamically shifts based on fill level (deep blue when nearly empty, bright teal when full) using CSS custom properties (variables). When a jug reaches the target level, it switches to a golden glow.
- Litre markings are generated in code — one per litre, positioned at the correct percentage height inside the jug.
- A golden horizontal line inside each jug marks the target level.

### Fonts

- **Cinzel** — a serif font with classical Roman letterform proportions. Used for headings and the game title. It evokes antiquity and mystery.
- **Nunito** — a rounded, friendly sans-serif font. Used for all body text, buttons, and labels. It is highly legible.

---

## 15. Sound Without Audio Files — The Web Audio API

The Web Audio API is a browser-built-in system for generating and processing audio in real time using JavaScript. It works by creating a **graph of audio nodes** connected together, where each node performs a specific operation.

The key components used:

**Oscillator node:** Generates a pure tone at a specified frequency. The waveform can be sine (smooth), square (buzzy), triangle (midway), or sawtooth (harsh).

**Buffer source node:** Plays back raw audio data from memory. The game generates **white noise** (purely random audio samples) by filling an array with random values. White noise sounds like static. When filtered, it sounds like water.

**Biquad filter node:** Processes audio by boosting or cutting certain frequency ranges:
- **Bandpass filter** — lets only a specific range of frequencies through, and cuts everything outside that range. Filtering white noise through a bandpass filter that sweeps from 800Hz to 1200Hz and back down creates a convincing water-pouring sound.
- **Highpass filter** — cuts low frequencies, letting high ones through. Used for the splash sound.
- **Lowpass filter** — cuts high frequencies, letting low ones through. Used to soften the ambient music.

**Gain node:** Controls the volume. Can be automated over time — for example, a gain that ramps from 0 to 0.15 over 50 milliseconds creates a fade-in.

**LFO (Low-Frequency Oscillator):** An oscillator running at a very low frequency (less than 1Hz) whose output is connected to control another parameter. In the ambient music, each musical tone has its pitch controlled by an LFO oscillating at about 0.1Hz, creating a slow, gentle wobble that feels organic.

The win chime plays four notes (C5, E5, G5, C6) — the notes of a C major chord across two octaves. These are the specific frequencies 523.25Hz, 659.25Hz, 783.99Hz, and 1046.50Hz. They are played 150 milliseconds apart, creating an ascending arpeggio effect.

---

## 16. The Particle Systems — Ambient and Confetti

Both particle systems use the **Canvas API** — a browser built-in for drawing 2D graphics directly with JavaScript. A `<canvas>` element is just a rectangle of pixels that JavaScript can paint however it likes, 60 times per second if needed.

### Ambient Particles

A full-screen transparent canvas sits behind all other content. On it, 40 particles are drawn each frame:

Each particle has:
- A position (x, y)
- A velocity (slowly drifting upward with a slight horizontal drift)
- A size (1 to 4 pixels)
- A colour chosen from: light blue, teal, gold, or soft purple
- An opacity that pulses gently (sine wave formula)

Each frame, all particles move slightly, are redrawn, and if they drift off-screen they reset to the bottom.

### Confetti

When the player wins, 100 confetti particles are launched from the centre-top of the win modal. Each piece:
- Has a random initial velocity (fast outward burst, some going up and others sideways)
- Is affected by gravity (velocity increases downward over time)
- Spins at a random speed
- Is one of 8 bright colours
- Is one of 3 shapes (rectangle, circle, or triangle)
- Fades out gradually until its opacity reaches zero

The animation runs until all particles are invisible, then stops automatically.

---

## 17. All 20 Levels — Design and Difficulty Curve

### Easy Levels (1–7) — 3 jugs, introductory concepts

| # | Name | Jugs | Start | Target | Optimal |
|---|------|------|-------|--------|---------|
| 1 | First Steps | 8, 5, 3 | [8, 0, 0] | 4L | 6 moves |
| 2 | Small Sips | 7, 4, 3 | [7, 0, 0] | 2L | 4 moves |
| 3 | Half Full | 6, 5, 1 | [6, 0, 0] | 3L | 4 moves |
| 4 | Even Split | 10, 7, 3 | [10, 0, 0] | 5L | 8 moves |
| 5 | Quick Pour | 6, 4, 3 | [0, 4, 3] | 2L | 3 moves |
| 6 | Simple Share | 9, 5, 4 | [9, 0, 0] | 3L | 4 moves |
| 7 | The Basics | 8, 5, 3 | [0, 5, 3] | 4L | 6 moves |

Level 1 is the famous classic puzzle. Level 5 (3 moves) is the shortest in the game, the same floor the random generator uses, and Level 4 (8 moves) the longest of the easy tier. Levels 5 and 7 introduce an important idea: the water doesn't always start in the biggest jug, which changes the feel of the problem even with the same jug sizes as an earlier level.

### Medium Levels (8–14) — 3 jugs, longer and trickier

| # | Name | Jugs | Start | Target | Optimal |
|---|------|------|-------|--------|---------|
| 8 | Think Twice | 12, 7, 5 | [12, 0, 0] | 6L | 10 moves |
| 9 | The Long Way | 11, 7, 4 | [11, 0, 0] | 6L | 6 moves |
| 10 | Odd One Out | 10, 7, 3 | [0, 7, 3] | 5L | 8 moves |
| 11 | Deep Dive | 13, 8, 7 | [13, 0, 0] | 3L | 9 moves |
| 12 | Precision | 15, 7, 4 | [15, 0, 0] | 9L | 7 moves |
| 13 | Cascade | 9, 7, 2 | [9, 0, 0] | 8L | 7 moves |
| 14 | Mind Bender | 10, 7, 3 | [10, 0, 0] | 8L | 7 moves |

These levels use larger jugs and targets that require more creative thinking. Level 8 (10 optimal moves) is the longest of the medium tier. Level 13 introduces a tiny 2-litre jug as the measuring tool: the shortest route cascades water from the 9 through the 7 into the 2 and back again, over and over.

### Hard Levels (15–20) — 3–4 jugs, complex configurations

| # | Name | Jugs | Start | Target | Optimal |
|---|------|------|-------|--------|---------|
| 15 | Triple Threat | 12, 8, 5 | [12, 0, 0] | 11L | 7 moves |
| 16 | Grand Master | 11, 8, 7, 4 | [11, 0, 0, 0] | 9L | 7 moves |
| 17 | The Alchemist | 15, 11, 7, 4 | [15, 0, 0, 0] | 9L | 7 moves |
| 18 | Four Vessels | 16, 9, 7, 3 | [16, 0, 0, 0] | 8L | 6 moves |
| 19 | Labyrinth | 13, 12, 7, 6 | [13, 0, 0, 0] | 10L | 8 moves |
| 20 | The Final Drop | 15, 13, 11, 2 | [15, 0, 0, 0] | 14L | 11 moves |

Levels 16–20 introduce the 4-jug configuration. A fourth jug doubles the pours available from every state (twelve instead of six), so the shortest solutions stay close to the medium tier's (6 to 8 moves), but they are far harder to find: the water in a 3-jug level can only ever reach 12 to 28 different arrangements, while each 4-jug level has 170 to 263. Level 20, The Final Drop, is the longest puzzle in the game at 11 moves, through the largest space of all. The mental overhead of tracking 4 jugs simultaneously is the true challenge.

### The Difficulty Curve

The progression is deliberate:
- Easy levels teach the core mechanic and build intuition
- Medium levels introduce larger numbers and longer chains of reasoning
- Hard levels add a 4th jug, and with it a space of states about ten times larger, ending on the game's longest puzzle

---

## 18. Tech Stack — What Was Used and Why

| Technology | What It Is | How It Is Used Here |
|------------|-----------|---------------------|
| **HTML5** | The language that defines the structure of web pages | Defines every screen, modal, button, and container in the game |
| **CSS3** | The language that defines the visual appearance | Handles colours, layouts, animations, glassmorphism, responsive design |
| **JavaScript (ES6+)** | The programming language that makes web pages interactive | All game logic, the BFS algorithm, event handling, everything |
| **Web Audio API** | A browser built-in for real-time audio synthesis | Generates all sound effects and music without any audio files |
| **Canvas API** | A browser built-in for drawing 2D graphics | Renders the ambient particle system and confetti effects |
| **localStorage** | A browser built-in for storing small amounts of data persistently | Saves player progress, settings, and best scores |
| **SVG (Scalable Vector Graphics)** | A format for drawing shapes mathematically | The water droplet logo and various button icons |
| **Google Fonts** | A web font service | Loads the Cinzel and Nunito fonts from Google's servers |

**Zero external dependencies.** No JavaScript libraries (no jQuery, no React, no Three.js). No build tools (no Webpack, no npm). No backend server. The game is a folder of files that can be opened directly in any modern browser.

The entire codebase uses the **IIFE (Immediately Invoked Function Expression)** pattern for module organisation. Each JavaScript file wraps itself in a function that runs immediately and returns only the functions it wants to expose publicly. This prevents any name conflicts between files and keeps internal implementation details private.

---

## 19. Architecture Diagram

```
USER INTERACTION
       │
       ▼
  ┌─────────┐
  │ main.js │  ← Entry point. Starts up everything. Wires events to handlers.
  └────┬────┘
       │
       │ calls ─────────────────────────────────────────┐
       │                                                 │
       ▼                                                 ▼
  ┌─────────┐  onStateChange/onJugUpdate/          ┌──────────┐
  │ game.js │  onMoveUpdate/onTimerUpdate/win  ──► │renderer.j│
  │         │                                      │          │
  │ State   │                                      │ Draws    │
  │ machine │                                      │ jugs,    │
  │ Undo/   │                                      │ screens, │
  │ Redo    │                                      │ modals   │
  │ Timer   │                                      └──────────┘
  │ Win     │
  └────┬────┘
       │
       │ uses
       ├────────► solver.js   (BFS: hints, optimal, validation)
       ├────────► levels.js   (level data, random generator)
       └────────► storage.js  (read/write localStorage)

  ┌──────────┐   ┌────────────┐
  │ audio.js │   │particles.js│
  │          │   │            │
  │ Plays    │   │ Draws dots │
  │ sounds   │   │ & confetti │
  │ on any   │   │ on Canvas  │
  │ action   │   │            │
  └──────────┘   └────────────┘
```

Data flow is one-directional: `game.js` is the single source of truth for game state. The renderer never modifies game state; it only reads it. The solver never modifies anything; it only computes and returns answers. The storage module only reads and writes to localStorage when explicitly asked.

This separation means each module can be understood, tested, and modified independently.

---

## 20. Key Design Decisions

### Decision 1: Pour-only (no fill, no drain)

The classic water jug problem allows filling from a tap and emptying to a drain. This game removes both. This decision makes the puzzle harder (fewer options per state = harder to accidentally stumble onto the solution) and also more interesting from a mathematical perspective — the GCD theorem no longer applies, so each puzzle's solvability must be verified by the solver rather than checked by formula.

### Decision 2: BFS for everything

A single solver used consistently for validation, star rating, and hints ensures the game is internally consistent. There is no gap between "the hint knows a 7-move solution" and "the game says 7 moves is optimal" — they are the same computation.

### Decision 3: Undo doesn't cost moves

Punishing undo would discourage experimentation and make hints less useful. The game is designed as a puzzle game where learning through trial is central.

### Decision 4: No external libraries

Keeping the project dependency-free means:
- It works forever without worrying about library updates or deprecations
- The entire codebase is readable in one sitting
- There is no build step — open the file and play
- Every single line of code can be explained and understood by the author

### Decision 5: Procedural audio

Generating sounds in code rather than loading audio files eliminates file size, eliminates licensing concerns, and allows the sounds to be dynamically varied (for example, the pour sound could in theory be tuned to the amount of water being poured). The Web Audio API is well-supported in all modern browsers.

### Decision 6: Responsive design

The game works on mobile phones, tablets, and desktops. On smaller screens, the jug layout compresses vertically, fonts scale down, and buttons reflow. This was implemented with CSS media queries (rules that apply only when the screen is narrower than a certain width).

---

*This document covers the full scope of Aqua Enigma: the puzzle concept, the algorithm, every module, every design decision, and all 20 levels.*
