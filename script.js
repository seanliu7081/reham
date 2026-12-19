'use strict';
// Progressive enhancement: every figure and video works without JavaScript.
{
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const videos = [...document.querySelectorAll('.clip video:not([controls])')];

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

  // Teaser: autoplays muted; with reduced motion it waits for the play button.
  const teaser = document.getElementById('teaser-video');
  if (teaser && still) { teaser.autoplay = false; teaser.pause(); }

  // Inside-the-harness player: one video, chosen by episode and view.
  const inside = document.getElementById('inside-video');
  if (inside) {
    const titles = { microwave: 'Microwave door', stove: 'Stove knob' };
    const views = {
      map: ['voxel map and execution', "Orange: obstacles. White: the arm's collision points. Yellow: certified path; pink: where the hand went. Agent waits compressed."],
      trace: ['TRACE planning', 'One panel per transit request. Green: certified paths; red: the clearance rule a rejected path broke.']
    };
    const state = { ep: 'microwave', view: 'map' };
    const show = () => {
      const name = `assets/videos/inside-${state.ep}-${state.view}`;
      inside.poster = name + '.jpg';
      inside.src = name + '.mp4';
      inside.setAttribute('aria-label', `${titles[state.ep]} episode: ${views[state.view][0]} view`);
      document.getElementById('inside-title').textContent = `${titles[state.ep]} · ${views[state.view][0]}`;
      document.getElementById('inside-facts').textContent = views[state.view][1];
      if (!still) inside.play().catch(() => {});
    };
    for (const b of document.querySelectorAll('.pick button')) {
      b.addEventListener('click', () => {
        const key = b.dataset.ep ? 'ep' : 'view';
        state[key] = b.dataset[key];
        for (const o of b.parentElement.children) o.setAttribute('aria-pressed', String(o === b));
        show();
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
