import { WaitlistForm } from './waitlist-form';
import { EntryGate } from './entry-gate';

const fragments = ["SIGNAL_LOST", "0x00000404", "INDEX_UNREACHABLE", "PACKET_2222"];

export default function Home() {
  return (
    <EntryGate>
      <main className="site-shell">
        <div className="noise" aria-hidden="true" />
        <header className="topbar">
        <a className="brand" href="#top" aria-label="404 home">
          <span className="brand-mark">404</span>
          <span className="brand-label">NOT FOUND TOKEN</span>
        </a>
        <div className="system-status">
          <span className="status-dot" /> NETWORK: ROBINHOOD
        </div>
        </header>

        <section className="hero" id="top">
        <div className="copy-column">
          <div className="eyebrow"><span>[ ERROR_404 ]</span> A 2,222 PIECE DIGITAL ARTIFACT</div>
          <h1>
            THE PAGE YOU<br />
            <span>WERE NEVER</span><br />
            MEANT TO FIND.
          </h1>
          <p className="lede">
            2,222 corrupted signals, recovered on Robinhood.
            The archive remains hidden until reveal.
          </p>

          <WaitlistForm />
        </div>

        <div className="art-column" aria-label="404 collection preview">
          <div className="image-frame">
            <video className="motion-preview" autoPlay loop muted playsInline poster="/art/prereveal-404.png" aria-hidden="true">
              <source src="/art/error-loop.mp4" type="video/mp4" />
            </video>
            <img className="still-preview" src="/art/prereveal-404.png" alt="404 unrevealed artwork inside a corrupted green signal portal" />
            <span className="corner corner-a">FILE_0000</span>
            <span className="corner corner-b">UNREVEALED</span>
          </div>
          <div className="data-strip">
            {fragments.map((fragment) => <span key={fragment}>{fragment}</span>)}
          </div>
        </div>
        </section>

        <footer>
          <span>© 404 / NO RIGHTS FOUND</span>
          <span>ROBINHOOD · SUPPLY 2,222 · STATUS UNREVEALED</span>
        </footer>
      </main>
    </EntryGate>
  );
}
