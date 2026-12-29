import * as React from "react";

// Keep the panel in its React/DOM subtree, using the top layer where supported
// so a scrolling conversation cannot clip it. Its parent is the anchor.
export function FloatingPanel({ menu, dismiss, style, children, ...props }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => {
    const panel = ref.current;
    const anchor = panel.parentElement;
    const doc = panel.ownerDocument;
    const win = doc.defaultView;
    const viewport = win.visualViewport;
    function place() {
      const r = anchor.getBoundingClientRect();
      const x = viewport?.offsetLeft ?? 0;
      const y = viewport?.offsetTop ?? 0;
      const right = x + (viewport?.width ?? doc.documentElement.clientWidth);
      const bottom = y + (viewport?.height ?? win.innerHeight);
      if (!r.width || r.bottom <= y || r.top >= bottom || r.right <= x || r.left >= right) {
        dismiss(menu ? false : null);
        return;
      }
      const editor = menu && anchor.closest('[data-dsh-easyrewrite="user-editing"]');
      const bounds = editor && editor.getBoundingClientRect();
      const leftEdge = Math.max(x + 10, bounds ? bounds.left : x);
      const rightEdge = Math.min(right - 10, bounds ? bounds.right : right);
      const width = Math.max(0, rightEdge - leftEdge);
      panel.style.maxWidth = Math.min(menu ? 288 : Infinity, width) + 'px';
      if (menu) panel.style.minWidth = Math.min(212, width) + 'px';
      const up = r.top - y - 18;
      const down = bottom - r.bottom - 18;
      const height = Math.min(menu ? 270 : Infinity, panel.scrollHeight + 2);
      const above = menu ? down < height && up > down : up >= height || up > down;
      panel.style.maxHeight = Math.max(0, Math.min(menu ? 270 : Infinity, above ? up : down)) + 'px';
      const box = panel.getBoundingClientRect();
      const left = menu ? r.left : r.left + (r.width - box.width) / 2;
      panel.style.left = Math.max(leftEdge, Math.min(left, rightEdge - box.width)) + 'px';
      panel.style.top = (above ? r.top - box.height - 8 : r.bottom + 8) + 'px';
      panel.style.visibility = 'visible';
    }
    function outside(e) { if (!anchor.contains(e.target)) dismiss(menu ? false : null); }
    function escape(e) {
      if (e.key === 'Escape') { e.stopPropagation(); dismiss(menu ? false : null); }
    }
    if (panel.showPopover) {
      panel.setAttribute('popover', 'manual');
      panel.showPopover();
    }
    place();
    const observer = win.ResizeObserver && new win.ResizeObserver(place);
    observer?.observe(anchor);
    observer?.observe(panel);
    doc.addEventListener('pointerdown', outside, true);
    doc.addEventListener('keydown', escape, true);
    win.addEventListener('scroll', place, true);
    win.addEventListener('resize', place);
    viewport?.addEventListener('scroll', place);
    viewport?.addEventListener('resize', place);
    return () => {
      observer?.disconnect();
      doc.removeEventListener('pointerdown', outside, true);
      doc.removeEventListener('keydown', escape, true);
      win.removeEventListener('scroll', place, true);
      win.removeEventListener('resize', place);
      viewport?.removeEventListener('scroll', place);
      viewport?.removeEventListener('resize', place);
      if (panel.hidePopover && panel.matches(':popover-open')) panel.hidePopover();
    };
  }, [menu, dismiss]);
  return React.createElement('span', {
    ...props, ref, onClick: e => e.stopPropagation(),
    style: {
      position: 'fixed', inset: 'auto', margin: 0, visibility: 'hidden',
      width: 'max-content', boxSizing: 'border-box', overflow: 'auto', zIndex: 10000,
      ...style
    }
  }, children);
}
