/**
 * storage.js — localStorage wrapper for saving game progress and settings
 */

const Storage = (() => {
  const KEYS = {
    PROGRESS: 'aqua_enigma_progress',
    SETTINGS: 'aqua_enigma_settings',
    BEST_SCORES: 'aqua_enigma_scores'
  };

  /**
   * Safely get a value from localStorage, with JSON parsing.
   */
  function get(key, fallback = null) {
    try {
      const val = localStorage.getItem(key);
      return val !== null ? JSON.parse(val) : fallback;
    } catch {
      return fallback;
    }
  }

  /**
   * Safely set a value in localStorage.
   */
  function set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // localStorage full or unavailable
    }
  }

  // ---- Progress ----

  function getProgress() {
    return get(KEYS.PROGRESS, {
      unlockedLevels: [1],
      completedLevels: {}
    });
  }

  function saveProgress(progress) {
    set(KEYS.PROGRESS, progress);
  }

  function isLevelUnlocked(levelId) {
    const progress = getProgress();
    return progress.unlockedLevels.includes(levelId);
  }

  function isLevelCompleted(levelId) {
    const progress = getProgress();
    return !!progress.completedLevels[levelId];
  }

  function completeLevel(levelId, stars, moves, time) {
    const progress = getProgress();
    const existing = progress.completedLevels[levelId];

    // Only update if new score is better
    if (!existing || stars > existing.stars ||
        (stars === existing.stars && moves < existing.moves)) {
      progress.completedLevels[levelId] = { stars, moves, time };
    }

    // Unlock next level
    const nextId = levelId + 1;
    if (nextId <= 20 && !progress.unlockedLevels.includes(nextId)) {
      progress.unlockedLevels.push(nextId);
    }

    saveProgress(progress);
  }

  function getLevelStars(levelId) {
    const progress = getProgress();
    return progress.completedLevels[levelId]?.stars || 0;
  }

  function getCompletedCount() {
    const progress = getProgress();
    return Object.keys(progress.completedLevels).length;
  }

  // ---- Settings ----

  function getSettings() {
    return get(KEYS.SETTINGS, {
      sfx: true,
      music: false,
      timer: true,
      moveLimit: false,
      particles: true
    });
  }

  function saveSettings(settings) {
    set(KEYS.SETTINGS, settings);
  }

  function getSetting(key) {
    const settings = getSettings();
    return settings[key];
  }

  function setSetting(key, value) {
    const settings = getSettings();
    settings[key] = value;
    saveSettings(settings);
  }

  // ---- Reset ----

  function resetAll() {
    localStorage.removeItem(KEYS.PROGRESS);
    localStorage.removeItem(KEYS.SETTINGS);
    localStorage.removeItem(KEYS.BEST_SCORES);
  }

  return {
    getProgress,
    saveProgress,
    isLevelUnlocked,
    isLevelCompleted,
    completeLevel,
    getLevelStars,
    getCompletedCount,
    getSettings,
    saveSettings,
    getSetting,
    setSetting,
    resetAll
  };
})();
