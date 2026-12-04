/**
 * levels.js — Level definitions and random puzzle generator
 *
 * Contains 20 handcrafted pour-only levels with progressive difficulty.
 * Each level has an initial water configuration — no filling or draining.
 * Players can only pour water between jugs.
 *
 * Categories: Easy (1-7), Medium (8-14), Hard (15-20)
 */

const Levels = (() => {
  /**
   * 20 handcrafted pour-only levels, arranged by difficulty.
   * optimalMoves is the BFS solver's count; it is recalculated at startup anyway,
   * so a level edited without updating it still scores correctly.
   *
   * initialState: starting water amounts in each jug
   * Total water is conserved throughout the puzzle.
   */
  const levels = [
    // ===== EASY (Levels 1-7): 3 jugs, simpler targets =====
    {
      id: 1,
      name: "First Steps",
      jugs: [8, 5, 3],
      initialState: [8, 0, 0],
      target: 4,
      optimalMoves: 6,
      difficulty: "easy",
      description: "The classic water puzzle. Measure exactly 4 liters."
    },
    {
      id: 2,
      name: "Small Sips",
      jugs: [7, 4, 3],
      initialState: [7, 0, 0],
      target: 2,
      optimalMoves: 4,
      difficulty: "easy",
      description: "A small amount, but tricky to measure."
    },
    {
      id: 3,
      name: "Half Full",
      jugs: [6, 5, 1],
      initialState: [6, 0, 0],
      target: 3,
      optimalMoves: 4,
      difficulty: "easy",
      description: "Split it right down the middle."
    },
    {
      id: 4,
      name: "Even Split",
      jugs: [10, 7, 3],
      initialState: [10, 0, 0],
      target: 5,
      optimalMoves: 8,
      difficulty: "easy",
      description: "Half of ten, the hard way."
    },
    {
      id: 5,
      name: "Quick Pour",
      jugs: [6, 4, 3],
      initialState: [0, 4, 3],
      target: 2,
      optimalMoves: 3,
      difficulty: "easy",
      description: "Water is already in the smaller jugs."
    },
    {
      id: 6,
      name: "Simple Share",
      jugs: [9, 5, 4],
      initialState: [9, 0, 0],
      target: 3,
      optimalMoves: 4,
      difficulty: "easy",
      description: "One third of nine, measured precisely."
    },
    {
      id: 7,
      name: "The Basics",
      jugs: [8, 5, 3],
      initialState: [0, 5, 3],
      target: 4,
      optimalMoves: 6,
      difficulty: "easy",
      description: "Same jugs, different starting point."
    },

    // ===== MEDIUM (Levels 8-14): 3 jugs, trickier targets =====
    {
      id: 8,
      name: "Think Twice",
      jugs: [12, 7, 5],
      initialState: [12, 0, 0],
      target: 6,
      optimalMoves: 10,
      difficulty: "medium",
      description: "This one requires more thought."
    },
    {
      id: 9,
      name: "The Long Way",
      jugs: [11, 7, 4],
      initialState: [11, 0, 0],
      target: 6,
      optimalMoves: 6,
      difficulty: "medium",
      description: "A longer path to the answer."
    },
    {
      id: 10,
      name: "Odd One Out",
      jugs: [10, 7, 3],
      initialState: [0, 7, 3],
      target: 5,
      optimalMoves: 8,
      difficulty: "medium",
      description: "Water starts in the smaller jugs."
    },
    {
      id: 11,
      name: "Deep Dive",
      jugs: [13, 8, 7],
      initialState: [13, 0, 0],
      target: 3,
      optimalMoves: 9,
      difficulty: "medium",
      description: "Big jugs, precise target."
    },
    {
      id: 12,
      name: "Precision",
      jugs: [15, 7, 4],
      initialState: [15, 0, 0],
      target: 9,
      optimalMoves: 7,
      difficulty: "medium",
      description: "Precision pouring required."
    },
    {
      id: 13,
      name: "Cascade",
      jugs: [9, 7, 2],
      initialState: [9, 0, 0],
      target: 8,
      optimalMoves: 7,
      difficulty: "medium",
      description: "The tiny jug is key."
    },
    {
      id: 14,
      name: "Mind Bender",
      jugs: [10, 7, 3],
      initialState: [10, 0, 0],
      target: 8,
      optimalMoves: 7,
      difficulty: "medium",
      description: "Think several steps ahead."
    },

    // ===== HARD (Levels 15-20): 3-4 jugs, complex targets =====
    {
      id: 15,
      name: "Triple Threat",
      jugs: [12, 8, 5],
      initialState: [12, 0, 0],
      target: 11,
      optimalMoves: 7,
      difficulty: "hard",
      description: "Three jugs, one tough target."
    },
    {
      id: 16,
      name: "Grand Master",
      jugs: [11, 8, 7, 4],
      initialState: [11, 0, 0, 0],
      target: 9,
      optimalMoves: 7,
      difficulty: "hard",
      description: "Four vessels, master them all."
    },
    {
      id: 17,
      name: "The Alchemist",
      jugs: [15, 11, 7, 4],
      initialState: [15, 0, 0, 0],
      target: 9,
      optimalMoves: 7,
      difficulty: "hard",
      description: "Transmute water with precision."
    },
    {
      id: 18,
      name: "Four Vessels",
      jugs: [16, 9, 7, 3],
      initialState: [16, 0, 0, 0],
      target: 8,
      optimalMoves: 6,
      difficulty: "hard",
      description: "Coordinate four jugs at once."
    },
    {
      id: 19,
      name: "Labyrinth",
      jugs: [13, 12, 7, 6],
      initialState: [13, 0, 0, 0],
      target: 10,
      optimalMoves: 8,
      difficulty: "hard",
      description: "Navigate the maze of pours."
    },
    {
      id: 20,
      name: "The Final Drop",
      jugs: [15, 13, 11, 2],
      initialState: [15, 0, 0, 0],
      target: 14,
      optimalMoves: 11,
      difficulty: "hard",
      description: "The ultimate challenge awaits."
    }
  ];

  /**
   * Recalculate optimal moves for all levels using BFS solver.
   * Called once at startup to ensure accuracy.
   */
  function validateLevels() {
    for (const level of levels) {
      const result = Solver.solve(level.jugs, level.target, level.initialState);
      if (result) {
        level.optimalMoves = result.moves;
      } else {
        console.warn(`Level ${level.id} "${level.name}" is NOT solvable with pour-only!`);
      }
    }
  }

  /**
   * Generate a random pour-only puzzle that is guaranteed solvable.
   *
   * @param {string} difficulty - 'easy'|'medium'|'hard'
   * @returns {object} - A level-like object
   */
  function generateRandom(difficulty = 'medium') {
    const configs = {
      easy:   { jugCount: 3, minCap: 5, maxCap: 10 },
      medium: { jugCount: 3, minCap: 7, maxCap: 15 },
      hard:   { jugCount: 3 + Math.floor(Math.random() * 2), minCap: 7, maxCap: 16 }
    };

    const config = configs[difficulty] || configs.medium;
    let jugs, target, result, initialState;
    let attempts = 0;

    do {
      attempts++;
      jugs = [];
      const usedCaps = new Set();
      for (let i = 0; i < config.jugCount; i++) {
        let cap;
        do {
          cap = config.minCap + Math.floor(Math.random() * (config.maxCap - config.minCap + 1));
        } while (usedCaps.has(cap));
        usedCaps.add(cap);
        jugs.push(cap);
      }
      jugs.sort((a, b) => a - b);

      const maxCap = Math.max(...jugs);

      // All water starts in the largest jug
      initialState = new Array(jugs.length).fill(0);
      initialState[jugs.length - 1] = maxCap;

      // Pick a target that is not 0, not maxCap, not equal to any capacity
      const possibleTargets = [];
      for (let t = 1; t < maxCap; t++) {
        if (!jugs.includes(t)) {
          possibleTargets.push(t);
        }
      }
      if (possibleTargets.length === 0) continue;

      target = possibleTargets[Math.floor(Math.random() * possibleTargets.length)];
      result = Solver.solve(jugs, target, initialState);
    } while ((!result || result.moves < 3 || result.moves > 20) && attempts < 200);

    if (!result || result.moves < 3 || result.moves > 20) {
      // Fallback to a known good puzzle (also when the last draw was out of range)
      return {
        id: 'random',
        name: 'Random Puzzle',
        jugs: [8, 5, 3],
        initialState: [8, 0, 0],
        target: 4,
        optimalMoves: 6,
        difficulty: difficulty,
        description: 'A randomly generated puzzle.',
        isRandom: true
      };
    }

    const names = [
      'Mystic Flow', 'Aqua Riddle', 'Crystal Stream', 'Ocean Depths',
      'Tidal Wave', 'Moon Pool', 'Rain Dance', 'Misty Falls',
      'Frost Melt', 'Deep Current', 'Whirlpool', 'Spring Tide'
    ];

    return {
      id: 'random',
      name: names[Math.floor(Math.random() * names.length)],
      jugs: jugs,
      initialState: initialState,
      target: target,
      optimalMoves: result.moves,
      difficulty: difficulty,
      description: `Jugs: [${jugs.join(', ')}]L — Start: ${initialState.reduce((a, b) => a + b, 0)}L — Target: ${target}L`,
      isRandom: true
    };
  }

  /**
   * Get a level by its ID.
   */
  function getLevel(id) {
    if (id === 'random') return null;
    return levels.find(l => l.id === id) || null;
  }

  /**
   * Get all levels.
   */
  function getAllLevels() {
    return levels;
  }

  /**
   * Get levels filtered by difficulty.
   */
  function getLevelsByDifficulty(difficulty) {
    if (difficulty === 'all') return levels;
    return levels.filter(l => l.difficulty === difficulty);
  }

  return {
    validateLevels,
    generateRandom,
    getLevel,
    getAllLevels,
    getLevelsByDifficulty
  };
})();
