/**
 * solver.js — BFS-based optimal solver for the Water Jug Puzzle (Pour-Only)
 *
 * In this version, only POUR operations are allowed.
 * Water is conserved — no filling from a tap or emptying to a drain.
 *
 * The BFS explores all reachable states (tuples of water levels in each jug)
 * and finds the shortest path (optimal solution) to any state where
 * one jug contains the target amount.
 *
 * Actions: Pour(jug_i -> jug_j)
 */

const Solver = (() => {
  /**
   * Compute GCD of two numbers using Euclidean algorithm
   */
  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      [a, b] = [b, a % b];
    }
    return a;
  }

  /**
   * Compute GCD of an array of numbers
   */
  function gcdArray(arr) {
    return arr.reduce((acc, val) => gcd(acc, val), 0);
  }

  /**
   * Encode state as a string for use as a hash key.
   */
  function encodeState(state) {
    return state.join(',');
  }

  /**
   * Generate all valid pour moves from a given state.
   * Only pour operations — no fill or empty.
   */
  function generateMoves(state, capacities, n) {
    const moves = [];

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i === j) continue;
        if (state[i] === 0) continue;
        if (state[j] >= capacities[j]) continue;

        const newState = [...state];
        const pourAmount = Math.min(state[i], capacities[j] - state[j]);
        newState[i] -= pourAmount;
        newState[j] += pourAmount;
        moves.push({
          action: { type: 'pour', from: i, to: j },
          newState
        });
      }
    }

    return moves;
  }

  /**
   * BFS solver that finds the optimal (minimum moves) solution.
   *
   * @param {number[]} capacities - Array of jug capacities
   * @param {number} target - Target water amount
   * @param {number[]} initialState - Starting water levels in each jug
   * @returns {object|null} - { moves: number, path: [{action, state}] } or null if unsolvable
   */
  function solve(capacities, target, initialState) {
    const n = capacities.length;

    if (!initialState) {
      initialState = new Array(n).fill(0);
    }

    // Check if initial state is already a win
    if (initialState.some(level => level === target)) {
      return { moves: 0, path: [{ action: null, state: [...initialState] }] };
    }

    const visited = new Set();
    visited.add(encodeState(initialState));

    const queue = [{ state: [...initialState], path: [{ action: null, state: [...initialState] }] }];

    while (queue.length > 0) {
      const { state, path } = queue.shift();
      const nextMoves = generateMoves(state, capacities, n);

      for (const { action, newState } of nextMoves) {
        const key = encodeState(newState);
        if (visited.has(key)) continue;
        visited.add(key);

        const newPath = [...path, { action, state: [...newState] }];

        if (newState.some(level => level === target)) {
          return { moves: newPath.length - 1, path: newPath };
        }

        queue.push({ state: newState, path: newPath });
      }
    }

    return null;
  }

  /**
   * Get the next optimal move from the current state.
   * Used by the hint system.
   */
  function getHint(capacities, target, currentState) {
    const n = capacities.length;

    if (currentState.some(level => level === target)) return null;

    const visited = new Set();
    visited.add(encodeState(currentState));

    const queue = [{ state: [...currentState], firstAction: null }];

    while (queue.length > 0) {
      const { state, firstAction } = queue.shift();
      const nextMoves = generateMoves(state, capacities, n);

      for (const { action, newState } of nextMoves) {
        const key = encodeState(newState);
        if (visited.has(key)) continue;
        visited.add(key);

        const nextFirstAction = firstAction || action;

        if (newState.some(level => level === target)) {
          return nextFirstAction;
        }

        queue.push({ state: newState, firstAction: nextFirstAction });
      }
    }

    return null;
  }

  /**
   * Get the minimum number of moves from a given state to the solution.
   */
  function getOptimalFromState(capacities, target, currentState) {
    const n = capacities.length;
    if (currentState.some(level => level === target)) return 0;

    const visited = new Set();
    visited.add(encodeState(currentState));
    const queue = [{ state: [...currentState], depth: 0 }];

    while (queue.length > 0) {
      const { state, depth } = queue.shift();
      const nextMoves = generateMoves(state, capacities, state.length);

      for (const { newState } of nextMoves) {
        const key = encodeState(newState);
        if (visited.has(key)) continue;
        visited.add(key);

        if (newState.some(level => level === target)) {
          return depth + 1;
        }

        queue.push({ state: newState, depth: depth + 1 });
      }
    }

    return -1;
  }

  /**
   * Describe an action in human-readable text.
   */
  function describeAction(action, capacities) {
    if (!action) return '';
    const jugLabel = (i) => `${capacities[i]}L jug`;
    if (action.type === 'pour') {
      return `Pour from ${jugLabel(action.from)} into ${jugLabel(action.to)}`;
    }
    return '';
  }

  return {
    gcd,
    gcdArray,
    solve,
    getHint,
    getOptimalFromState,
    describeAction
  };
})();
