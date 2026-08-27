'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

type EntryPhase = 'locked' | 'opening' | 'entered';

export function EntryGate({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<EntryPhase>('locked');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  function enterSite() {
    if (phase !== 'locked') return;
    setPhase('opening');
    timer.current = setTimeout(() => setPhase('entered'), 720);
  }

  if (phase === 'entered') return children;

  return (
    <main className={`entry-gate ${phase === 'opening' ? 'is-opening' : ''}`}>
      <button className="entry-trigger" type="button" onClick={enterSite} disabled={phase === 'opening'} aria-label="404 | Not Found Token">
        <span className="entry-code">404</span>
        <span className="entry-divider" aria-hidden="true" />
        <span className="entry-label">Not Found Token</span>
      </button>
      <span className="entry-hint" aria-hidden="true">
        {phase === 'opening' ? 'RECOVERING SIGNAL...' : 'CLICK TO ENTER'}
      </span>
    </main>
  );
}
