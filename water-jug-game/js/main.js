/**
 * main.js — Entry point and initialization
 *
 * Wires up the game state machine, renderer, audio, and particles.
 * Binds all UI event listeners.
 */

(function () {
  'use strict';

  // Wait for DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    // Validate level optimal moves using the BFS solver
    Levels.validateLevels();

    // Initialize subsystems
    Renderer.init();
    Audio.init();
    Particles.initAmbient();

    // Load settings into UI
    loadSettings();

    // Set up game callbacks
    Game.setCallbacks({
      onStateChange: handleStateChange,
      onJugUpdate: handleJugUpdate,
      onMoveUpdate: handleMoveUpdate,
      onTimerUpdate: handleTimerUpdate,
      onWin: handleWin
    });

    // Bind UI events
    bindEvents();

    // Show title screen
    Renderer.showScreen('menu');
  });

  // ===== STATE CHANGE HANDLER =====

  function handleStateChange(newState, oldState) {
    switch (newState) {
      case Game.STATES.MENU:
        Renderer.showScreen('menu');
        Renderer.hideAllModals();
        Game.stopTimer();
        break;

      case Game.STATES.LEVEL_SELECT:
        Renderer.showScreen('levelSelect');
        Renderer.hideAllModals();
        Renderer.renderCategorySelect();
        Game.stopTimer();
        break;

      case Game.STATES.PLAYING:
        Renderer.showScreen('playing');
        Renderer.hideAllModals();
        const level = Game.getCurrentLevel();
        Renderer.updateGameHeader(level);
        Renderer.renderJugs(Game.getJugStates(), level.jugs);
        Renderer.renderActionButtons(level.jugs);
        // Start music if enabled
        if (Storage.getSetting('music')) {
          Audio.startMusic();
        }
        break;

      case Game.STATES.PAUSED:
        Renderer.showModal('pause');
        break;

      case Game.STATES.WIN:
        // Win modal shown by onWin callback
        break;
    }
  }

  function handleJugUpdate(jugStates, capacities, action) {
    Renderer.updateJugs(jugStates, capacities, action);
  }

  function handleMoveUpdate(moves, optimal) {
    Renderer.updateMoveCount(moves, optimal);
  }

  function handleTimerUpdate(seconds) {
    Renderer.updateTimer(seconds);
  }

  function handleWin(data) {
    Audio.playWin();
    Renderer.showWinScreen(data);
  }

  // ===== EVENT BINDING =====

  function bindEvents() {
    // Title screen buttons
    document.getElementById('btn-play').addEventListener('click', () => {
      Audio.playClick();
      Game.setState(Game.STATES.LEVEL_SELECT);
    });

    document.getElementById('btn-how-to-play').addEventListener('click', () => {
      Audio.playClick();
      Renderer.showModal('howto');
    });

    document.getElementById('btn-settings-title').addEventListener('click', () => {
      Audio.playClick();
      Renderer.showModal('settings');
    });

    // Level select buttons
    document.getElementById('btn-back-from-levels').addEventListener('click', () => {
      Audio.playClick();
      // If viewing levels within a category, go back to categories
      // If viewing categories, go back to title screen
      if (!Renderer.goBackToCategories()) {
        Game.setState(Game.STATES.MENU);
      }
    });

    document.getElementById('btn-settings-levels').addEventListener('click', () => {
      Audio.playClick();
      Renderer.showModal('settings');
    });

    // Random puzzle
    document.getElementById('btn-random-puzzle').addEventListener('click', () => {
      Audio.playClick();
      const difficulties = ['easy', 'medium', 'hard'];
      const diff = difficulties[Math.floor(Math.random() * difficulties.length)];
      const puzzle = Levels.generateRandom(diff);
      Game.startLevel(puzzle);
    });

    // Game screen buttons
    document.getElementById('btn-back-levels').addEventListener('click', () => {
      Audio.playClick();
      Game.stopTimer();
      Game.setState(Game.STATES.LEVEL_SELECT);
    });

    document.getElementById('btn-pause').addEventListener('click', () => {
      Audio.playClick();
      Game.pause();
    });

    // Toolbar buttons
    document.getElementById('btn-undo').addEventListener('click', () => {
      if (Game.undo()) Audio.playClick();
    });

    document.getElementById('btn-redo').addEventListener('click', () => {
      if (Game.redo()) Audio.playClick();
    });

    document.getElementById('btn-hint').addEventListener('click', () => {
      Audio.playHint();
      const hintText = Game.getHint();
      const hintAction = Game.getHintAction();
      if (hintText) {
        Renderer.showHintToast(hintText);
        Renderer.highlightHintAction(hintAction);
      } else {
        Renderer.showHintToast("You've already reached the target!");
      }
    });

    document.getElementById('btn-restart').addEventListener('click', () => {
      Audio.playClick();
      Game.restartLevel();
    });

    // Pause modal buttons
    document.getElementById('btn-resume').addEventListener('click', () => {
      Audio.playClick();
      Game.resume();
    });

    document.getElementById('btn-pause-restart').addEventListener('click', () => {
      Audio.playClick();
      Renderer.hideModal('pause');
      Game.restartLevel();
    });

    document.getElementById('btn-pause-levels').addEventListener('click', () => {
      Audio.playClick();
      Renderer.hideModal('pause');
      Game.stopTimer();
      Game.setState(Game.STATES.LEVEL_SELECT);
    });

    document.getElementById('btn-pause-settings').addEventListener('click', () => {
      Audio.playClick();
      Renderer.hideModal('pause');
      Renderer.showModal('settings');
    });

    // Win modal buttons
    document.getElementById('btn-win-levels').addEventListener('click', () => {
      Audio.playClick();
      Renderer.hideModal('win');
      Game.setState(Game.STATES.LEVEL_SELECT);
    });

    document.getElementById('btn-win-next').addEventListener('click', () => {
      Audio.playClick();
      Renderer.hideModal('win');
      const current = Game.getCurrentLevel();
      if (current.id === 'random' || current.id >= 20) {
        // Generate new random puzzle
        const puzzle = Levels.generateRandom('medium');
        Game.startLevel(puzzle);
      } else {
        const nextLevel = Levels.getLevel(current.id + 1);
        if (nextLevel) {
          Game.startLevel(nextLevel);
        } else {
          Game.setState(Game.STATES.LEVEL_SELECT);
        }
      }
    });

    // Settings modal
    document.getElementById('btn-settings-close').addEventListener('click', () => {
      Audio.playClick();
      Renderer.hideModal('settings');
      // If game was paused, go back to pause modal
      if (Game.getState() === Game.STATES.PAUSED) {
        Renderer.showModal('pause');
      }
    });

    // Settings toggles
    document.getElementById('setting-sfx').addEventListener('change', (e) => {
      Storage.setSetting('sfx', e.target.checked);
    });

    document.getElementById('setting-music').addEventListener('change', (e) => {
      Storage.setSetting('music', e.target.checked);
      Audio.toggleMusic(e.target.checked);
    });

    document.getElementById('setting-timer').addEventListener('change', (e) => {
      Storage.setSetting('timer', e.target.checked);
      document.getElementById('timer-display').parentElement.style.display = e.target.checked ? '' : 'none';
    });

    document.getElementById('setting-movelimit').addEventListener('change', (e) => {
      Storage.setSetting('moveLimit', e.target.checked);
    });

    document.getElementById('setting-particles').addEventListener('change', (e) => {
      Storage.setSetting('particles', e.target.checked);
      Particles.setAmbientEnabled(e.target.checked);
    });

    // Reset progress
    document.getElementById('btn-reset-progress').addEventListener('click', () => {
      if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
        Storage.resetAll();
        loadSettings();
        Renderer.renderCategorySelect();
        Audio.playClick();
      }
    });

    // How to play modal
    document.getElementById('btn-howto-close').addEventListener('click', () => {
      Audio.playClick();
      Renderer.hideModal('howto');
    });

    // Close modals by clicking overlay
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          Audio.playClick();
          overlay.classList.remove('active');
          // Resume if was paused
          if (Game.getState() === Game.STATES.PAUSED) {
            Game.resume();
          }
        }
      });
    });

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (Game.getState() === Game.STATES.PLAYING) {
        if (e.key === 'z' && (e.ctrlKey || e.metaKey)) {
          e.preventDefault();
          if (e.shiftKey) {
            if (Game.redo()) Audio.playClick();
          } else {
            if (Game.undo()) Audio.playClick();
          }
        }
        if (e.key === 'Escape') {
          Game.pause();
        }
        if (e.key === 'h' || e.key === 'H') {
          const hintText = Game.getHint();
          const hintAction = Game.getHintAction();
          if (hintText) {
            Audio.playHint();
            Renderer.showHintToast(hintText);
            Renderer.highlightHintAction(hintAction);
          }
        }
      } else if (Game.getState() === Game.STATES.PAUSED) {
        if (e.key === 'Escape') {
          Game.resume();
        }
      }
    });
  }

  // ===== SETTINGS LOAD =====

  function loadSettings() {
    const settings = Storage.getSettings();
    document.getElementById('setting-sfx').checked = settings.sfx !== false;
    document.getElementById('setting-music').checked = settings.music === true;
    document.getElementById('setting-timer').checked = settings.timer !== false;
    document.getElementById('setting-movelimit').checked = settings.moveLimit === true;
    document.getElementById('setting-particles').checked = settings.particles !== false;
    Particles.setAmbientEnabled(settings.particles !== false);
  }

})();
