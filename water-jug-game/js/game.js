/**
 * game.js — Core game logic and state machine
 *
 * Game states: menu → levelSelect → playing → paused → win
 *
 * Manages:
 * - Jug state (water levels)
 * - Move history (undo/redo)
 * - Win detection
 * - Timer
 * - Star rating calculation
 */

const Game = (() => {
  // Game state machine
  const STATES = {
    MENU: 'menu',
    LEVEL_SELECT: 'levelSelect',
    PLAYING: 'playing',
    PAUSED: 'paused',
    WIN: 'win'
  };

  let state = STATES.MENU;

  // Current level data
  let currentLevel = null;

  // Current jug states: array of current water amounts
  let jugStates = [];

  // Move history for undo/redo
  let undoStack = [];
  let redoStack = [];

  // Move counter
  let moveCount = 0;

  // Timer
  let timerInterval = null;
  let timerSeconds = 0;
  let timerRunning = false;

  // Callbacks for rendering
  let onStateChange = null;
  let onJugUpdate = null;
  let onMoveUpdate = null;
  let onTimerUpdate = null;
  let onWin = null;

  /**
   * Set callbacks for the renderer to listen to game events.
   */
  function setCallbacks(callbacks) {
    onStateChange = callbacks.onStateChange || null;
    onJugUpdate = callbacks.onJugUpdate || null;
    onMoveUpdate = callbacks.onMoveUpdate || null;
    onTimerUpdate = callbacks.onTimerUpdate || null;
    onWin = callbacks.onWin || null;
  }

  /**
   * Transition to a new game state.
   */
  function setState(newState) {
    const oldState = state;
    state = newState;
    if (onStateChange) onStateChange(newState, oldState);
  }

  function getState() {
    return state;
  }

  /**
   * Start a level.
   */
  function startLevel(level) {
    currentLevel = level;
    // Use initial state from level definition (pour-only: water is pre-distributed)
    jugStates = level.initialState ? [...level.initialState] : new Array(level.jugs.length).fill(0);
    undoStack = [];
    redoStack = [];
    moveCount = 0;
    timerSeconds = 0;

    setState(STATES.PLAYING);

    if (onJugUpdate) onJugUpdate(jugStates, level.jugs, null);
    if (onMoveUpdate) onMoveUpdate(moveCount, level.optimalMoves);

    startTimer();
  }

  /**
   * Restart the current level.
   */
  function restartLevel() {
    if (!currentLevel) return;
    startLevel(currentLevel);
  }

  /**
   * Get current level data.
   */
  function getCurrentLevel() {
    return currentLevel;
  }

  /**
   * Get current jug states.
   */
  function getJugStates() {
    return [...jugStates];
  }

  // ===== ACTIONS =====

  /**
   * Execute an action and record it for undo.
   */
  function executeAction(action) {
    if (state !== STATES.PLAYING) return false;

    const prevState = [...jugStates];

    switch (action.type) {
      case 'pour': {
        const from = action.from;
        const to = action.to;
        if (jugStates[from] <= 0) return false;
        if (jugStates[to] >= currentLevel.jugs[to]) return false;
        const pourAmount = Math.min(jugStates[from], currentLevel.jugs[to] - jugStates[to]);
        if (pourAmount <= 0) return false;
        jugStates[from] -= pourAmount;
        jugStates[to] += pourAmount;
        break;
      }

      default:
        return false;
    }

    // Record for undo
    undoStack.push({ action, prevState, prevMoveCount: moveCount });
    redoStack = []; // Clear redo on new action
    moveCount++;

    if (onJugUpdate) onJugUpdate([...jugStates], currentLevel.jugs, action);
    if (onMoveUpdate) onMoveUpdate(moveCount, currentLevel.optimalMoves);

    // Check win
    if (checkWin()) {
      handleWin();
    }

    return true;
  }

  /**
   * Pour from one jug to another (the only allowed action).
   */
  function pourJug(fromIndex, toIndex) {
    return executeAction({ type: 'pour', from: fromIndex, to: toIndex });
  }

  // ===== UNDO / REDO =====

  function undo() {
    if (undoStack.length === 0 || state !== STATES.PLAYING) return false;

    const entry = undoStack.pop();
    redoStack.push({
      action: entry.action,
      stateAfter: [...jugStates],
      moveCountAfter: moveCount
    });

    jugStates = [...entry.prevState];
    moveCount = entry.prevMoveCount;

    if (onJugUpdate) onJugUpdate([...jugStates], currentLevel.jugs, null);
    if (onMoveUpdate) onMoveUpdate(moveCount, currentLevel.optimalMoves);
    return true;
  }

  function redo() {
    if (redoStack.length === 0 || state !== STATES.PLAYING) return false;

    const entry = redoStack.pop();
    undoStack.push({
      action: entry.action,
      prevState: [...jugStates],
      prevMoveCount: moveCount
    });

    jugStates = [...entry.stateAfter];
    moveCount = entry.moveCountAfter;

    if (onJugUpdate) onJugUpdate([...jugStates], currentLevel.jugs, entry.action);
    if (onMoveUpdate) onMoveUpdate(moveCount, currentLevel.optimalMoves);

    // Check win again
    if (checkWin()) {
      handleWin();
    }

    return true;
  }

  function canUndo() {
    return undoStack.length > 0;
  }

  function canRedo() {
    return redoStack.length > 0;
  }

  // ===== WIN DETECTION =====

  function checkWin() {
    if (!currentLevel) return false;
    return jugStates.some(level => level === currentLevel.target);
  }

  function handleWin() {
    stopTimer();
    const stars = calculateStars();
    setState(STATES.WIN);

    // Save progress
    if (currentLevel.id !== 'random') {
      Storage.completeLevel(currentLevel.id, stars, moveCount, timerSeconds);
    }

    if (onWin) {
      onWin({
        stars,
        moves: moveCount,
        optimal: currentLevel.optimalMoves,
        time: timerSeconds,
        levelId: currentLevel.id
      });
    }
  }

  /**
   * Calculate star rating:
   * 3 stars: moves <= optimal
   * 2 stars: moves <= optimal * 1.5
   * 1 star:  completed (any move count)
   */
  function calculateStars() {
    if (!currentLevel) return 1;
    const optimal = currentLevel.optimalMoves;
    if (moveCount <= optimal) return 3;
    if (moveCount <= Math.ceil(optimal * 1.5)) return 2;
    return 1;
  }

  // ===== TIMER =====

  function startTimer() {
    stopTimer();
    timerRunning = true;
    timerInterval = setInterval(() => {
      if (timerRunning) {
        timerSeconds++;
        if (onTimerUpdate) onTimerUpdate(timerSeconds);
      }
    }, 1000);
  }

  function stopTimer() {
    timerRunning = false;
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function pauseTimer() {
    timerRunning = false;
  }

  function resumeTimer() {
    timerRunning = true;
  }

  function getTimerSeconds() {
    return timerSeconds;
  }

  function formatTime(seconds) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  // ===== HINT =====

  function getHint() {
    if (!currentLevel || state !== STATES.PLAYING) return null;
    const hint = Solver.getHint(currentLevel.jugs, currentLevel.target, jugStates);
    if (hint) {
      return Solver.describeAction(hint, currentLevel.jugs);
    }
    return null;
  }

  /**
   * Get the raw hint action object (for highlighting in the UI).
   */
  function getHintAction() {
    if (!currentLevel || state !== STATES.PLAYING) return null;
    return Solver.getHint(currentLevel.jugs, currentLevel.target, jugStates);
  }

  // ===== PAUSE =====

  function pause() {
    if (state !== STATES.PLAYING) return;
    pauseTimer();
    setState(STATES.PAUSED);
  }

  function resume() {
    if (state !== STATES.PAUSED) return;
    resumeTimer();
    setState(STATES.PLAYING);
  }

  // ===== MOVE LIMIT =====

  function getMoveLimit() {
    if (!currentLevel || !Storage.getSetting('moveLimit')) return null;
    return Math.ceil(currentLevel.optimalMoves * 2);
  }

  function isOverMoveLimit() {
    const limit = getMoveLimit();
    if (limit === null) return false;
    return moveCount >= limit;
  }

  return {
    STATES,
    setCallbacks,
    setState,
    getState,
    startLevel,
    restartLevel,
    getCurrentLevel,
    getJugStates,
    pourJug,
    undo,
    redo,
    canUndo,
    canRedo,
    pause,
    resume,
    getHint,
    getHintAction,
    getMoveLimit,
    isOverMoveLimit,
    getTimerSeconds,
    formatTime,
    stopTimer,
    moveCount: () => moveCount
  };
})();
