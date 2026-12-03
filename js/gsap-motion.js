(() => {
  'use strict';

  if (!window.gsap || !window.ScrollTrigger) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const { gsap, ScrollTrigger } = window;
  gsap.registerPlugin(ScrollTrigger);

  const media = gsap.matchMedia();

  media.add({
    reduce: '(prefers-reduced-motion: reduce)',
    desktop: '(min-width: 1024px)',
    compact: '(max-width: 1023px)'
  }, (context) => {
    const { reduce, desktop } = context.conditions;
    if (reduce) return;

    /* 1. Page entrance: restrained fade + translateY (14px -> 0), no navbar jitter. */
    const intro = document.querySelector(
      '.hero-studio, .page-intro, .case-hero, .article-hero, .cv-hero'
    );

    if (intro) {
      const introItems = intro.matches('.hero-studio')
        ? [...intro.querySelectorAll('.hero-studio-name, h1, .hero-studio-lead, .hero-studio-actions, .hero-studio-award, .hero-studio-links')]
        : [...intro.querySelectorAll('.eyebrow, .case-kicker, .article-kicker, .cv-kicker, h1, p, .case-actions, .cv-actions')].slice(0, 5);

      if (introItems.length) {
        gsap.from(introItems, {
          y: 14,
          opacity: 0,
          duration: 0.56,
          stagger: 0.085,
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      }
    }

    const portrait = document.querySelector('.hero-studio-portrait');
    if (portrait) {
      gsap.from(portrait, {
        y: 14,
        opacity: 0,
        scale: 0.985,
        duration: 0.65,
        delay: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity'
      });
    }

    /* 2. Restrained scroll-triggered batch reveals (max 5 siblings, transform + opacity only). */
    const selectors = [
      '.tools-strip',
      '.work-section-heading',
      '.work-other > *',
      '.site-map-links > a',
      '.notes-list > a',
      '.skill-detail-card',
      '.skill-card',
      '.about-grid > *',
      '.about-end',
      '.certification-result',
      '.certificate-card',
      '.contact-page-card',
      '.composer-card',
      '.case-section',
      '.case-aside > *',
      '.cv-section',
      '.post-card'
    ].join(',');

    const revealItems = gsap.utils.toArray(selectors).filter((element) => {
      if (element.closest('[data-reveal]') || element.closest('.lightbox')) return false;
      const rect = element.getBoundingClientRect();
      return rect.height > 0 && rect.top > window.innerHeight * 0.92;
    });

    if (revealItems.length) {
      gsap.set(revealItems, { y: 14, opacity: 0 });
      ScrollTrigger.batch(revealItems, {
        start: 'top 88%',
        once: true,
        batchMax: 5,
        onEnter: (batch) => {
          gsap.to(batch, {
            y: 0,
            opacity: 1,
            duration: 0.56,
            stagger: 0.075,
            ease: 'power3.out',
            overwrite: true,
            clearProps: 'transform,opacity'
          });
        }
      });
    }

    /* 3. Subtle lens scale-down on showcase imagery (desktop scrub, compact one-shot). */
    const mediaImages = gsap.utils.toArray('.work-product-image img, .case-cover > img');
    mediaImages.forEach((image) => {
      if (desktop) {
        gsap.fromTo(image,
          { scale: 1.045 },
          {
            scale: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: image,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5
            }
          }
        );
      } else {
        gsap.fromTo(image,
          { scale: 1.03 },
          {
            scale: 1,
            duration: 0.55,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: { trigger: image, start: 'top 90%', once: true }
          }
        );
      }
    });

    ScrollTrigger.refresh();
  });

  window.addEventListener('pagehide', () => media.revert(), { once: true });
})();
