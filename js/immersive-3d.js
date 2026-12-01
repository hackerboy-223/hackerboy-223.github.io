/* Apple-style Product Stage scroll showcase — pure GPU-composited transform/opacity, zero WebGL, zero scroll-time layout reads. */
(() => {
  'use strict';

  const section = document.querySelector('[data-hb3d-scroll]');
  if (!section) return;

  const world = section.querySelector('.hb3d-world');
  const progress = section.querySelector('.hb3d-progress');
  const progressFill = progress?.querySelector('span') || null;
  const footer = section.querySelector('.hb3d-footer');
  const projectCards = Array.from(section.querySelectorAll('.hb3d-project'));
  const compactViewport = window.matchMedia('(max-width: 860px)');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const lowPower = Boolean(connection && connection.saveData);

  function setStaticMode() {
    section.classList.remove('is-rendering', 'hb3d-enhanced');
    section.classList.add('hb3d-static');
    projectCards.forEach(card => {
      card.classList.remove('is-active');
      card.style.removeProperty('opacity');
      card.style.removeProperty('visibility');
      card.style.removeProperty('transform');
      card.style.removeProperty('z-index');
      card.removeAttribute('aria-hidden');
      card.removeAttribute('tabindex');
    });
  }

  if (!world || !projectCards.length || !('IntersectionObserver' in window) || reducedMotion.matches || lowPower) {
    setStaticMode();
    return;
  }

  section.classList.add('hb3d-enhanced');

  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
  let sectionTop = 0;
  let travel = 1;
  let amount = 0;
  let targetAmount = 0;
  let frame = 0;
  let lastFrame = 0;
  let visible = false;
  let activeProject = -1;
  let lastProgressValue = -1;

  const counterEl = footer?.querySelector('span:first-child') || null;
  const hintEl = footer?.querySelector('span:last-child') || null;
  let chapterButtons = [];

  if (footer && projectCards.length > 1) {
    const nav = document.createElement('div');
    nav.className = 'hb3d-chapters-nav';
    nav.setAttribute('role', 'group');
    nav.setAttribute('aria-label', 'Accéder directement à un projet');
    chapterButtons = projectCards.map((card, index) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hb3d-chapter-dot';
      const title = card.getAttribute('data-project-label') || card.querySelector('h3')?.textContent?.trim() || ('Projet ' + (index + 1));
      const num = String(index + 1).padStart(2, '0');
      btn.textContent = compactViewport.matches ? num : (num + ' · ' + title);
      btn.setAttribute('aria-label', 'Afficher ' + title);
      btn.addEventListener('click', () => {
        measure();
        const targetRatio = projectCards.length > 1 ? index / (projectCards.length - 1) : 0;
        window.scrollTo({ top: sectionTop + targetRatio * travel, behavior: 'smooth' });
      });
      nav.appendChild(btn);
      return btn;
    });
    if (hintEl) footer.insertBefore(nav, hintEl);
    else footer.appendChild(nav);
  }

  function updateScene() {
    const count = projectCards.length;
    const stagePos = amount * Math.max(1, count - 1);

    if (progressFill) {
      progressFill.style.transform = `scaleX(${amount.toFixed(4)})`;
    }
    const progressValue = Math.round(amount * 100);
    if (progress && progressValue !== lastProgressValue) {
      progress.setAttribute('aria-valuenow', String(progressValue));
      lastProgressValue = progressValue;
    }

    // Pure 2D GPU-composited card cross-glide — crisp text, zero double-text ghosting
    for (let index = 0; index < count; index++) {
      const card = projectCards[index];
      const delta = index - stagePos;
      const absDelta = Math.abs(delta);

      if (absDelta >= 0.92) {
        if (card.style.visibility !== 'hidden') {
          card.style.opacity = '0';
          card.style.visibility = 'hidden';
        }
        continue;
      }

      let y = 0;
      let scale = 1;
      let opacity = 1;

      if (delta >= 0) {
        // Incoming card glides gently up into focus
        y = delta * 34;
        scale = 1 - delta * 0.045;
        opacity = clamp(1 - delta * 1.45, 0, 1);
      } else {
        // Outgoing card lifts away cleanly
        y = delta * 52;
        scale = 1 + delta * 0.025;
        opacity = clamp(1 + delta * 1.9, 0, 1);
      }

      if (opacity <= 0.008) {
        card.style.opacity = '0';
        card.style.visibility = 'hidden';
      } else {
        card.style.visibility = 'visible';
        card.style.opacity = opacity.toFixed(3);
        card.style.zIndex = String(10 + Math.round((1 - absDelta) * 10));
        card.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
      }
    }

    const nextProject = clamp(Math.round(stagePos), 0, count - 1);
    if (nextProject !== activeProject) {
      projectCards.forEach((card, index) => {
        const active = index === nextProject;
        card.classList.toggle('is-active', active);
        card.setAttribute('aria-hidden', String(!active));
        card.setAttribute('tabindex', active ? '0' : '-1');
      });

      chapterButtons.forEach((btn, index) => {
        const current = index === nextProject;
        btn.classList.toggle('is-current', current);
        btn.setAttribute('aria-pressed', String(current));
      });

      if (counterEl) {
        counterEl.textContent = String(nextProject + 1).padStart(2, '0') + ' / ' + String(count).padStart(2, '0');
      }
      if (hintEl) {
        const activeTitle = projectCards[nextProject]?.querySelector('h3')?.textContent?.trim();
        hintEl.textContent = activeTitle || 'Défiler pour explorer';
      }

      activeProject = nextProject;
      section.dataset.chapter = String(nextProject + 1);
    }
  }

  function measure() {
    const rect = section.getBoundingClientRect();
    sectionTop = rect.top + window.scrollY;
    travel = Math.max(1, section.offsetHeight - window.innerHeight);

    chapterButtons.forEach((btn, index) => {
      const card = projectCards[index];
      const title = card?.getAttribute('data-project-label') || card?.querySelector('h3')?.textContent?.trim() || ('Projet ' + (index + 1));
      const num = String(index + 1).padStart(2, '0');
      btn.textContent = compactViewport.matches ? num : (num + ' · ' + title);
    });
  }

  function onScroll() {
    targetAmount = clamp((window.scrollY - sectionTop) / travel, 0, 1);
    if (!visible) {
      amount = targetAmount;
      updateScene();
    } else {
      schedule();
    }
  }

  function tick(now) {
    frame = 0;
    if (!visible || document.hidden) return;

    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 1 / 60;
    lastFrame = now;

    // Snappy Apple spring-like exponential smoothing
    const easing = 1 - Math.exp(-15 * dt);
    amount += (targetAmount - amount) * easing;

    const stillMoving = Math.abs(targetAmount - amount) > 0.0004;
    if (!stillMoving) amount = targetAmount;

    updateScene();

    if (stillMoving) schedule();
    else lastFrame = 0;
  }

  function schedule() {
    if (!frame && visible) frame = window.requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    section.classList.toggle('is-rendering', visible);
    if (visible) {
      measure();
      lastFrame = 0;
      onScroll();
      schedule();
    } else if (frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
    }
  }, { rootMargin: '160px 0px' });
  observer.observe(section);

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      measure();
      onScroll();
    }, 80);
  }, { passive: true });
  window.addEventListener('load', () => { measure(); onScroll(); }, { once: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && frame) {
      window.cancelAnimationFrame(frame);
      frame = 0;
      lastFrame = 0;
    } else if (!document.hidden && visible) {
      onScroll();
      schedule();
    }
  });

  measure();
  onScroll();
  updateScene();
})();
