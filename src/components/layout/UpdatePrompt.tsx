import { useEffect, useState } from 'react';
import { RefreshCw, X } from 'lucide-react';
import { applyUpdate, isUpdateReady, UPDATE_READY_EVENT } from '@/lib/registerSW';

/**
 * Asks the user to reload once a newer published version is ready. Never
 * reloads on its own: a scout may be halfway through a match form.
 */
export function UpdatePrompt() {
  const [ready, setReady] = useState(isUpdateReady());
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onReady = () => { setReady(true); setDismissed(false); };
    window.addEventListener(UPDATE_READY_EVENT, onReady);
    return () => window.removeEventListener(UPDATE_READY_EVENT, onReady);
  }, []);

  if (!ready || dismissed) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-3 left-1/2 -translate-x-1/2 z-[60] w-[calc(100%-1.5rem)] max-w-md flex items-center gap-3 rounded-xl border border-primary/40 bg-card px-4 py-2 shadow-lg"
    >
      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-foreground">Update available</p>
        <p className="text-xs text-muted-foreground">Reload to get the newest version of Apex Scout.</p>
      </div>
      <button
        type="button"
        onClick={applyUpdate}
        className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-lg bg-primary text-primary-foreground text-sm font-semibold active:scale-95 transition-transform"
      >
        <RefreshCw className="w-4 h-4" />
        Reload
      </button>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Remind me later"
        className="inline-flex items-center justify-center min-h-[48px] min-w-[48px] rounded-lg text-muted-foreground hover:text-foreground"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
