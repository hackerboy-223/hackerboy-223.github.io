/* Apple-grade IntersectionObserver reveal engine — zero scroll-event layout thrashing. */
(() => {
  'use strict';
  const body = document.body;
  if (!body) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches || !('IntersectionObserver' in window)) return;

  const home = body.dataset.page === 'home';
  const selectors = home
    ? '.section-heading, .project-card, .expertise-item, .stack-group, .proof-grid > div, .exploit-feature, .social-card, .about-grid > div, .lab-gateway-card, .hb3d-heading, .hb3d-project, .home-pillar, .portfolio-about, .proof-strip, .contact-grid, .contact-panel, .section-heading + *, .skills-grid > *, .timeline-item'
    : '.page-intro, .case-hero, .article-hero, .profile-fact, .case-aside-card, .timeline-item, .course-card, .social-card, .section-action, .project-card, .expertise-item, .about-grid > div, .certificate-gallery, .certificate-stack, .lab-gateway-card, .contact-panel, .skills-grid > *';

  const targets = [...new Set([...document.querySelectorAll(selectors)].filter(el => {
    if (el.classList.contains('reveal')) return false;
    if (el.matches('[hidden], .is-hidden') || el.closest('[hidden], .is-hidden')) return false;
    return true;
  }))];

  if (!targets.length) return;

  const viewportH = window.innerHeight || 900;
  targets.forEach((el, index) => {
    el.setAttribute('data-immersive', '');
    el.style.setProperty('--immersive-delay', (index % 3) * 36 + 'ms');
    const rect = el.getBoundingClientRect();
    if (rect.top < viewportH * 0.96 && rect.bottom > 0) {
      el.classList.add('is-visible');
    }
  });

  document.documentElement.classList.add('immersive-ready');

  const pending = targets.filter(el => !el.classList.contains('is-visible'));
  if (!pending.length) return;

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.04, rootMargin: '0px 0px 80px 0px' });

  pending.forEach(el => observer.observe(el));
})();
