(() => {
  'use strict';

  const screen = document.getElementById('boot-screen');
  if (!screen) return;

  const root = document.documentElement;
  window.__hbBooted = false;
  const announce = () => {
    window.__hbBooted = true;
    window.dispatchEvent(new Event('hb:booted'));
  };
  let alreadyBooted = false;
  try { alreadyBooted = sessionStorage.getItem('hb-booted') === '1'; } catch (_) {}

  if (alreadyBooted || root.classList.contains('hb-skip-boot')) {
    screen.remove();
    announce();
    return;
  }
  try { sessionStorage.setItem('hb-booted', '1'); } catch (_) {}

  const typed = screen.querySelector('.boot-typed');
  const word = 'H@CKERBOY';
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  root.classList.add('boot-lock');

  const finish = () => {
    root.classList.remove('boot-lock');
    screen.classList.add('boot-screen--done');
    announce();
    const remove = () => screen.remove();
    screen.addEventListener('transitionend', remove, { once: true });
    window.setTimeout(remove, 1000);
  };

  if (reduced || !typed) {
    if (typed) typed.textContent = word;
    window.setTimeout(finish, 300);
    return;
  }

  let index = 0;
  const step = () => {
    typed.textContent = word.slice(0, ++index);
    if (index < word.length) {
      window.setTimeout(step, 95 + Math.random() * 70);
    } else {
      window.setTimeout(finish, 650);
    }
  };

  window.setTimeout(step, 220);
})();
