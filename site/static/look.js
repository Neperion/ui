// The look of the pages: one of the paints (paints.css), how round the
// corners are, how far apart things stand, and bold or faint edges. The
// panel on the home page changes it, and it is kept for the next page and
// the next visit. Loaded before the page is drawn, so that it never starts
// out in other colours.
(() => {
  const root = document.documentElement, KEY = 'ui-look', NIGHT = 4;
  const system = matchMedia('(prefers-color-scheme: dark)');
  // (storage may be refused: the look then lasts as long as the page)
  const stored = key => { try { return localStorage.getItem(key); } catch { return null; } };
  const plain = () => {
    // the Nox site's light or dark, kept under this name on the same address
    const nox = stored('nox-theme');
    return { paint: (nox ? nox === 'dark' : system.matches) ? NIGHT : 0, corners: 12, spacing: 10, bold: true };
  };
  const read = () => {
    try {
      const l = JSON.parse(stored(KEY));
      if (l && l.paint >= 0 && l.paint <= NIGHT && l.corners >= 0 && l.corners <= 16 && l.spacing >= 4 && l.spacing <= 20)
        return { paint: l.paint, corners: l.corners, spacing: l.spacing, bold: !!l.bold };
    } catch {}
    return plain();
  };
  const listeners = [];
  const apply = look => {
    window.uiLook.now = look;
    root.dataset.paint = look.paint;
    root.classList.toggle('dark', look.paint === NIGHT);
    root.classList.toggle('faint', !look.bold);
    root.style.setProperty('--corners', `${look.corners}px`);
    root.style.setProperty('--spacing', `${look.spacing}px`);
    for (const f of listeners) f(look);
  };
  window.uiLook = {
    now: null,
    set(look) { try { localStorage.setItem(KEY, JSON.stringify(look)); } catch {} apply(look); },
    changed(f) { listeners.push(f); f(window.uiLook.now); },
  };
  apply(read());
  system.addEventListener('change', () => { if (!stored(KEY)) apply(plain()); });
  addEventListener('storage', e => { if (e.key === KEY || e.key === null) apply(read()); });
  addEventListener('pageshow', e => { if (e.persisted) apply(read()); });
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('button.theme').addEventListener('click', () => {
      const look = window.uiLook.now;
      window.uiLook.set({ ...look, paint: look.paint === NIGHT ? 0 : NIGHT });
    });
  });
})();
