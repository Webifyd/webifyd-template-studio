'use client';

import type { SlotValues } from '@/lib/types';
import { sanitizeRichText } from '@/lib/ai/sanitize';

export default function Template({ slots }: { slots: SlotValues }) {
  const tag = String(slots.tag ?? '');
  const headline = String(slots.headline ?? '');
  const body = String(slots.body ?? '');
  const tagline = String(slots.tagline ?? '');
  const url = String(slots.url ?? 'webifyd.com');

  return (
    <div className="canvas">
      <div className="left">
        <div className="bg-w">W</div>

        <div>
          <div className="logo-mark">
            <svg width="28" height="28" viewBox="0 0 30 30" fill="none" aria-hidden="true">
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
          <div className="logo-wordmark">WEBIFYD</div>
          <div className="logo-sub">Technology LLC</div>
        </div>

        <div>
          <div className="tagline" dangerouslySetInnerHTML={{ __html: sanitizeRichText(tagline) }} />
          <div className="services">
            <div className="svc">
              <div className="svc-dot" />
              <span className="svc-label">Software Development</span>
            </div>
            <div className="svc">
              <div className="svc-dot" />
              <span className="svc-label">WhatsApp API Integration</span>
            </div>
            <div className="svc">
              <div className="svc-dot" />
              <span className="svc-label">Google Ads Management</span>
            </div>
            <div className="svc">
              <div className="svc-dot" />
              <span className="svc-label">Tech Consulting</span>
            </div>
          </div>
        </div>
      </div>

      <div className="right">
        <div className="corner" />
        <div className="top-row">
          <div className="tag">{tag}</div>
        </div>

        <div className="headline" dangerouslySetInnerHTML={{ __html: sanitizeRichText(headline) }} />

        <div className="divider" />

        <div className="bottom-row">
          <div className="subtext">{body}</div>
          <div className="cta-block">
            <span className="cta-url">{url}</span>
            <div className="cta-btn">Let&apos;s Talk →</div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .canvas {
          width: 1200px;
          height: 627px;
          background: var(--white);
          display: grid;
          grid-template-columns: 400px 1fr;
          border: 5px solid var(--black);
          overflow: hidden;
          position: relative;
        }

        .left {
          background: var(--orange);
          border-right: 5px solid var(--black);
          padding: 44px 40px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }

        .bg-w {
          position: absolute;
          bottom: -80px;
          right: -50px;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 380px;
          color: color-mix(in srgb, var(--deep-orange) 30%, transparent);
          line-height: 1;
          letter-spacing: 0;
          user-select: none;
        }

        .logo-mark {
          width: 52px;
          height: 52px;
          background: var(--black);
          border: 3px solid var(--black);
          box-shadow: 5px 5px 0px var(--black);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 14px;
        }

        .logo-wordmark {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 20px;
          color: var(--white);
          letter-spacing: 0;
        }

        .logo-sub {
          font-family: var(--font-mono);
          font-size: 9px;
          color: color-mix(in srgb, var(--white) 60%, transparent);
          letter-spacing: 3px;
          text-transform: uppercase;
          margin-top: 4px;
        }

        .tagline {
          font-family: var(--font-serif);
          font-style: italic;
          font-size: 20px;
          color: var(--white);
          line-height: 1.35;
          opacity: 0.92;
          position: relative;
          z-index: 2;
          margin-bottom: 20px;
        }

        .services {
          display: flex;
          flex-direction: column;
          gap: 10px;
          position: relative;
          z-index: 2;
        }

        .svc {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .svc-dot {
          width: 8px;
          height: 8px;
          background: var(--cyan);
          border: 2px solid var(--black);
          flex-shrink: 0;
        }

        .svc-label {
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 700;
          color: var(--white);
          letter-spacing: 1.5px;
          text-transform: uppercase;
        }

        .right {
          background: var(--white);
          padding: 44px 52px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
        }

        .top-row {
          display: flex;
          align-items: flex-start;
          justify-content: flex-end;
        }

        .tag {
          font-family: var(--font-mono);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          background: var(--orange);
          color: var(--white);
          border: 3px solid var(--black);
          box-shadow: 5px 5px 0px var(--black);
          padding: 6px 16px;
        }

        .headline {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 68px;
          color: var(--black);
          line-height: 0.95;
          letter-spacing: 0;
        }

        .headline :global(em) {
          font-family: var(--font-serif);
          font-style: italic;
          font-weight: 400;
          color: var(--orange);
          letter-spacing: 0;
        }

        .divider {
          height: 5px;
          background: var(--black);
          width: 100%;
        }

        .bottom-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 24px;
        }

        .subtext {
          font-family: var(--font-mono);
          font-size: 13px;
          color: var(--grey);
          line-height: 1.75;
          max-width: 400px;
          white-space: pre-line;
        }

        .cta-block {
          text-align: right;
          flex-shrink: 0;
        }

        .cta-url {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 700;
          color: var(--grey);
          letter-spacing: 1.5px;
          text-transform: uppercase;
          display: block;
          margin-bottom: 10px;
        }

        .cta-btn {
          display: inline-block;
          background: var(--cyan);
          color: var(--black);
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 15px;
          border: 3px solid var(--black);
          box-shadow: 5px 5px 0px var(--black);
          padding: 11px 24px;
          letter-spacing: 0;
          white-space: nowrap;
        }

        .corner {
          position: absolute;
          top: 0;
          left: 0;
          width: 22px;
          height: 22px;
          background: var(--cyan);
          border-right: 3px solid var(--black);
          border-bottom: 3px solid var(--black);
        }
      `}</style>
    </div>
  );
}
