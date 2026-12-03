(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  root.classList.add('js', 'js-enabled');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const imageContainers = '.project-visual, .card-image, .case-cover, .article-cover, .db-story-visual, .db-story-mobile, .about-image, .vision-image, .certificate-stack, .certificate-gallery, .brand-mark';

  function recoverImage(image) {
    const fallback = image.dataset.fallback;
    if (fallback && image.dataset.fallbackUsed !== 'true') {
      image.dataset.fallbackUsed = 'true';
      image.removeAttribute('srcset');
      image.src = fallback;
      return;
    }

    image.classList.add('is-image-unavailable');
    const container = image.closest(imageContainers);
    if (container) container.classList.add('has-image-error');
  }

  document.querySelectorAll('img').forEach(image => {
    image.addEventListener('error', () => recoverImage(image));
    if (image.loading !== 'lazy' && image.complete && image.naturalWidth === 0) recoverImage(image);
  });


  const SVG_NS = 'http://www.w3.org/2000/svg';
  function buildSvgIcon(paths, filled = false) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', filled ? 'currentColor' : 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.85');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('aria-hidden', 'true');
    svg.classList.add('hb-icon');
    paths.forEach(([tag, attrs]) => {
      const node = document.createElementNS(SVG_NS, tag);
      Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, String(v)));
      svg.appendChild(node);
    });
    return svg;
  }

  function setTheme(theme, persist = true) {
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    if (persist) { try { localStorage.setItem('hb-theme', theme); } catch (_) { /* Storage may be disabled. */ } }
    const button = document.querySelector('#theme-toggle');
    if (button) {
      const isDark = theme === 'dark';
      const icon = isDark
        ? buildSvgIcon([
            ['circle', { cx: 12, cy: 12, r: 4 }],
            ['path', { d: 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41' }]
          ])
        : buildSvgIcon([['path', { d: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z' }]]);
      button.replaceChildren(icon);
      button.setAttribute('aria-label', isDark ? 'Activer le thème clair' : 'Activer le thème sombre');
      button.title = isDark ? 'Passer au thème clair' : 'Passer au thème sombre';
      if (persist && !reducedMotion) {
        button.classList.remove('is-switching');
        void button.offsetWidth;
        button.classList.add('is-switching');
      }
    }
  }

  const colorPreference = window.matchMedia('(prefers-color-scheme: dark)');
  let savedTheme = null;
  try { savedTheme = localStorage.getItem('hb-theme'); } catch (_) { /* Private browsing. */ }
  setTheme(savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : (colorPreference.matches ? 'dark' : 'light'), false);
  colorPreference.addEventListener?.('change', event => {
    let override = null;
    try { override = localStorage.getItem('hb-theme'); } catch (_) {}
    if (override !== 'dark' && override !== 'light') setTheme(event.matches ? 'dark' : 'light', false);
  });
  document.querySelector('#theme-toggle')?.addEventListener('click', () => {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  const menu = document.querySelector('#site-nav');
  const menuButton = document.querySelector('#menu-toggle');
  let menuPreviousFocus = null;
  const menuFocusables = () => [
    menuButton,
    ...(menu ? [...menu.querySelectorAll('a[href]')] : []),
    document.querySelector('#theme-toggle')
  ].filter(node => node && !node.hasAttribute('disabled'));

  function closeMenu(restoreFocus = false) {
    if (!menu || !menuButton) return;
    menu.classList.remove('is-open');
    menuButton.classList.remove('is-open');
    menuButton.setAttribute('aria-expanded', 'false');
    body.classList.remove('menu-open');
    if (restoreFocus) (menuPreviousFocus || menuButton).focus();
    menuPreviousFocus = null;
  }

  menuButton?.addEventListener('click', () => {
    if (!menu) return;
    const open = !menu.classList.contains('is-open');
    if (open) {
      menuPreviousFocus = document.activeElement;
      menu.classList.add('is-open');
      menuButton.classList.add('is-open');
      menuButton.setAttribute('aria-expanded', 'true');
      body.classList.add('menu-open');
      menu.querySelector('a[href]')?.focus();
    } else closeMenu(false);
  });
  menu?.querySelectorAll('a').forEach(link => link.addEventListener('click', () => closeMenu(false)));
  window.matchMedia('(min-width: 981px)').addEventListener?.('change', event => {
    if (event.matches) closeMenu(false);
  });
  document.addEventListener('keydown', event => {
    if (!menu?.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeMenu(true);
      return;
    }
    if (event.key === 'Tab') {
      const focusables = menuFocusables();
      if (!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length - 1];
      if (event.shiftKey && (document.activeElement === first || !focusables.includes(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
  document.addEventListener('click', event => {
    if (menu?.classList.contains('is-open') && !menu.contains(event.target) && !menuButton?.contains(event.target)) closeMenu(false);
  });

  const cards = [...document.querySelectorAll('.post-card')];
  const filterButtons = [...document.querySelectorAll('.filter-button')];
  const search = document.querySelector('#article-search');
  const emptyState = document.querySelector('#empty-state');
  let activeFilter = new URLSearchParams(window.location.search).get('filter') || 'all';
  if (!['all', 'programmation', 'informatique', 'cybersécurité', 'apropos'].includes(activeFilter)) activeFilter = 'all';

  const searchIconHost = document.querySelector('.search-field > span[aria-hidden="true"]');
  if (searchIconHost) {
    searchIconHost.replaceChildren(buildSvgIcon([
      ['circle', { cx: 11, cy: 11, r: 7 }],
      ['path', { d: 'm21 21-4.3-4.3' }]
    ]));
  }

  function updateCards() {
    const query = (search?.value || '').trim().toLowerCase();
    let visible = 0;
    cards.forEach(card => {
      const matchesFilter = activeFilter === 'all' || card.dataset.category === activeFilter;
      const matchesSearch = !query || (card.dataset.search || card.textContent.toLowerCase()).includes(query);
      const show = matchesFilter && matchesSearch;
      card.classList.toggle('is-hidden', !show);
      if (show) visible += 1;
    });
    if (emptyState) emptyState.hidden = visible !== 0;
  }
  filterButtons.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    filterButtons.forEach(item => {
      item.classList.toggle('is-active', item === button);
      item.setAttribute('aria-pressed', String(item === button));
    });
    updateCards();
  }));
  if (filterButtons.length && activeFilter !== 'all') {
    const requestedButton = filterButtons.find(button => button.dataset.filter === activeFilter);
    if (requestedButton) {
      filterButtons.forEach(item => item.classList.toggle('is-active', item === requestedButton));
    }
  }
  filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item.classList.contains('is-active'))));
  updateCards();
  search?.addEventListener('input', updateCards);

  const replies = {
    python: 'Python est parfait pour apprendre : commence par les variables, les conditions, les boucles, puis construis un petit script utile.',
    javascript: 'JavaScript donne du comportement à une page. Travaille d’abord le DOM, les événements et les fonctions asynchrones.',
    html: 'HTML décrit la structure et le sens d’une page. Utilise les balises sémantiques avant de penser au style.',
    css: 'CSS organise la présentation. Pars d’un système de tokens, d’une grille simple et de quelques états interactifs bien définis.',
    cyber: 'En cybersécurité, commence par les fondamentaux : mots de passe uniques, mises à jour, sauvegardes et moindre privilège.',
    hacker: 'Un hacker est surtout une personne qui comprend les systèmes et cherche à les explorer. Le cadre légal et l’éthique restent non négociables.',
    default: 'Je peux t’orienter sur Python, JavaScript, HTML, CSS ou les bases de la cybersécurité. Essaie un mot-clé.'
  };
  function answer(question) {
    const text = question.toLowerCase();
    const key = Object.keys(replies).find(item => item !== 'default' && text.includes(item));
    return replies[key || 'default'];
  }
  const botReply = document.querySelector('#bot-reply');
  const botInput = document.querySelector('#bot-input');
  document.querySelectorAll('[data-question]').forEach(button => button.addEventListener('click', () => {
    if (botReply) botReply.textContent = answer(button.dataset.question);
  }));
  document.querySelector('#bot-form')?.addEventListener('submit', event => {
    event.preventDefault();
    if (!botInput?.value.trim()) return;
    if (botReply) botReply.textContent = answer(botInput.value);
    botInput.value = '';
  });

  const toc = document.querySelector('#toc');
  const articleContent = document.querySelector('.article-content');
  if (toc && articleContent) {
    articleContent.querySelectorAll('h2').forEach((heading, index) => {
      if (!heading.id) heading.id = `section-${index + 1}`;
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent;
      toc.appendChild(link);
    });
  }

  const revealSelector = body.dataset.page === 'home'
    ? '.section-heading, .proof-grid > div, .social-card, .contact-panel'
    : '.section-heading, .project-card, .post-card, .expertise-item, .signal-grid > div, .bot-card, .article-content > section, .exploit-feature, .story-section, .certificate-gallery figure, .contact-panel, .social-card';
  const revealTargets = [...document.querySelectorAll(revealSelector)];
  revealTargets.forEach((target, index) => {
    target.classList.add('reveal');
    target.style.setProperty('--reveal-delay', `${Math.min(index * 42, 280)}ms`);
  });
  if (!reducedMotion && 'IntersectionObserver' in window) {
    document.body.classList.add('motion-ready');
    const vh = window.innerHeight || 900;
    revealTargets.forEach(target => {
      const r = target.getBoundingClientRect();
      if (r.top < vh * 0.96 && r.bottom > 0) target.classList.add('is-visible');
    });
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: .04, rootMargin: '0px 0px 80px 0px' });
    revealTargets.forEach(target => {
      if (!target.classList.contains('is-visible')) observer.observe(target);
    });
  } else {
    revealTargets.forEach(target => target.classList.add('is-visible'));
  }
})();

/* Motion system: cached scroll progress, live terminal and scroll-aware navigation. */
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const header = document.querySelector('.site-header');
  const progress = document.createElement('div');
  progress.className = 'page-scroll-progress';
  progress.setAttribute('aria-hidden', 'true');
  document.body.appendChild(progress);
  let scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  const measureScrollable = () => {
    scrollable = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
  };
  let ticking = false;
  let lastScrolled = false;
  const updateScrollState = () => {
    const y = window.scrollY;
    const ratio = Math.min(1, Math.max(0, y / scrollable));
    progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
    const isScrolled = y > 24;
    if (isScrolled !== lastScrolled) {
      lastScrolled = isScrolled;
      document.body.classList.toggle('is-scrolling', isScrolled);
      if (header) header.classList.toggle('is-scrolled', isScrolled);
    }
    ticking = false;
  };
  window.addEventListener('scroll', () => {
    if (!ticking) { window.requestAnimationFrame(updateScrollState); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', () => { measureScrollable(); updateScrollState(); }, { passive: true });
  window.addEventListener('load', () => { measureScrollable(); updateScrollState(); }, { once: true });
  updateScrollState();

  const navSections = [...document.querySelectorAll('main section[id]')];
  const inPageLinks = [...document.querySelectorAll('.lab-subnav a[href^="#"], .site-nav a[href^="#"]')];
  if (navSections.length && inPageLinks.length && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        inPageLinks.forEach(link => {
          const href = new URL(link.href, window.location.href);
          const active = href.hash === `#${entry.target.id}`;
          link.classList.toggle('is-active', active);
          link.classList.toggle('is-current', active);
          if (active) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-34% 0px -58% 0px', threshold: 0 });
    navSections.forEach(section => sectionObserver.observe(section));
  }

  const initialStatus = document.querySelector('[data-terminal-status]');
  if (initialStatus && !reducedMotion) {
    const statuses = ['disponible · projets web', 'disponible · open source', 'disponible · stages', 'disponible · échanges techniques'];
    let index = 0;
    window.setInterval(() => {
      const live = document.querySelector('[data-terminal-status]');
      if (!live) return;
      index = (index + 1) % statuses.length;
      if (typeof live.animate === 'function') {
        live.animate(
          [{ opacity: .35, transform: 'translateY(3px)' }, { opacity: 1, transform: 'translateY(0)' }],
          { duration: 240, easing: 'cubic-bezier(.23,1,.32,1)' }
        );
      }
      live.textContent = statuses[index];
    }, 3200);
  }

  const heroConsole = document.querySelector('.hero-console');
  const consoleBody = heroConsole?.querySelector('.console-body');
  if (heroConsole && consoleBody) {
    const defaultNodes = [...consoleBody.childNodes].map(n => n.cloneNode(true));
    const views = {
      profil: null,
      stack: {
        rows: [
          ['cat stack.front', 'HTML · CSS · JavaScript · TypeScript · React · Next.js'],
          ['cat stack.back', 'Python · PHP · Laravel · API REST · PostgreSQL · Supabase'],
          ['cat stack.ops', 'Git · GitHub · Linux · Vercel · Render']
        ],
        tags: ['full-stack', 'responsive & accessible'],
        link: { label: 'Explorer l’expertise →', href: '#expertise' }
      },
      palmares: {
        rows: [
          ['cat malibots-2025.log', '1re place · Médaille d’or Développement Web'],
          ['cat formation.txt', 'Lycée Technique de Bamako · STI Génie électronique'],
          ['cat methode.txt', 'Comprendre → Construire → Tester → Améliorer']
        ],
        tags: ['MaliBots 2025', 'certificats vérifiés'],
        link: { label: 'Voir les certificats →', href: '#exploits' }
      },
      projets: {
        rows: [
          ['ls -1 featured/', 'ZeroCode · Agent de codage Python CLI/TUI'],
          ['cat prod/diamond-block', 'Boutique e-commerce Next.js · Supabase · Vercel'],
          ['cat labs/ai', 'H@CKERBOY GPT · HOPE! · Fable 5']
        ],
        tags: ['open source', 'en production'],
        link: { label: 'Parcourir les projets →', href: '#projets' }
      }
    };

    const tabs = document.createElement('div');
    tabs.className = 'console-tabs';
    tabs.setAttribute('role', 'tablist');
    tabs.setAttribute('aria-label', 'Vues du terminal H@CKERBOY');
    const labels = { profil: 'profil', stack: 'stack', palmares: 'palmarès', projets: 'projets' };
    const tabButtons = Object.keys(views).map(key => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'console-tab' + (key === 'profil' ? ' is-active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(key === 'profil'));
      btn.textContent = labels[key];
      btn.addEventListener('click', () => {
        tabButtons.forEach(b => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        consoleBody.replaceChildren();
        if (key === 'profil') {
          defaultNodes.forEach(n => consoleBody.appendChild(n.cloneNode(true)));
          const liveStatus = consoleBody.querySelector('[data-terminal-status]');
          if (liveStatus && initialStatus) liveStatus.textContent = initialStatus.textContent;
          return;
        }
        const data = views[key];
        data.rows.forEach(([cmd, out], i) => {
          const pCmd = document.createElement('p');
          pCmd.className = 'console-line-enter';
          pCmd.style.animationDelay = `${i * 55}ms`;
          const prompt = document.createElement('span');
          prompt.className = 'prompt';
          prompt.textContent = '➜ ';
          const cmdSpan = document.createElement('span');
          cmdSpan.className = 'cyan';
          cmdSpan.textContent = cmd;
          pCmd.append(prompt, cmdSpan);

          const pOut = document.createElement('p');
          pOut.className = 'console-output console-line-enter';
          pOut.style.animationDelay = `${i * 55 + 25}ms`;
          pOut.textContent = out;
          consoleBody.append(pCmd, pOut);
        });
        const tagWrap = document.createElement('div');
        tagWrap.className = 'console-tags console-line-enter';
        data.tags.forEach(t => {
          const s = document.createElement('span');
          s.textContent = t;
          tagWrap.appendChild(s);
        });
        const actionLink = document.createElement('a');
        actionLink.className = 'console-action-link console-line-enter';
        actionLink.href = data.link.href;
        actionLink.textContent = data.link.label;
        consoleBody.append(tagWrap, actionLink);
      });
      tabs.appendChild(btn);
      return btn;
    });
    heroConsole.appendChild(tabs);
  }

  document.querySelectorAll('.filter-button').forEach(button => button.addEventListener('click', () => {
    if (reducedMotion) return;
    document.querySelectorAll('.post-card:not(.is-hidden)').forEach((card, index) => {
      card.style.setProperty('--reveal-delay', `${index * 35}ms`);
      card.animate([{ opacity: .35, transform: 'translateY(7px) scale(.985)' }, { opacity: 1, transform: 'translateY(0) scale(1)' }], { duration: 260, delay: index * 35, easing: 'cubic-bezier(.23,1,.32,1)' });
    });
  }));

  const tocLinks = [...document.querySelectorAll('.toc a')];
  const headings = tocLinks.map(link => { try { return link.hash ? document.getElementById(decodeURIComponent(link.hash.slice(1))) : null; } catch (_) { return null; } }).filter(Boolean);
  if (tocLinks.length && 'IntersectionObserver' in window) {
    const tocObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) tocLinks.forEach(link => link.classList.toggle('is-current', link.hash === `#${entry.target.id}`));
      });
    }, { rootMargin: '-18% 0px -68% 0px', threshold: 0 });
    headings.forEach(heading => tocObserver.observe(heading));
  }

  document.querySelectorAll('.bot-chips button, #bot-form button').forEach(button => button.addEventListener('click', () => {
    const reply = document.querySelector('#bot-reply');
    if (!reply || reducedMotion) return;
    reply.animate([{ opacity: .35, transform: 'translateY(5px)' }, { opacity: 1, transform: 'translateY(0)' }], { duration: 260, easing: 'cubic-bezier(.23,1,.32,1)' });
  }));
})();


/* Enrichment: article interactions */
(() => {
  const progress = document.querySelector('.reading-progress span');
  const article = document.querySelector('.article-content');
  if (progress && article) {
    progress.style.width = '100%';
    progress.style.transformOrigin = 'left center';
    let artStart = 0;
    let artTotal = 1;
    let raf = false;
    const measureArticle = () => {
      artStart = article.getBoundingClientRect().top + window.scrollY - 180;
      artTotal = Math.max(1, article.offsetHeight - window.innerHeight * .55);
    };
    const updateProgress = () => {
      const ratio = Math.min(1, Math.max(0, (window.scrollY - artStart) / artTotal));
      progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      raf = false;
    };
    measureArticle();
    updateProgress();
    window.addEventListener('scroll', () => {
      if (!raf) { raf = true; requestAnimationFrame(updateProgress); }
    }, { passive: true });
    window.addEventListener('resize', () => { measureArticle(); updateProgress(); }, { passive: true });
    window.addEventListener('load', () => { measureArticle(); updateProgress(); }, { once: true });
  }

  const saveButton = document.querySelector('#save-article');
  const slug = document.body.dataset.postSlug;
  if (saveButton && slug) {
    const key = `hackerboy-saved-${slug}`;
    const setSavedState = saved => {
      saveButton.classList.toggle('is-saved', saved);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', saved ? 'currentColor' : 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.85');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.setAttribute('focusable', 'false');
      svg.setAttribute('aria-hidden', 'true');
      svg.classList.add('hb-icon');
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', 'm19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16Z');
      svg.appendChild(p);
      const txt = document.createElement('span');
      txt.textContent = saved ? 'Enregistré' : 'Enregistrer';
      saveButton.replaceChildren(svg, txt);
      saveButton.setAttribute('aria-pressed', String(saved));
    };
    let saved = false;
    try { saved = localStorage.getItem(key) === 'true'; } catch (_) { /* storage blocked */ }
    setSavedState(saved);
    saveButton.addEventListener('click', () => {
      saved = !saved;
      try { localStorage.setItem(key, String(saved)); } catch (_) { /* keep button usable in private mode */ }
      setSavedState(saved);
    });
  }

  document.querySelectorAll('[data-quiz]').forEach(quiz => {
    const feedback = quiz.querySelector('.quiz-feedback');
    quiz.querySelectorAll('[data-quiz-answer]').forEach(option => option.addEventListener('click', () => {
      const correct = option.dataset.quizAnswer === option.dataset.quizCorrect;
      quiz.querySelectorAll('[data-quiz-answer]').forEach(item => item.classList.remove('is-correct', 'is-wrong'));
      option.classList.add(correct ? 'is-correct' : 'is-wrong');
      if (feedback) feedback.textContent = correct ? 'Bonne réponse. Tu peux continuer.' : 'Pas tout à fait. Relis le passage puis réessaie.';
    }));
  });

  const htmlInput = document.querySelector('#html-lab-input');
  const htmlPreview = document.querySelector('#html-lab-preview h3');
  htmlInput?.addEventListener('input', () => { if (htmlPreview) htmlPreview.textContent = htmlInput.value || 'Ton titre apparaîtra ici'; });

  const hue = document.querySelector('#css-hue');
  const radius = document.querySelector('#css-radius');
  const cssCard = document.querySelector('#css-lab-card');
  const hueValue = document.querySelector('#css-hue-value');
  const radiusValue = document.querySelector('#css-radius-value');
  const updateCssLab = () => {
    if (!cssCard) return;
    const hueNumber = hue?.value || 160;
    const radiusNumber = radius?.value || 18;
    cssCard.style.background = `hsl(${hueNumber} 65% 48% / .18)`;
    cssCard.style.borderColor = `hsl(${hueNumber} 65% 48% / .5)`;
    cssCard.style.borderRadius = `${radiusNumber}px`;
    if (hueValue) hueValue.textContent = `${hueNumber}°`;
    if (radiusValue) radiusValue.textContent = `${radiusNumber}px`;
  };
  hue?.addEventListener('input', updateCssLab);
  radius?.addEventListener('input', updateCssLab);
  updateCssLab();

  let counter = 0;
  const counterValue = document.querySelector('#counter-value');
  document.querySelector('#counter-add')?.addEventListener('click', () => { counter += 1; if (counterValue) counterValue.textContent = counter; });
  document.querySelector('#counter-reset')?.addEventListener('click', () => { counter = 0; if (counterValue) counterValue.textContent = counter; });

  const pythonInput = document.querySelector('#python-lab-input');
  const pythonOutput = document.querySelector('#python-lab-output');
  document.querySelector('#python-lab-run')?.addEventListener('click', () => {
    const names = (pythonInput?.value || '').split(',').map(name => name.trim()).filter(Boolean).slice(0, 6);
    if (pythonOutput) pythonOutput.textContent = names.length ? names.map(name => `Bonjour ${name} !`).join('\n') : 'Ajoute au moins un prénom.';
  });

  const passwordInput = document.querySelector('#password-lab-input');
  const strengthBar = document.querySelector('#strength-bar');
  const strengthLabel = document.querySelector('#strength-label');
  passwordInput?.addEventListener('input', () => {
    const value = passwordInput.value;
    const score = Math.min(5, (value.length >= 12 ? 2 : value.length >= 8 ? 1 : 0) + (/[A-Z]/.test(value) ? 1 : 0) + (/[0-9]/.test(value) ? 1 : 0) + (/[^A-Za-z0-9]/.test(value) ? 1 : 0));
    const labels = ['Aucune donnée saisie.', 'Très faible.', 'À renforcer.', 'Correcte, mais améliorable.', 'Bonne base.', 'Solide pour un exercice local.'];
    if (strengthBar) { strengthBar.style.width = `${score * 20}%`; strengthBar.style.background = score < 2 ? 'var(--danger)' : score < 4 ? 'var(--warning)' : 'var(--accent)'; }
    if (strengthLabel) strengthLabel.textContent = labels[score];
  });

  document.querySelectorAll('.certificate-gallery img').forEach(image => image.addEventListener('click', () => {
    const overlay = document.createElement('div');
    overlay.className = 'image-lightbox';
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Fermer l’image');
    close.textContent = '×';
    const enlarged = document.createElement('img');
    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt;
    overlay.append(close, enlarged);
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Aperçu du certificat');
    document.body.appendChild(overlay);
    const dismiss = () => {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      image.focus?.();
    };
    const onKey = event => {
      if (event.key === 'Escape') dismiss();
      if (event.key === 'Tab') { event.preventDefault(); close.focus(); }
    };
    overlay.addEventListener('click', event => { if (event.target === overlay || event.target === close) dismiss(); });
    document.addEventListener('keydown', onKey);
    close.focus();
  }));
})();


(() => { const button=document.querySelector('#cv-print'); if(button) button.addEventListener('click',()=>window.print()); })();

/* Portfolio 2.0: Smart Media Slots ([data-media-slot]) & Configurable Contact Email
   - window.HB_AVAILABLE_MEDIA is auto-synchronized by scripts/validate-site.mjs whenever
     real screenshots (.webp/.png/.jpg), videos (.mp4/.webm), or portraits are added in media/.
   - When a file is not yet in HB_AVAILABLE_MEDIA, the slot displays a clean engineering placeholder
     with a one-click path copy button and triggers zero 404 requests.
   - When a file is present in HB_AVAILABLE_MEDIA, screenshots/portraits mount lazy-loaded images
     with click-to-zoom lightbox, and video slots mount a deferred HTML5 video player. */
window.HB_AVAILABLE_MEDIA = ["media/portrait/drissa-diarra.webp"];

(() => {
  'use strict';

  const available = new Set(Array.isArray(window.HB_AVAILABLE_MEDIA) ? window.HB_AVAILABLE_MEDIA : []);
  const isSubdir = /\/(projects|posts)\//.test(window.location.pathname);
  const resolveMediaUrl = relPath => {
    const clean = String(relPath || '').replace(/^\.?\//, '');
    return (isSubdir ? '../' : './') + clean;
  };

  const openLightbox = (src, alt, returnFocusEl) => {
    const overlay = document.createElement('div');
    overlay.className = 'image-lightbox';
    const close = document.createElement('button');
    close.type = 'button';
    close.setAttribute('aria-label', 'Fermer l’aperçu agrandi');
    close.textContent = '×';
    const enlarged = document.createElement('img');
    enlarged.src = src;
    enlarged.alt = alt || 'Aperçu agrandi';
    overlay.append(close, enlarged);
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', alt || 'Aperçu agrandi du projet');
    document.body.appendChild(overlay);
    const dismiss = () => {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      returnFocusEl?.focus?.();
    };
    const onKey = event => {
      if (event.key === 'Escape') dismiss();
      if (event.key === 'Tab') { event.preventDefault(); close.focus(); }
    };
    overlay.addEventListener('click', event => {
      if (event.target === overlay || event.target === close) dismiss();
    });
    document.addEventListener('keydown', onKey);
    close.focus();
  };

  document.querySelectorAll('[data-media-slot]').forEach(slot => {
    const kind = slot.getAttribute('data-media-slot');
    const relSrc = (slot.getAttribute('data-media-src') || '').replace(/^\.?\//, '');
    const relPoster = (slot.getAttribute('data-media-poster') || '').replace(/^\.?\//, '');
    const alt = slot.getAttribute('data-media-alt') || slot.getAttribute('data-media-title') || 'Média du projet';
    const frame = slot.querySelector('.media-slot-frame');
    if (!frame || !relSrc) return;

    if (available.has(relSrc)) {
      if (kind === 'screenshot' || kind === 'portrait') {
        const img = document.createElement('img');
        img.className = 'media-slot-img';
        img.src = resolveMediaUrl(relSrc);
        img.alt = alt;
        img.loading = 'lazy';
        img.decoding = 'async';
        img.tabIndex = 0;
        img.setAttribute('role', 'button');
        img.setAttribute('aria-label', alt + ' (cliquer pour agrandir)');
        img.addEventListener('click', () => openLightbox(img.currentSrc || img.src, alt, img));
        img.addEventListener('keydown', event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            openLightbox(img.currentSrc || img.src, alt, img);
          }
        });
        img.addEventListener('error', () => {
          img.remove();
        });
        frame.replaceChildren(img);
      } else if (kind === 'video') {
        const placeholder = frame.querySelector('.media-slot-placeholder');
        const mountPlayer = () => {
          const video = document.createElement('video');
          video.className = 'media-slot-player';
          video.controls = true;
          video.playsInline = true;
          video.muted = true;
          video.preload = 'metadata';
          video.setAttribute('aria-label', alt);
          if (relPoster && available.has(relPoster)) {
            video.poster = resolveMediaUrl(relPoster);
          }
          const sourceMp4 = document.createElement('source');
          sourceMp4.src = resolveMediaUrl(relSrc);
          sourceMp4.type = 'video/mp4';
          video.appendChild(sourceMp4);
          frame.replaceChildren(video);
          video.play?.().catch(() => {});
        };
        if (placeholder) {
          const trigger = document.createElement('button');
          trigger.type = 'button';
          trigger.className = 'media-video-trigger';
          trigger.textContent = '▶ Charger la démonstration vidéo';
          trigger.addEventListener('click', mountPlayer);
          placeholder.appendChild(trigger);
        } else {
          mountPlayer();
        }
      }
      return;
    }

    // File is not yet added in media/: upgrade placeholder with studio wireframe chrome, SVG badge & one-click path copy
    const placeholder = frame.querySelector('.media-slot-placeholder');
    if (placeholder) {
      if (!frame.querySelector('.media-slot-chrome')) {
        const chrome = document.createElement('div');
        chrome.className = 'media-slot-chrome';
        const dots = document.createElement('span');
        dots.className = 'media-slot-dots';
        dots.setAttribute('aria-hidden', 'true');
        dots.innerHTML = '<i></i><i></i><i></i>';
        const fname = document.createElement('span');
        fname.textContent = relSrc.split('/').slice(-2).join('/');
        const fmt = document.createElement('span');
        fmt.className = 'media-slot-format';
        fmt.textContent = kind === 'video' ? 'MP4 · 16:9' : kind === 'portrait' ? 'WEBP · 4:5' : 'WEBP · 16:10';
        chrome.append(dots, fname, fmt);
        frame.prepend(chrome);
      }
      if (!placeholder.querySelector('.media-slot-icon')) {
        const iconWrap = document.createElement('div');
        iconWrap.className = 'media-slot-icon';
        iconWrap.setAttribute('aria-hidden', 'true');
        const svgPath = kind === 'video'
          ? '<svg class="hb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="3"/><polygon points="10 9 16 12 10 15 10 9"/></svg>'
          : kind === 'portrait'
            ? '<svg class="hb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M7 18a5 5 0 0 1 10 0"/></svg>'
            : '<svg class="hb-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18"/><circle cx="8.5" cy="13.5" r="1.5"/><path d="m21 17-4.5-4.5L9 20"/></svg>';
        iconWrap.innerHTML = svgPath;
        placeholder.prepend(iconWrap);
      }
      if (!placeholder.querySelector('.media-copy-path')) {
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'media-copy-path';
        copyBtn.textContent = 'Copier le chemin cible';
        copyBtn.setAttribute('aria-label', 'Copier le chemin du fichier média : ' + relSrc);
        copyBtn.addEventListener('click', async () => {
          try {
            if (navigator.clipboard?.writeText) {
              await navigator.clipboard.writeText(relSrc);
              copyBtn.textContent = 'Chemin copié ✓';
              window.setTimeout(() => { copyBtn.textContent = 'Copier le chemin cible'; }, 2000);
            }
          } catch (_) {}
        });
        placeholder.appendChild(copyBtn);
      }
    }
  });

  // Case study TOC scroll-spy highlighting (.case-toc)
  const caseToc = document.querySelector('.case-toc');
  if (caseToc) {
    const tocLinks = [...caseToc.querySelectorAll('a[href^="#"]')];
    const tocEntries = tocLinks.map(a => ({
      link: a,
      section: document.getElementById(a.getAttribute('href').slice(1))
    })).filter(x => x.section);
    if (tocEntries.length) {
      let rafId = false;
      const syncCaseToc = () => {
        let activeIdx = 0;
        const threshold = Math.max(140, window.innerHeight * 0.25);
        for (let i = 0; i < tocEntries.length; i++) {
          if (tocEntries[i].section.getBoundingClientRect().top <= threshold) activeIdx = i;
        }
        tocEntries.forEach((entry, i) => {
          entry.link.classList.toggle('is-current', i === activeIdx);
        });
        rafId = false;
      };
      window.addEventListener('scroll', () => {
        if (!rafId) { rafId = true; requestAnimationFrame(syncCaseToc); }
      }, { passive: true });
      syncCaseToc();
    }
  }

  if (!reducedMotion) {
    const progress = document.createElement('div');
    progress.className = 'scroll-progress';
    progress.setAttribute('aria-hidden', 'true');
    body.appendChild(progress);
    let frame = 0;
    const sync = () => {
      const max = root.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      progress.style.transform = `scaleX(${ratio.toFixed(4)})`;
      frame = 0;
    };
    const request = () => {
      if (!frame) frame = window.requestAnimationFrame(sync);
    };
    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });
    sync();
  }

  // Hydrate optional email slot if configured in data-contact-email or window.HB_CONTACT_EMAIL
  document.querySelectorAll('[data-contact-email]').forEach(node => {
    const email = (node.getAttribute('data-contact-email') || window.HB_CONTACT_EMAIL || '').trim();
    if (!email || !email.includes('@')) return;
    const link = document.createElement('a');
    link.href = 'mailto:' + email;
    link.textContent = email;
    node.replaceChildren(document.createTextNode('E-mail direct : '), link);
  });
})();
