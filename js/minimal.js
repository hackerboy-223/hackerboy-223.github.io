(() => {
  'use strict';

  const root = document.documentElement;
  const currentScriptSrc = document.currentScript?.src || '';
  const themeButton = document.querySelector('#theme-toggle');
  const menuButton = document.querySelector('#menu-toggle');
  const menu = document.querySelector('#site-nav');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('js', 'js-enabled');

  const icon = (kind) => {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    if (kind === 'sun') {
      svg.innerHTML = '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>';
    } else {
      svg.innerHTML = '<path d="M20.8 14.2A8.8 8.8 0 0 1 9.8 3.2 9 9 0 1 0 20.8 14.2Z"/>';
    }
    return svg;
  };

  const updateThemeButton = () => {
    if (!themeButton) return;
    const dark = root.dataset.theme === 'dark';
    themeButton.replaceChildren(icon(dark ? 'sun' : 'moon'));
    themeButton.setAttribute('aria-label', dark ? 'Activer le thème clair' : 'Activer le thème sombre');
    themeButton.title = dark ? 'Passer au thème clair' : 'Passer au thème sombre';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = dark ? '#0b0c0f' : '#fbfbfd';
  };

  let savedTheme = null;
  try { savedTheme = localStorage.getItem('hb-theme'); } catch (_) {}
  const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  root.dataset.theme = savedTheme === 'light' || savedTheme === 'dark'
    ? savedTheme
    : (systemPrefersDark ? 'dark' : 'light');
  updateThemeButton();

  themeButton?.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('hb-theme', root.dataset.theme); } catch (_) {}
    updateThemeButton();
  });

  let menuPreviousFocus = null;
  const menuFocusables = () => [menuButton, ...(menu ? [...menu.querySelectorAll('a[href]')] : []), themeButton]
    .filter(node => node && !node.hasAttribute('disabled'));

  const closeMenu = (restoreFocus = false) => {
    if (!menu || !menuButton) return;
    menu.classList.remove('is-open');
    menuButton.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Ouvrir le menu');
    document.body.classList.remove('menu-open');
    if (restoreFocus) (menuPreviousFocus || menuButton).focus();
    menuPreviousFocus = null;
  };

  menuButton?.addEventListener('click', () => {
    if (!menu) return;
    const open = menuButton.getAttribute('aria-expanded') !== 'true';
    if (open) {
      menuPreviousFocus = document.activeElement;
      menu.classList.add('is-open');
      menuButton.classList.add('is-open');
      menuButton.setAttribute('aria-expanded', 'true');
      menuButton.setAttribute('aria-label', 'Fermer le menu');
      document.body.classList.add('menu-open');
      menu.querySelector('a[href]')?.focus();
    } else closeMenu(false);
  });
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu(false)));
  document.addEventListener('keydown', event => {
    if (!menu?.classList.contains('is-open')) return;
    if (event.key === 'Escape') { event.preventDefault(); closeMenu(true); return; }
    if (event.key === 'Tab') {
      const focusables = menuFocusables();
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || !focusables.includes(document.activeElement))) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('click', event => {
    if (menu?.classList.contains('is-open') && !menu.contains(event.target) && !menuButton?.contains(event.target)) closeMenu(false);
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 980) closeMenu(false); }, { passive: true });

  document.querySelectorAll('[data-year]').forEach(node => {
    node.textContent = String(new Date().getFullYear());
  });

  /* Certificats : visionneuse en page, navigation clavier. */
  const gallery = [...document.querySelectorAll('[data-lightbox]')];
  if (gallery.length) {
    const overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Visionneuse de documents');
    overlay.innerHTML =
      '<button class="lightbox-close" type="button" aria-label="Fermer la visionneuse"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' +
      '<button class="lightbox-nav lightbox-prev" type="button" aria-label="Document précédent"><svg viewBox="0 0 24 24"><path d="m14 6-6 6 6 6"/></svg></button>' +
      '<div class="lightbox-stage"><img src="" alt=""><p class="lightbox-caption"></p></div>' +
      '<button class="lightbox-nav lightbox-next" type="button" aria-label="Document suivant"><svg viewBox="0 0 24 24"><path d="m10 6 6 6-6 6"/></svg></button>';
    document.body.appendChild(overlay);
    const img = overlay.querySelector('img');
    const caption = overlay.querySelector('.lightbox-caption');
    let index = 0;
    let lastFocus = null;
    const previousBodyOverflow = document.body.style.overflow;

    const render = () => {
      const link = gallery[index];
      img.src = link.dataset.lightbox || link.getAttribute('href');
      img.alt = link.dataset.caption || link.querySelector('img')?.alt || '';
      caption.textContent = link.dataset.caption || img.alt || '';
    };
    const open = (i) => {
      index = i;
      lastFocus = document.activeElement;
      render();
      overlay.classList.add('is-open');
      document.body.style.overflow = 'hidden';
      overlay.querySelector('.lightbox-close').focus();
    };
    const close = () => {
      overlay.classList.remove('is-open');
      document.body.style.overflow = previousBodyOverflow;
      if (lastFocus) lastFocus.focus();
    };
    const move = (step) => {
      index = (index + step + gallery.length) % gallery.length;
      render();
    };

    gallery.forEach((link, i) => link.addEventListener('click', (event) => {
      event.preventDefault();
      open(i);
    }));
    overlay.addEventListener('click', (event) => {
      if (event.target === overlay || event.target.closest('.lightbox-close')) close();
      else if (event.target.closest('.lightbox-prev')) move(-1);
      else if (event.target.closest('.lightbox-next')) move(1);
    });
    document.addEventListener('keydown', (event) => {
      if (!overlay.classList.contains('is-open')) return;
      if (event.key === 'Escape') { close(); return; }
      if (event.key === 'ArrowLeft') { move(-1); return; }
      if (event.key === 'ArrowRight') { move(1); return; }
      if (event.key === 'Tab') {
        const focusable = [...overlay.querySelectorAll('button:not([disabled])')];
        if (!focusable.length) return;
        const first = focusable[0], last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    });
  }

  /* Contact : copie de l’adresse e-mail en un clic. */
  document.querySelectorAll('[data-copy-email]').forEach(button => {
    button.addEventListener('click', async (event) => {
      event.preventDefault();
      event.stopPropagation();
      const label = button.querySelector('.copy-email-label');
      const previous = label ? label.textContent : '';
      try {
        await navigator.clipboard.writeText(button.dataset.copyEmail);
        if (label) label.textContent = 'Copié ✓';
        button.classList.add('is-copied');
      } catch (error) {
        const scratch = document.createElement('textarea');
        scratch.value = button.dataset.copyEmail;
        scratch.setAttribute('readonly', '');
        scratch.style.position = 'fixed';
        scratch.style.opacity = '0';
        document.body.appendChild(scratch);
        scratch.select();
        const ok = document.execCommand('copy');
        scratch.remove();
        if (ok) {
          if (label) label.textContent = 'Copié ✓';
          button.classList.add('is-copied');
        } else {
          window.location.href = 'mailto:' + button.dataset.copyEmail;
        }
      }
      setTimeout(() => {
        if (label) label.textContent = previous;
        button.classList.remove('is-copied');
      }, 2000);
    });
  });

  /* Contact : rédacteur de message WhatsApp & e-mail prérempli. */
  const composer = document.querySelector('[data-composer]');
  if (composer) {
    const output = composer.querySelector('[data-composer-link]');
    const fields = [...composer.querySelectorAll('input, select, textarea')];
    const update = () => {
      const name = composer.querySelector('[data-composer-name]')?.value.trim();
      const topic = composer.querySelector('[data-composer-topic]')?.value;
      const message = composer.querySelector('[data-composer-message]')?.value.trim() || '';
      const parts = [];
      if (name) parts.push(`Bonjour, je m’appelle ${name}.`);
      if (topic && topic !== 'autre') parts.push(`Sujet : ${topic}.`);
      if (message) parts.push(message);
      const text = parts.join(' ') || 'Bonjour Drissa, je souhaite échanger au sujet d’un projet.';
      const topicLabel = topic && topic !== 'autre' ? topic : 'prise de contact';
      if (output) output.href = `https://wa.me/22384122222?text=${encodeURIComponent(text)}`;
      const mailLink = composer.querySelector('[data-composer-mailto]');
      if (mailLink) mailLink.href = `mailto:dd1700711@gmail.com?subject=${encodeURIComponent(`Contact professionnel — ${topicLabel}`)}&body=${encodeURIComponent(text)}`;
    };
    fields.forEach((field) => field.addEventListener('input', update));
    update();
  }

  /* Native IntersectionObserver scroll reveal (threshold 0.15, stagger max 5 siblings by 80ms) */
  if (!reducedMotion && 'IntersectionObserver' in window) {
    const targets = [...document.querySelectorAll('[data-reveal]')];
    if (targets.length) {
      document.body.classList.add('motion-ready');
      targets.forEach((target, index) => {
        target.style.setProperty('--reveal-delay', `${(index % 5) * 80}ms`);
      });
      const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
      targets.forEach(target => observer.observe(target));
      requestAnimationFrame(() => {
        targets.forEach(target => {
          if (!target.classList.contains('is-visible')) {
            const rect = target.getBoundingClientRect();
            if (rect.top < window.innerHeight * 0.92 && rect.bottom > 0) {
              target.classList.add('is-visible');
              observer.unobserve(target);
            }
          }
        });
      });
    }
  }

  /* GSAP + ScrollTrigger editorial motion loaded only when motion is allowed; content remains visible without it. */
  if (!reducedMotion) {
    const loadScript = (src) => new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = src;
      script.defer = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });

    const motionUrl = currentScriptSrc
      ? new URL('./gsap-motion.js?v=2', currentScriptSrc).href
      : './js/gsap-motion.js?v=2';

    loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js')
      .then(() => loadScript('https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js'))
      .then(() => loadScript(motionUrl))
      .catch(() => {
        /* Keep the page fully usable if the animation CDN is unavailable. */
      });
  }
})();
