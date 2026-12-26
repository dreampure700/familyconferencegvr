import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';

export default function UpdatePrompt() {
  const [waitingWorker, setWaitingWorker] = useState(null);

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;

    const handleUpdate = (event) => {
      if (event?.detail?.worker) {
        setWaitingWorker(event.detail.worker);
      }
    };

    window.addEventListener('gzfc-sw-update', handleUpdate);
    return () => window.removeEventListener('gzfc-sw-update', handleUpdate);
  }, []);

  const handleRefresh = async () => {
    try {
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((key) => caches.delete(key)));
      }
    } catch {
      // ignore cache errors
    }

    if (waitingWorker) {
      waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    }
    window.location.reload();
  };

  if (!waitingWorker) return null;

  return (
    <div
      role="status"
      className="fixed right-4 bottom-20 left-4 z-50 mx-auto flex max-w-md items-center justify-between gap-3 rounded-2xl border border-[#C6922E]/40 bg-[#0F4C4C] px-4 py-3 text-white shadow-2xl"
    >
      <p className="text-xs font-medium sm:text-sm">
        പുതിയ അപ്‌ഡേറ്റ് ലഭ്യമാണ്!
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
