(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  if (!body) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Small SVG helpers ---------- */
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PATHS = {
    search: ['circle', '11 11 7', 'path', 'm21 21-4.3-4.3'],
    arrowUp: ['path', 'M12 19V5 m-7 7 7-7 7 7'],
    arrowUpRight: ['path', 'M7 17 17 7 M7 7h10v10']
  };
  const icon = (name, cls) => {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.85');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    if (cls) svg.setAttribute('class', cls);
    const parts = PATHS[name] || PATHS.arrowUpRight;
    for (let i = 0; i < parts.length; i += 2) {
      const node = document.createElementNS(SVG_NS, parts[i]);
      if (parts[i] === 'path') node.setAttribute('d', parts[i + 1]);
      if (parts[i] === 'circle') {
        const [cx, cy, r] = parts[i + 1].split(' ');
        node.setAttribute('cx', cx);
        node.setAttribute('cy', cy);
        node.setAttribute('r', r);
      }
      svg.appendChild(node);
    }
    return svg;
  };

  const normalize = (value) => String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();

  /* ---------- Command palette ---------- */
  const setupPalette = () => {
    if (!('HTMLDialogElement' in window)) return;
    if (document.querySelector('.hb-command')) return;

    const themeToggle = document.querySelector('#theme-toggle');
    const host = themeToggle?.parentElement || document.querySelector('.header-inner');
    if (!host) return;

    const pages = [
      { name: 'Accueil', detail: 'Portfolio de Drissa Diarra', url: '/', keywords: 'home accueil hackerboy' },
      { name: 'Projets', detail: 'Applications, outils et études de cas', url: '/projects.html', keywords: 'projets code portfolio' },
      { name: 'ZeroCode', detail: 'Assistant Python CLI / TUI open source', url: '/projects/zerocode.html', keywords: 'python cli tui agent textual' },
      { name: 'Diamond Block', detail: 'E-commerce Next.js & Supabase', url: '/projects/diamond-block.html', keywords: 'nextjs supabase ecommerce boutique' },
      { name: 'H@CKERBOY GPT', detail: 'Interface IA web & PWA', url: '/projects/hackerboy-gpt.html', keywords: 'gpt ia assistant pwa' },
      { name: 'HOPE!', detail: 'Assistant de programmation & relais API', url: '/projects/hope.html', keywords: 'hope ia api serverless' },
      { name: 'Fable 5', detail: 'Interface pour agents logiciels', url: '/projects/fable-5.html', keywords: 'fable agent workflow' },
      { name: 'Compétences', detail: 'Technologies et pratique', url: '/competences.html', keywords: 'competences skills technologies' },
      { name: 'Certifications', detail: 'Documents et distinctions', url: '/certifications.html', keywords: 'certifications certificats medaille' },
      { name: 'Parcours', detail: 'Formation et biographie', url: '/about.html', keywords: 'a propos parcours formation' },
      { name: 'CV', detail: 'Curriculum vitæ et téléchargement PDF', url: '/cv.html', keywords: 'cv curriculum recrutement pdf' },
      { name: 'Laboratoire', detail: 'Cours, notes et expérimentations', url: '/lab.html', keywords: 'lab laboratoire cours articles' },
      { name: 'Contact', detail: 'Formulaire, e-mail et réseaux', url: '/contact.html', keywords: 'contact email linkedin whatsapp' },
      { name: 'GitHub', detail: 'Code et projets publics', url: 'https://github.com/hackerboy-223', keywords: 'github depot source code' }
    ];

    const opener = document.createElement('button');
    opener.type = 'button';
    opener.className = 'hb-command';
    opener.title = 'Explorer le portfolio (Ctrl + K)';
    opener.setAttribute('aria-label', 'Explorer les pages du portfolio');
    opener.setAttribute('aria-keyshortcuts', 'Control+K Meta+K');
    const glyph = document.createElement('span');
    glyph.className = 'hb-command-glyph';
    glyph.appendChild(icon('search'));
    const label = document.createElement('span');
    label.className = 'hb-command-text';
    label.textContent = 'Explorer';
    const kbd = document.createElement('kbd');
    kbd.textContent = /Mac|iPhone|iPad/.test(navigator.platform || '') ? '⌘ K' : 'Ctrl K';
    opener.append(glyph, label, kbd);
    host.insertBefore(opener, themeToggle || null);

    const dialog = document.createElement('dialog');
    dialog.className = 'hb-palette';
    dialog.setAttribute('aria-label', 'Navigation rapide du portfolio');

    const head = document.createElement('div');
    head.className = 'hb-palette-head';
    const searchIcon = document.createElement('span');
    searchIcon.className = 'hb-palette-search';
    searchIcon.appendChild(icon('search'));
    const input = document.createElement('input');
    input.type = 'search';
    input.className = 'hb-palette-input';
    input.placeholder = 'Un projet, une page, une compétence…';
    input.autocomplete = 'off';
    input.maxLength = 100;
    input.setAttribute('aria-label', 'Rechercher une page ou un projet');
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'hb-palette-close';
    close.textContent = 'Échap';
    close.setAttribute('aria-label', 'Fermer la navigation rapide');
    head.append(searchIcon, input, close);

    const results = document.createElement('nav');
    results.className = 'hb-palette-results';
    results.setAttribute('aria-label', 'Résultats de recherche');

    const foot = document.createElement('div');
    foot.className = 'hb-palette-foot';
    const tip = document.createElement('span');
    tip.textContent = '↑ ↓ Naviguer · Entrée Ouvrir';
    const stamp = document.createElement('span');
    stamp.textContent = 'H@CKERBOY / COMMAND';
    foot.append(tip, stamp);

    dialog.append(head, results, foot);
    body.appendChild(dialog);

    let visible = pages;
    let selected = 0;
    let trigger = null;

    const select = (index) => {
      selected = index;
      results.querySelectorAll('.hb-palette-result').forEach((node, i) => {
        node.classList.toggle('is-active', i === selected);
      });
    };

    const render = () => {
      const words = normalize(input.value).split(/\s+/).filter(Boolean);
      visible = pages.filter((page) => words.every((word) => normalize(`${page.name} ${page.detail} ${page.keywords}`).includes(word)));
      results.replaceChildren();
      selected = 0;
      if (!visible.length) {
        const none = document.createElement('p');
        none.className = 'hb-palette-empty';
        none.textContent = 'Aucun résultat. Essaie « projets », « IA » ou « contact ».';
        results.appendChild(none);
        return;
      }
      visible.forEach((page, index) => {
        const link = document.createElement('a');
        link.className = 'hb-palette-result';
        link.href = page.url;
        if (page.url.startsWith('https://')) {
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
        }
        const info = document.createElement('span');
        const title = document.createElement('strong');
        title.textContent = page.name;
        const detail = document.createElement('small');
        detail.textContent = page.detail;
        info.append(title, detail);
        const arrow = document.createElement('span');
        arrow.className = 'hb-palette-arrow';
        arrow.appendChild(icon('arrowUpRight'));
        link.append(info, arrow);
        link.addEventListener('mouseenter', () => select(index));
        link.addEventListener('click', () => dialog.close());
        results.appendChild(link);
      });
      select(0);
    };

    const open = () => {
      if (dialog.open) return;
      trigger = document.activeElement;
      input.value = '';
      render();
      dialog.showModal();
      input.focus();
    };

    opener.addEventListener('click', open);
    close.addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', () => {
      if (trigger && trigger.isConnected && typeof trigger.focus === 'function') trigger.focus();
    });
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        dialog.close();
      }
    });
    input.addEventListener('input', render);
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown' && visible.length) {
        event.preventDefault();
        select((selected + 1) % visible.length);
      }
      if (event.key === 'ArrowUp' && visible.length) {
        event.preventDefault();
        select((selected - 1 + visible.length) % visible.length);
      }
      if (event.key === 'Enter' && visible.length) {
        event.preventDefault();
        results.querySelectorAll('.hb-palette-result')[selected]?.click();
      }
    });
    document.addEventListener('keydown', (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialog.open) dialog.close(); else open();
      }
    });
  };

  /* ---------- Back to top with progress ring ---------- */
  const setupBackToTop = () => {
    if (document.querySelector('.hb-top')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'hb-top';
    button.setAttribute('aria-label', 'Retour en haut de la page');
    button.title = 'Retour en haut';

    const ring = document.createElementNS(SVG_NS, 'svg');
    ring.setAttribute('viewBox', '0 0 44 44');
    ring.setAttribute('aria-hidden', 'true');
    ring.classList.add('hb-top-ring');
    const track = document.createElementNS(SVG_NS, 'circle');
    track.setAttribute('cx', '22');
    track.setAttribute('cy', '22');
    track.setAttribute('r', '20');
    track.classList.add('hb-top-track');
    const arc = document.createElementNS(SVG_NS, 'circle');
    arc.setAttribute('cx', '22');
    arc.setAttribute('cy', '22');
    arc.setAttribute('r', '20');
    arc.classList.add('hb-top-arc');
    const circumference = 2 * Math.PI * 20;
    arc.style.strokeDasharray = circumference.toFixed(2);
    arc.style.strokeDashoffset = circumference.toFixed(2);
    ring.append(track, arc);

    button.append(ring, icon('arrowUp'));
    body.appendChild(button);

    button.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    });

    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let shown = false;
    let ticking = false;
    const measure = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    };
    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const shouldShow = y > 650;
      if (shouldShow !== shown) {
        shown = shouldShow;
        button.classList.toggle('is-visible', shown);
      }
      if (shown) {
        const ratio = Math.min(1, Math.max(0, y / maxScroll));
        arc.style.strokeDashoffset = (circumference * (1 - ratio)).toFixed(1);
      }
    };
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', () => { measure(); update(); }, { passive: true });
    window.addEventListener('load', () => { measure(); update(); }, { once: true });
    update();
  };

  /* ---------- Live GitHub stats ---------- */
  const setupGithubStats = () => {
    const section = document.querySelector('[data-github-stats]');
    if (!section) return;

    const user = section.getAttribute('data-github-user') || 'hackerboy-223';
    const cacheKey = 'hb-gh-stats-v1';
    const ttl = 6 * 60 * 60 * 1000;
    const note = section.querySelector('[data-gh-note]');
    const set = (key, value) => {
      const node = section.querySelector(`[data-gh="${key}"]`);
      if (node) node.textContent = value;
    };
    const countUp = (node, target) => {
      if (!node || reducedMotion || typeof target !== 'number') {
        if (node) node.textContent = String(target);
        return;
      }
      const start = performance.now();
      const duration = 900;
      const tick = (now) => {
        const progress = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - progress, 3);
        node.textContent = String(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const render = (data) => {
      countUp(section.querySelector('[data-gh="repos"]'), data.repos);
      countUp(section.querySelector('[data-gh="stars"]'), data.stars);
      countUp(section.querySelector('[data-gh="followers"]'), data.followers);
      set('langs', data.langs.length ? data.langs.join(' · ') : '—');
      if (note) {
        note.innerHTML = `Données publiques GitHub · mises à jour toutes les 6 h · <a href="https://github.com/${user}" target="_blank" rel="noopener noreferrer">voir le profil ↗</a>`;
      }
    };
    const fail = () => {
      if (note) {
        note.innerHTML = `Données GitHub indisponibles pour le moment · <a href="https://github.com/${user}" target="_blank" rel="noopener noreferrer">ouvrir le profil ↗</a>`;
      }
    };

    let cached = null;
    try { cached = JSON.parse(localStorage.getItem(cacheKey)); } catch (_) {}
    if (cached && cached.data && Date.now() - cached.time < ttl) {
      render(cached.data);
      return;
    }

    const headers = { Accept: 'application/vnd.github+json' };
    Promise.all([
      fetch(`https://api.github.com/users/${user}`, { headers }).then((r) => (r.ok ? r.json() : Promise.reject(new Error('user')))),
      fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=updated`, { headers }).then((r) => (r.ok ? r.json() : Promise.reject(new Error('repos'))))
    ]).then(([profile, repos]) => {
      const stars = repos.reduce((sum, repo) => sum + (repo.stargazers_count || 0), 0);
      const languages = {};
      repos.forEach((repo) => {
        if (repo.language) languages[repo.language] = (languages[repo.language] || 0) + 1;
      });
      const langs = Object.entries(languages)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([name]) => name);
      const data = {
        repos: profile.public_repos || repos.length,
        stars,
        followers: profile.followers || 0,
        langs
      };
      try { localStorage.setItem(cacheKey, JSON.stringify({ time: Date.now(), data })); } catch (_) {}
      render(data);
    }).catch(fail);
  };

  /* ---------- Project filters ---------- */
  const setupProjectFilters = () => {
    const grid = document.querySelector('.project-grid-all');
    if (!grid || grid.dataset.filtersReady === 'true') return;
    const cards = [...grid.querySelectorAll('.project-card')];
    if (!cards.length) return;

    const tags = new Map();
    cards.forEach((card) => {
      card.querySelectorAll('.tag-list span').forEach((tag) => {
        const key = tag.textContent.trim();
        if (!key) return;
        if (!tags.has(key)) tags.set(key, []);
        tags.get(key).push(card);
      });
    });

    const bar = document.createElement('div');
    bar.className = 'hb-filters';
    bar.setAttribute('role', 'group');
    bar.setAttribute('aria-label', 'Filtrer les projets par technologie');

    const count = document.createElement('span');
    count.className = 'hb-filter-count';
    count.setAttribute('aria-live', 'polite');

    const makeButton = (label, value) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'hb-filter';
      button.textContent = label;
      button.dataset.filter = value;
      button.setAttribute('aria-pressed', 'false');
      return button;
    };

    bar.appendChild(makeButton('Tous', 'all'));
    [...tags.keys()].sort((a, b) => a.localeCompare(b, 'fr')).forEach((tag) => {
      bar.appendChild(makeButton(tag, tag));
    });
    bar.appendChild(count);
    grid.parentNode.insertBefore(bar, grid);

    const apply = (value) => {
      let shown = 0;
      cards.forEach((card) => {
        const cardTags = [...card.querySelectorAll('.tag-list span')].map((tag) => tag.textContent.trim());
        const match = value === 'all' || cardTags.includes(value);
        card.hidden = !match;
        if (match) shown += 1;
      });
      count.textContent = `${shown} projet${shown > 1 ? 's' : ''}`;
      bar.querySelectorAll('.hb-filter').forEach((button) => {
        button.setAttribute('aria-pressed', String(button.dataset.filter === value));
      });
    };

    bar.addEventListener('click', (event) => {
      const button = event.target.closest('.hb-filter');
      if (button) apply(button.dataset.filter);
    });

    grid.dataset.filtersReady = 'true';
    apply('all');
  };

  /* ---------- Card tilt micro-interaction ---------- */
  const setupTilt = () => {
    if (!finePointer || reducedMotion) return;
    const cards = document.querySelectorAll('.project-card, .work-product, .skill-detail-card, .certificate-card, .contact-page-card');
    cards.forEach((card) => {
      card.classList.add('hb-tilt');
      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width;
        const py = (event.clientY - rect.top) / rect.height;
        const rotateX = ((0.5 - py) * 5).toFixed(2);
        const rotateY = ((px - 0.5) * 5).toFixed(2);
        card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  };

  /* ---------- Skill meters ---------- */
  const setupSkillMeters = () => {
    const levels = document.querySelectorAll('.skills-detail-grid .skill-level');
    if (!levels.length) return;

    const meters = [];
    levels.forEach((level) => {
      const label = level.querySelector('strong')?.textContent.trim() || '';
      const key = normalize(label);
      let value = 1;
      if (key.includes('projet')) value = 3;
      else if (key.includes('reguliere') || key.includes('regulier')) value = 2;

      const meter = document.createElement('div');
      meter.className = 'hb-meter';
      meter.setAttribute('role', 'img');
      meter.setAttribute('aria-label', `Niveau : ${label || 'non précisé'}`);
      for (let i = 1; i <= 3; i += 1) {
        const segment = document.createElement('span');
        if (i <= value) segment.className = 'is-on';
        meter.appendChild(segment);
      }
      level.appendChild(meter);
      meters.push(meter);
    });

    if (reducedMotion || !('IntersectionObserver' in window)) {
      meters.forEach((meter) => meter.classList.add('is-in'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.4 });
    meters.forEach((meter) => observer.observe(meter));
  };

  /* ---------- Contact form ---------- */
  const setupContactForm = () => {
    const form = document.querySelector('[data-contact-form]');
    if (!form) return;
    const status = form.querySelector('[data-contact-status]');
    const submit = form.querySelector('[data-contact-submit]');

    const setStatus = (message, state) => {
      if (!status) return;
      status.textContent = message;
      if (state) status.dataset.state = state; else delete status.dataset.state;
    };

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const honey = form.querySelector('[name="_honey"]');
      if (honey && honey.value) return;

      const action = form.getAttribute('action');
      if (!action) return;

      submit?.setAttribute('disabled', 'disabled');
      setStatus('Envoi en cours…', 'pending');

      try {
        const response = await fetch(action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' }
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        form.reset();
        setStatus('Message envoyé. Merci, je te réponds rapidement.', 'success');
      } catch (_) {
        const name = form.querySelector('[name="name"]')?.value.trim() || '';
        const message = form.querySelector('[name="message"]')?.value.trim() || '';
        const mailto = `mailto:dd1700711@gmail.com?subject=${encodeURIComponent('Contact portfolio')}&body=${encodeURIComponent(`${name}\n\n${message}`)}`;
        if (status) {
          status.replaceChildren(document.createTextNode('Envoi impossible pour le moment. '));
          const fallback = document.createElement('a');
          fallback.href = mailto;
          fallback.textContent = 'Écrire par e-mail ↗';
          status.append(fallback);
          status.dataset.state = 'error';
        }
      } finally {
        submit?.removeAttribute('disabled');
      }
    });
  };

  /* ---------- Service worker ---------- */
  const registerServiceWorker = () => {
    if (!('serviceWorker' in navigator)) return;
    if (!/^https?:$/.test(location.protocol)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }, { once: true });
  };

  /* ---------- Portfolio motion: magnetic buttons, parallax portrait, cursor spotlight ---------- */
  const setupAnimations = () => {
    if (finePointer && !reducedMotion) {
      document.querySelectorAll('.button-primary, .button-secondary, .hero-cv-link, .hb-command').forEach((element) => {
        element.classList.add('hb-magnetic');
        element.addEventListener('pointermove', (event) => {
          const rect = element.getBoundingClientRect();
          const dx = (event.clientX - (rect.left + rect.width / 2)) / rect.width;
          const dy = (event.clientY - (rect.top + rect.height / 2)) / rect.height;
          element.style.translate = `${(dx * 6).toFixed(2)}px ${(dy * 6).toFixed(2)}px`;
        });
        element.addEventListener('pointerleave', () => {
          element.style.translate = '';
        });
      });
    }

    const portrait = document.querySelector('.hero-studio-portrait');
    if (portrait && !reducedMotion) {
      let ticking = false;
      const update = () => {
        ticking = false;
        const rect = portrait.getBoundingClientRect();
        const viewport = window.innerHeight || 1;
        const progress = (rect.top + rect.height / 2 - viewport / 2) / viewport;
        const shift = Math.max(-22, Math.min(22, -progress * 28));
        portrait.style.translate = `0 ${shift.toFixed(1)}px`;
      };
      window.addEventListener('scroll', () => {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
      }, { passive: true });
      update();
    }

    if (finePointer && !reducedMotion) {
      const spot = document.createElement('div');
      spot.className = 'hb-spotlight';
      spot.setAttribute('aria-hidden', 'true');
      body.appendChild(spot);
      let targetX = window.innerWidth / 2;
      let targetY = window.innerHeight / 3;
      let currentX = targetX;
      let currentY = targetY;
      let raf = 0;
      const render = () => {
        currentX += (targetX - currentX) * 0.12;
        currentY += (targetY - currentY) * 0.12;
        spot.style.transform = `translate3d(${currentX.toFixed(1)}px, ${currentY.toFixed(1)}px, 0)`;
        if (Math.abs(targetX - currentX) > 0.5 || Math.abs(targetY - currentY) > 0.5) {
          raf = requestAnimationFrame(render);
        } else {
          raf = 0;
        }
      };
      window.addEventListener('pointermove', (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
        spot.classList.add('is-active');
        if (!raf) raf = requestAnimationFrame(render);
      }, { passive: true });
      document.addEventListener('pointerleave', () => spot.classList.remove('is-active'));
    }
  };

  const boot = () => {
    setupPalette();
    setupBackToTop();
    setupGithubStats();
    setupProjectFilters();
    setupTilt();
    setupSkillMeters();
    setupContactForm();
    setupAnimations();
    registerServiceWorker();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();
