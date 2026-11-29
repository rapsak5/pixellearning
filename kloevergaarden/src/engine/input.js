/* ============================================================
   KLØVERGÅRDEN · engine/input.js
   Tap og swipe (finger og mus) og tastatur.
   Tap: KG.tap(x, y) rammer trykzoner og ellers skærmens tapFree.
   Swipe til siden: skærmens swipe(-1 | 1). Ét skift pr. swipe,
   uanset hvor langt fingeren trækkes.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG;
  let ptr = null;
  const SWIPE = 90, SLOP = 26;       // logiske pixels
  addEventListener('pointerdown', (e) => {
    KG.audioInit();
    const p = KG.logical(e);
    ptr = KG.ptr = { id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, moved: false, swiped: false };
    e.preventDefault();
  }, { passive: false });
  addEventListener('pointermove', (e) => {
    if (!ptr || e.pointerId !== ptr.id) return;
    const p = KG.logical(e), dx = p.x - ptr.x0, dy = p.y - ptr.y0;
    ptr.x = p.x; ptr.y = p.y;
    if (Math.hypot(dx, dy) > SLOP) ptr.moved = true;
    const S = KG.cur();
    if (!ptr.swiped && S.swipe && Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.3 && !KG.fading) { ptr.swiped = true; S.swipe(dx < 0 ? 1 : -1); }
    e.preventDefault();
  }, { passive: false });
  const up = (e) => {
    if (!ptr || (e && e.pointerId !== ptr.id)) return;
    const p = ptr; ptr = KG.ptr = null;
    if (!p.swiped && !p.moved) KG.tap(p.x0, p.y0);
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', () => { ptr = KG.ptr = null; });
  addEventListener('contextmenu', (e) => e.preventDefault());
  addEventListener('keydown', (e) => {
    KG.audioInit();
    if (KG.fading || KG.portrait) return;
    const S = KG.cur();
    if (S.key && S.key(e.key, e) !== false) { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' ', 'Enter', 'Backspace'].includes(e.key)) e.preventDefault(); }
  });
  /* når fanen kommer frem igen, regnes tiden op med det samme */
  document.addEventListener('visibilitychange', () => { if (!document.hidden && KG.st && KG.onWake) KG.onWake(); else if (document.hidden && KG.st) KG.save(); });
  addEventListener('pagehide', () => { if (KG.st) KG.save(); });
})();
