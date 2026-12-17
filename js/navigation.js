/**
 * navigation.js: header state and the mobile menu.
 */

import { t } from './i18n.js';

export function setupNavigation() {
  const header = document.querySelector('.site-header');
  const toggle = header?.querySelector('.menu-toggle');
  const nav = header?.querySelector('.site-nav');
  if (!header || !toggle || !nav) return;

  const onScroll = () => header.classList.toggle('is-stuck', window.scrollY > 12);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const setOpen = (open) => {
    header.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', t(open ? 'Close menu' : 'Open menu'));
    toggle.querySelector('use').setAttribute('href', `assets/icons/sprite.svg#${open ? 'x' : 'menu'}`);
  };

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && header.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });

  // Close when a link is followed, when focus leaves, or when the desktop layout returns.
  nav.addEventListener('click', (event) => event.target.closest('a') && setOpen(false));
  header.addEventListener('focusout', (event) => {
    if (event.relatedTarget && !header.contains(event.relatedTarget)) setOpen(false);
  });
  window.matchMedia('(min-width: 1000px)').addEventListener('change', () => setOpen(false));
}
