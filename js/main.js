/**
 * main.js: loaded on every page. Navigation, search, starfield, scroll
 * reveals, counters and parallax.
 */

import { setupLanguageMenu, formatNumber } from './i18n.js';
import { setupNavigation } from './navigation.js';
import { setupSearch } from './search.js';
import { observeReveals, prefersReducedMotion } from './ui.js';

/* Starfield --------------------------------------------------------------- */

/** Slowly drifting, gently twinkling stars on a fixed canvas behind the page. */
function setupStarfield() {
  const canvas = document.querySelector('.sky canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const COLOURS = ['#e9edf7', '#e9edf7', '#cbd8ff', '#f9dcae'];
  let stars = [];
  let width = 0;
  let height = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const count = Math.min(260, Math.round((width * height) / 6500));
    stars = Array.from({ length: count }, () => {
      const depth = Math.random() ** 3; // mostly faint, distant stars
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        depth,
        radius: 0.4 + depth * 1.1,
        phase: Math.random() * Math.PI * 2,
        colour: COLOURS[Math.floor(Math.random() * COLOURS.length)],
      };
    });
    draw(0);
  };

  const draw = (time) => {
    ctx.clearRect(0, 0, width, height);
    const scroll = prefersReducedMotion() ? 0 : window.scrollY;
    for (const s of stars) {
      const drift = time * 0.0012 * (0.3 + s.depth);
      const x = (s.x + drift) % width;
      const y = (((s.y - scroll * 0.06 * (0.2 + s.depth)) % height) + height) % height;
      ctx.globalAlpha = 0.3 + s.depth * 0.45 + Math.sin(time * 0.001 + s.phase) * 0.14;
      ctx.fillStyle = s.colour;
      ctx.beginPath();
      ctx.arc(x, y, s.radius, 0, Math.PI * 2);
      ctx.fill();
    }
  };

  let last = 0;
  const loop = (time) => {
    // 30 frames a second is plenty for something this slow
    if (time - last > 32) {
      draw(time);
      last = time;
    }
    if (!prefersReducedMotion()) requestAnimationFrame(loop);
  };

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(loop);
}

/* Counters ----------------------------------------------------------------- */

/** Count [data-count] elements up from zero when they scroll into view. */
function setupCounters() {
  const items = document.querySelectorAll('[data-count]');
  if (!items.length || prefersReducedMotion() || !('IntersectionObserver' in window)) return;

  const run = (el) => {
    const target = Number(el.dataset.count);
    const digits = (el.dataset.count.split('.')[1] ?? '').length;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / 1400, 1);
      el.textContent = formatNumber(target * (1 - (1 - t) ** 3), digits);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      run(entry.target);
    }
  }, { threshold: 0.6 });
  items.forEach((el) => observer.observe(el));
}

/* Parallax ----------------------------------------------------------------- */

/** Shift [data-parallax] layers as the page scrolls. The value is the speed. */
function setupParallax() {
  const layers = [...document.querySelectorAll('[data-parallax]')];
  if (!layers.length || prefersReducedMotion()) return;
  let queued = false;
  const update = () => {
    queued = false;
    if (window.scrollY > window.innerHeight * 1.2) return;
    layers.forEach((el) => {
      el.style.translate = `0 ${(window.scrollY * Number(el.dataset.parallax)).toFixed(1)}px`;
    });
  };
  window.addEventListener('scroll', () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });
}

setupLanguageMenu();
setupNavigation();
setupSearch();
setupStarfield();
setupCounters();
setupParallax();
observeReveals();
