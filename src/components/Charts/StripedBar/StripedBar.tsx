import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { clsx } from 'clsx';
import styles from './StripedBar.module.css';

/* ── Types ──────────────────────────────────────────────────────────────────── */
export interface StripedBarProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** 0–`max` value driving the fill width. */
  value: number;
  /** Total the bar represents. Defaults to 100 (so `value` reads as a percentage). */
  max?: number;
  /** Fill color or gradient for the used portion. Defaults to the Alloy AI gradient. */
  fill?: string;
  /** Track background color for the unused portion. */
  trackColor?: string;
  /**
   * Card-or-page color the stripes "punch through" — must match the bar's
   * surrounding background so the stripe gaps look transparent. Defaults to
   * `var(--color-bg-primary)`.
   */
  gapColor?: string;
  /** Visible tick width (px). Combined with `stripeGap` to define the period. */
  stripeWidth?: number;
  /** Gap between ticks (px). */
  stripeGap?: number;
  /** Bar height (px). */
  height?: number;
  ariaLabel?: string;
}

/* ── Component ──────────────────────────────────────────────────────────────── */
export const StripedBar = forwardRef<HTMLDivElement, StripedBarProps>(
  (
    {
      value,
      max = 100,
      fill = 'linear-gradient(to right, #8c4fe2 0%, #446cff 100%)',
      trackColor = 'var(--color-bg-tertiary)',
      gapColor = 'var(--color-bg-primary)',
      stripeWidth = 2,
      stripeGap = 1,
      height = 12,
      ariaLabel,
      className,
      style,
      ...props
    },
    ref
  ) => {
    const period = stripeWidth + stripeGap;
    const stripeMask = `repeating-linear-gradient(
      to right,
      transparent 0,
      transparent ${stripeWidth}px,
      ${gapColor} ${stripeWidth}px,
      ${gapColor} ${period}px
    )`;

    const clamped = Math.max(0, Math.min(max, value));
    const pct = max > 0 ? (clamped / max) * 100 : 0;

    return (
      <div
        ref={ref}
        role="progressbar"
        aria-label={ariaLabel ?? `Progress: ${Math.round(pct)}%`}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clamped}
        className={clsx(styles.track, className)}
        style={{
          height,
          background: `${stripeMask}, ${trackColor}`,
          ...style,
        }}
        {...props}
      >
        <div
          className={styles.fill}
          style={{
            width: `${pct}%`,
            background: `${stripeMask}, ${fill}`,
          }}
        />
      </div>
    );
  }
);

StripedBar.displayName = 'StripedBar';
