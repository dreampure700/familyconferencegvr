import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { APP_VERSION } from '../constants/eventConfig';

export default function UpdatePrompt() {
  const [waitingWorker, setWaitingWorker] = useState(null);
  const [newVersion, setNewVersion] = useState('');

  useEffect(() => {
    // 1. Service Worker update event
    const handleUpdate = (event) => {
      if (event?.detail?.worker) {
        setWaitingWorker(event.detail.worker);
      }
    };
    window.addEventListener('gzfc-sw-update', handleUpdate);

    // 2. Direct version.json check (bypasses browser/SW cache completely)
    const checkVersion = async () => {
      try {
        const res = await fetch(`/version.json?t=${Date.now()}`, {
          cache: 'no-store',
        });
        if (!res.ok) return;
        const data = await res.json();
        if (data?.version && String(data.version) !== String(APP_VERSION)) {
          setNewVersion(String(data.version));
        }
      } catch {
        // ignore offline errors
      }
    };

    checkVersion();
    const interval = setInterval(checkVersion, 60 * 1000);
    window.addEventListener('focus', checkVersion);

    return () => {
      window.removeEventListener('gzfc-sw-update', handleUpdate);
      window.removeEventListener('focus', checkVersion);
      clearInterval(interval);
    };
  }, []);

  const handleRefresh = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.update()));
      }
    } catch {
      // ignore cache errors
    }

    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
    window.location.reload();
  };

  if (!waitingWorker && !newVersion) return null;

  return (
    <div
      role="status"
      className="fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#C6922E]/40 bg-[#0F4C4C] px-4 py-3 text-white shadow-2xl"
    >
      <p className="text-xs font-medium sm:text-sm">
        പുതിയ അപ്‌ഡേറ്റ് {newVersion ? `(v${newVersion}) ` : ''}ലഭ്യമാണ്!
      </p>
      <button
        type="button"
        onClick={handleRefresh}
        className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[#C6922E] px-3.5 py-1.5 text-xs font-bold text-[#1B2A29] transition hover:bg-[#D5A23E]"
      >
        <RefreshCw className="h-3.5 w-3.5" />
        റീഫ്രഷ് ചെയ്യുക
      </button>
    </div>
  );
}
