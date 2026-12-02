import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { logScreenSeconds, readScreenTime } from '@/lib/parental.functions';
import { useAccount } from './AccountContext';
import { formatScreenDuration, SCREEN_TICK_SECONDS } from '../lib/screenTime';

type ScreenTimeValue = {
  usedSeconds: number;
  limitMinutes: number | null;
  blocked: boolean;
  dismissed: boolean;
  dismiss: () => void;
  refresh: () => Promise<void>;
};

const Context = createContext<ScreenTimeValue>({
  usedSeconds: 0,
  limitMinutes: null,
  blocked: false,
  dismissed: false,
  dismiss: () => {},
  refresh: async () => {},
});

/** Counts daily screen time for the signed-in account and holds the app once the limit is reached. */
export function ScreenTimeProvider({ children }: { children: ReactNode }) {
  const { user } = useAccount();
  const log = useServerFn(logScreenSeconds);
  const read = useServerFn(readScreenTime);
  const [usedSeconds, setUsedSeconds] = useState(0);
  const [limitMinutes, setLimitMinutes] = useState<number | null>(null);
  const [blocked, setBlocked] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const userId = user?.id ?? null;

  const refresh = async () => {
    if (!userId) return;
    try {
      const state = await read();
      setUsedSeconds(state.usedSeconds);
      setLimitMinutes(state.limitMinutes);
      setBlocked(state.blocked);
    } catch {
      // Keep the last known state when the check cannot run.
    }
  };

  useEffect(() => {
    setUsedSeconds(0);
    setLimitMinutes(null);
    setBlocked(false);
    setDismissed(false);
    if (!userId) return;
    let stopped = false;
    void refresh();
    const tick = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') return;
      void log({ data: { seconds: SCREEN_TICK_SECONDS } }).catch(() => undefined);
    }, SCREEN_TICK_SECONDS * 1000);
    const poll = window.setInterval(() => {
      if (!stopped) void refresh();
    }, 60000);
    return () => {
      stopped = true;
      window.clearInterval(tick);
      window.clearInterval(poll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return (
    <Context.Provider
      value={{
        usedSeconds,
        limitMinutes,
        blocked,
        dismissed,
        dismiss: () => setDismissed(true),
        refresh,
      }}
    >
      {children}
    </Context.Provider>
  );
}

export const useScreenTime = () => useContext(Context);

/** Sober card shown in place of a protected page once the daily limit is reached. */
export function ScreenTimeLock({
  usedSeconds,
  limitMinutes,
  onFreeAccess,
}: {
  usedSeconds: number;
  limitMinutes: number | null;
  onFreeAccess: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-5">
      <article className="max-w-md w-full rounded-[24px] p-7 text-center bg-gradient-to-b from-[#072E22] via-[#06261C] to-[#041B14] text-[#FAF5EA] border border-[#EED285] ring-2 ring-[#D4B059]/40 shadow-[0_24px_50px_-20px_rgba(4,27,20,0.65)]">
        <h2 className="font-serif text-2xl text-[#EED285]">Temps d’écran du jour atteint</h2>
        <p className="mt-3 text-sm text-[#FAF5EA]/85">
          Vous avez lu {formatScreenDuration(usedSeconds)}
          {limitMinutes ? ` sur les ${limitMinutes} min autorisées aujourd’hui` : ''}.
        </p>
        <p className="mt-2 text-sm text-[#FAF5EA]/70">
          Revenez demain, ou demandez à votre parent d’ajuster la limite dans l’espace parental.
        </p>
        <button
          type="button"
          onClick={onFreeAccess}
          className="mt-6 w-full min-h-11 rounded-xl bg-gradient-to-r from-[#EED285] to-[#C89B3E] text-[#06261C] font-semibold"
        >
          Lire l’accueil, les hommages et la lettre EEH
        </button>
        <Link
          to="/parental"
          className="mt-3 inline-block min-h-11 text-sm text-[#EED285] underline"
        >
          Espace parental
        </Link>
      </article>
    </div>
  );
}
