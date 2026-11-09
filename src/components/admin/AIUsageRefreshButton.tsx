'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState, useTransition } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';

export function AIUsageRefreshButton() {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [lastChecked, setLastChecked] = useState<string | null>(null);
  const refreshing = useRef(false);

  const refresh = useCallback(() => {
    if (refreshing.current || document.visibilityState !== 'visible') return;
    refreshing.current = true;
    startTransition(() => router.refresh());
  }, [router, startTransition]);

  useEffect(() => {
    const stamp = () => setLastChecked(new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()));
    stamp();
    const interval = window.setInterval(refresh, 5_000);
    const onVisibilityChange = () => { if (document.visibilityState === 'visible') refresh(); };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [refresh]);

  useEffect(() => {
    if (pending) return;
    if (refreshing.current) {
      refreshing.current = false;
      setLastChecked(new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }).format(new Date()));
    }
  }, [pending]);

  return <div className="flex flex-col items-end gap-1.5">
    <button type="button" onClick={refresh} disabled={pending} className="inline-flex items-center gap-2 rounded-full border border-white/10 px-3.5 py-2 text-[11px] font-semibold text-white/65 transition hover:border-[#c85716]/30 hover:text-[#c85716] disabled:opacity-50">
      {pending ? <Loader2 size={13} className="animate-spin"/> : <RefreshCw size={13}/>}Actualiser
    </button>
    <p className="flex items-center gap-1.5 text-[9px] text-white/40"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#c85716]"/>Auto · 5 s{lastChecked ? ` · vérifié à ${lastChecked}` : ''}</p>
  </div>;
}
