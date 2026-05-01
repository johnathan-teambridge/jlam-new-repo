import { forwardRef, useState } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { clsx } from 'clsx';
import styles from './ActivityHeatMap.module.css';

/* ── Types ──────────────────────────────────────────────────────────────────── */
export interface ActivityHeatMapDay {
  /** ISO date string (YYYY-MM-DD) or any unique key */
  date: string;
  count: number;
  /** Optional pre-formatted label shown in the tooltip; falls back to `date` */
  label?: string;
}

export type ActivityHeatMapLevel = 0 | 1 | 2 | 3 | 4;

export interface ActivityHeatMapProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /**
   * Flat list of day buckets. The component groups them into 7-row columns
   * starting from the FIRST entry — pre-pad with empty days if you need the
   * grid to start on a specific weekday.
   */
  days: ActivityHeatMapDay[];
  /**
   * Five backgrounds for intensity levels 0–4. Defaults to the Alloy AI
   * gradient (purple → blue) ramp with a tertiary track for level 0.
   */
  levelColors?: [string, string, string, string, string];
  cellSize?: number;
  cellGap?: number;
  cellRadius?: number;
  /**
   * When true, columns stretch to fill the container's width (rectangular
   * cells); height stays fixed at `cellSize`. Defaults to false (fixed-square
   * GitHub-style cells).
   */
  fillWidth?: boolean;
  /** Show the "Less / [squares] / More" legend below the grid. */
  showLegend?: boolean;
  /** Override the max count used for normalization (default: max of `days`). */
  maxCount?: number;
  /** Custom tooltip formatter — receives the day + computed level. */
  formatTooltip?: (day: ActivityHeatMapDay, level: ActivityHeatMapLevel) => string;
  ariaLabel?: string;
}

/* ── Defaults ───────────────────────────────────────────────────────────────── */
const DEFAULT_LEVELS: [string, string, string, string, string] = [
  'var(--color-bg-tertiary)',
  'linear-gradient(to right, rgba(140, 79, 226, 0.25), rgba(68, 108, 255, 0.25))',
  'linear-gradient(to right, rgba(140, 79, 226, 0.5),  rgba(68, 108, 255, 0.5))',
  'linear-gradient(to right, rgba(140, 79, 226, 0.75), rgba(68, 108, 255, 0.75))',
  'linear-gradient(to right, #8c4fe2 0%, #446cff 100%)',
];

function levelFor(count: number, max: number): ActivityHeatMapLevel {
  if (count <= 0) return 0;
  const ratio = count / Math.max(1, max);
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  content: string;
}

/* ── Component ──────────────────────────────────────────────────────────────── */
export const ActivityHeatMap = forwardRef<HTMLDivElement, ActivityHeatMapProps>(
  (
    {
      days,
      levelColors = DEFAULT_LEVELS,
      cellSize = 14,
      cellGap = 3,
      cellRadius = 2,
      fillWidth = false,
      showLegend = true,
      maxCount,
      formatTooltip,
      ariaLabel,
      className,
      ...props
    },
    ref
  ) => {
    const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, content: '' });

    const computedMax = maxCount ?? Math.max(1, ...days.map(d => d.count));
    const weeks: ActivityHeatMapDay[][] = [];
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7));

    const gridStyle = fillWidth
      ? ({
          gridTemplateRows: `repeat(7, ${cellSize}px)`,
          gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))`,
          gap: `${cellGap}px`,
          width: '100%',
        } as const)
      : ({
          gridTemplateRows: `repeat(7, ${cellSize}px)`,
          gridAutoColumns: `${cellSize}px`,
          gap: `${cellGap}px`,
        } as const);

    const cellWidth = fillWidth ? '100%' : cellSize;

    return (
      <div ref={ref} className={clsx(styles.root, className)} {...props}>
        <div className={styles.gridWrap}>
          <div
            role="img"
            aria-label={ariaLabel ?? `Activity heatmap with max ${computedMax} on the busiest day`}
            className={styles.grid}
            style={gridStyle}
            onMouseLeave={() => setTooltip(t => ({ ...t, visible: false }))}
          >
            {weeks.map((week, wi) =>
              Array.from({ length: 7 }, (_, di) => {
                const day = week[di];
                if (!day) {
                  return (
                    <span
                      key={`${wi}-${di}`}
                      className={styles.cell}
                      style={{
                        width: cellSize,
                        height: cellSize,
                        borderRadius: cellRadius,
                        background: levelColors[0],
                      }}
                    />
                  );
                }
                const lvl = levelFor(day.count, computedMax);
                const tip = formatTooltip
                  ? formatTooltip(day, lvl)
                  : `${day.label ?? day.date}: ${day.count} activation${day.count === 1 ? '' : 's'}`;
                return (
                  <span
                    key={`${wi}-${di}`}
                    className={styles.cell}
                    style={{
                      width: cellWidth,
                      height: cellSize,
                      borderRadius: cellRadius,
                      background: levelColors[lvl],
                    }}
                    onMouseMove={(e) =>
                      setTooltip({ visible: true, x: e.clientX, y: e.clientY, content: tip })
                    }
                    onMouseLeave={() => setTooltip(t => ({ ...t, visible: false }))}
                  />
                );
              })
            )}
          </div>
        </div>

        {showLegend && (
          <div className={styles.legend}>
            <span>Less</span>
            {([0, 1, 2, 3, 4] as ActivityHeatMapLevel[]).map(lvl => (
              <span
                key={lvl}
                className={styles.legendSquare}
                style={{ background: levelColors[lvl], borderRadius: cellRadius }}
              />
            ))}
            <span>More</span>
          </div>
        )}

        {tooltip.visible && (
          <div className={styles.tooltip} style={{ left: tooltip.x, top: tooltip.y }}>
            {tooltip.content}
          </div>
        )}
      </div>
    );
  }
);

ActivityHeatMap.displayName = 'ActivityHeatMap';
