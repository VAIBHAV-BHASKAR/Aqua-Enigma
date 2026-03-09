/**
 * particles.js — Ambient floating particles and confetti celebration effects
 *
 * Two systems:
 * 1. Ambient particles: gentle floating particles on the background canvas
 * 2. Confetti: burst of colorful particles on level completion
 */

const Particles = (() => {
  // ===== AMBIENT PARTICLES =====
  let ambientCanvas, ambientCtx;
  let ambientParticles = [];
  let ambientAnimId = null;
  let ambientEnabled = true;

  const AMBIENT_COUNT = 40;

  class AmbientParticle {
    constructor(w, h) {
      this.reset(w, h, true);
    }

    reset(w, h, randomY = false) {
      this.x = Math.random() * w;
      this.y = randomY ? Math.random() * h : h + 10;
      this.size = Math.random() * 3 + 1;
      this.speedY = -(Math.random() * 0.5 + 0.2);
      this.speedX = (Math.random() - 0.5) * 0.3;
      this.opacity = Math.random() * 0.5 + 0.1;
      this.fadeSpeed = Math.random() * 0.002 + 0.001;
      this.pulse = Math.random() * Math.PI * 2;
      this.pulseSpeed = Math.random() * 0.02 + 0.01;
      // Color: mix of blue, teal, gold
      const colors = [
        [100, 200, 255],
        [0, 220, 200],
        [255, 215, 100],
        [180, 180, 255]
      ];
      this.color = colors[Math.floor(Math.random() * colors.length)];
    }

    update(w, h) {
      this.x += this.speedX;
      this.y += this.speedY;
      this.pulse += this.pulseSpeed;
      this.opacity += Math.sin(this.pulse) * this.fadeSpeed;
      this.opacity = Math.max(0, Math.min(0.6, this.opacity));

      if (this.y < -10 || this.x < -10 || this.x > w + 10) {
        this.reset(w, h);
      }
    }

    draw(ctx) {
      const [r, g, b] = this.color;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${this.opacity})`;
      ctx.fill();

      // Glow
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r},${g},${b},${this.opacity * 0.15})`;
      ctx.fill();
    }
  }

  function initAmbient() {
    ambientCanvas = document.getElementById('ambient-canvas');
    if (!ambientCanvas) return;
    ambientCtx = ambientCanvas.getContext('2d');
    resizeAmbient();
    window.addEventListener('resize', resizeAmbient);

    ambientParticles = [];
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      ambientParticles.push(new AmbientParticle(ambientCanvas.width, ambientCanvas.height));
    }

    animateAmbient();
  }

  function resizeAmbient() {
    if (!ambientCanvas) return;
    ambientCanvas.width = window.innerWidth;
    ambientCanvas.height = window.innerHeight;
  }

  function animateAmbient() {
    if (!ambientCtx || !ambientEnabled) {
      ambientAnimId = null;
      return;
    }

    const w = ambientCanvas.width;
    const h = ambientCanvas.height;

    ambientCtx.clearRect(0, 0, w, h);

    for (const p of ambientParticles) {
      p.update(w, h);
      p.draw(ambientCtx);
    }

    ambientAnimId = requestAnimationFrame(animateAmbient);
  }

  function setAmbientEnabled(enabled) {
    ambientEnabled = enabled;
    if (enabled && !ambientAnimId) {
      animateAmbient();
    }
  }

  // ===== CONFETTI =====
  let confettiCanvas, confettiCtx;
  let confettiParticles = [];
  let confettiAnimId = null;

  const CONFETTI_COUNT = 100;
  const CONFETTI_COLORS = [
    '#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff',
    '#ff8ee0', '#64e8ff', '#ffa94d', '#a78bfa'
  ];

  class ConfettiParticle {
    constructor(x, y) {
      this.x = x;
      this.y = y;
      this.vx = (Math.random() - 0.5) * 15;
      this.vy = -(Math.random() * 12 + 4);
      this.gravity = 0.3;
      this.rotation = Math.random() * 360;
      this.rotSpeed = (Math.random() - 0.5) * 15;
      this.size = Math.random() * 8 + 4;
      this.color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
      this.opacity = 1;
      this.shape = Math.floor(Math.random() * 3); // 0=rect, 1=circle, 2=triangle
    }

    update() {
      this.vy += this.gravity;
      this.x += this.vx;
      this.y += this.vy;
      this.vx *= 0.99;
      this.rotation += this.rotSpeed;
      this.opacity -= 0.008;
    }

    draw(ctx) {
      if (this.opacity <= 0) return;
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate((this.rotation * Math.PI) / 180);
      ctx.globalAlpha = this.opacity;
      ctx.fillStyle = this.color;

      switch (this.shape) {
        case 0:
          ctx.fillRect(-this.size / 2, -this.size / 4, this.size, this.size / 2);
          break;
        case 1:
          ctx.beginPath();
          ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case 2:
          ctx.beginPath();
          ctx.moveTo(0, -this.size / 2);
          ctx.lineTo(this.size / 2, this.size / 2);
          ctx.lineTo(-this.size / 2, this.size / 2);
          ctx.closePath();
          ctx.fill();
          break;
      }

      ctx.restore();
    }
  }

  /**
   * Launch confetti from a point on the win modal.
   */
  function launchConfetti() {
    confettiCanvas = document.getElementById('confetti-canvas');
    if (!confettiCanvas) return;
    confettiCtx = confettiCanvas.getContext('2d');

    const modal = confettiCanvas.closest('.modal');
    if (modal) {
      confettiCanvas.width = modal.offsetWidth;
      confettiCanvas.height = modal.offsetHeight;
    } else {
      confettiCanvas.width = 400;
      confettiCanvas.height = 400;
    }

    const cx = confettiCanvas.width / 2;
    const cy = confettiCanvas.height / 3;

    confettiParticles = [];
    for (let i = 0; i < CONFETTI_COUNT; i++) {
      confettiParticles.push(new ConfettiParticle(cx, cy));
    }

    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);
    animateConfetti();
  }

  function animateConfetti() {
    if (!confettiCtx) return;

    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    let alive = false;
    for (const p of confettiParticles) {
      p.update();
      p.draw(confettiCtx);
      if (p.opacity > 0) alive = true;
    }

    if (alive) {
      confettiAnimId = requestAnimationFrame(animateConfetti);
    } else {
      confettiAnimId = null;
    }
  }

  /**
   * Create a glow burst effect at a position (using DOM element).
   */
  function glowBurst(x, y, container) {
    const burst = document.createElement('div');
    burst.className = 'glow-burst';
    burst.style.left = x + 'px';
    burst.style.top = y + 'px';
    container = container || document.body;
    container.appendChild(burst);
    setTimeout(() => burst.remove(), 800);
  }

  return {
    initAmbient,
    setAmbientEnabled,
    launchConfetti,
    glowBurst
  };
})();
