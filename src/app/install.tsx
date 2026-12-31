import { useEffect, useState } from "react";
import { PREVIEW } from "./platform";

// One-tap install. Chrome/Edge on Android fire `beforeinstallprompt`; we keep it and show an
// "Install" bar. iPhone Safari has no such event, so we show the two-tap Share hint instead.
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

let deferred: BIPEvent | null = null;
const listeners = new Set<() => void>();
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BIPEvent;
    listeners.forEach((f) => f());
  });
  window.addEventListener("appinstalled", () => { deferred = null; listeners.forEach((f) => f()); });
}

const KEY = "fpa-install-dismissed";
function standalone() {
  return window.matchMedia?.("(display-mode: standalone)").matches || (navigator as unknown as { standalone?: boolean }).standalone === true;
}
function isIOS() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) && !/crios|fxios/i.test(navigator.userAgent);
}
function isMobile() { return /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent); }
function isMacSafari() { return /macintosh/i.test(navigator.userAgent) && /safari/i.test(navigator.userAgent) && !/chrome|chromium|edg|firefox/i.test(navigator.userAgent) && !("ontouchend" in document); }
function dismissed() { try { return localStorage.getItem(KEY) === "1"; } catch { return false; } }

export function InstallBar() {
  const [, tick] = useState(0);
  const [hidden, setHidden] = useState(() => PREVIEW || standalone() || dismissed());
  useEffect(() => { const f = () => tick((n) => n + 1); listeners.add(f); return () => { listeners.delete(f); }; }, []);
  if (hidden) return null;
  const close = () => { try { localStorage.setItem(KEY, "1"); } catch { /* ignore */ } setHidden(true); };
  if (deferred) {
    return (
      <div className="install-bar" role="region" aria-label="Install app">
        <span className="install-text"><strong>Install FP&amp;A Academy</strong> on this {isMobile() ? "phone" : "computer"}</span>
        <button className="btn btn--prominent btn--sm" onClick={async () => {
          const e = deferred; if (!e) return;
          await e.prompt(); const r = await e.userChoice; deferred = null;
          if (r.outcome === "accepted") setHidden(true); else tick((n) => n + 1);
        }}>Install</button>
        <button className="install-close" aria-label="Not now" onClick={close}>×</button>
      </div>
    );
  }
  if (isMacSafari()) {
    return (
      <div className="install-bar" role="region" aria-label="Install app">
        <span className="install-text">To install: choose <strong>File</strong> → <strong>Add to Dock</strong></span>
        <button className="install-close" aria-label="Not now" onClick={close}>×</button>
      </div>
    );
  }
  if (isIOS()) {
    return (
      <div className="install-bar" role="region" aria-label="Install app">
        <span className="install-text">To install: tap <strong>Share</strong>, then <strong>Add to Home Screen</strong></span>
        <button className="install-close" aria-label="Not now" onClick={close}>×</button>
      </div>
    );
  }
  return null;
}
