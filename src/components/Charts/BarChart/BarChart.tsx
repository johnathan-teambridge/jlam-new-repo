import { forwardRef, useRef, useState, useCallback, useEffect } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { clsx } from 'clsx';
import styles from './BarChart.module.css';

/* ── Types ──────────────────────────────────────────────────────────────────── */
export type BarChartVariant = 'grouped' | 'stacked' | 'horizontal' | 'gradient';

export interface BarChartSeries {
  label: string;
  data: number[];
  color?: string;
}

export interface BarChartProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  series: BarChartSeries[];
  labels: string[];
  variant?: BarChartVariant;
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  yUnit?: string;
  barRadius?: number;
  /**
   * Color palette used for series that don't define their own `color`.
   * If omitted, the default Alloy palette is used. Per-series `color` always wins.
   */
  colors?: string[];
  /**
   * Gradient stop colors for the `gradient` variant.
   * Defaults to the Alloy AI gradient (purple → blue).
   */
  gradientFrom?: string;
  gradientTo?: string;
  /** Custom tooltip value formatter (gradient variant). */
  formatTooltipValue?: (value: number) => string;
  /**
   * Stacked-variant rendering style.
   *  - `'gradient-each'` (default): every segment fades to transparent and gets
   *    its own colored top-cap line.
   *  - `'mono-scale'`: meant for a single-hue color scale (e.g. blue-200 / blue-400 /
   *    blue-600). Only the bottom-most non-zero segment fades; segments above it
   *    are rendered as solid fills; a single cap line sits on top of the entire
   *    stack (use `capColor` to override; defaults to the topmost segment's color).
   */
  stackStyle?: 'gradient-each' | 'mono-scale';
  /** Top-of-stack cap line color (only used when `stackStyle="mono-scale"`). */
  capColor?: string;
}

/* ── Helpers ────────────────────────────────────────────────────────────────── */
const DEFAULT_PALETTE = [
  'var(--Alloy-blue-500)',
  'var(--Alloy-green-500)',
  'var(--Alloy-yellow-400)',
  'var(--Alloy-red-500)',
  'var(--Alloy-purple-500)',
  'var(--Alloy-orange-500)',
  'var(--Alloy-azure-500)',
  'var(--Alloy-blue-300)',
];

function niceMax(max: number): number {
  if (max === 0) return 10;
  const magnitude = Math.pow(10, Math.floor(Math.log10(max)));
  const residual = max / magnitude;
  if (residual <= 1) return magnitude;
  if (residual <= 2) return 2 * magnitude;
  if (residual <= 5) return 5 * magnitude;
  return 10 * magnitude;
}

function formatValue(v: number): string {
  if (v >= 1000) return `${(v / 1000).toFixed(v % 1000 === 0 ? 0 : 1)}k`;
  return String(Math.round(v));
}

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  label: string;
  items: { color: string; series: string; value: number }[];
}

/* ── Component ──────────────────────────────────────────────────────────────── */
export const BarChart = forwardRef<HTMLDivElement, BarChartProps>(
  (
    {
      series,
      labels,
      variant = 'grouped',
      height = 260,
      showGrid = true,
      showLegend = true,
      yUnit = '',
      barRadius = 2,
      colors,
      gradientFrom = '#8c4fe2',
      gradientTo = '#446cff',
      formatTooltipValue,
      stackStyle = 'gradient-each',
      capColor,
      className,
      ...props
    },
    ref
  ) => {
    const palette = colors && colors.length > 0 ? colors : DEFAULT_PALETTE;
    const gradientId = `bar-grad-${Math.random().toString(36).slice(2, 9)}`;
    const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, label: '', items: [] });

    /* ── ResizeObserver: keep SVG coordinate space = actual pixel space ─── */
    const wrapRef = useRef<HTMLDivElement>(null);
    const [svgWidth, setSvgWidth] = useState(540);

    useEffect(() => {
      const el = wrapRef.current;
      if (!el) return;
      const ro = new ResizeObserver(entries => {
        const w = entries[0]?.contentRect.width;
        if (w > 0) setSvgWidth(Math.floor(w));
      });
      ro.observe(el);
      const initialW = Math.floor(el.getBoundingClientRect().width);
      if (initialW > 0) setSvgWidth(initialW);
      return () => ro.disconnect();
    }, []);

    /* ── Layout constants ─── */
    // Match the gradient variant's gutter so y-axis labels sit at the chart's
    // left edge above each gridline (start-anchored), and x-axis labels have
    // their own row beneath the chart.
    const L = 44; // left gutter for y-axis labels
    const R = 0;  // right pad
    const B = 20; // bottom pad for x-axis labels
    const T = 20; // top pad — leaves room for the topmost y-axis label
    const W = svgWidth;
    const H = height;
    const chartW = W - L - R;
    const chartH = H - B - T;
    const TICK_COUNT = 5;

    /* ── Data calculations ─── */
    const seriesColors = series.map((s, i) => s.color ?? palette[i % palette.length]);

    let yMax = 0;
    if (variant === 'stacked') {
      labels.forEach((_, ci) => {
        const total = series.reduce((sum, s) => sum + (s.data[ci] ?? 0), 0);
        if (total > yMax) yMax = total;
      });
    } else if (variant === 'horizontal') {
      yMax = Math.max(...(series[0]?.data ?? [0]));
    } else {
      series.forEach(s => s.data.forEach(v => { if (v > yMax) yMax = v; }));
    }
    const yNiceMax = niceMax(yMax);

    const ticks = Array.from({ length: TICK_COUNT + 1 }, (_, i) =>
      yNiceMax * (i / TICK_COUNT)
    ).reverse();

    /* ── Coordinate helpers ─── */
    const toY = (value: number) =>
      T + chartH - (value / yNiceMax) * chartH;

    /* ── Vertical bar sizing ─── */
    const groupW = chartW / labels.length;
    const BAR_GAP = 3;
    const barW = variant === 'grouped'
      ? Math.max(4, (groupW - BAR_GAP * (series.length + 1)) / series.length)
      : groupW; // stacked: bars span the full band, flush like the gradient variant

    const hideTooltip = () => setTooltip(t => ({ ...t, visible: false }));

    const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      // SVG width = svgWidth, so pixel offset maps directly to SVG units
      const svgX = e.clientX - rect.left;
      const ci = Math.floor((svgX - L) / groupW);
      if (ci < 0 || ci >= labels.length) { hideTooltip(); return; }
      const items = series.map((s, si) => ({
        color: seriesColors[si],
        series: s.label,
        value: s.data[ci] ?? 0,
      }));
      setTooltip({
        visible: true,
        x: e.clientX + 12,
        y: e.clientY - 8,
        label: labels[ci],
        items,
      });
    }, [series, labels, groupW, seriesColors, L]);

    /* ── Gradient variant (CreditRangeChart style) ─── */
    if (variant === 'gradient') {
      const values: number[] = series[0]?.data ?? [];
      const seriesLabel = series[0]?.label ?? '';
      const padL = 44;
      const padR = 0;
      const padT = 20;
      const padB = 20;
      const innerW = Math.max(W - padL - padR, 1);
      const innerH = H - padT - padB;
      const maxVal = Math.max(0, ...values);
      const yMax = maxVal > 0 ? niceMax(maxVal) : 10;
      const tickCount = 5;
      const tickValues = Array.from({ length: tickCount + 1 }, (_, i) => (yMax * i) / tickCount);
      const yFor = (v: number) => padT + innerH - (v / yMax) * innerH;
      const bandW = innerW / Math.max(1, values.length);
      const leftFor = (i: number) => padL + bandW * i;
      const rightFor = (i: number) => padL + bandW * (i + 1);
      const centerFor = (i: number) => padL + bandW * (i + 0.5);

      const stepPath = values.length === 0 ? '' : values.map((v, i) => {
        const y = yFor(v);
        return `M ${leftFor(i)} ${y} L ${rightFor(i)} ${y}`;
      }).join(' ');

      const fillBars: Array<{ x: number; y: number; width: number; height: number }> = [];
      values.forEach((v, i) => {
        if (v <= 0) return;
        const topY = yFor(v);
        fillBars.push({
          x: leftFor(i),
          y: topY,
          width: Math.max(rightFor(i) - leftFor(i), 0),
          height: padT + innerH - topY,
        });
      });

      const minSpacingPx = 45;
      const xLabelStep = Math.max(1, Math.ceil(minSpacingPx / bandW));
      const lastIdx = labels.length - 1;
      const fmt = formatTooltipValue ?? ((v: number) => `${formatValue(v)}${yUnit}`);

      return (
        <div ref={ref} className={clsx(styles.root, className)} {...props}>
          <div ref={wrapRef} className={styles.svgWrap}>
            <svg
              width={W}
              height={H}
              viewBox={`0 0 ${W} ${H}`}
              className={styles.svg}
              onMouseLeave={hideTooltip}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const svgX = e.clientX - rect.left;
                const ci = Math.floor((svgX - padL) / bandW);
                if (ci < 0 || ci >= values.length) { hideTooltip(); return; }
                setTooltip({
                  visible: true,
                  x: e.clientX + 12,
                  y: e.clientY - 8,
                  label: labels[ci] ?? '',
                  items: [{ color: gradientTo, series: seriesLabel, value: values[ci] ?? 0 }],
                });
              }}
            >
              <defs>
                <linearGradient id={`${gradientId}-stroke`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={gradientFrom} />
                  <stop offset="100%" stopColor={gradientTo} />
                </linearGradient>
                <linearGradient id={`${gradientId}-fill`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={gradientFrom} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={gradientTo} stopOpacity="0" />
                </linearGradient>
              </defs>

              {/* Y-axis gridlines + labels at left edge */}
              {tickValues.map((t, i) => (
                <g key={`t-${i}`}>
                  {showGrid && (
                    <line x1={0} x2={W - padR} y1={yFor(t)} y2={yFor(t)} className={styles.gridLine} />
                  )}
                  <text x={0} y={yFor(t) - 6} className={styles.axisLabel} textAnchor="start">
                    {formatValue(t)}{yUnit}
                  </text>
                </g>
              ))}

              {/* Filled gradient bars */}
              {fillBars.map((b, i) => (
                <rect
                  key={`b-${i}`}
                  x={b.x}
                  y={b.y}
                  width={b.width}
                  height={b.height}
                  fill={`url(#${gradientId}-fill)`}
                />
              ))}

              {/* Top step-line caps */}
              {stepPath && (
                <path
                  d={stepPath}
                  fill="none"
                  stroke={`url(#${gradientId}-stroke)`}
                  strokeWidth={2.5}
                  strokeLinejoin="miter"
                  strokeLinecap="butt"
                />
              )}

              {/* Hover dot */}
              {tooltip.visible && (() => {
                const rect = wrapRef.current?.getBoundingClientRect();
                if (!rect) return null;
                const svgX = (tooltip.x - 12) - rect.left;
                const ci = Math.floor((svgX - padL) / bandW);
                if (ci < 0 || ci >= values.length) return null;
                const v = values[ci] ?? 0;
                if (v <= 0) return null;
                return (
                  <circle
                    cx={centerFor(ci)}
                    cy={yFor(v)}
                    r={4}
                    fill={gradientTo}
                    stroke="var(--color-bg-primary, #ffffff)"
                    strokeWidth={2}
                  />
                );
              })()}

              {/* X-axis labels — sparse, edge-anchored at first/last */}
              {labels.map((lbl, i) => {
                const isFirst = i === 0;
                const isLast = i === lastIdx;
                const isEdge = isFirst || isLast;
                if (!isEdge && i % xLabelStep !== 0) return null;
                const x = isFirst ? padL : isLast ? W - padR : centerFor(i);
                const anchor = isFirst ? 'start' : isLast ? 'end' : 'middle';
                return (
                  <text
                    key={`xl-${i}`}
                    x={x}
                    y={H - padB + 18}
                    className={styles.axisLabel}
                    textAnchor={anchor as 'start' | 'middle' | 'end'}
                  >
                    {lbl}
                  </text>
                );
              })}
            </svg>
          </div>

          {tooltip.visible && tooltip.items.length > 0 && (
            <div className={styles.tooltip} style={{ left: tooltip.x, top: tooltip.y }}>
              <div className={styles.tooltipLabel}>{tooltip.label}</div>
              {tooltip.items.map(item => (
                <div key={item.series} className={styles.tooltipRow}>
                  <span className={styles.tooltipDot} style={{ background: item.color }} />
                  <span className={styles.tooltipSeries}>{item.series}</span>
                  <span className={styles.tooltipValue}>{fmt(item.value)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    /* ── Horizontal variant ─── */
    if (variant === 'horizontal') {
      const values: number[] = series[0]?.data ?? [];
      const hMax = niceMax(Math.max(...values, 1));
      const BAR_H = 28;
      const GAP = 10;
      const HL = 120; // category label width
      const HR = 44;  // value label width
      const hChartW = W - HL - HR;
      const hSvgH = labels.length * (BAR_H + GAP) + GAP;

      return (
        <div ref={ref} className={clsx(styles.root, className)} {...props}>
          <div ref={wrapRef} className={styles.svgWrap}>
            <svg
              width={W}
              height={hSvgH}
              viewBox={`0 0 ${W} ${hSvgH}`}
              className={styles.svg}
              onMouseLeave={hideTooltip}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const svgY = e.clientY - rect.top;
                const ci = Math.floor(svgY / (BAR_H + GAP));
                if (ci < 0 || ci >= labels.length) { hideTooltip(); return; }
                setTooltip({
                  visible: true,
                  x: e.clientX + 12,
                  y: e.clientY - 8,
                  label: labels[ci],
                  items: [{ color: seriesColors[0], series: series[0]?.label ?? '', value: values[ci] ?? 0 }],
                });
              }}
            >
              {labels.map((lbl: string, i: number) => {
                const y = GAP + i * (BAR_H + GAP);
                const value = values[i] ?? 0;
                const bw = (value / hMax) * hChartW;
                return (
                  <g key={i}>
                    <text x={HL - 8} y={y + BAR_H / 2 + 4} className={styles.axisLabel} textAnchor="end">
                      {lbl}
                    </text>
                    <rect x={HL} y={y} width={bw} height={BAR_H} rx={barRadius} fill={seriesColors[0]} />
                    <text x={HL + bw + 6} y={y + BAR_H / 2 + 4} className={styles.axisLabel} textAnchor="start">
                      {formatValue(value)}{yUnit}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          {tooltip.visible && (
            <div className={styles.tooltip} style={{ left: tooltip.x, top: tooltip.y }}>
              <div className={styles.tooltipLabel}>{tooltip.label}</div>
              {tooltip.items.map((item) => (
                <div key={item.series} className={styles.tooltipRow}>
                  <span className={styles.tooltipDot} style={{ background: item.color }} />
                  <span className={styles.tooltipSeries}>{item.series}</span>
                  <span className={styles.tooltipValue}>{formatValue(item.value)}{yUnit}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      );
    }

    /* ── Vertical (grouped / stacked) ─── */
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...props}>
        <div ref={wrapRef} className={styles.svgWrap}>
          <svg
            width={W}
            height={H}
            viewBox={`0 0 ${W} ${H}`}
            className={styles.svg}
            onMouseMove={handleMouseMove}
            onMouseLeave={hideTooltip}
          >
            {/* Per-series vertical gradient defs.
                  - `-fill-{si}`: soft fade (0.3 → 0) used by `gradient-each`.
                  - `-fill-strong-{si}`: full fade (1 → 0) used by the bottom
                    segment in `mono-scale` so it reads as a real fade rather
                    than a faint wash. */}
            <defs>
              {seriesColors.flatMap((c, si) => [
                <linearGradient
                  key={`soft-${si}`}
                  id={`${gradientId}-fill-${si}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={c} stopOpacity="0.3" />
                  <stop offset="100%" stopColor={c} stopOpacity="0" />
                </linearGradient>,
                <linearGradient
                  key={`strong-${si}`}
                  id={`${gradientId}-fill-strong-${si}`}
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor={c} stopOpacity="1" />
                  <stop offset="100%" stopColor={c} stopOpacity="0" />
                </linearGradient>,
              ])}
            </defs>

            {/* Grid lines span the full width; labels sit at the chart's
                left edge ABOVE each gridline (matching the gradient variant). */}
            {ticks.map(tick => {
              const y = toY(tick);
              return (
                <g key={tick}>
                  {showGrid && (
                    <line x1={0} y1={y} x2={W - R} y2={y} className={styles.gridLine} />
                  )}
                  <text x={0} y={y - 6} className={styles.axisLabel} textAnchor="start">
                    {formatValue(tick)}{yUnit}
                  </text>
                </g>
              );
            })}

            {/* Bars */}
            {labels.map((lbl, ci) => {
              const gx = L + ci * groupW;

              if (variant === 'stacked') {
                let cumulative = 0;
                const segs = series.map((s, si) => {
                  const value = s.data[ci] ?? 0;
                  const barH = (value / yNiceMax) * chartH;
                  const y = toY(cumulative + value);
                  cumulative += value;
                  return { si, value, barH, y };
                });
                const xLeft = gx + (groupW - barW) / 2;
                const nonZero = segs.filter(s => s.value > 0);
                const bottomSi = nonZero.length > 0 ? nonZero[0].si : -1;
                const topSeg = nonZero.length > 0 ? nonZero[nonZero.length - 1] : null;
                const monoCapStroke = capColor ?? (topSeg ? seriesColors[topSeg.si] : 'transparent');

                return (
                  <g key={ci}>
                    {segs.map(({ si, value, barH, y }) => {
                      if (value <= 0) return null;
                      if (stackStyle === 'mono-scale') {
                        // Bottom segment fades from full color to transparent;
                        // everything above is solid.
                        const useGradient = si === bottomSi;
                        return (
                          <rect
                            key={`fill-${si}`}
                            x={xLeft}
                            y={y}
                            width={barW}
                            height={barH}
                            fill={useGradient ? `url(#${gradientId}-fill-strong-${si})` : seriesColors[si]}
                          />
                        );
                      }
                      // gradient-each (default): every segment fades.
                      return (
                        <rect
                          key={`fill-${si}`}
                          x={xLeft}
                          y={y}
                          width={barW}
                          height={barH}
                          fill={`url(#${gradientId}-fill-${si})`}
                        />
                      );
                    })}
                    {stackStyle === 'mono-scale'
                      ? topSeg && (
                          <line
                            x1={xLeft}
                            x2={xLeft + barW}
                            y1={topSeg.y}
                            y2={topSeg.y}
                            stroke={monoCapStroke}
                            strokeWidth={2}
                            strokeLinecap="butt"
                          />
                        )
                      : segs.map(({ si, value, y }) =>
                          value > 0 ? (
                            <line
                              key={`cap-${si}`}
                              x1={xLeft}
                              x2={xLeft + barW}
                              y1={y}
                              y2={y}
                              stroke={seriesColors[si]}
                              strokeWidth={2}
                              strokeLinecap="butt"
                            />
                          ) : null
                        )}
                  </g>
                );
              }

              // grouped
              const totalBarsW = series.length * barW + (series.length - 1) * BAR_GAP;
              const startX = gx + (groupW - totalBarsW) / 2;
              return (
                <g key={ci}>
                  {series.map((s, si) => {
                    const value = s.data[ci] ?? 0;
                    if (value <= 0) return null;
                    const barH = (value / yNiceMax) * chartH;
                    const bx = startX + si * (barW + BAR_GAP);
                    const by = toY(value);
                    return (
                      <g key={si}>
                        <rect
                          x={bx}
                          y={by}
                          width={barW}
                          height={barH}
                          fill={`url(#${gradientId}-fill-${si})`}
                        />
                        <line
                          x1={bx}
                          x2={bx + barW}
                          y1={by}
                          y2={by}
                          stroke={seriesColors[si]}
                          strokeWidth={2}
                          strokeLinecap="butt"
                        />
                      </g>
                    );
                  })}
                </g>
              );
            })}

            {/* X-axis labels — sparse, edge-anchored at first/last (matches
                the gradient variant). */}
            {(() => {
              const minSpacingPx = 45;
              const xLabelStep = Math.max(1, Math.ceil(minSpacingPx / groupW));
              const lastIdx = labels.length - 1;
              return labels.map((lbl, i) => {
                const isFirst = i === 0;
                const isLast = i === lastIdx;
                const isEdge = isFirst || isLast;
                if (!isEdge && i % xLabelStep !== 0) return null;
                const x = isFirst
                  ? L
                  : isLast
                    ? W - R
                    : L + groupW * (i + 0.5);
                const anchor = isFirst ? 'start' : isLast ? 'end' : 'middle';
                return (
                  <text
                    key={`xl-${i}`}
                    x={x}
                    y={H - B + 18}
                    className={styles.axisLabel}
                    textAnchor={anchor as 'start' | 'middle' | 'end'}
                  >
                    {lbl}
                  </text>
                );
              });
            })()}
          </svg>
        </div>

        {showLegend && series.length > 1 && (
          <div className={styles.legendWrap}>
            {series.map((s, i) => (
              <div key={s.label} className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: seriesColors[i] }} />
                <span className={styles.legendLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        )}

        {/* Tooltip */}
        {tooltip.visible && (
          <div className={styles.tooltip} style={{ left: tooltip.x, top: tooltip.y }}>
            <div className={styles.tooltipLabel}>{tooltip.label}</div>
            {tooltip.items.map(item => (
              <div key={item.series} className={styles.tooltipRow}>
                <span className={styles.tooltipDot} style={{ background: item.color }} />
                <span className={styles.tooltipSeries}>{item.series}</span>
                <span className={styles.tooltipValue}>{formatValue(item.value)}{yUnit}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }
);

BarChart.displayName = 'BarChart';
