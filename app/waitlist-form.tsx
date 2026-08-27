'use client';

import { FormEvent, useState } from 'react';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

export function WaitlistForm() {
  const [wallet, setWallet] = useState('');
  const [state, setState] = useState<FormState>('idle');
  const [message, setMessage] = useState('Early addresses will receive transmission updates.');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('submitting');
    setMessage('Transmitting address...');

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet }),
      });
      const result = (await response.json()) as { ok: boolean; message: string };

      if (!response.ok || !result.ok) {
        throw new Error(result.message);
      }

      setState('success');
      setMessage(result.message);
      setWallet('');
    } catch (error) {
      setState('error');
      setMessage(error instanceof Error ? error.message : 'Signal interrupted. Please try again.');
    }
  }

  return (
    <form className={`waitlist-panel form-${state}`} onSubmit={submit} noValidate>
      <label htmlFor="wallet">ENTER YOUR WALLET ADDRESS</label>
      <div className="input-row">
        <span aria-hidden="true">&gt;</span>
        <input
          id="wallet"
          name="wallet"
          type="text"
          inputMode="text"
          placeholder="0x..."
          autoComplete="off"
          spellCheck={false}
          maxLength={42}
          pattern="^0x[a-fA-F0-9]{40}$"
          aria-describedby="wallet-status"
          aria-invalid={state === 'error'}
          value={wallet}
          onChange={(event) => {
            setWallet(event.target.value);
            if (state !== 'idle') {
              setState('idle');
              setMessage('Early addresses will receive transmission updates.');
            }
          }}
        />
        <button type="submit" disabled={state === 'submitting' || wallet.length === 0}>
          {state === 'submitting' ? 'TRANSMITTING...' : state === 'success' ? 'ACCESS GRANTED' : 'JOIN WAITLIST'}
        </button>
      </div>
      <p id="wallet-status" role="status" aria-live="polite">{message}</p>
    </form>
  );
}
