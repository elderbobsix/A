'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';

type FormState = 'idle' | 'submitting' | 'success' | 'error';
type ProofField = 'quotePostUrl' | 'commentUrl';
type ProofLinks = Record<ProofField, string>;

type SocialStep = {
  code: string;
  label: string;
  button: string;
  url: string;
  verification?: {
    field: ProofField;
    label: string;
    placeholder: string;
  };
};

const X_PROFILE_URL = process.env.NEXT_PUBLIC_X_PROFILE_URL ?? 'https://x.com/';
const X_POST_URL = process.env.NEXT_PUBLIC_X_POST_URL ?? 'https://x.com/';

const socialSteps: readonly SocialStep[] = [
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
    code: 'QUOTE_PROTOCOL',
    label: 'QUOTE POST THE 404 SIGNAL',
    button: 'QUOTE POST ON X',
    url: X_POST_URL,
    verification: {
      field: 'quotePostUrl',
      label: 'QUOTE POST LINK',
      placeholder: 'https://x.com/you/status/...',
    },
  },
  {
    code: 'COMMENT_PROTOCOL',
    label: 'COMMENT ON THE 404 POST',
    button: 'COMMENT ON X',
    url: X_POST_URL,
    verification: {
      field: 'commentUrl',
      label: 'COMMENT LINK',
      placeholder: 'https://x.com/you/status/...',
    },
  },
];

const TOTAL_STEPS = socialSteps.length + 1;
const X_STATUS_LINK = /^https:\/\/(?:www\.)?(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/\d+\/?(?:[?#].*)?$/i;

export function WaitlistForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isGlitching, setIsGlitching] = useState(false);
  const [socialMessage, setSocialMessage] = useState('Complete the action to unlock the next signal.');
  const [proofLinks, setProofLinks] = useState<ProofLinks>({ quotePostUrl: '', commentUrl: '' });
  const [wallet, setWallet] = useState('');
  const [xHandle, setXHandle] = useState('');
  const [state, setState] = useState<FormState>('idle');
  const [walletMessage, setWalletMessage] = useState('Final protocol: confirm your wallet and X identity.');
  const transitionTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isWalletStep = currentStep === socialSteps.length;

  useEffect(() => () => {
    if (transitionTimer.current) clearTimeout(transitionTimer.current);
  }, []);

  function transitionToNextStep(message: string) {
    if (isGlitching || isWalletStep) return;

    setIsGlitching(true);
    setSocialMessage(message);

    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    transitionTimer.current = setTimeout(() => {
      setCurrentStep((step) => Math.min(step + 1, socialSteps.length));
      setIsGlitching(false);
      setSocialMessage('Complete the action to unlock the next signal.');
    }, 460);
  }

  function openSocialAction() {
    if (isGlitching || isWalletStep) return;

    const activeStep = socialSteps[currentStep];
    setIsGlitching(true);
    setSocialMessage('SIGNAL DISTORTION // OPENING X...');

    if (transitionTimer.current) clearTimeout(transitionTimer.current);
    transitionTimer.current = setTimeout(() => {
      const opened = window.open(activeStep.url, '_blank');
      if (opened) opened.opener = null;
      else window.location.assign(activeStep.url);

      if (activeStep.verification) {
        setIsGlitching(false);
        setSocialMessage('Return here and paste the public X link to verify this action.');
        return;
      }

      setCurrentStep((step) => Math.min(step + 1, socialSteps.length));
      setIsGlitching(false);
      setSocialMessage('Complete the action to unlock the next signal.');
    }, 720);
  }

  function verifySocialLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const verification = socialSteps[currentStep]?.verification;
    if (!verification || isGlitching) return;

    const value = proofLinks[verification.field].trim();
    const match = value.match(X_STATUS_LINK);
    if (!match) {
      setSocialMessage('PASTE A VALID PUBLIC X STATUS LINK TO CONTINUE.');
      return;
    }

    const detectedHandle = match[1].toLowerCase();
    if (verification.field === 'commentUrl' && xHandle && detectedHandle !== xHandle) {
      setSocialMessage(`USERNAME MISMATCH // EXPECTED @${xHandle}.`);
      return;
    }

    setProofLinks((links) => ({ ...links, [verification.field]: value }));
    if (verification.field === 'quotePostUrl') setXHandle(detectedHandle);
    transitionToNextStep('LINK VERIFIED // SHIFTING PROTOCOL...');
  }

  function resetFinalState() {
    if (state !== 'idle') {
      setState('idle');
      setWalletMessage('Final protocol: confirm your wallet and X identity.');
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('submitting');
    setWalletMessage('Confirming identity and verification links...');

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wallet, xHandle, ...proofLinks }),
      });
      const result = (await response.json()) as { ok: boolean; message: string };

      if (!response.ok || !result.ok) throw new Error(result.message);

      setState('success');
      setWalletMessage(result.message);
      setWallet('');
      setXHandle('');
    } catch (error) {
      setState('error');
      setWalletMessage(error instanceof Error ? error.message : 'Signal interrupted. Please try again.');
    }
  }

  const activeSocialStep = isWalletStep ? null : socialSteps[currentStep];
  const verification = activeSocialStep?.verification;
  const panelState = isWalletStep ? `form-${state}` : '';

  return (
    <section
      className={`waitlist-panel ${panelState} ${isGlitching ? 'is-glitching' : ''}`}
      aria-labelledby="protocol-title"
    >
      <div className="protocol-meta">
        <span>STEP {String(currentStep + 1).padStart(2, '0')} / {String(TOTAL_STEPS).padStart(2, '0')}</span>
        <span>{isWalletStep ? 'WAITLIST_PROTOCOL' : activeSocialStep?.code}</span>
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
            <button className="social-action" type="button" onClick={openSocialAction} disabled={isGlitching}>
              <span aria-hidden="true">X</span>
              {activeSocialStep.button}
              <span aria-hidden="true">↗</span>
            </button>

            {verification ? (
              <form className="verification-form" onSubmit={verifySocialLink} noValidate>
                <label htmlFor={verification.field}>{verification.label}</label>
                <div className="verification-row">
                  <span aria-hidden="true">&gt;</span>
                  <input
                    id={verification.field}
                    name={verification.field}
                    type="url"
                    inputMode="url"
                    placeholder={verification.placeholder}
                    autoComplete="url"
                    spellCheck={false}
                    maxLength={300}
                    value={proofLinks[verification.field]}
                    onChange={(event) => {
                      setProofLinks((links) => ({ ...links, [verification.field]: event.target.value }));
                      setSocialMessage('Paste the public X link, then verify to continue.');
                    }}
                  />
                  <button type="submit" disabled={isGlitching || proofLinks[verification.field].trim().length === 0}>
                    VERIFY LINK
                  </button>
                </div>
              </form>
            ) : null}

            <p role="status" aria-live="polite">{socialMessage}</p>
          </>
        ) : (
          <form className="final-form" onSubmit={submit} noValidate>
            <h2 id="protocol-title">CONFIRM YOUR WAITLIST ENTRY</h2>
            <div className="final-fields">
              <label className="final-field" htmlFor="wallet">
                <span>WALLET ADDRESS</span>
                <span className="field-control">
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
                      resetFinalState();
                    }}
                  />
                </span>
              </label>

              <label className="final-field" htmlFor="x-handle">
                <span>X HANDLE // AUTO-DETECTED</span>
                <span className="field-control">
                  <span aria-hidden="true">@</span>
                  <input
                    id="x-handle"
                    name="xHandle"
                    type="text"
                    inputMode="text"
                    placeholder="detected from X links"
                    autoComplete="off"
                    spellCheck={false}
                    maxLength={15}
                    pattern="^[A-Za-z0-9_]{1,15}$"
                    aria-describedby="wallet-status"
                    aria-invalid={state === 'error'}
                    aria-readonly="true"
                    readOnly
                    value={xHandle}
                  />
                </span>
              </label>
            </div>

            <button
              className="confirm-action"
              type="submit"
              disabled={state === 'submitting' || wallet.length === 0 || xHandle.length === 0}
            >
              {state === 'submitting' ? 'CONFIRMING...' : state === 'success' ? 'CONFIRMED' : 'CONFIRM'}
            </button>
            <p id="wallet-status" role="status" aria-live="polite">{walletMessage}</p>
          </form>
        )}
      </div>
    </section>
  );
}
