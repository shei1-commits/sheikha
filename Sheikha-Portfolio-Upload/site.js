const root = document.documentElement;
const languageButton = document.querySelector('#language');
const textTranslations = [...document.querySelectorAll('[data-en]')].map(element => ({
  element,
  ar: element.textContent,
  en: element.dataset.en
}));
const labelTranslations = [...document.querySelectorAll('[data-en-label]')].map(element => ({
  element,
  ar: element.getAttribute('aria-label'),
  en: element.dataset.enLabel
}));
const imageTranslations = [...document.querySelectorAll('[data-en-alt]')].map(element => ({
  element,
  ar: element.alt,
  en: element.dataset.enAlt
}));
const placeholders = [...document.querySelectorAll('[data-en-placeholder]')].map(element => ({
  element, ar: element.placeholder, en: element.dataset.enPlaceholder
}));
const pageLinks = [...document.querySelectorAll('a[href^="./"], a[href^="../"], a[data-hosted-contact]')].map(element => ({
  element,
  href: element.getAttribute('href')
}));

function applyLanguage(language) {
  const english = language === 'en';
  root.lang = language;
  root.dir = english ? 'ltr' : 'rtl';

  for (const translation of textTranslations) {
    translation.element.textContent = translation[language];
  }
  for (const translation of labelTranslations) {
    translation.element.setAttribute('aria-label', translation[language]);
  }
  for (const translation of imageTranslations) {
    translation.element.alt = translation[language];
  }
  for (const translation of placeholders) translation.element.placeholder = translation[language];
  for (const { element, href } of pageLinks) {
    const url = new URL(href, window.location.href);
    if (english && (url.pathname.endsWith('.html') || element.hasAttribute('data-hosted-contact'))) url.searchParams.set('lang', 'en');
    element.setAttribute('href', href.split(/[?#]/, 1)[0] + url.search + url.hash);
  }

  languageButton.textContent = english ? 'عربي' : 'EN';
  languageButton.lang = english ? 'ar' : 'en';
  languageButton.setAttribute('aria-label', english ? 'عرض الموقع بالعربية' : 'Switch to English');
  document.dispatchEvent(new Event('portfolio:language'));
}

function languageFromUrl() {
  return new URLSearchParams(window.location.search).get('lang') === 'en' ? 'en' : 'ar';
}

applyLanguage(languageFromUrl());
languageButton.hidden = false;

languageButton.addEventListener('click', () => {
  const language = root.lang === 'en' ? 'ar' : 'en';
  const url = new URL(window.location.href);
  if (language === 'en') url.searchParams.set('lang', 'en');
  else url.searchParams.delete('lang');

  history.replaceState(history.state, '', url);
  applyLanguage(language);
});

window.addEventListener('popstate', () => {
  const language = languageFromUrl();
  if (root.lang !== language) applyLanguage(language);
});

const header = document.querySelector('.site-header');
const menu = document.querySelector('#mobile-menu');
const openMenu = document.querySelector('#open-menu');
const closeMenu = document.querySelector('#close-menu');
const mobileWidth = window.matchMedia('(max-width: 799px)');

if (typeof menu.showModal === 'function') {
  root.classList.add('menu-ready');
  openMenu.hidden = false;

  openMenu.addEventListener('click', () => {
    menu.showModal();
    openMenu.setAttribute('aria-expanded', 'true');
  });
  closeMenu.addEventListener('click', () => menu.close());
  menu.addEventListener('close', () => openMenu.setAttribute('aria-expanded', 'false'));
  menu.addEventListener('click', event => {
    if (event.target.closest('a[href]')) menu.close();
  });
  mobileWidth.addEventListener('change', event => {
    if (!event.matches && menu.open) menu.close();
  });
}

const sections = [...document.querySelectorAll('.desktop-nav a[href^="#"]')].map(link => ({
  anchor: link.hash,
  element: document.getElementById(link.hash.slice(1))
}));
const navigationLinks = [...document.querySelectorAll('.desktop-nav a, .menu-links a')];
const about = document.querySelector('#about');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let revealObserver;
let currentAnchor;
let scrollFrame;

function setupReveals() {
  revealObserver?.disconnect();
  const enableMotion = !reducedMotion.matches && 'IntersectionObserver' in window;
  root.classList.toggle('motion-ready', enableMotion);
  if (!enableMotion) return;

  revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('revealed');
      revealObserver.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -5% 0px', threshold: .08 });

  document.querySelectorAll('[data-reveal]:not(.revealed)').forEach(element => {
    revealObserver.observe(element);
  });
}

function updateScrollState() {
  scrollFrame = undefined;
  const viewportHeight = window.innerHeight;
  const headerHeight = header.offsetHeight;
  const scrollRange = root.scrollHeight - viewportHeight;
  const scrollProgress = scrollRange > 0 ? Math.max(0, Math.min(1, window.scrollY / scrollRange)) : 0;
  const marker = Math.max(headerHeight + 27, viewportHeight * .34);
  const atBottom = scrollProgress >= .995;
  let active;
  let visibleDestination;
  for (const section of sections) {
    const top = section.element.getBoundingClientRect().top;
    if (top <= marker) active = section.anchor;
    if (atBottom && section.anchor === window.location.hash && top >= headerHeight - 1 && top < viewportHeight) {
      visibleDestination = section.anchor;
    }
  }
  if (atBottom && sections.length) active = visibleDestination ?? sections.at(-1).anchor;

  const aboutProgress = about && (viewportHeight * .85 - about.getBoundingClientRect().top) / (viewportHeight * .66);
  header.style.setProperty('--scroll-progress', scrollProgress);

  if (currentAnchor !== active) {
    currentAnchor = active;
    for (const link of navigationLinks) {
      if (link.hash === active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }

  if (about && !reducedMotion.matches) {
    about.style.setProperty('--about-progress', `${Math.max(0, Math.min(1, aboutProgress)) * 100}%`);
  }
}

function updateOnNextFrame() {
  if (scrollFrame === undefined) scrollFrame = requestAnimationFrame(updateScrollState);
}

document.addEventListener('click', event => {
  if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
  const link = event.target.closest('a[href^="#"]:not([download])');
  if (!link?.hash || (link.target && link.target !== '_self')) return;
  const target = document.getElementById(link.hash.slice(1));
  if (!target?.matches(':is(main, section)[tabindex="-1"]')) return;

  event.preventDefault();
  if (location.hash !== link.hash) history.pushState(history.state, '', link.hash);
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'start', inline: 'nearest' });
  updateOnNextFrame();
});

if ('ResizeObserver' in window) {
  const headerObserver = new ResizeObserver(() => {
    root.style.scrollPaddingBlockStart = `${header.offsetHeight}px`;
    updateOnNextFrame();
  });
  headerObserver.observe(header);
}

setupReveals();
updateOnNextFrame();
reducedMotion.addEventListener('change', () => {
  setupReveals();
  updateOnNextFrame();
});
window.addEventListener('scroll', updateOnNextFrame, { passive: true });
window.addEventListener('resize', updateOnNextFrame);
window.addEventListener('hashchange', updateOnNextFrame);

const routes = document.querySelector('#archive-routes');
if (routes) {
  const destinations = JSON.parse(routes.textContent);
  function redirectArchiveAnchor() {
    const id = window.location.hash.slice(1);
    if (!document.getElementById(id) && Object.hasOwn(destinations, id)) {
      window.location.replace(destinations[id] + window.location.search + window.location.hash);
    }
  }
  redirectArchiveAnchor();
  window.addEventListener('hashchange', redirectArchiveAnchor);
}
