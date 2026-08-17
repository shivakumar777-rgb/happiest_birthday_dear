// ============================================
// PHOTO REVEAL — the portrait resolves in from a dot pattern
// (pure CSS mask + a JS-driven variable — no pixel reading of
//  the image at all, so this behaves identically whether the
//  page is opened directly as a file or through a live site)
// ============================================
(function photoReveal() {
  const img = document.getElementById('revealImg');
  const caption = document.getElementById('revealCaption');
  const heroText = document.getElementById('heroText');
  const scrollCue = document.getElementById('scrollCue');
  if (!img || !heroText || !scrollCue) return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let revealed = false;

  function revealText() {
    if (revealed) return;
    revealed = true;
    caption.classList.remove('show');
    caption.classList.add('hide');
    heroText.classList.add('show');
    scrollCue.classList.add('show');
  }
  // Guarantee the wish always appears, no matter what.
  const failSafe = setTimeout(revealText, 4500);

  function easeInCubic(t) { return t * t * t; }

  function animateDots() {
    const DURATION = 2800;
    const MAX_R = 10.6; // px — enough to fully merge the 14px-spaced dot grid
    let start = null;

    function frame(ts) {
      if (start === null) start = ts;
      const t = Math.min((ts - start) / DURATION, 1);
      const r = easeInCubic(t) * MAX_R;
      img.style.setProperty('--dot-r', r + 'px');
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        clearTimeout(failSafe);
        setTimeout(revealText, 450);
      }
    }
    requestAnimationFrame(frame);
  }

  function begin() {
    const supportsMask =
      window.CSS && CSS.supports &&
      (CSS.supports('mask-image', 'radial-gradient(black, transparent)') ||
       CSS.supports('-webkit-mask-image', 'radial-gradient(black, transparent)'));

    if (reduceMotion || !supportsMask) {
      // No animation needed/possible — just show the photo plainly.
      img.style.setProperty('--dot-r', '8px');
      img.classList.add('is-ready');
      clearTimeout(failSafe);
      revealText();
      return;
    }

    img.classList.add('is-ready');
    caption.classList.add('show');
    animateDots();
  }

  if (img.complete && img.naturalWidth > 0) {
    begin();
  } else {
    img.addEventListener('load', begin, { once: true });
    img.addEventListener('error', () => {
      clearTimeout(failSafe);
      revealText();
    }, { once: true });
  }

  // ---- a small reactive touch: the hero glow drifts gently toward
  // the pointer, so the page feels alive even before the reveal ends.
  const hero = document.getElementById('hero');
  const glowFollow = document.getElementById('glowFollow');
  if (glowFollow && !reduceMotion && window.matchMedia('(hover: hover)').matches) {
    let gx = 0, gy = 0, tx = 0, ty = 0;
    hero.addEventListener('pointermove', (e) => {
      const rect = hero.getBoundingClientRect();
      tx = ((e.clientX - rect.left) / rect.width - 0.5) * 50;
      ty = ((e.clientY - rect.top) / rect.height - 0.5) * 50;
    });
    (function glowLoop() {
      gx += (tx - gx) * 0.05;
      gy += (ty - gy) * 0.05;
      glowFollow.style.transform = `translate(calc(-50% + ${gx}px), calc(-50% + ${gy}px))`;
      requestAnimationFrame(glowLoop);
    })();
  }
})();

// ============================================
// MEMORY DATA — photo + caption, in scroll order
// ============================================
const memories = [
  { src: 'photos/30080.jpg', caption: "A beautiful friendship began with a simple hello." },
  { src: 'photos/37048.jpg', caption: "From strangers to inseparable, everything changed so fast." },
  { src: 'photos/37047.jpg', caption: "Every picture holds a memory I'll always cherish." },
  { src: 'photos/30079.jpg', caption: "With you, every laugh became a lifetime memory." },
  { src: 'photos/30084.jpg', caption: "The best moments are the ones we never planned." },
  { src: 'photos/37049.jpg', caption: "You turned ordinary days into unforgettable memories." },
  { src: 'photos/37050.jpg', caption: "No matter where life takes us, these memories stay forever." },
  { src: 'photos/37051.jpg', caption: "Every smile with you is my favourite memory." },
  { src: 'photos/27440.jpg', caption: "Some people become family without sharing the same blood." },
  { src: 'photos/30081.jpg', caption: "Thank you for always being my safe place." },
  { src: 'photos/30082.jpg', caption: "Our friendship is my favourite chapter of life." },
  { src: 'photos/27434.jpg', caption: "Every moment with you is a memory I'll never let go." },
];

// ============================================
// BUILD TIMELINE
// ============================================
const timelineEl = document.getElementById('timeline');
const frag = document.createDocumentFragment();

memories.forEach((m, i) => {
  const memory = document.createElement('div');
  memory.className = 'memory';

  memory.innerHTML = `
    <div class="memory-marker"></div>
    <div class="memory-card">
      <div class="polaroid">
        <div class="polaroid-tape"></div>
        <img class="polaroid-photo" src="${m.src}" alt="Memory ${i + 1} with Megha" loading="lazy">
        <div class="polaroid-caption">
          <span class="memory-index">memory ${String(i + 1).padStart(2, '0')}</span>
          <p>${m.caption}</p>
        </div>
      </div>
    </div>
  `;
  frag.appendChild(memory);
});
timelineEl.appendChild(frag);

// ============================================
// SCROLL REVEAL (IntersectionObserver)
// ============================================
const revealTargets = document.querySelectorAll('.memory, .finale-card');
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.25, rootMargin: '0px 0px -8% 0px' });

revealTargets.forEach((el) => revealObserver.observe(el));

// ============================================
// PROGRESS RAIL
// ============================================
const progressFill = document.getElementById('progressFill');
function updateProgress() {
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressFill.style.height = pct + '%';
}
window.addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

// ============================================
// AMBIENT PETALS (canvas, gentle, low-cost)
// ============================================
(function petalsField() {
  const canvas = document.getElementById('petals');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let w, h, petals;

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = document.documentElement.scrollHeight;
  }

  function makePetals() {
    const count = Math.min(28, Math.floor(w / 45));
    petals = Array.from({ length: count }, () => spawnPetal(true));
  }

  function spawnPetal(randomY) {
    const hue = Math.random() > 0.5 ? 'rgba(239,184,84,' : 'rgba(232,138,163,';
    return {
      x: Math.random() * w,
      y: randomY ? Math.random() * h : -20,
      r: 3 + Math.random() * 4,
      speed: 0.25 + Math.random() * 0.5,
      drift: Math.random() * 0.6 - 0.3,
      sway: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.015,
      color: hue,
      opacity: 0.25 + Math.random() * 0.35,
    };
  }

  function tick() {
    ctx.clearRect(0, 0, w, h);
    petals.forEach((p) => {
      p.sway += p.swaySpeed;
      p.x += Math.sin(p.sway) * 0.4 + p.drift * 0.2;
      p.y += p.speed;
      if (p.y > h + 20) Object.assign(p, spawnPetal(false));

      ctx.beginPath();
      ctx.fillStyle = p.color + p.opacity + ')';
      ctx.ellipse(p.x, p.y, p.r, p.r * 0.7, p.sway, 0, Math.PI * 2);
      ctx.fill();
    });
    if (!reduceMotion) requestAnimationFrame(tick);
  }

  resize();
  makePetals();
  if (!reduceMotion) requestAnimationFrame(tick);
  else { ctx.clearRect(0,0,w,h); }

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { resize(); makePetals(); }, 200);
  });
})();

// ============================================
// CONFETTI BURST on "celebrate" button
// ============================================
(function confettiBurst() {
  const btn = document.getElementById('celebrateBtn');
  const canvas = document.getElementById('confetti');
  const ctx = canvas.getContext('2d');
  let pieces = [];
  let running = false;

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const colors = ['#EFB854', '#E88AA3', '#F3B9C6', '#4C8C82', '#FBF3E7'];

  function burst() {
    const cx = canvas.width / 2;
    const cy = canvas.height * 0.35;
    for (let i = 0; i < 140; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 7;
      pieces.push({
        x: cx, y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        size: 4 + Math.random() * 5,
        color: colors[Math.floor(Math.random() * colors.length)],
        rotation: Math.random() * Math.PI,
        rotSpeed: (Math.random() - 0.5) * 0.3,
        life: 0,
      });
    }
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    pieces.forEach((p) => {
      p.vy += 0.12;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.life++;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = Math.max(0, 1 - p.life / 140);
      ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.6);
      ctx.restore();
    });
    pieces = pieces.filter((p) => p.life < 140);
    if (pieces.length > 0) {
      requestAnimationFrame(loop);
    } else {
      running = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  btn.addEventListener('click', burst);
})();
