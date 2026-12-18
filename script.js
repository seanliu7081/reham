'use strict';
// Progressive enhancement: every figure and video works without JavaScript.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videos = [...document.querySelectorAll('.clip video')];

  // Videos play while on screen and pause when scrolled away; a click toggles.
  // With reduced motion they show native controls and never start on their own.
  if (still || !('IntersectionObserver' in window)) {
    for (const v of videos) v.controls = true;
  } else {
    const held = new WeakSet();
    const seen = new IntersectionObserver(entries => {
      for (const e of entries) {
        const v = e.target;
        if (e.isIntersecting && !held.has(v)) v.play().catch(() => { v.controls = true; });
        else if (!e.isIntersecting) v.pause();
      }
    }, { threshold: 0.35 });
    for (const v of videos) {
      seen.observe(v);
      v.addEventListener('click', () => {
        if (v.paused) { held.delete(v); v.play().catch(() => {}); }
        else { held.add(v); v.pause(); }
      });
    }
  }

  // Figure lightbox.
  const dialog = document.querySelector('.lightbox');
  const big = document.getElementById('lightbox-image');
  const caption = document.getElementById('lightbox-caption');
  let back;
  for (const link of document.querySelectorAll('.figure-link')) {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || typeof dialog.showModal !== 'function') return;
      e.preventDefault();
      back = link;
      const img = link.querySelector('img');
      big.src = link.href;
      big.alt = img.alt;
      caption.textContent = link.closest('figure')?.querySelector('figcaption')?.textContent || '';
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    });
  }
  dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; back?.focus(); });
}
