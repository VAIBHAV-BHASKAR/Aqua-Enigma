/**
 * renderer.js — DOM rendering, jug visualization, and animations
 *
 * Handles:
 * - Building jug SVG elements with water fill, wave animation, markings
 * - Animating water level changes
 * - Pour/fill/empty visual effects
 * - Action button generation
 * - Level select grid rendering
 * - UI state transitions between screens
 */

const Renderer = (() => {
  // DOM references (cached on init)
  let jugsContainer, actionRowPour;
  let moveCountEl, optimalCountEl, timerEl, moveLimitEl, gameLevelName, gameTarget;
  let levelsGrid, progressBar, progressText;
  let categoryView, levelsView, categoryCards, levelsScreenTitle;
  let screens = {};
  let modals = {};

  // Animation state
  let waterAnimFrame = null;
  let waveOffset = 0;

  // Track which sub-view is active in level select
  let currentCategoryView = true; // true = showing categories, false = showing levels

  function init() {
    jugsContainer = document.getElementById('jugs-container');
    actionRowPour = document.getElementById('action-row-pour');
    moveCountEl = document.getElementById('move-count');
    optimalCountEl = document.getElementById('optimal-count');
    timerEl = document.getElementById('timer-display');
    moveLimitEl = document.getElementById('move-limit');
    gameLevelName = document.getElementById('game-level-name');
    gameTarget = document.getElementById('game-target');
    levelsGrid = document.getElementById('levels-grid');
    progressBar = document.getElementById('overall-progress');
    progressText = document.getElementById('progress-text');
    categoryView = document.getElementById('category-view');
    levelsView = document.getElementById('levels-view');
    categoryCards = document.getElementById('category-cards');
    levelsScreenTitle = document.getElementById('levels-screen-title');

    screens = {
      menu: document.getElementById('screen-title'),
      levelSelect: document.getElementById('screen-levels'),
      playing: document.getElementById('screen-game'),
    };

    modals = {
      win: document.getElementById('modal-win'),
      pause: document.getElementById('modal-pause'),
      settings: document.getElementById('modal-settings'),
      howto: document.getElementById('modal-howto')
    };
  }

  // ===== SCREEN MANAGEMENT =====

  function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    if (screens[name]) {
      screens[name].classList.add('active');
    }
  }

  function showModal(name) {
    if (modals[name]) {
      modals[name].classList.add('active');
      // Trigger reflow for animation
      modals[name].offsetHeight;
    }
  }

  function hideModal(name) {
    if (modals[name]) {
      modals[name].classList.remove('active');
    }
  }

  function hideAllModals() {
    Object.values(modals).forEach(m => m.classList.remove('active'));
  }

  // ===== LEVEL SELECT =====

  /**
   * Show the category selection view (Easy / Medium / Hard).
   */
  function renderCategorySelect() {
    currentCategoryView = true;
    categoryView.style.display = '';
    levelsView.style.display = 'none';
    levelsScreenTitle.textContent = 'Select Difficulty';

    const categories = [
      { key: 'easy', name: 'Easy', desc: '3 jug puzzles', levelRange: '1 - 7' },
      { key: 'medium', name: 'Medium', desc: 'Bigger challenges', levelRange: '8 - 14' },
      { key: 'hard', name: 'Hard', desc: '3-4 jug puzzles', levelRange: '15 - 20' }
    ];

    categoryCards.innerHTML = '';

    categories.forEach(cat => {
      const levels = Levels.getLevelsByDifficulty(cat.key);
      const completed = levels.filter(l => Storage.isLevelCompleted(l.id)).length;

      const card = document.createElement('button');
      card.className = `category-card category-${cat.key}`;
      card.dataset.difficulty = cat.key;

      card.innerHTML = `
        <h3 class="category-name">${cat.name}</h3>
        <p class="category-desc">${cat.desc}</p>
        <p class="category-level-range">Levels ${cat.levelRange}</p>
        <div class="category-progress-bar-container">
          <div class="category-progress-bar" style="width: ${(completed / levels.length) * 100}%"></div>
        </div>
        <span class="category-progress-text">${completed} / ${levels.length} Completed</span>
      `;

      card.addEventListener('click', () => {
        Audio.playClick();
        renderLevelSelect(cat.key);
      });

      categoryCards.appendChild(card);
    });

    // Update overall progress
    updateOverallProgress();
  }

  /**
   * Show the levels grid for a specific difficulty category.
   */
  function renderLevelSelect(filter) {
    currentCategoryView = false;
    categoryView.style.display = 'none';
    levelsView.style.display = '';

    const diffLabel = filter.charAt(0).toUpperCase() + filter.slice(1);
    levelsScreenTitle.textContent = `${diffLabel} Levels`;

    const levels = Levels.getLevelsByDifficulty(filter);
    levelsGrid.innerHTML = '';

    levels.forEach(level => {
      const isUnlocked = Storage.isLevelUnlocked(level.id);
      const stars = Storage.getLevelStars(level.id);

      const card = document.createElement('button');
      card.className = `level-card ${isUnlocked ? '' : 'locked'} ${stars > 0 ? 'completed' : ''} difficulty-${level.difficulty}`;
      card.disabled = !isUnlocked;
      card.dataset.levelId = level.id;

      card.innerHTML = `
        <div class="level-card-number">${level.id}</div>
        <div class="level-card-name">${level.name}</div>
        <div class="level-card-info">[${level.jugs.join(', ')}] → ${level.target}L</div>
        <div class="level-card-stars">
          ${[1, 2, 3].map(s => `<span class="star ${s <= stars ? 'earned' : ''}">\u2605</span>`).join('')}
        </div>
        ${!isUnlocked ? '<div class="level-card-lock"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg></div>' : ''}
        <div class="level-card-difficulty">${level.difficulty}</div>
      `;

      if (isUnlocked) {
        card.addEventListener('click', () => {
          Audio.playClick();
          Game.startLevel(level);
        });
      }

      levelsGrid.appendChild(card);
    });

    updateOverallProgress();
  }

  function updateOverallProgress() {
    const total = Levels.getAllLevels().length;
    const completed = Storage.getCompletedCount();
    const pct = (completed / total) * 100;
    progressBar.style.width = pct + '%';
    progressText.textContent = `${completed} / ${total} Completed`;
  }

  /**
   * Navigate back from levels view to category view.
   * Returns true if it went back to categories, false if already at categories.
   */
  function goBackToCategories() {
    if (!currentCategoryView) {
      renderCategorySelect();
      return true;
    }
    return false;
  }

  function isInCategoryView() {
    return currentCategoryView;
  }

  // ===== JUG RENDERING =====

  /**
   * Build the jug elements for the current level.
   */
  function renderJugs(jugStates, capacities) {
    jugsContainer.innerHTML = '';
    const jugCount = capacities.length;

    capacities.forEach((capacity, index) => {
      const jugEl = document.createElement('div');
      jugEl.className = 'jug';
      jugEl.dataset.index = index;

      const fillPercent = (jugStates[index] / capacity) * 100;
      const targetPercent = (Game.getCurrentLevel().target / capacity) * 100;
      const isTarget = jugStates[index] === Game.getCurrentLevel().target;

      // Generate liter markings
      let markings = '';
      for (let l = 1; l <= capacity; l++) {
        const markPct = (l / capacity) * 100;
        const isTargetMark = l === Game.getCurrentLevel().target;
        markings += `<div class="jug-marking" style="bottom: ${markPct}%">
          <span class="jug-marking-line ${isTargetMark ? 'target-mark' : ''}"></span>
          <span class="jug-marking-label ${isTargetMark ? 'target-mark' : ''}">${l}</span>
        </div>`;
      }

      jugEl.innerHTML = `
        <div class="jug-label">${capacity}L</div>
        <div class="jug-body" data-index="${index}">
          <div class="jug-glass">
            <div class="jug-water" data-index="${index}" style="height: ${fillPercent}%">
              <div class="jug-wave"></div>
              <div class="jug-water-inner"></div>
            </div>
            <div class="jug-target-line" style="bottom: ${targetPercent}%"></div>
            <div class="jug-markings">${markings}</div>
            <div class="jug-reflection"></div>
            <div class="jug-highlight"></div>
          </div>
          <div class="jug-amount ${isTarget ? 'target-reached' : ''}">${jugStates[index]}L</div>
        </div>
      `;

      jugsContainer.appendChild(jugEl);
    });

    startWaveAnimation();
  }

  /**
   * Update water levels with smooth animation.
   */
  function updateJugs(jugStates, capacities, action) {
    capacities.forEach((capacity, index) => {
      const waterEl = jugsContainer.querySelector(`.jug-water[data-index="${index}"]`);
      const amountEl = jugsContainer.querySelectorAll('.jug-amount')[index];
      if (!waterEl || !amountEl) return;

      const fillPercent = (jugStates[index] / capacity) * 100;
      const isTarget = jugStates[index] === Game.getCurrentLevel().target;

      // Smooth CSS transition handles the animation
      waterEl.style.height = fillPercent + '%';

      // Update water color based on fill level and proximity to target
      updateWaterColor(waterEl, jugStates[index], capacity, Game.getCurrentLevel().target);

      // Animate amount number
      amountEl.textContent = jugStates[index] + 'L';
      amountEl.classList.toggle('target-reached', isTarget);

      // Add pour effect classes
      if (action && action.type === 'pour') {
        const jugBody = jugsContainer.querySelectorAll('.jug-body')[index];
        if (action.from === index) {
          jugBody.classList.add('anim-pour-from');
          setTimeout(() => jugBody.classList.remove('anim-pour-from'), 600);
        }
        if (action.to === index) {
          jugBody.classList.add('anim-pour-to');
          setTimeout(() => jugBody.classList.remove('anim-pour-to'), 600);
        }
      }
    });
  }

  /**
   * Update water color based on fill level.
   * Color shifts from deep blue (empty) to bright cyan (full),
   * with golden glow near target.
   */
  function updateWaterColor(waterEl, current, capacity, target) {
    const fillRatio = current / capacity;
    const proximity = 1 - Math.abs(current - target) / capacity;

    // Base hue: 200 (blue) to 180 (teal) based on fill
    const hue = 200 - fillRatio * 20;
    const saturation = 70 + fillRatio * 20;
    const lightness = 45 + fillRatio * 10;

    waterEl.style.setProperty('--water-hue', hue);
    waterEl.style.setProperty('--water-sat', saturation + '%');
    waterEl.style.setProperty('--water-light', lightness + '%');

    // Glow intensity increases near target
    const glowIntensity = proximity > 0.8 ? (proximity - 0.8) * 5 : 0;
    waterEl.style.setProperty('--glow-intensity', glowIntensity);

    if (current === target) {
      waterEl.classList.add('target-glow');
    } else {
      waterEl.classList.remove('target-glow');
    }
  }

  /**
   * Continuous wave animation on water surfaces.
   */
  function startWaveAnimation() {
    if (waterAnimFrame) cancelAnimationFrame(waterAnimFrame);

    function animate() {
      waveOffset += 0.02;
      const waves = jugsContainer.querySelectorAll('.jug-wave');
      waves.forEach((wave, i) => {
        const offset = waveOffset + i * 1.5;
        wave.style.transform = `translateX(${Math.sin(offset) * 3}px)`;
      });
      waterAnimFrame = requestAnimationFrame(animate);
    }

    animate();
  }

  // ===== ACTION BUTTONS =====

  function renderActionButtons(capacities) {
    actionRowPour.innerHTML = '';

    // Pour buttons only (from i to j)
    for (let i = 0; i < capacities.length; i++) {
      for (let j = 0; j < capacities.length; j++) {
        if (i === j) continue;
        const btn = createActionButton(`${capacities[i]}L → ${capacities[j]}L`, 'pour', () => {
          if (Game.pourJug(i, j)) Audio.playPour();
        });
        btn.dataset.action = 'pour';
        btn.dataset.from = i;
        btn.dataset.to = j;
        actionRowPour.appendChild(btn);
      }
    }
  }

  function createActionButton(text, type, onClick) {
    const btn = document.createElement('button');
    btn.className = `btn btn-action btn-action-${type}`;
    btn.innerHTML = `<span>${text}</span>`;
    btn.addEventListener('click', () => {
      Audio.playClick();
      onClick();
    });
    return btn;
  }

  // ===== GAME INFO UPDATES =====

  function updateMoveCount(moves, optimal) {
    moveCountEl.textContent = moves;
    optimalCountEl.textContent = optimal;

    // Update move limit display
    const limit = Game.getMoveLimit();
    if (limit !== null) {
      moveLimitEl.textContent = `/ ${limit}`;
      if (moves >= limit) {
        moveLimitEl.classList.add('over-limit');
      } else {
        moveLimitEl.classList.remove('over-limit');
      }
    } else {
      moveLimitEl.textContent = '';
    }

    // Update undo/redo buttons
    document.getElementById('btn-undo').disabled = !Game.canUndo();
    document.getElementById('btn-redo').disabled = !Game.canRedo();
  }

  function updateTimer(seconds) {
    timerEl.textContent = Game.formatTime(seconds);
  }

  function updateGameHeader(level) {
    gameLevelName.textContent = level.id === 'random' ? level.name : `Level ${level.id}: ${level.name}`;
    gameTarget.textContent = level.target + 'L';
  }

  // ===== WIN SCREEN =====

  function showWinScreen(data) {
    const { stars, moves, optimal, time } = data;

    document.getElementById('win-moves').textContent = moves;
    document.getElementById('win-optimal').textContent = optimal;
    document.getElementById('win-time').textContent = Game.formatTime(time);

    // Animate stars
    const starEls = document.querySelectorAll('#win-stars .star');
    starEls.forEach((el, i) => {
      el.classList.remove('earned', 'animate-star');
      if (i < stars) {
        setTimeout(() => {
          el.classList.add('earned', 'animate-star');
          Audio.playStar();
        }, 300 + i * 400);
      }
    });

    // Check if there's a next level
    const nextBtn = document.getElementById('btn-win-next');
    const level = Game.getCurrentLevel();
    if (level.id === 'random' || level.id >= 20) {
      nextBtn.textContent = 'New Random Puzzle';
    } else {
      nextBtn.textContent = 'Next Level';
    }

    showModal('win');

    // Launch confetti
    setTimeout(() => Particles.launchConfetti(), 200);
  }

  // ===== HINT HIGHLIGHT =====

  function highlightHintAction(action) {
    // Remove previous highlights
    document.querySelectorAll('.btn-action.hint-highlight').forEach(el => {
      el.classList.remove('hint-highlight');
    });

    if (!action) return;

    // Find and highlight the matching pour button
    const buttons = document.querySelectorAll('.btn-action');
    buttons.forEach(btn => {
      if (action.type === 'pour' && btn.dataset.action === 'pour' &&
          parseInt(btn.dataset.from) === action.from && parseInt(btn.dataset.to) === action.to) {
        btn.classList.add('hint-highlight');
        // Auto-remove after 3 seconds
        setTimeout(() => btn.classList.remove('hint-highlight'), 3000);
      }
    });
  }

  function showHintToast(text) {
    const toast = document.getElementById('hint-toast');
    const textEl = document.getElementById('hint-text');
    textEl.textContent = text;
    toast.classList.add('active');
    setTimeout(() => toast.classList.remove('active'), 3500);
  }

  return {
    init,
    showScreen,
    showModal,
    hideModal,
    hideAllModals,
    renderCategorySelect,
    renderLevelSelect,
    goBackToCategories,
    isInCategoryView,
    renderJugs,
    updateJugs,
    renderActionButtons,
    updateMoveCount,
    updateTimer,
    updateGameHeader,
    showWinScreen,
    highlightHintAction,
    showHintToast
  };
})();
