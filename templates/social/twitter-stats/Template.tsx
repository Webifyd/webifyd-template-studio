'use client';

import type { SlotValues } from '@/lib/types';
import { sanitizeRichText } from '@/lib/ai/sanitize';

function statsFromSlots(slots: SlotValues): Array<{ label: string; value: string }> {
  const stats = slots.stats;
  if (!Array.isArray(stats)) return [];
  return stats
    .filter(
      (item): item is { label: string; value: string } =>
        typeof item === 'object' &&
        item !== null &&
        'label' in item &&
        'value' in item &&
        typeof item.label === 'string' &&
        typeof item.value === 'string',
    )
    .slice(0, 4);
}

export default function Template({ slots }: { slots: SlotValues }) {
  const tag = String(slots.tag ?? '');
  const headline = String(slots.headline ?? '');
  const body = String(slots.body ?? '');
  const stats = statsFromSlots(slots);
  const url = String(slots.url ?? 'webifyd.com');

  return (
    <div className="canvas">
      <div className="left">
        <div className="left-border-accent" />
        <div className="bg-w-left">W</div>

        <div className="logo-area">
          <div className="logo-mark">
            <svg width="36" height="36" viewBox="0 0 30 30" fill="none" aria-hidden="true">
              <path
                d="M3 24L8 7L15 17L22 7L27 24"
                stroke="var(--white)"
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
          <div className="logo-text-col">
            <span className="logo-wordmark">WEBIFYD</span>
            <span className="logo-sub">Technology LLC</span>
          </div>
        </div>

        <div className="headline" dangerouslySetInnerHTML={{ __html: sanitizeRichText(headline) }} />

        <div className="subtext">{body}</div>

        <div className="cta-btn">{url}</div>
      </div>

      <div className="right">
        <div className="cyan-square" />
        <div className="orange-sq" />

        <div className="tag">{tag}</div>

        <div className="stats">
          {stats.map((stat, i) => (
            <div key={i} className="stat-row">
              <div className={i % 2 === 1 ? 'stat-accent cyan' : 'stat-accent'} />
              <div className="stat-body">
                <div className="stat-num">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="svc-chips">
          <div className="chip">Software Dev</div>
          <div className="chip">WhatsApp API</div>
          <div className="chip">Google Ads</div>
          <div className="chip">Consulting</div>
        </div>
      </div>

      <style jsx>{`
        .canvas {
          width: 1600px;
          height: 900px;
          background: var(--black);
          display: grid;
          grid-template-columns: 700px 1fr;
          border: 5px solid var(--black);
          overflow: hidden;
          position: relative;
        }

        .left {
          background: var(--black);
          border-right: 5px solid color-mix(in srgb, var(--white) 12%, transparent);
          padding: 60px 72px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }

        .left-border-accent {
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 8px;
          background: var(--orange);
        }

        .bg-w-left {
          position: absolute;
          bottom: -100px;
          right: -60px;
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 600px;
          color: color-mix(in srgb, var(--white) 4%, transparent);
          line-height: 1;
          letter-spacing: 0;
          user-select: none;
        }

        .logo-area {
          display: flex;
          align-items: center;
          gap: 18px;
          position: relative;
          z-index: 2;
        }

        .logo-mark {
          width: 64px;
          height: 64px;
          background: var(--orange);
          border: 3px solid color-mix(in srgb, var(--white) 15%, transparent);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .logo-text-col {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .logo-wordmark {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 26px;
          color: var(--white);
          letter-spacing: 0;
        }

        .logo-sub {
          font-family: var(--font-mono);
          font-size: 10px;
          color: color-mix(in srgb, var(--white) 40%, transparent);
          letter-spacing: 3px;
          text-transform: uppercase;
        }

        .headline {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 88px;
          color: var(--white);
          line-height: 0.93;
          letter-spacing: 0;
          position: relative;
          z-index: 2;
        }

        .headline :global(em) {
          font-family: var(--font-serif);
          font-style: italic;
          font-weight: 400;
          color: var(--orange);
          letter-spacing: 0;
        }

        .subtext {
          font-family: var(--font-mono);
          font-size: 15px;
          color: color-mix(in srgb, var(--white) 45%, transparent);
          line-height: 1.8;
          position: relative;
          z-index: 2;
          max-width: 520px;
          white-space: pre-line;
        }

        .cta-btn {
          display: inline-block;
          background: var(--orange);
          color: var(--white);
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 18px;
          border: 3px solid color-mix(in srgb, var(--white) 20%, transparent);
          box-shadow: 6px 6px 0px color-mix(in srgb, var(--white) 10%, transparent);
          padding: 14px 32px;
          letter-spacing: 0;
          position: relative;
          z-index: 2;
          align-self: flex-start;
        }

        .right {
          background: var(--white);
          padding: 60px 72px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          position: relative;
          overflow: hidden;
        }

        .cyan-square {
          position: absolute;
          top: 0;
          right: 0;
          width: 120px;
          height: 120px;
          background: var(--cyan);
          border-left: 5px solid var(--black);
          border-bottom: 5px solid var(--black);
          z-index: 1;
        }

        .orange-sq {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 80px;
          height: 80px;
          background: var(--orange);
          border-right: 5px solid var(--black);
          border-top: 5px solid var(--black);
          z-index: 1;
        }

        .tag {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2.5px;
          text-transform: uppercase;
          background: var(--orange);
          color: var(--white);
          border: 3px solid var(--black);
          box-shadow: 5px 5px 0px var(--black);
          padding: 8px 20px;
          align-self: flex-start;
          position: relative;
          z-index: 2;
        }

        .stats {
          display: flex;
          flex-direction: column;
          gap: 4px;
          position: relative;
          z-index: 2;
        }

        .stat-row {
          display: flex;
          align-items: stretch;
          border: 3px solid var(--black);
          box-shadow: 6px 6px 0px var(--black);
          margin-bottom: 16px;
        }

        .stat-accent {
          width: 10px;
          background: var(--orange);
          flex-shrink: 0;
        }

        .stat-accent.cyan {
          background: var(--cyan);
        }

        .stat-body {
          padding: 18px 24px;
          flex: 1;
          background: var(--white);
        }

        .stat-num {
          font-family: var(--font-display);
          font-weight: 800;
          font-size: 52px;
          color: var(--black);
          letter-spacing: 0;
          line-height: 1;
        }

        .stat-label {
          font-family: var(--font-mono);
          font-size: 12px;
          font-weight: 400;
          color: var(--grey);
          letter-spacing: 1px;
          text-transform: uppercase;
          margin-top: 4px;
        }

        .svc-chips {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          position: relative;
          z-index: 2;
        }

        .chip {
          font-family: var(--font-mono);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
          text-transform: uppercase;
          background: transparent;
          color: var(--black);
          border: 3px solid var(--black);
          box-shadow: 4px 4px 0px var(--black);
          padding: 7px 16px;
        }
      `}</style>
    </div>
  );
}
