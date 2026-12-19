'use client';
import { useState } from 'react';
import { useT } from '../i18n';

export interface QuadPoint {
  id: string;
  label: string; // short label drawn next to the point, e.g. "L1"
  detail: string; // tooltip text
  score: number; // 0–100
  feeling: number; // 1–5
  overall?: boolean;
}

const W = 320;
const H = 260;
const PAD = { l: 34, r: 12, t: 12, b: 34 };

/** 2x2 of enjoyment (feeling) against performance (score). Labels, legend and tooltip; shape (not colour) separates point types. */
export function Quadrant({ points, accent }: { points: QuadPoint[]; accent: string }) {
  const t = useT();
  const [active, setActive] = useState<string | null>(null);
  const x = (s: number) => PAD.l + (s / 100) * (W - PAD.l - PAD.r);
  const y = (f: number) => PAD.t + (1 - (f - 1) / 4) * (H - PAD.t - PAD.b);
  const midX = x(50);
  const midY = y(3);
  const act = points.find((p) => p.id === active);

  return (
    <figure className="flex flex-col gap-2">
      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label={`${t('report.chart')}: ${points.map((p) => p.detail).join('; ')}`}>
          <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} fill="var(--surface-raised)" stroke="var(--border)" />
          <line x1={midX} x2={midX} y1={PAD.t} y2={H - PAD.b} stroke="var(--border)" strokeDasharray="4 4" />
          <line x1={PAD.l} x2={W - PAD.r} y1={midY} y2={midY} stroke="var(--border)" strokeDasharray="4 4" />
          <g fontSize="10" fill="var(--text-muted)">
            <text x={W - PAD.r - 4} y={PAD.t + 14} textAnchor="end">{t('report.quadTR')}</text>
            <text x={PAD.l + 4} y={PAD.t + 14}>{t('report.quadTL')}</text>
            <text x={W - PAD.r - 4} y={H - PAD.b - 6} textAnchor="end">{t('report.quadBR')}</text>
            <text x={PAD.l + 4} y={H - PAD.b - 6}>{t('report.quadBL')}</text>
          </g>
          <g fontSize="10" fill="var(--text-muted)">
            <text x={PAD.l} y={H - PAD.b + 12} textAnchor="middle">0</text>
            <text x={W - PAD.r} y={H - PAD.b + 12} textAnchor="end">100</text>
            <text x={PAD.l - 6} y={y(1) + 3} textAnchor="end">1</text>
            <text x={PAD.l - 6} y={y(5) + 3} textAnchor="end">5</text>
          </g>
          <text x={(PAD.l + W - PAD.r) / 2} y={H - 6} textAnchor="middle" fontSize="11" fill="var(--text)">{t('report.chartX')}</text>
          <text x={10} y={(PAD.t + H - PAD.b) / 2} textAnchor="middle" fontSize="11" fill="var(--text)" transform={`rotate(-90 10 ${(PAD.t + H - PAD.b) / 2})`}>
            {t('report.chartY')}
          </text>
          {points.map((p) => {
            const cx = x(p.score);
            const cy = y(p.feeling);
            const on = active === p.id;
            return (
              <g
                key={p.id}
                tabIndex={0}
                role="button"
                aria-label={p.detail}
                onMouseEnter={() => setActive(p.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(p.id)}
                onBlur={() => setActive(null)}
                onClick={() => setActive(on ? null : p.id)}
                style={{ cursor: 'pointer', outline: 'none' }}
              >
                <title>{p.detail}</title>
                <circle cx={cx} cy={cy} r={18} fill="transparent" />
                {p.overall ? (
                  <rect x={cx - 8} y={cy - 8} width={16} height={16} transform={`rotate(45 ${cx} ${cy})`} fill={accent} stroke="var(--text)" strokeWidth={on ? 3 : 1.5} />
                ) : (
                  <circle cx={cx} cy={cy} r={6} fill="var(--surface-raised)" stroke={accent} strokeWidth={on ? 4 : 2.5} />
                )}
                <text x={cx + 11} y={cy + 4} fontSize="10" fontWeight={700} fill="var(--text)">
                  {p.label}
                </text>
              </g>
            );
          })}
        </svg>
        {act && (
          <div role="tooltip" className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-sm text-raised shadow">
            {act.detail}
          </div>
        )}
      </div>
      <figcaption className="flex flex-wrap gap-4 text-sm">
        <span className="flex items-center gap-1">
          <svg width="14" height="14" aria-hidden>
            <circle cx="7" cy="7" r="5" fill="var(--surface-raised)" stroke={accent} strokeWidth="2.5" />
          </svg>
          {t('report.legendSession')}
        </span>
        <span className="flex items-center gap-1">
          <svg width="14" height="14" aria-hidden>
            <rect x="3" y="3" width="8" height="8" transform="rotate(45 7 7)" fill={accent} stroke="var(--text)" />
          </svg>
          {t('report.legendOverall')}
        </span>
      </figcaption>
    </figure>
  );
}
