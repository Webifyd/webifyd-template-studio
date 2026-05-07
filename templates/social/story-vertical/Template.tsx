'use client';

import type { SlotValues } from '@/lib/types';
import { sanitizeRichText } from '@/lib/ai/sanitize';

function bulletsFromSlots(slots: SlotValues): string[] {
  const bullets = slots.bullets;
  if (!Array.isArray(bullets)) return [];
  return bullets.filter((item): item is string => typeof item === 'string').slice(0, 4);
}

export default function Template({ slots }: { slots: SlotValues }) {
  const tag = String(slots.tag ?? '');
  const headline = String(slots.headline ?? '');
  const subhead = String(slots.subhead ?? '');
  const bullets = bulletsFromSlots(slots);
  const url = String(slots.url ?? 'webifyd.com');

  return (
    <div className="canvas">
      <section className="sec1">
        <div className="bg-w">W</div>

        <div className="s1-top">
          <div className="logo-mark">
            <svg width="46" height="46" viewBox="0 0 30 30" fill="none" aria-hidden="true">
              <path
                d="M3 24L8 7L15 17L22 7L27 24"
                stroke="var(--orange)"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9 17.5H21"
                stroke="var(--cyan)"
                strokeWidth="2.8"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="tag">{tag}</div>
        </div>

        <div className="s1-headline" dangerouslySetInnerHTML={{ __html: sanitizeRichText(headline) }} />
      </section>

      <section className="sec2">
        <div className="sec-label">What we do</div>
        <div className="svc-list">
          {bullets.map((bullet, i) => (
            <div key={`${i}-${bullet}`} className="svc-item">
              <span className="svc-num">{String(i + 1).padStart(2, '0')}</span>
              <div className="svc-text">
                <div className="svc-name">{bullet}</div>
              </div>
              <span className="svc-arrow">→</span>
            </div>
          ))}
        </div>
      </section>

      <section className="sec3">
        <div className="orange-corner" />
        <div className="cyan-corner" />

        <div className="tagline-block">
          <div className="tagline-serif" dangerouslySetInnerHTML={{ __html: sanitizeRichText(subhead) }} />
          <div className="tagline-bold">
            Dubai-based.
            <br />
            Globally delivered.
          </div>
        </div>

        <div className="cta-row">
          <div className="cta-btn">Let&apos;s Talk. We won&apos;t pitch for 20 min.</div>
          <div className="url-row">
            <span className="url-text">{url}</span>
            <div>
              <div className="logo-wordmark">WEBIFYD</div>
              <div className="logo-sub-text">Technology LLC</div>
            </div>
          </div>
        </div>
      </section>

      <style jsx>{`
        .canvas {
          width: 1080px;
          height: 1920px;
          background: var(--black);
          display: flex;
          flex-direction: column;
          border: 5px solid var(--black);
          position: relative;
          overflow: hidden;
        }

        .sec1 {
          background: var(--orange);
          border-bottom: 5px solid var(--black);
          padding: 80px 72px 72px;
          flex: 0 0 auto;
          position: relative;
          overflow: hidden;
        }

        .bg-w {
          position: absolute;
          bottom: -160px;
          right: -80px;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 800px;
          color: color-mix(in srgb, var(--deep-orange) 25%, transparent);
          line-height: 1;
          letter-spacing: -0.05em;
          user-select: none;
        }

        .s1-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 80px;
          position: relative;
          z-index: 2;
        }

        .logo-mark {
          width: 80px;
          height: 80px;
          background: var(--black);
          border: 3px solid var(--black);
          box-shadow: 7px 7px 0px color-mix(in srgb, var(--black) 35%, transparent);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tag {
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          background: var(--black);
          color: var(--white);
          border: 3px solid var(--black);
          box-shadow: 5px 5px 0px color-mix(in srgb, var(--black) 30%, transparent);
          padding: 10px 24px;
          align-self: center;
        }

        .s1-headline {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 168px;
          color: var(--white);
          line-height: 0.9;
          letter-spacing: -6px;
          position: relative;
          z-index: 2;
        }

        .s1-headline :global(em) {
          font-family: var(--font-serif);
          font-style: italic;
          font-weight: 400;
          color: var(--cyan);
          letter-spacing: -3px;
        }

        .sec2 {
          background: var(--black);
          border-bottom: 5px solid var(--black);
          padding: 72px;
          flex: 0 0 auto;
        }

        .sec-label {
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 400;
          color: var(--grey);
          letter-spacing: 5px;
          text-transform: uppercase;
          margin-bottom: 40px;
        }

        .svc-list {
          display: flex;
          flex-direction: column;
          gap: 0;
        }

        .svc-item {
          display: flex;
          align-items: center;
          gap: 28px;
          padding: 28px 0;
          border-bottom: 3px solid color-mix(in srgb, var(--white) 12%, transparent);
        }

        .svc-item:last-child {
          border-bottom: none;
        }

        .svc-num {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 48px;
          color: var(--orange);
          letter-spacing: -2px;
          line-height: 1;
          width: 64px;
          flex-shrink: 0;
        }

        .svc-text {
          flex: 1;
        }

        .svc-name {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 36px;
          color: var(--white);
          letter-spacing: -1px;
          line-height: 1.1;
          white-space: pre-line;
        }

        .svc-arrow {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 28px;
          color: var(--cyan);
          flex-shrink: 0;
        }

        .sec3 {
          background: var(--white);
          flex: 1;
          padding: 72px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }

        .orange-corner {
          position: absolute;
          top: 0;
          right: 0;
          width: 120px;
          height: 120px;
          background: var(--orange);
          border-left: 5px solid var(--black);
          border-bottom: 5px solid var(--black);
        }

        .cyan-corner {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100px;
          height: 100px;
          background: var(--cyan);
          border-right: 5px solid var(--black);
          border-top: 5px solid var(--black);
        }

        .tagline-block {
          position: relative;
          z-index: 2;
        }

        .tagline-serif {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 52px;
          color: var(--grey);
          line-height: 1.2;
          margin-bottom: 32px;
        }

        .tagline-bold {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 42px;
          color: var(--black);
          letter-spacing: -1.5px;
          line-height: 1.1;
        }

        .cta-row {
          display: flex;
          flex-direction: column;
          gap: 20px;
          position: relative;
          z-index: 2;
        }

        .cta-btn {
          display: block;
          background: var(--orange);
          color: var(--white);
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 28px;
          border: 3px solid var(--black);
          box-shadow: 7px 7px 0px var(--black);
          padding: 24px 40px;
          letter-spacing: -0.5px;
          text-align: center;
        }

        .url-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .url-text {
          font-family: var(--font-mono);
          font-size: 18px;
          font-weight: 700;
          color: var(--grey);
          letter-spacing: 2px;
          text-transform: uppercase;
        }

        .logo-wordmark {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 20px;
          color: var(--black);
          letter-spacing: -0.5px;
        }

        .logo-sub-text {
          font-family: var(--font-mono);
          font-size: 10px;
          color: var(--grey);
          letter-spacing: 2px;
          text-transform: uppercase;
          margin-top: 3px;
          text-align: right;
        }
      `}</style>
    </div>
  );
}
