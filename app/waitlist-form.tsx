'use client';

import { FormEvent, useRef, useState } from 'react';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

const X_PROFILE_URL = 'https://x.com/';
const X_POST_URL = 'https://x.com/';

const socialSteps = [
  {
    code: 'FOLLOW_PROTOCOL',
    label: 'FOLLOW 404 ON X',
    button: 'FOLLOW ON X',
    url: X_PROFILE_URL,
  },
  {
    code: 'LIKE_PROTOCOL',
    label: 'LIKE THE 404 POST',
    button: 'LIKE ON X',
    url: X_POST_URL,
  },
  {
    code: 'REPOST_PROTOCOL',
    label: 'REPOST THE 404 SIGNAL',
    button: 'REPOST ON X',
    url: X_POST_URL,
  },
  {
    code: 'COMMENT_PROTOCOL',
    label: 'COMMENT ON THE 404 POST',
    button: 'COMMENT ON X',
    url: X_POST_URL,
  },
] as const;

const TOTAL_STEPS = socialSteps.length + 1;

export function WaitlistForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isGlitching, setIsGlitching] = useState(false);
  const [socialMessage, setSocialMessage] = useState('Complete the action to unlock the next signal.');
  const [wallet, setWallet] = useState('');
  const [state, setState] = useState<FormState>('idle');
  const [walletMessage, setWalletMessage] = useState('Final protocol: archive your public wallet address.');
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isWalletStep = currentStep === socialSteps.length;

  function advanceSocialStep() {
    if (isGlitching || isWalletStep) return;

    const activeStep = socialSteps[currentStep];
    window.open(activeStep.url, '_blank', 'noopener,noreferrer');
    setIsGlitching(true);
    setSocialMessage('ACTION LOGGED // SHIFTING PROTOCOL...');

    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    transitionTimer.current = setTimeout(() => {
      setCurrentStep((step) => Math.min(step + 1, socialSteps.length));
      setIsGlitching(false);
      setSocialMessage('Complete the action to unlock the next signal.');
    }, 460);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('submitting');
    setWalletMessage('Transmitting address...');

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
      setWalletMessage(result.message);
      setWallet('');
    } catch (error) {
      setState('error');
      setWalletMessage(error instanceof Error ? error.message : 'Signal interrupted. Please try again.');
    }
  }

  const activeSocialStep = isWalletStep ? null : socialSteps[currentStep];
  const panelState = isWalletStep ? `form-${state}` : '';

  return (
    <section
      className={`waitlist-panel ${panelState} ${isGlitching ? 'is-glitching' : ''}`}
      aria-labelledby="protocol-title"
    >
      <div className="protocol-meta">
        <span>STEP {String(currentStep + 1).padStart(2, '0')} / {String(TOTAL_STEPS).padStart(2, '0')}</span>
        <span>{isWalletStep ? 'WALLET_PROTOCOL' : activeSocialStep?.code}</span>
      </div>

      <div className="step-track" aria-hidden="true">
        {Array.from({ length: TOTAL_STEPS }, (_, index) => (
          <span
            key={index}
            className={index < currentStep ? 'is-complete' : index === currentStep ? 'is-active' : ''}
          />
        ))}
      </div>

      <div className="protocol-stage" key={currentStep}>
        {activeSocialStep ? (
          <>
            <h2 id="protocol-title">{activeSocialStep.label}</h2>
            <button className="social-action" type="button" onClick={advanceSocialStep} disabled={isGlitching}>
              <span aria-hidden="true">X</span>
              {activeSocialStep.button}
              <span aria-hidden="true">↗</span>
            </button>
            <p role="status" aria-live="polite">{socialMessage}</p>
          </>
        ) : (
          <form onSubmit={submit} noValidate>
            <h2 id="protocol-title">ENTER YOUR WALLET ADDRESS</h2>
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
                aria-label="EVM wallet address"
                value={wallet}
                onChange={(event) => {
                  setWallet(event.target.value);
                  if (state !== 'idle') {
                    setState('idle');
                    setWalletMessage('Final protocol: archive your public wallet address.');
                  }
                }}
              />
              <button type="submit" disabled={state === 'submitting' || wallet.length === 0}>
                {state === 'submitting' ? 'TRANSMITTING...' : state === 'success' ? 'ACCESS GRANTED' : 'SUBMIT WALLET'}
              </button>
            </div>
            <p id="wallet-status" role="status" aria-live="polite">{walletMessage}</p>
          </form>
        )}
      </div>
    </section>
  );
}
