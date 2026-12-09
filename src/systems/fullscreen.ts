import { SAVE_KEY } from '../config';

/**
 * Full screen helper. Browsers only allow full screen from a tap/click, so the game asks for it on the FIRST tap
 * (unless the player has switched it off before) and also offers a toggle button.
 * iPad Safari supports it via the webkit-prefixed API; iPhone Safari doesn't, so there the only route is
 * Share -> Add to Home Screen (the manifest makes that launch full screen).
 */
const OPT_KEY = SAVE_KEY + '-fs';
type FsDoc = Document & { webkitFullscreenElement?: Element | null; webkitExitFullscreen?: () => Promise<void> | void; webkitFullscreenEnabled?: boolean };
type FsEl = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

const doc = document as FsDoc;
const root = document.documentElement as FsEl;

export const fullscreen = {
  /** the browser can show a page full screen on request */
  get supported() { return !!(root.requestFullscreen || root.webkitRequestFullscreen) && (doc.fullscreenEnabled !== false) && (doc.webkitFullscreenEnabled !== false); },
  /** installed on the home screen: already full screen, nothing to toggle */
  get standalone() {
    // (display-mode: fullscreen) is also true while the Fullscreen API is active, so only count it when we didn't cause it
    return (navigator as any).standalone === true || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !this.isOn);
  },
  get isOn() { return !!(doc.fullscreenElement || doc.webkitFullscreenElement); },
  get autoWanted() { try { return localStorage.getItem(OPT_KEY) !== 'off'; } catch { return true; } },

  async enter(): Promise<boolean> {
    if (!this.supported || this.isOn) return this.isOn;
    try {
      const r = root.requestFullscreen ? root.requestFullscreen({ navigationUI: 'hide' } as any) : root.webkitRequestFullscreen?.();
      await Promise.resolve(r);
      try { await (screen.orientation as any)?.lock?.('landscape'); } catch { /* not supported / not allowed */ }
      return true;
    } catch { return false; }
  },
  async exit() {
    try { if (doc.exitFullscreen) await doc.exitFullscreen(); else await Promise.resolve(doc.webkitExitFullscreen?.()); } catch { /* ignore */ }
  },
  /** the button: returns a message to show when full screen isn't possible here */
  async toggle(): Promise<string | null> {
    if (this.standalone) return 'Already full screen!';
    if (!this.supported) return 'On iPhone: tap Share ⬆ then “Add to Home Screen” to play full screen.';
    if (this.isOn) { try { localStorage.setItem(OPT_KEY, 'off'); } catch { /* ignore */ } await this.exit(); }
    else { try { localStorage.removeItem(OPT_KEY); } catch { /* ignore */ } const ok = await this.enter(); if (!ok) return 'Full screen was blocked. Try “Add to Home Screen”.'; }
    return null;
  },
  /** enter on the very first tap (a user gesture is required), once per page load */
  autoOnFirstTap() {
    if (this.standalone || !this.supported) return;
    const go = (e: Event) => {
      window.removeEventListener('click', go, true); window.removeEventListener('touchend', go, true);
      // if the first tap IS the full screen button, let the button do it (otherwise both would fire)
      if ((e.target as Element | null)?.closest?.('[data-a=fs]')) return;
      if (this.autoWanted && !this.isOn) void this.enter();
    };
    window.addEventListener('click', go, true); window.addEventListener('touchend', go, true);
  },
  onChange(cb: () => void) {
    document.addEventListener('fullscreenchange', cb); document.addEventListener('webkitfullscreenchange', cb);
  }
};
