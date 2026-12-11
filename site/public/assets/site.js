// Small things that answer the reader: language memory, the header on scroll, the step that follows the scroll,
// and the cigarette/vape tracks that play once when they come into view.
(() => {
  const LANGS = ['fr', 'de', 'es', 'it', 'pt'];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  // First visit on the English root: go to the reader's language if we have it.
  if (location.pathname === '/' && !store.get('vc_lang')) {
    const want = (navigator.languages || [navigator.language || 'en']).map((l) => l.slice(0, 2).toLowerCase());
    const hit = want.find((l) => LANGS.includes(l) || l === 'en');
    if (hit && hit !== 'en') { location.replace('/' + hit + location.hash); return; }
  }
  document.querySelectorAll('[data-lang-link]').forEach((a) =>
    a.addEventListener('click', () => store.set('vc_lang', a.dataset.langLink)));

  const header = document.querySelector('.site-header');
  const onScroll = () => header && header.classList.toggle('is-scrolled', window.scrollY > 24);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // How it works: the phone shows the screen of the step in the middle of the viewport.
  const steps = [...document.querySelectorAll('[data-step]')];
  const shots = [...document.querySelectorAll('[data-shot]')];
  if (steps.length && 'IntersectionObserver' in window) {
    const show = (i) => {
      steps.forEach((s, k) => s.classList.toggle('is-active', k === i));
      shots.forEach((s, k) => s.classList.toggle('is-active', k === i));
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) show(steps.indexOf(e.target)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => io.observe(s));
    show(0);
  }

  // Cigarette vs vape: the bar burns to its end, the loop keeps counting.
  const tracks = document.querySelector('[data-tracks]');
  if (tracks) {
    const out = tracks.querySelector('[data-loop-count]');
    let n = 0, timer = null;
    const run = (on) => {
      if (on && !timer) {
        tracks.classList.add('is-playing');
        if (reduced) { out.textContent = '?'; return; }
        timer = setInterval(() => { n += 1; out.textContent = n > 999 ? '?' : n; }, 420);
      } else if (!on && timer) { clearInterval(timer); timer = null; }
    };
    new IntersectionObserver(([e]) => run(e.isIntersecting), { threshold: 0.35 }).observe(tracks);
  }
})();
