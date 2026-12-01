/* Casual-save deterrents: no right-click menu, drag-out or iOS long-press save on images.
   This only stops casual saving; screenshots and dev tools still work. */
(function () {
  function isImg(t) { return t && t.closest && t.closest('img, .work, .cutout, .lightbox, .por, .cframe, .proj-index, picture'); }
  document.addEventListener('contextmenu', function (e) { if (isImg(e.target)) e.preventDefault(); });
  document.addEventListener('dragstart', function (e) { if (e.target && e.target.tagName === 'IMG') e.preventDefault(); });
})();

/* copyright year updates itself (2026 stays as the no-JS fallback) */
(function () {
  var y = String(new Date().getFullYear());
  document.querySelectorAll('[data-year]').forEach(function (n) { n.textContent = y; });
})();
