/* OrnOps x WeatherOps v17.0.0.30 — Purposeful Motion Layer (Progressive Enhancement) */
(function(){
  'use strict';
  const ECO_KEY = 'suitehub_eco_v1';
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
  const TARGET_SEL = [
    '.hz-card',
    '.rm-row',
    '.vr161-card',
    '.vr162-plaque',
    '.ei162-pill',
    '#woComfortCard1516',
    '#woWindCtx1517',
    '#woCloudDyn1700',
    '#ei162Card'
  ].join(',');

  function isEcoOrReduced(){
    try {
      if (localStorage.getItem(ECO_KEY) === '1') return true;
    } catch(_){}
    const de = document.documentElement;
    if (de.classList.contains('eco-mode-162') || de.classList.contains('eco-mode') || de.getAttribute('data-eco') === '1') return true;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    return false;
  }

  function wrapArrows(){
    const els = document.querySelectorAll('a, button');
    els.forEach(el => {
      if (el.dataset.moArrowDone) return;
      el.dataset.moArrowDone = '1';
      // Skip quickbar/tab chips where inline DOM changes aren't needed
      if (el.closest('#ooQuickBar1516, .oo16-tabs, .vr162-stations')) return;
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null);
      let node;
      while ((node = walker.nextNode())) {
        const txt = node.nodeValue || '';
        const m = txt.match(/([→↗›])/);
        if (m) {
          const idx = m.index;
          const before = txt.slice(0, idx);
          const arrow = m[1];
          const after = txt.slice(idx + 1);
          const frag = document.createDocumentFragment();
          if (before) frag.appendChild(document.createTextNode(before));
          const sp = document.createElement('span');
          sp.className = 'mo-arrow';
          sp.setAttribute('aria-hidden', 'true');
          sp.textContent = arrow;
          frag.appendChild(sp);
          if (after) frag.appendChild(document.createTextNode(after));
          node.parentNode.replaceChild(frag, node);
          el.classList.add('mo-has-arrow');
          break;
        }
      }
    });
  }

  function revealImmediately(el){
    el.classList.add('mo-in');
    el.style.transitionDelay = '';
  }

  function init(){
    const de = document.documentElement;
    wrapArrows();

    if (isEcoOrReduced() || typeof window.IntersectionObserver !== 'function') {
      // Fail open cleanly: zero hidden content, zero transforms
      de.classList.remove('motion-ready');
      return;
    }

    const targets = Array.from(document.querySelectorAll(TARGET_SEL));
    if (!targets.length) return;

    de.classList.add('motion-ready');
    const vh = window.innerHeight || 800;

    // Group stagger counter capped so groups settle briskly
    let staggerIdx = 0;
    const io = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const delay = Math.min(staggerIdx * 55, 220);
        staggerIdx++;
        el.style.transitionDelay = delay + 'ms';
        el.classList.add('mo-in');
        io.unobserve(el);
        setTimeout(() => { el.style.transitionDelay = ''; }, delay + 520);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    targets.forEach(el => {
      const r = el.getBoundingClientRect();
      // Keep above-the-fold hero & primary content 100% visible immediately
      if (r.top < vh * 0.92) {
        revealImmediately(el);
      } else {
        el.classList.add('mo-reveal');
        io.observe(el);
      }
    });

    // Safety fallback: ensure nothing stays hidden after fast jumps/scrolls
    setTimeout(() => {
      document.querySelectorAll('.mo-reveal:not(.mo-in)').forEach(el => {
        const r = el.getBoundingClientRect();
        if (r.top < (window.innerHeight || 800) * 1.15) {
          revealImmediately(el);
          io.unobserve(el);
        }
      });
    }, 900);
  }

  window.SuiteMotion17001 = { init, wrapArrows, isEcoOrReduced, ease: EASE };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
