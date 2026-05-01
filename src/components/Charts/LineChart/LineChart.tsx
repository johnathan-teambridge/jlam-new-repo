import { forwardRef, useRef, useState, useCallback, useEffect } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { clsx } from 'clsx';
import styles from './LineChart.module.css';
import { ChartLegend } from '../ChartLegend';

/* ── Types ──────────────────────────────────────────────────────────────────── */
export interface LineChartSeries {
  label: string;
  data: number[];
  /**
   * Optional solid stroke color for this series — overrides the chart's
   * default AI gradient. Use this when a chart shows multiple series that
   * need to be distinguished (e.g. semantic green / red lines for good vs
   * bad metrics). When omitted, the series falls back to the gradient.
   */
  color?: string;
}

export interface LineChartProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  series: LineChartSeries[];
  labels: string[];
  height?: number;
  showGrid?: boolean;
  showLegend?: boolean;
  /**
   * Vertical gradient stops used for the line stroke (full opacity). Defaults
   * to the Alloy AI gradient (purple → blue). Every series shares the same
   * gradient — multi-series line charts read as one family.
   */
  gradientFrom?: string;
  gradientTo?: string;
  yUnit?: string;
  yTickCount?: number;
}

/* ── Helpers ────────────────────────────────────────────────────────────────── */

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

function smoothPath(points: [number, number][], tension = 0.35): string {
  if (points.length < 2) return '';
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i++) {
    const [x0, y0] = points[i];
    const [x1, y1] = points[i + 1];
    const dx = (x1 - x0) * tension;
    d += ` C ${x0 + dx} ${y0}, ${x1 - dx} ${y1}, ${x1} ${y1}`;
  }
  return d;
}

interface TooltipState {
  visible: boolean;
  x: number;
  y: number;
  label: string;
  items: { color: string; series: string; value: number }[];
  /** Hovered data-point index — drives the on-chart pin marker. */
  index: number;
}

/* ── Component ──────────────────────────────────────────────────────────────── */
export const LineChart = forwardRef<HTMLDivElement, LineChartProps>(
  (
    {
      series,
      labels,
      height = 260,
      showGrid = true,
      showLegend = true,
      gradientFrom = '#8c4fe2',
      gradientTo = '#446cff',
      yUnit = '',
      yTickCount = 5,
      className,
      ...props
    },
    ref
  ) => {
    const [tooltip, setTooltip] = useState<TooltipState>({ visible: false, x: 0, y: 0, label: '', items: [], index: -1 });
    const gradientId = `line-grad-${Math.random().toString(36).slice(2, 9)}`;

    /* ── ResizeObserver ─── */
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

    // Match the gradient BarChart layout: y-axis labels sit ABOVE each
    // gridline at the LEFT edge (x=0, text-anchor="start"), and the chart
    // drawable area starts after `L` so the lines don't overlap the labels.
    const L = 44; // left gutter for y-axis labels
    const B = 20; // bottom pad for x-axis labels
    const T = 20; // top pad — leaves room for the topmost y-axis label
    const W = svgWidth;
    const H = height;
    const chartW = W - L;
    const chartH = H - B - T;

    // Default stroke = the AI gradient. Series can opt out by setting their
    // own `color` — used to paint two distinct lines (e.g. red vs green).
    const strokeRef = `url(#${gradientId}-stroke)`;
    const seriesStroke = (s: LineChartSeries) => s.color ?? strokeRef;

    const allValues = series.flatMap(s => s.data);
    const yMax = niceMax(Math.max(...allValues, 1));

    const ticks = Array.from({ length: yTickCount + 1 }, (_, i) =>
      yMax * (i / yTickCount)
    ).reverse();

    const toY = (v: number) => T + chartH - (v / yMax) * chartH;
    const toX = (i: number) =>
      labels.length > 1
        ? L + (i / (labels.length - 1)) * chartW
        : L + chartW / 2;

    const getPoints = (data: number[]): [number, number][] =>
      data.map((v, i) => [toX(i), toY(v)]);

    const hideTooltip = () => setTooltip(t => ({ ...t, visible: false }));

    const handleMouseMove = useCallback((e: React.MouseEvent<SVGSVGElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const svgX = e.clientX - rect.left;
      const relX = svgX - L;
      const step = chartW / Math.max(labels.length - 1, 1);
      const ci = Math.round(relX / step);
      const clampedCi = Math.max(0, Math.min(ci, labels.length - 1));
      const items = series.map((s) => ({
        color: s.color ?? gradientTo,
        series: s.label,
        value: s.data[clampedCi] ?? 0,
      }));
      setTooltip({
        visible: true,
        index: clampedCi,
        x: e.clientX + 12,
        y: e.clientY - 8,
        label: labels[clampedCi],
        items,
      });
    }, [series, labels, gradientTo, chartW, L]);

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
            <defs>
              {/* AI gradient — vertical, gradientFrom (top) → gradientTo (bottom).
                  Mirrors the gradient BarChart so the line + area treatment
                  reads as the same family. Always emitted — every series uses it. */}
              <linearGradient id={`${gradientId}-stroke`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={gradientFrom} />
                <stop offset="100%" stopColor={gradientTo} />
              </linearGradient>
              {/* Hover pin — vertical line that fades top/bottom and is solid
                  in the middle. Mirrors the Pin.svg design spec. */}
              <linearGradient id={`${gradientId}-pin-line`} x1="0" y1="1" x2="0" y2="0">
                <stop offset="0%" stopColor={gradientTo} stopOpacity="0.05" />
                <stop offset="50%" stopColor={gradientTo} />
                <stop offset="100%" stopColor={gradientTo} stopOpacity="0.05" />
              </linearGradient>
              {/* Drop shadow for the hover dot — soft cast under the marker. */}
              <filter id={`${gradientId}-pin-shadow`} x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceAlpha" stdDeviation="4" />
                <feOffset dy="4" />
                <feComponentTransfer>
                  <feFuncA type="linear" slope="0.3" />
                </feComponentTransfer>
                <feMerge>
                  <feMergeNode />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              {/* 6px-radius clip on the chart drawing area — rounds the area
                  fill + line stroke at the bounds so the chart sits inside a
                  soft rounded rect instead of a hard rectangle. */}
              <clipPath id={`${gradientId}-clip`}>
                <rect x={L} y={T} width={chartW} height={chartH} rx={6} ry={6} />
              </clipPath>
            </defs>

            {/* Grid lines span the full width; y-axis labels sit ABOVE each
                gridline at the LEFT edge — matches the gradient BarChart. */}
            {ticks.map(tick => {
              const y = toY(tick);
              return (
                <g key={tick}>
                  {showGrid && (
                    <line x1={0} y1={y} x2={W} y2={y} className={styles.gridLine} />
                  )}
                  <text x={0} y={y - 6} className={styles.axisLabelY} textAnchor="start">
                    {formatValue(tick)}{yUnit}
                  </text>
                </g>
              );
            })}

            {/* Chart drawable area — gradient stroke only, no area fill.
                Clipped to a rounded rect so line ends sit inside soft corners. */}
            <g clipPath={`url(#${gradientId}-clip)`}>
              {series.map((s, si) => {
                const pts = getPoints(s.data);
                const pathD = smoothPath(pts);
                return (
                  <path
                    key={si}
                    d={pathD}
                    fill="none"
                    stroke={seriesStroke(s)}
                    strokeWidth={2.5}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}
            </g>

            {/* Hover pin — vertical line spanning the chart with a soft glow
                + dot at every series's data point on the hovered column.
                Mirrors the Pin.svg design: gradient line that fades top/bottom
                with a solid mid section, radial glow halo, and a drop-shadowed
                dot anchored to the line's value.

                Always rendered so opacity + position can animate via CSS — the
                last valid hover index drives the position even while the pin
                is fading out, so it doesn't snap to the origin on mouseleave. */}
            {(() => {
              const activeIdx = tooltip.index >= 0 ? tooltip.index : 0;
              const px = toX(activeIdx);
              const visible = tooltip.visible && tooltip.index >= 0;
              const slide = 'transform 200ms var(--ease-default, ease-out)';
              return (
                <g
                  style={{
                    pointerEvents: 'none',
                    opacity: visible ? 1 : 0,
                    transition: 'opacity 160ms var(--ease-default, ease-out)',
                  }}
                >
                  {/* Whole pin slides horizontally as one unit — transform on
                      the wrapping <g> animates reliably across browsers,
                      unlike CSS transitions on raw SVG attrs (x1/cx). */}
                  <g style={{ transform: `translateX(${px}px)`, transition: slide }}>
                    <line
                      x1={0}
                      x2={0}
                      y1={T}
                      y2={T + chartH}
                      stroke={gradientTo}
                      strokeWidth={2}
                      strokeLinecap="round"
                      opacity={0.5}
                    />
                    {series.map((s, si) => {
                      const v = s.data[activeIdx] ?? 0;
                      const py = toY(v);
                      const dotColor = s.color ?? gradientTo;
                      return (
                        <g
                          key={si}
                          style={{ transform: `translateY(${py}px)`, transition: slide }}
                        >
                          <circle
                            cx={0}
                            cy={0}
                            r={4}
                            fill={dotColor}
                            filter={`url(#${gradientId}-pin-shadow)`}
                          />
                        </g>
                      );
                    })}
                  </g>
                </g>
              );
            })()}

            {/* X-axis labels — sparse, edge-anchored at first/last (matches
                the gradient BarChart). Mid labels are auto-thinned so they
                don't overlap when the chart is narrow. */}
            {(() => {
              const minSpacingPx = 45;
              const step = labels.length > 1 ? chartW / (labels.length - 1) : chartW;
              const xLabelStep = Math.max(1, Math.ceil(minSpacingPx / Math.max(step, 1)));
              const lastIdx = labels.length - 1;
              return labels.map((lbl, i) => {
                const isFirst = i === 0;
                const isLast = i === lastIdx;
                const isEdge = isFirst || isLast;
                if (!isEdge && i % xLabelStep !== 0) return null;
                const x = isFirst ? L : isLast ? W : toX(i);
                const anchor = isFirst ? 'start' : isLast ? 'end' : 'middle';
                return (
                  <text
                    key={lbl}
                    x={x}
                    y={H - B + 14}
                    className={styles.axisLabelX}
                    textAnchor={anchor as 'start' | 'middle' | 'end'}
                  >
                    {lbl}
                  </text>
                );
              });
            })()}
          </svg>
        </div>

        {showLegend && series.length > 0 && (
          <div className={styles.legendWrap}>
            <ChartLegend
              variant="line"
              items={series.map((s) => ({ color: s.color ?? gradientTo, label: s.label }))}
            />
          </div>
        )}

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

LineChart.displayName = 'LineChart';
