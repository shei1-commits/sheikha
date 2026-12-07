(() => {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const motion = gsap.matchMedia();

  function curtain() {
    const layer = document.createElement('div');
    layer.className = 'navigation-curtain';
    layer.setAttribute('aria-hidden', 'true');
    document.body.append(layer);
    return layer;
  }

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const storageKey = 'portfolio-next-page';
    let outgoing;
    let timeout;
    let incoming;
    try {
      const next = JSON.parse(sessionStorage.getItem(storageKey));
      sessionStorage.removeItem(storageKey);
      if (next?.url === location.href && next.until > Date.now()) {
        incoming = curtain();
        gsap.to(incoming, { yPercent: -105, duration: .34, ease: 'power3.inOut', onComplete: () => incoming.remove() });
      }
    } catch {
      // A new page still opens normally when browser storage is unavailable.
    }

    function navigate(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
      const anchor = event.target.closest('a[href]');
      if (!anchor || anchor.download || (anchor.target && anchor.target !== '_self')) return;
      const url = new URL(anchor.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;
      event.preventDefault();
      if (outgoing) return;
      outgoing = curtain();
      try {
        sessionStorage.setItem(storageKey, JSON.stringify({ url: url.href, until: Date.now() + 10000 }));
      } catch {}
      const go = () => {
        if (timeout === undefined) return;
        clearTimeout(timeout);
        timeout = undefined;
        location.assign(url.href);
      };
      timeout = setTimeout(go, 320);
      gsap.from(outgoing, { yPercent: 105, duration: .22, ease: 'power2.in', onComplete: go });
    }

    function restore(event) {
      if (!event.persisted) return;
      outgoing?.remove();
      incoming?.remove();
      outgoing = undefined;
    }
    document.addEventListener('click', navigate);
    window.addEventListener('pageshow', restore);
    return () => {
      document.removeEventListener('click', navigate);
      window.removeEventListener('pageshow', restore);
      outgoing?.remove();
      incoming?.remove();
    };
  });

  motion.add('(prefers-reduced-motion: no-preference)', () => {
    const hero = document.querySelector('.hero');
    if (hero && window.scrollY < hero.offsetHeight) {
      gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from(hero.querySelectorAll('.name-line > span'), { yPercent: 105, duration: .65, stagger: .07, clearProps: 'transform' })
        .from(hero.querySelector('.hero-intro'), { y: 10, opacity: 0, duration: .36, clearProps: 'transform,opacity' }, .24)
        .from(hero.querySelector('.hero-actions'), { y: 8, opacity: 0, duration: .34, clearProps: 'transform,opacity' }, .34)
        .from(hero.querySelector('.sculpture'), { clipPath: 'inset(5% 0 5% 0)', y: 10, duration: .62, clearProps: 'transform,clipPath' }, .08);
    } else if (!hero) {
      gsap.from('.case-title > span, .inner-page main h1:not(.case-title)', { y: 22, opacity: 0, duration: .62, ease: 'power3.out', clearProps: 'transform,opacity' });
    }

    const introduction = document.querySelector('.short-about');
    if (introduction) {
      gsap.from(introduction.querySelectorAll('.editorial-line > span'), {
        yPercent: 105, duration: .82, ease: 'power3.out', stagger: .1,
        scrollTrigger: { trigger: introduction, start: 'top 86%', once: true }
      });
      gsap.to(introduction, {
        '--intro-ink': '100%', ease: 'none',
        scrollTrigger: { trigger: introduction, start: 'top 72%', end: 'center 53%', scrub: .45 }
      });
    }

    for (const artwork of document.querySelectorAll('.homepage .project-art')) {
      gsap.from(artwork, {
        clipPath: 'inset(0 0 23% 0)', duration: .85, ease: 'power3.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: artwork, start: 'top 87%', once: true }
      });
    }
    const impactCards = [...document.querySelectorAll('.impact-card')];
    for (const card of impactCards) {
      const counters = [...card.querySelectorAll('[data-counter]')];
      const progress = { value: 0 };
      const render = () => {
        for (const counter of counters) {
          counter.textContent = Math.round(Number(counter.dataset.counter) * progress.value);
        }
      };
      gsap.to(progress, {
        value: 1, duration: 1.15, ease: 'power2.out',
        onUpdate: render,
        onComplete: render,
        scrollTrigger: { trigger: card.querySelector('.impact-metrics'), start: 'top 90%', once: true }
      });
      gsap.from(card.querySelector('.impact-metrics'), {
        y: 12, duration: .65, ease: 'power3.out', clearProps: 'transform',
        scrollTrigger: { trigger: card, start: 'top 92%', once: true }
      });
    }

    for (const list of document.querySelectorAll('.editorial-list')) {
      gsap.from(list.querySelectorAll('.editorial-link'), {
        clipPath: 'inset(0 0 100% 0)', duration: .72, stagger: .1, ease: 'power3.out', clearProps: 'clipPath',
        scrollTrigger: { trigger: list, start: 'top 88%', once: true }
      });
    }
    return () => {
      for (const card of impactCards) {
        for (const counter of card.querySelectorAll('[data-counter]')) {
          counter.textContent = counter.dataset.counter;
        }
      }
    };
  });

  motion.add('(min-width: 800px) and (prefers-reduced-motion: no-preference)', () => {
    for (const art of document.querySelectorAll('.project-art--type')) {
      gsap.fromTo(art.querySelector('.project-geometry'), { yPercent: -6, scale: 1.12 }, {
        yPercent: 6, scale: 1.12, ease: 'none',
        scrollTrigger: { trigger: art, start: 'top bottom', end: 'bottom top', scrub: .52 }
      });
    }
  });

  motion.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };

    for (const button of document.querySelectorAll('.hero-actions .button, .contact-send')) {
      const x = gsap.quickTo(button, 'x', { duration: .22, ease: 'power3.out' });
      const y = gsap.quickTo(button, 'y', { duration: .22, ease: 'power3.out' });
      button.addEventListener('pointermove', event => {
        if (event.pointerType !== 'mouse' || button.disabled) return;
        const bounds = button.getBoundingClientRect();
        x((event.clientX - bounds.left - bounds.width / 2) * .13);
        y((event.clientY - bounds.top - bounds.height / 2) * .21);
      }, options);
      button.addEventListener('pointerleave', () => { x(0); y(0); }, options);
    }

    return () => listeners.abort();
  });
})();
