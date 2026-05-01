import { forwardRef, useState } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { clsx } from 'clsx';
import styles from './RatioBar.module.css';

/* ── Types ──────────────────────────────────────────────────────────────────── */
export interface RatioBarSegment {
  label: string;
  value: number;
  /** Hover/legend color for the segment. Falls back to a slot in `colors`. */
  color?: string;
  /** Render this segment at full opacity (defaults to true for the first segment, dim for the rest). */
  emphasized?: boolean;
}

export interface RatioBarProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  segments: RatioBarSegment[];
  /** Fallback palette for segments without a `color`. */
  colors?: string[];
  /**
   * When true, paint each segment with a slice of an AI gradient (purple → blue)
   * so the whole bar reads as one continuous ramp; segments still swap to their
   * own `color` on hover. Defaults to false.
   */
  aiGradient?: boolean;
  /** Bar track height — the bar otherwise fills any available vertical space. */
  height?: number | string;
  /** Show a legend with dot + label + count rows under the bar. */
  showLegend?: boolean;
  /** Hide the dim / emphasized treatment so all segments render at full opacity. */
  flat?: boolean;
  ariaLabel?: string;
}

/* ── Defaults ───────────────────────────────────────────────────────────────── */
const DEFAULT_PALETTE = [
  'var(--Alloy-green-500)',
  'var(--Alloy-slate-400)',
  'var(--Alloy-blue-500)',
  'var(--Alloy-yellow-400)',
  'var(--Alloy-red-500)',
  'var(--Alloy-purple-500)',
];

const AI_START = { r: 140, g: 79, b: 226 };
const AI_END = { r: 68, g: 108, b: 255 };

function aiAt(pct: number): string {
  const t = Math.max(0, Math.min(100, pct)) / 100;
  const r = Math.round(AI_START.r + (AI_END.r - AI_START.r) * t);
  const g = Math.round(AI_START.g + (AI_END.g - AI_START.g) * t);
  const b = Math.round(AI_START.b + (AI_END.b - AI_START.b) * t);
  return `rgb(${r}, ${g}, ${b})`;
}

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  label: string;
  value: number;
  color: string;
}

/* ── Component ──────────────────────────────────────────────────────────────── */
export const RatioBar = forwardRef<HTMLDivElement, RatioBarProps>(
  (
    {
      segments,
      colors = DEFAULT_PALETTE,
      aiGradient = false,
      height,
      showLegend = false,
      flat = false,
      ariaLabel,
      className,
      ...props
    },
    ref
  ) => {
    const [tooltip, setTooltip] = useState<TooltipState>({
      visible: false, x: 0, y: 0, label: '', value: 0, color: '',
    });

    const total = segments.reduce((s, seg) => s + Math.max(0, seg.value), 0);
    let cumulative = 0;

    const computed = segments.map((seg, i) => {
      const value = Math.max(0, seg.value);
      const pct = total > 0 ? (value / total) * 100 : 0;
      const startPct = total > 0 ? (cumulative / total) * 100 : 0;
      cumulative += value;
      const endPct = total > 0 ? (cumulative / total) * 100 : 0;
      const color = seg.color ?? colors[i % colors.length];
      const emphasized = flat ? true : seg.emphasized ?? i === 0;
      return { ...seg, pct, startPct, endPct, color, emphasized };
    });

    const trackStyle = height !== undefined
      ? { height: typeof height === 'number' ? `${height}px` : height }
      : undefined;

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...props}>
        <div
          role="img"
          aria-label={ariaLabel ?? `Ratio bar: ${segments.map(s => `${s.label} ${s.value}`).join(', ')}`}
          className={styles.track}
          style={trackStyle}
          onMouseLeave={() => setTooltip(t => ({ ...t, visible: false }))}
        >
          {computed.map(seg => {
            const fill = aiGradient
              ? `linear-gradient(to right, ${aiAt(seg.startPct)}, ${aiAt(seg.endPct)})`
              : seg.color;
            return (
              <span
                key={seg.label}
                className={styles.segment}
                data-emphasized={seg.emphasized || undefined}
                data-ai={aiGradient || undefined}
                style={{
                  width: `${seg.pct}%`,
                  background: fill,
                  // Stash the hover color for the AI variant via CSS var.
                  ['--ratio-hover-bg' as string]: seg.color,
                }}
                onMouseMove={(e) =>
                  setTooltip({
                    visible: true,
                    x: e.clientX,
                    y: e.clientY,
                    label: seg.label,
                    value: seg.value,
                    color: seg.color,
                  })
                }
              />
            );
          })}
        </div>

        {showLegend && (
          <ul className={styles.legend}>
            {computed.map(seg => (
              <li key={seg.label} className={styles.legendRow}>
                <span className={styles.legendDot} style={{ background: seg.color }} />
                <span className={styles.legendLabel}>{seg.label}</span>
                <span className={styles.legendValue}>{seg.value.toLocaleString('en-US')}</span>
              </li>
            ))}
          </ul>
        )}

        {tooltip.visible && (
          <div className={styles.tooltip} style={{ left: tooltip.x, top: tooltip.y }}>
            <span className={styles.tooltipLabel}>{tooltip.label}</span>
            <span className={styles.tooltipValueRow}>
              <span className={styles.tooltipDot} style={{ background: tooltip.color }} />
              {tooltip.value.toLocaleString('en-US')}
            </span>
          </div>
        )}
      </div>
    );
  }
);

RatioBar.displayName = 'RatioBar';
