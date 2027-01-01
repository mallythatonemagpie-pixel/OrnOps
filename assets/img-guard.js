/* OrnOps x WeatherOps v17.2.2.0 — broken-image guard.
   Binary assets (PNG/WebP) may be absent on text-only deploys; never
   show a broken-image glyph. Failed images are hidden in place
   (layout kept) and marked data-img-missing. The launcher Dusk card
   uses an embedded data-URI image, so it works without the binary. */
(function () {
  'use strict';
  function guard(img) {
    if (!img || img.dataset.imgGuarded) return;
    img.dataset.imgGuarded = '1';
    function fail() {
      img.dataset.imgMissing = '1';
      img.style.visibility = 'hidden';
    }
    img.addEventListener('error', fail);
    if (img.complete && img.naturalWidth === 0 && img.src) fail();
  }
  function scan() { document.querySelectorAll('img').forEach(guard); }
  document.addEventListener('error', function (e) {
    if (e.target && e.target.tagName === 'IMG') guard(e.target);
  }, true);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scan);
  } else { scan(); }
  /* Hero background reuses the embedded Dusk card image when present. */
  function hero() {
    try {
      var img = document.querySelector('img.hz-image');
      var heroEl = document.querySelector('#horizon .hz-hero');
      if (img && heroEl && img.src.indexOf('data:') === 0) {
        heroEl.style.backgroundImage = 'url("' + img.src + '")';
      }
    } catch (e) { /* decorative only */ }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hero);
  } else { hero(); }
  window.SuiteImgGuard = { version: '17.2.2.0', scan: scan };
})();
