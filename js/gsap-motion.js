(() => {
  'use strict';

  if (!window.gsap || !window.ScrollTrigger) return;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const media = gsap.matchMedia();

  media.add({
    reduce: '(prefers-reduced-motion: reduce)',
    desktop: '(min-width: 769px)',
    mobile: '(max-width: 768px)'
  }, (context) => {
    const { reduce, desktop } = context.conditions;
    if (reduce) return;

    const intro = document.querySelector(
      '.hero-studio, .page-intro, .case-hero, .hero, .cv-hero, main > header'
    );

    if (intro) {
      const introItems = intro.matches('.hero-studio')
        ? [...intro.querySelectorAll('.hero-studio-name, h1, .hero-studio-lead, .hero-studio-actions, .hero-studio-award, .hero-studio-links')]
        : [...intro.querySelectorAll('h1, .eyebrow, .section-kicker, .case-kicker, p, .case-actions')].slice(0, 5);

      if (introItems.length) {
        gsap.from(introItems, {
          y: 22,
          opacity: 0,
          duration: 0.8,
          stagger: 0.09,
          ease: 'power3.out',
          delay: 0.12,
          clearProps: 'all'
        });
      }
    }

    const portrait = document.querySelector('.hero-studio-portrait');
    if (portrait) {
      gsap.from(portrait, {
        y: 28,
        opacity: 0,
        scale: 0.975,
        duration: 1.05,
        delay: 0.18,
        ease: 'power3.out',
        clearProps: 'all'
      });
    }

    const navLinks = gsap.utils.toArray('.site-nav a');
    if (navLinks.length && desktop) {
      gsap.from(navLinks, {
        y: -8,
        opacity: 0,
        duration: 0.45,
        stagger: 0.045,
        delay: 0.08,
        ease: 'power2.out',
        clearProps: 'all'
      });
    }

    const selectors = [
      '.work-section-heading',
      '.work-feature',
      '.work-product',
      '.work-other > *',
      '.site-map-links > a',
      '.notes-list > a',
      '.tools-strip',
      '.proof-card',
      '.skill-card',
      '.about-grid > *',
      '.about-principles',
      '.about-end',
      '.project-grid-all > *',
      '.certification-card',
      '.certificate-card',
      '.case-section',
      '.case-aside > *',
      '.contact-inner > *',
      '.cv-section',
      '.lab-module',
      '.post-card'
    ].join(',');

    const revealItems = gsap.utils.toArray(selectors).filter((element) => {
      return !element.closest('[data-reveal]') &&
        !element.closest('.lightbox') &&
        element.getBoundingClientRect().height > 0;
    });

    revealItems.forEach((element) => {
      gsap.fromTo(element,
        { y: context.conditions.mobile ? 18 : 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.72,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: element,
            start: 'top 88%',
            once: true,
            invalidateOnRefresh: true
          }
        }
      );
    });

    const mediaImages = gsap.utils.toArray('.work-product-image img, .case-cover > img, .about-portrait img');
    mediaImages.forEach((image) => {
      gsap.fromTo(image, { scale: 1.045 }, {
        scale: 1,
        duration: 1.1,
        ease: 'power2.out',
        scrollTrigger: { trigger: image, start: 'top 92%', once: true }
      });
    });

    ScrollTrigger.refresh();
  });

  window.addEventListener('pagehide', () => media.revert(), { once: true });
})();