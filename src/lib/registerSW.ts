// Guarded service worker registration.
// Never registers in dev, iframes, or Lovable preview hosts (where /sw.js does not exist).
// When a newer published version takes over, it announces it so the app can ask
// the user to reload (see UpdatePrompt) instead of silently running old code.

const SW_URL = "/sw.js";

/** Fired on `window` once a newer published version is installed and in control. */
export const UPDATE_READY_EVENT = "apex-scout:update-ready";

let updateReady = false;

/** True once a newer version is waiting for a reload. */
export function isUpdateReady(): boolean {
  return updateReady;
}

/** Reload into the new version. The new worker already controls the page, so the reload is served from it. */
export function applyUpdate(): void {
  window.location.reload();
}

const LOVABLE_DOMAINS = [".lovable.app", ".gpt-eng.com", ".gptengineer.run"];
const PREVIEW_LABEL = /^(?:id-preview|preview)(?:-[a-z0-9]+)?--.+$/;
const DEV_PROJECT_LABEL = /^project--.+-dev$/;

/** Hosts where the app runs as a preview and must never keep a service worker. */
export function isPreviewHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  const label = host.split(".")[0];
  if (LOVABLE_DOMAINS.some((d) => host.endsWith(d)) && (PREVIEW_LABEL.test(label) || DEV_PROJECT_LABEL.test(label))) {
    return true;
  }
  if (host === "lovableproject.com" || host.endsWith(".lovableproject.com")) return true;
  if (host === "lovableproject-dev.com" || host.endsWith(".lovableproject-dev.com")) return true;
  if (host === "beta.lovable.dev" || host.endsWith(".beta.lovable.dev")) return true;
  return false;
}

function isBlockedContext(): boolean {
  if (typeof window === "undefined") return true;
  if (!import.meta.env.PROD) return true;
  if (window.self !== window.top) return true;
  if (isPreviewHost(window.location.hostname)) return true;
  if (new URLSearchParams(window.location.search).get("sw") === "off") return true;
  return false;
}

async function unregisterExisting() {
  try {
    const regs = await navigator.serviceWorker.getRegistrations();
    await Promise.all(
      regs
        .filter((r) => (r.active?.scriptURL || r.waiting?.scriptURL || r.installing?.scriptURL || "").endsWith(SW_URL))
        .map((r) => r.unregister()),
    );
  } catch {
    /* ignore */
  }
}

export function registerServiceWorker() {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;

  if (isBlockedContext()) {
    void unregisterExisting();
    return;
  }

  // A page that already had a worker and then gets a different one is running
  // old code next to a new cache: that is an update. A first install is not.
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController || updateReady) return;
    updateReady = true;
    window.dispatchEvent(new Event(UPDATE_READY_EVENT));
  });

  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register(SW_URL, { scope: "/" })
      .then((registration) => {
        // Browsers only look for a new version on navigation; an app left open
        // all day at an event needs a nudge when it comes back into view.
        const check = () => {
          if (navigator.onLine) registration.update().catch(() => {});
        };
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible") check();
        });
        window.addEventListener("online", check);
      })
      .catch(() => {
        /* offline support unavailable */
      });
  });
}
