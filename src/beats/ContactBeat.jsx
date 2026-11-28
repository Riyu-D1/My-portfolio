import { useState } from 'react';

const SERVICES = ['WEB', 'DESIGN', 'BRAND', 'AI', 'OTHER'];

export default function ContactBeat() {
  const [service, setService] = useState('WEB');
  const [state, setState] = useState('idle');
  const [notice, setNotice] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (state === 'sending') return;
    const form = e.currentTarget;
    const data = new FormData(form);
    data.set('form-name', 'contact');

    if (['localhost', '127.0.0.1'].includes(window.location.hostname)) {
      setState('local');
      setNotice('LOCAL PREVIEW — NOT TRANSMITTED. USE EMAIL FALLBACK.');
      return;
    }

    setState('sending');
    setNotice('TRANSMITTING…');
    try {
      const res = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(data).toString(),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setState('sent');
      setNotice('TRANSMITTED — NETLIFY ACK.');
      form.reset();
    } catch {
      setState('error');
      setNotice('TRANSMISSION FAILED — EMAIL FALLBACK BELOW.');
    }
  };

  return (
    <section className="beat beat--transmit" data-beat="transmit">
      <style>{`
        /* ---------- TRANSMIT — scoped beat styles ---------- */
        .beat--transmit .tx-body {
          flex: 1;
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: clamp(24px, 5vw, 72px);
          min-height: 0;
        }

        /* left column — ~40% */
        .beat--transmit .tx-left { max-width: 40%; }
        .beat--transmit .tx-headline {
          font-size: clamp(56px, 11vw, 140px);
          line-height: 0.9;
        }
        .beat--transmit .tx-lines {
          list-style: none;
          margin-top: 30px;
          display: flex;
          flex-direction: column;
          gap: 10px;
          font-family: var(--font-mono);
          font-size: 12px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-secondary);
        }
        .beat--transmit .tx-lines .lit { color: var(--text-primary); }
        .beat--transmit .tx-mail { color: inherit; }
        @media (hover: hover) and (pointer: fine) {
          .beat--transmit .tx-mail:hover { color: var(--text-primary); }
        }

        /* signal indicator — the accent moment */
        .beat--transmit .tx-sig {
          margin-top: 38px;
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .beat--transmit .sig-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: var(--accent);
          animation: tx-sig-pulse 2.4s var(--ease-in-out) infinite;
        }
        @keyframes tx-sig-pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%      { opacity: 0.35; transform: scale(0.8); }
        }

        /* right column — control panel */
        .beat--transmit .tx-panel {
          width: min(460px, 100%);
          flex-shrink: 0;
          background: transparent;
          padding: clamp(20px, 2.6vw, 32px);
          display: flex;
          flex-direction: column;
          gap: 18px;
        }
        .beat--transmit .tx-panel-head {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          padding-bottom: 16px;
          border-bottom: 1px solid var(--border);
        }
        .beat--transmit .tx-panel-head .seg-bar { max-width: 120px; }

        .beat--transmit .form-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .beat--transmit input,
        .beat--transmit textarea {
          width: 100%;
          font-family: var(--font-mono);
          font-size: 13px;
          line-height: 1.5;
          color: var(--text-primary);
          caret-color: var(--accent);
          background: transparent;
          border: 1px solid var(--border-visible);
          border-radius: 4px;
          padding: 10px 12px;
          outline: none;
          transition: border-color var(--dur-ui) var(--ease-out);
        }
        .beat--transmit input:focus,
        .beat--transmit textarea:focus {
          border-color: var(--text-primary);
        }
        .beat--transmit textarea {
          resize: vertical;
          min-height: 96px;
        }

        /* mechanical segment selector */
        .beat--transmit .tx-segments {
          display: flex;
          flex-wrap: wrap;
        }
        .beat--transmit .tx-seg {
          position: relative;
          margin-left: -1px;
          font-family: var(--font-mono);
          font-size: 10px;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-secondary);
          background: transparent;
          border: 1px solid var(--border-visible);
          padding: 9px 14px;
          cursor: pointer;
          transition: transform var(--dur-micro) var(--ease-out),
                      color var(--dur-micro) var(--ease-out),
                      border-color var(--dur-micro) var(--ease-out);
        }
        .beat--transmit .tx-seg:first-child { margin-left: 0; }
        .beat--transmit .tx-seg:active { transform: scale(0.97); }
        .beat--transmit .tx-seg.is-on {
          z-index: 1;
          border-color: var(--text-primary);
          color: var(--text-primary);
        }
        @media (hover: hover) and (pointer: fine) {
          .beat--transmit .tx-seg:hover { color: var(--text-primary); }
        }

        /* submit */
        .beat--transmit .tx-submit {
          margin-top: 2px;
          font-family: var(--font-mono);
          font-size: 12px;
          letter-spacing: 0.22em;
          text-transform: uppercase;
          color: var(--black);
          background: var(--accent);
          border: 1px solid var(--accent);
          padding: 13px 16px;
          cursor: pointer;
          opacity: 0.92;
          transition: transform var(--dur-micro) var(--ease-out),
                      opacity var(--dur-ui) var(--ease-out),
                      background-color var(--dur-ui) var(--ease-out),
                      border-color var(--dur-ui) var(--ease-out);
        }
        .beat--transmit .tx-submit:active { transform: scale(0.97); }
        .beat--transmit .tx-submit.is-sent {
          background: var(--success);
          border-color: var(--success);
          opacity: 1;
        }
        @media (hover: hover) and (pointer: fine) {
          .beat--transmit .tx-submit:hover { opacity: 1; }
        }

        @media (max-width: 900px) {
          .beat--transmit .tx-body {
            flex-direction: column;
            align-items: stretch;
            justify-content: flex-end;
          }
          .beat--transmit .tx-left { max-width: none; }
          .beat--transmit .tx-panel { width: 100%; }
        }

        /* phones — headline + full form can't fit one viewport:
           compress hard; if it still overflows, the body scrolls
           internally (data-lenis-prevent keeps Lenis out of it) */
        @media (max-width: 720px) {
          .beat--transmit .tx-body {
            overflow-y: auto;
            pointer-events: auto;
            gap: 14px;
          }
          .beat--transmit .tx-headline { font-size: clamp(34px, 10vw, 56px); }
          .beat--transmit .tx-lines {
            margin-top: 10px;
            flex-direction: row;
            flex-wrap: wrap;
            gap: 6px 14px;
            font-size: 10px;
          }
          .beat--transmit .tx-sig { margin-top: 10px; }
          .beat--transmit .tx-panel { padding: 14px; gap: 11px; }
          .beat--transmit .tx-panel-head { padding-bottom: 10px; }
          .beat--transmit .form-field { gap: 6px; }
          .beat--transmit input,
          .beat--transmit textarea { padding: 8px 10px; font-size: 12px; }
          .beat--transmit textarea { min-height: 56px; }
          .beat--transmit .tx-seg { padding: 7px 10px; font-size: 9px; }
          .beat--transmit .tx-submit { padding: 11px 14px; }
          .beat--transmit .beat-bottomline { display: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          .beat--transmit .sig-dot { animation: none; }
        }
      `}</style>

      <header className="beat-topline">
        <div className="beat-chapter">
          <span className="num">05</span>
          <span className="name">TRANSMIT — OPEN CHANNEL</span>
        </div>
        <span className="corner-tag">UPLINK // TX-05</span>
      </header>

      <div className="tx-body" data-lenis-prevent>
        <div className="tx-left">
          <h2 className="doto tx-headline rv">TRANSMIT</h2>
          <ul className="tx-lines rv rv-1">
            <li className="lit">CHANNEL: OPEN</li>
            <li>RESPONSE WINDOW: NOT SPECIFIED</li>
            <li>
              <a className="tx-mail" href="mailto:hello@riyansh.dev">
                FREQ: HELLO@RIYANSH.DEV
              </a>
            </li>
          </ul>
          <div className="tx-sig rv rv-2">
            <span className="sig-dot" aria-hidden="true" />
            <span className="mono-label">SIG</span>
          </div>
        </div>

        <form id="contact" className="tx-panel frame-line rv rv-3" name="contact" method="POST" data-netlify="true" netlify-honeypot="company" onSubmit={handleSubmit}>
          <input type="hidden" name="form-name" value="contact" />
          <p className="sr-only"><label>COMPANY <input name="company" tabIndex="-1" autoComplete="off" /></label></p>
          <div className="tx-panel-head">
            <span className="mono-label mono-label--bright">TX CONSOLE</span>
            <span className="seg-bar" aria-hidden="true">
              <span className="seg on" />
              <span className="seg on" />
              <span className="seg on" />
              <span className="seg" />
              <span className="seg" />
            </span>
          </div>

          <div className="form-field">
            <label className="mono-label" htmlFor="tx-name">NAME</label>
            <input id="tx-name" name="name" type="text" autoComplete="name" required />
          </div>

          <div className="form-field">
            <label className="mono-label" htmlFor="tx-email">EMAIL</label>
            <input id="tx-email" name="email" type="email" autoComplete="email" required />
          </div>

          <div className="form-field">
            <span className="mono-label" id="tx-service-label">SERVICE</span>
            <div className="tx-segments" role="group" aria-labelledby="tx-service-label">
              {SERVICES.map((s) => (
                <button
                  key={s}
                  type="button"
                  className={`tx-seg${service === s ? ' is-on' : ''}`}
                  aria-pressed={service === s}
                  onClick={() => setService(s)}
                >
                  {s}
                </button>
              ))}
            </div>
            <input type="hidden" name="service" value={service} />
          </div>

          <div className="form-field">
            <label className="mono-label" htmlFor="tx-msg">MESSAGE</label>
            <textarea id="tx-msg" name="message" required />
          </div>

          <button
            type="submit"
            className={`tx-submit${state === 'sent' ? ' is-sent' : ''}`}
            disabled={state === 'sending'}
          >
            {state === 'sending' ? '[ TX … ]' : state === 'sent' ? '[ SENT — ACK ]' : '[ TRANSMIT ]'}
          </button>
          {notice && <p className="mono-label" role="status" style={{ color: state === 'error' || state === 'local' ? 'var(--accent)' : 'var(--success)' }}>{notice}</p>}
          {(state === 'error' || state === 'local') && <a className="mono-label pressable" href="mailto:hello@riyansh.dev?subject=UNIT_01%20transmission">[ EMAIL HELLO@RIYANSH.DEV ]</a>}
        </form>
      </div>

      <footer className="beat-bottomline">
        <span className="corner-tag">LINK // STABLE</span>
        <span className="corner-tag">DIWAN — UNIT 01</span>
      </footer>
    </section>
  );
}
