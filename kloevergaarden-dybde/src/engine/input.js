/* ============================================================
   KLØVERGÅRDEN · engine/input.js
   Tap, swipe, træk, knib (to fingre), mus, hjul og tastatur.
   Tap: KG.tap(x, y) rammer trykzoner og ellers skærmens tapFree.
   Swipe til siden: skærmens swipe(-1 | 1). Ét skift pr. swipe,
   uanset hvor langt fingeren trækkes.
   Kan skærmen scrolle (canDrag() er sand, fx når der er zoomet ind),
   flytter en finger i stedet billedet med drag(dx, dy).
   To fingre: pinch(faktor, x, y) og drag med midtpunktet.
   Hjul: wheel(dy, x, y).
   Redskab (v0.7, træk for at så og høste som i Hay Day): har det øverste lag
   eller skærmen press(x, y), og svarer den sand, følger redskabet fingeren:
   toolMove(x, y) mens den flytter sig, toolEnd(x, y, flyttet) til sidst.
   Flyttes fingeren ikke, er det et almindeligt tryk.
   ============================================================ */
(() => {
  'use strict';
  const KG = window.KG;
  let ptr = null;
  const pts = new Map();               // alle fingre, der er nede: id -> {x, y}
  let pinch = null;                    // {d, mx, my} mens to fingre er nede
  const SWIPE = 90, SLOP = 26;         // logiske pixels
  const two = () => { const a = [...pts.values()]; return { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y), mx: (a[0].x + a[1].x) / 2, my: (a[0].y + a[1].y) / 2 }; };
  addEventListener('pointerdown', (e) => {
    KG.audioInit();
    const p = KG.logical(e);
    pts.set(e.pointerId, { x: p.x, y: p.y });
    if (pts.size === 2 && KG.cur().pinch) {
      pinch = two();
      if (ptr) { ptr.moved = true; ptr.swiped = true; }       // to fingre er aldrig et tryk eller et swipe
    } else if (pts.size === 1) {
      ptr = KG.ptr = { id: e.pointerId, x: p.x, y: p.y, x0: p.x, y0: p.y, lx: p.x, ly: p.y, moved: false, swiped: false, dragging: false, tool: null };
      const top = KG.top(), S = KG.cur(), T = top ? (top.press ? top : null) : (S.press ? S : null);
      if (T && !KG.fading && !KG.portrait && T.press(p.x, p.y)) ptr.tool = T;
    }
    e.preventDefault();
  }, { passive: false });
  addEventListener('pointermove', (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = KG.logical(e), S = KG.cur();
    pts.set(e.pointerId, { x: p.x, y: p.y });
    if (pinch && pts.size >= 2) {
      const n = two();
      if (S.pinch && pinch.d > 0 && !KG.fading) S.pinch(n.d / pinch.d, n.mx, n.my);
      if (S.drag && !KG.fading) S.drag(n.mx - pinch.mx, n.my - pinch.my);
      pinch = n; e.preventDefault(); return;
    }
    if (!ptr || e.pointerId !== ptr.id) return;
    const dx = p.x - ptr.x0, dy = p.y - ptr.y0;
    ptr.x = p.x; ptr.y = p.y;
    if (Math.hypot(dx, dy) > SLOP) ptr.moved = true;
    if (ptr.tool) { if (ptr.moved && ptr.tool.toolMove) ptr.tool.toolMove(p.x, p.y); e.preventDefault(); return; }
    if (!ptr.swiped && S.canDrag && S.canDrag() && !KG.top()) {
      /* zoomet ind: fingeren flytter billedet */
      if (ptr.moved) { ptr.dragging = true; S.drag(p.x - ptr.lx, p.y - ptr.ly); }
    } else if (!ptr.swiped && !ptr.dragging && S.swipe && Math.abs(dx) > SWIPE && Math.abs(dx) > Math.abs(dy) * 1.3 && !KG.fading) { ptr.swiped = true; S.swipe(dx < 0 ? 1 : -1); }
    if (ptr.moved) { ptr.lx = p.x; ptr.ly = p.y; }
    e.preventDefault();
  }, { passive: false });
  const up = (e) => {
    pts.delete(e.pointerId);
    if (pts.size < 2) pinch = null;
    if (!ptr || e.pointerId !== ptr.id) return;
    const p = ptr; ptr = KG.ptr = null;
    if (p.tool && p.tool.toolEnd) p.tool.toolEnd(p.x, p.y, p.moved);
    if (p.dragging) { const S = KG.cur(); if (S.dragEnd) S.dragEnd(); }
    if (!p.swiped && !p.moved) KG.tap(p.x0, p.y0);
  };
  addEventListener('pointerup', up);
  addEventListener('pointercancel', (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (ptr && e.pointerId === ptr.id) { if (ptr.tool && ptr.tool.toolEnd) ptr.tool.toolEnd(ptr.x, ptr.y, ptr.moved); ptr = KG.ptr = null; } });
  addEventListener('wheel', (e) => {
    const S = KG.cur(); if (!S.wheel || KG.fading || KG.portrait) return;
    const p = KG.logical(e); S.wheel(e.deltaY * (e.deltaMode === 1 ? 30 : 1), p.x, p.y); e.preventDefault();
  }, { passive: false });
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
