import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, CSSProperties, ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from './ChartLegend.module.css';

export type ChartLegendVariant = 'square' | 'line' | 'dot';

export interface ChartLegendItem {
  /** Solid color, CSS variable, or gradient string for the swatch fill. */
  color: string;
  /** Optional text label rendered after the swatch. Omit for ramp-only legends (e.g. heatmap intensity scale). */
  label?: ReactNode;
}

export interface ChartLegendProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  items: ChartLegendItem[];
  /** Text rendered before the first swatch — e.g. "Less" on a heatmap legend. */
  before?: ReactNode;
  /** Text rendered after the last swatch — e.g. "More" on a heatmap legend. */
  after?: ReactNode;
  /**
   * Swatch shape. Defaults to `'square'`. LineChart-style legends should pass
   * `'line'` (short horizontal bar). Donut/pie legends can use `'dot'`.
   */
  variant?: ChartLegendVariant;
  /** Swatch edge length in px. Defaults to 12. */
  swatchSize?: number;
}

export const ChartLegend = forwardRef<HTMLDivElement, ChartLegendProps>(
  ({ items, before, after, variant = 'square', swatchSize = 12, className, ...props }, ref) => (
    <div ref={ref} className={clsx(styles.root, className)} {...props}>
      {before && <span className={styles.bookend}>{before}</span>}
      {items.map((item, i) => {
        const swatchStyle: CSSProperties =
          variant === 'line'
            ? { width: swatchSize + 4, height: 2, background: item.color, borderRadius: 1 }
            : variant === 'dot'
              ? { width: swatchSize - 2, height: swatchSize - 2, background: item.color, borderRadius: '50%' }
              : { width: swatchSize, height: swatchSize, background: item.color };
        return (
          <span key={i} className={styles.item}>
            <span className={styles.swatch} style={swatchStyle} aria-hidden="true" />
            {item.label !== undefined && <span className={styles.label}>{item.label}</span>}
          </span>
        );
      })}
      {after && <span className={styles.bookend}>{after}</span>}
    </div>
  )
);

ChartLegend.displayName = 'ChartLegend';
