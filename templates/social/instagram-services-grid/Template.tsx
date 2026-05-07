'use client';

import type { SlotValues } from '@/lib/types';
import { sanitizeRichText } from '@/lib/ai/sanitize';

export default function Template({ slots }: { slots: SlotValues }) {
  const headline = String(slots.headline ?? '');
  const services = (Array.isArray(slots.services) ? slots.services : []).slice(0, 4);
  const tagline = String(slots.tagline ?? '');
  const tag = String(slots.tag ?? '');
  const url = String(slots.url ?? 'webifyd.com');

  return (
    <div className="canvas">
      <div className="hero-band">
        <div className="bg-w">W</div>

        <div className="hero-top">
          <div className="logo-mark">
            <svg width="36" height="36" viewBox="0 0 30 30" fill="none" aria-hidden="true">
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

        <div className="hero-headline" dangerouslySetInnerHTML={{ __html: sanitizeRichText(headline) }} />
      </div>

      <div className="bottom">
        <div className="corner-br" />

        <div>
          <div className="mid-label">What we do</div>
          <div className="services-grid">
            {services.map((svc, i) => (
              <div key={`${i}-${svc}`} className="svc-card">
                <span className="svc-num">{String(i + 1).padStart(2, '0')}</span>
                <span className="svc-name" dangerouslySetInnerHTML={{ __html: sanitizeRichText(String(svc)) }} />
              </div>
            ))}
          </div>
        </div>

        <div className="bottom-bar">
          <div className="tagline" dangerouslySetInnerHTML={{ __html: sanitizeRichText(tagline) }} />
          <div className="url">{url}</div>
        </div>
      </div>

      <style jsx>{`
        .canvas {
          width: 1080px;
          height: 1080px;
          background: var(--white);
          border: 5px solid var(--black);
          display: flex;
          flex-direction: column;
          position: relative;
          overflow: hidden;
        }

        .hero-band {
          background: var(--orange);
          border-bottom: 5px solid var(--black);
          padding: 52px 56px 48px;
          position: relative;
          overflow: hidden;
          flex-shrink: 0;
        }

        .bg-w {
          position: absolute;
          bottom: -120px;
          right: -60px;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 600px;
          color: color-mix(in srgb, var(--deep-orange) 25%, transparent);
          line-height: 1;
          letter-spacing: -0.05em;
          user-select: none;
        }

        .hero-top {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          margin-bottom: 48px;
          position: relative;
          z-index: 2;
        }

        .logo-mark {
          width: 64px;
          height: 64px;
          background: var(--black);
          border: 3px solid var(--black);
          box-shadow: 6px 6px 0px var(--black);
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .tag {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          background: var(--black);
          color: var(--white);
          border: 3px solid var(--black);
          box-shadow: 5px 5px 0px var(--black);
          padding: 8px 20px;
          align-self: center;
        }

        .hero-headline {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 108px;
          color: var(--white);
          line-height: 0.92;
          letter-spacing: -4px;
          position: relative;
          z-index: 2;
        }

        .hero-headline :global(em) {
          font-family: var(--font-serif);
          font-style: italic;
          font-weight: 400;
          color: var(--cyan);
          letter-spacing: -2px;
        }

        .bottom {
          flex: 1;
          background: var(--white);
          padding: 44px 56px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
        }

        .corner-br {
          position: absolute;
          bottom: 0;
          right: 0;
          width: 80px;
          height: 80px;
          background: var(--cyan);
          border-left: 5px solid var(--black);
          border-top: 5px solid var(--black);
        }

        .mid-label {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 400;
          color: var(--grey);
          letter-spacing: 4px;
          text-transform: uppercase;
          margin-bottom: 20px;
        }

        .services-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .svc-card {
          border: 3px solid var(--black);
          box-shadow: 5px 5px 0px var(--black);
          padding: 16px 20px;
          background: var(--white);
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .svc-num {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 28px;
          color: var(--orange);
          letter-spacing: -1px;
          line-height: 1;
          flex-shrink: 0;
        }

        .svc-name {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 700;
          color: var(--black);
          letter-spacing: 1px;
          text-transform: uppercase;
          line-height: 1.4;
        }

        .bottom-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 28px;
          border-top: 3px solid var(--black);
        }

        .tagline {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 22px;
          color: var(--grey);
          line-height: 1.3;
          max-width: 460px;
        }

        .url {
          font-family: var(--font-mono);
          font-size: 13px;
          font-weight: 700;
          color: var(--black);
          letter-spacing: 1px;
          text-transform: uppercase;
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}
