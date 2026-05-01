/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · Charts Preview
   Shows all chart types with their ChartCard wrappers, multiple variants,
   and dark mode demonstration panels.
   ───────────────────────────────────────────────────────────────────────────── */

import { useState } from 'react'
import { useIsMobile } from './useIsMobile.js'
import {
  ChartCard,
  ChartLegend,
  BarChart,
  LineChart,
  DonutChart,
  HeatMap,
  ActivityHeatMap,
  RatioBar,
  StripedBar,
  SegmentedControl,
  ValueChangeLabel,
} from '../../src/index.ts'

/* ── Sample data ──────────────────────────────────────────────────────────────── */

// Shift Hours (stacked bar): regular + overtime per day
const SHIFT_LABELS = ['Jan 15', 'Jan 16', 'Jan 17', 'Jan 18', 'Jan 19', 'Jan 20', 'Jan 21']
const SHIFT_SERIES = [
  { label: 'Regular hours', data: [159, 192, 146, 205, 230, 211, 237], color: 'var(--Alloy-green-500)' },
  { label: 'Overtime hours', data: [53, 45, 75, 32, 19, 38, 12], color: 'var(--Alloy-yellow-400)' },
]

// Fill Rate (vertical grouped bars)
const FILL_LABELS = ['12/12', '12/13', '12/14', '12/15', '12/16', '12/17', '12/18']
const FILL_SERIES = [
  { label: 'Filled', data: [1750, 1100, 1620, 1200, 1750, 400, 400], color: 'var(--Alloy-blue-500)' },
]

// Multi-series line (fill rate over time — two locations)
const LINE_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const LINE_SERIES = [
  { label: 'New York', data: [820, 932, 901, 934, 1290, 1330, 1320], area: true },
  { label: 'Chicago', data: [620, 732, 701, 734, 990, 1030, 1120], area: true },
]

// Risk distribution donut
const RISK_SEGMENTS = [
  { label: 'Low', value: 60, color: 'var(--Alloy-green-500)' },
  { label: 'Medium', value: 28, color: 'var(--Alloy-yellow-400)' },
  { label: 'High', value: 12, color: 'var(--Alloy-red-500)' },
]

// Horizontal bar — overtime by location
const OVERTIME_LABELS = ['Brooklyn Center', 'Austin North', 'Chicago West', 'Denver Central', 'Seattle South']
const OVERTIME_SERIES = [
  { label: 'Overtime %', data: [65, 72, 73, 78, 82], color: 'var(--Alloy-blue-500)' },
]

// Coverage heatmap (schedule coverage: 0=green, 0.5=yellow, 1=red)
const HEATMAP_COLS = ['12', '13', '14', '15', '16', '17', '18']
const HEATMAP_ROWS = ['12a', '2a', '6a', '8a', '12P', '2P', '4P', '6P', '8P', '8P', '10P']
const HEATMAP_MATRIX = [
  [0.5, 0.1, 0.5, 0.1, 0.1, 0.5, 1.0],
  [0.5, 0.1, 0.1, 0.1, 1.0, 0.1, 0.5],
  [0.1, 0.1, 0.1, 1.0, 0.1, 0.1, 0.1],
  [0.1, 0.1, 0.1, 0.1, 0.1, 1.0, 0.1],
  [0.1, 0.1, 0.1, 1.0, 0.1, 0.5, 0.1],
  [0.5, 0.1, 0.5, 0.5, 0.1, 0.1, 1.0],
  [1.0, 0.1, 0.1, 0.1, 0.5, 0.1, 0.1],
  [0.5, 0.1, 0.5, 0.5, 0.1, 0.1, 1.0],
  [0.1, 0.1, 0.1, 0.1, 0.1, 1.0, 0.1],
  [1.0, 0.1, 0.1, 0.1, 0.5, 0.1, 0.1],
  [1.0, 0.1, 0.1, 0.1, 0.5, 0.1, 0.1],
]
const HEATMAP_CELLS = HEATMAP_ROWS.flatMap((row, ri) =>
  HEATMAP_COLS.map((col, ci) => ({
    row,
    col,
    value: HEATMAP_MATRIX[ri][ci],
  }))
)

/* ── Section helpers ──────────────────────────────────────────────────────────── */
function Section({ title, children }) {
  return (
    <section style={{ marginBottom: 48 }}>
      <h2 style={{
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-xs)',
        fontWeight: 'var(--font-weight-semibold)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
        color: 'var(--color-content-disabled)',
        marginBottom: 16,
      }}>
        {title}
      </h2>
      {children}
    </section>
  )
}

/* ── Grid layout ─────────────────────────────────────────────────────────────── */
function Grid({ children, cols = 2, isMobile }) {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: isMobile ? '1fr' : `repeat(${cols}, 1fr)`,
      gap: isMobile ? 'var(--space-3)' : 'var(--space-4)',
    }}>
      {children}
    </div>
  )
}

/* ── Preview page ─────────────────────────────────────────────────────────────── */
export default function ChartsPreview() {
  const isMobile = useIsMobile()
  const [activeSection, setActiveSection] = useState('structure')
  const [billRange, setBillRange] = useState('7d')
  const [successRange, setSuccessRange] = useState('7d')

  const NAV = [
    { id: 'structure', label: 'Card Structure' },
    { id: 'bar', label: 'Bar Chart' },
    { id: 'line', label: 'Line Chart' },
    { id: 'donut', label: 'Donut / Pie' },
    { id: 'heatmap', label: 'Heat Map' },
    { id: 'horizontal', label: 'Horizontal Bar' },
    { id: 'activity', label: 'Activity Heatmap' },
    { id: 'ratio', label: 'Ratio Bar' },
    { id: 'striped', label: 'Striped Bar' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', minHeight: '100vh' }}>
      {/* Inner sub-nav */}
      <div style={{
        width: isMobile ? '100%' : 160,
        flexShrink: 0,
        padding: '24px 12px',
        borderRight: isMobile ? 'none' : '1px solid var(--color-border-opaque)',
        borderBottom: isMobile ? '1px solid var(--color-border-opaque)' : 'none',
        display: 'flex',
        flexDirection: isMobile ? 'row' : 'column',
        flexWrap: 'wrap',
        gap: 2,
      }}>
        <span style={{
          fontFamily: 'var(--font-sans)',
          fontSize: 'var(--text-xs)',
          fontWeight: 'var(--font-weight-medium)',
          letterSpacing: '0.08em',
          textTransform: 'uppercase',
          color: 'var(--color-content-disabled)',
          padding: '0 8px',
          marginBottom: 8,
          display: 'block',
        }}>Charts</span>
        {NAV.map(item => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            style={{
              display: 'flex',
              alignItems: 'center',
              width: '100%',
              padding: '7px 10px',
              borderRadius: 'var(--radius-md)',
              border: 'none',
              background: activeSection === item.id ? 'var(--color-bg-tertiary)' : 'transparent',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-sm)',
              fontWeight: activeSection === item.id ? 'var(--font-weight-semibold)' : 'var(--font-weight-medium)',
              color: activeSection === item.id ? 'var(--color-content-primary)' : 'var(--color-content-tertiary)',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: isMobile ? '24px 16px' : '40px 48px', maxWidth: 1100, overflowY: 'auto' }}>

        {/* ─── CARD STRUCTURE ─── */}
        {activeSection === 'structure' && (
          <>
            <Section title="ChartCard IA — header + hero value + chart body + bottom-right legend">
              <Grid cols={2} isMobile={isMobile}>
                {/* Current Bill Period — StripedBar with inline used/remaining labels */}
                <ChartCard
                  title="Current Bill Period"
                  subtitle="Resets in 16 days"
                  value="43%"
                  valueChange={
                    <ValueChangeLabel
                      mode="trend"
                      value="+204.0%"
                      trend="up"
                      severity="negative"
                    />
                  }
                  valueCaption="than last month: 70,100"
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontFamily: 'var(--font-sans)',
                      fontSize: 'var(--text-xs)',
                      color: 'var(--color-content-secondary)',
                      marginBottom: 'var(--space-2)',
                    }}
                  >
                    <span>213,080 used</span>
                    <span>286,920 remaining</span>
                  </div>
                  <StripedBar value={43} max={100} height={12} />
                </ChartCard>

                {/* Success Rate — secondary surface, RatioBar body */}
                <ChartCard
                  secondary
                  title="Success Rate"
                  subtitle="Breakdown by Achieved, Completed No Action, and In Progress"
                  action={
                    <SegmentedControl value={successRange} onChange={setSuccessRange} size="sm">
                      <SegmentedControl.Item value="24h">24h</SegmentedControl.Item>
                      <SegmentedControl.Item value="7d">7d</SegmentedControl.Item>
                      <SegmentedControl.Item value="30d">30d</SegmentedControl.Item>
                      <SegmentedControl.Item value="all">All</SegmentedControl.Item>
                    </SegmentedControl>
                  }
                  value="67%"
                  valueChange={
                    <ValueChangeLabel
                      mode="trend"
                      value="18.6%"
                      trend="down"
                      severity="negative"
                    />
                  }
                >
                  <RatioBar
                    aiGradient
                    segments={[
                      { label: 'Goal Achieved', value: 67, emphasized: true },
                      { label: 'Completed No Action', value: 22 },
                      { label: 'In Progress', value: 11 },
                    ]}
                  />
                </ChartCard>
              </Grid>
            </Section>

            <Section title="With BarChart body + bottom-right legend">
              <ChartCard
                title="Credit Usage Over Time"
                subtitle="Total credits consumed per day"
                action={
                  <SegmentedControl value={billRange} onChange={setBillRange} size="sm">
                    <SegmentedControl.Item value="24h">24h</SegmentedControl.Item>
                    <SegmentedControl.Item value="7d">7d</SegmentedControl.Item>
                    <SegmentedControl.Item value="30d">30d</SegmentedControl.Item>
                    <SegmentedControl.Item value="all">All</SegmentedControl.Item>
                  </SegmentedControl>
                }
                value="1,284"
                valueCaption="credits"
                valueChange={
                  <ValueChangeLabel mode="trend" value="+12.4%" trend="up" severity="positive" />
                }
                legend={
                  <ChartLegend
                    items={[{ color: 'var(--Alloy-blue-500)', label: 'Credits' }]}
                  />
                }
              >
                <BarChart
                  variant="gradient"
                  series={[{ label: 'Credits', data: [0, 12000, 38000, 24000, 8400, 56200, 42100] }]}
                  labels={['Apr 24', 'Apr 25', 'Apr 26', 'Apr 27', 'Apr 28', 'Apr 29', 'Apr 30']}
                  height={200}
                  showLegend={false}
                />
              </ChartCard>
            </Section>

            <Section title="With ActivityHeatMap body + Less/More legend bottom-right">
              <ChartCard
                title="Specialist Activations"
                subtitle="Daily activity over the past year"
                value="8,432"
                valueCaption="Activations"
                valueChange={
                  <ValueChangeLabel mode="trend" value="+8.2%" trend="up" severity="positive" />
                }
                legend={
                  <ChartLegend
                    before="Less"
                    after="More"
                    items={[
                      { color: 'var(--color-bg-tertiary)' },
                      { color: 'linear-gradient(to right, rgba(140,79,226,0.25), rgba(68,108,255,0.25))' },
                      { color: 'linear-gradient(to right, rgba(140,79,226,0.5), rgba(68,108,255,0.5))' },
                      { color: 'linear-gradient(to right, rgba(140,79,226,0.75), rgba(68,108,255,0.75))' },
                      { color: 'linear-gradient(to right, #8c4fe2 0%, #446cff 100%)' },
                    ]}
                  />
                }
              >
                <ActivityHeatMap
                  showLegend={false}
                  days={Array.from({ length: 7 * 52 }, (_, i) => ({
                    date: `2026-${String(Math.floor(i / 30) + 1).padStart(2, '0')}-${String((i % 30) + 1).padStart(2, '0')}`,
                    count: Math.floor(Math.abs(Math.sin(i * 0.7)) * 12),
                  }))}
                />
              </ChartCard>
            </Section>
          </>
        )}

        {/* ─── BAR CHART ─── */}
        {activeSection === 'bar' && (
          <>
            <Section title="Stacked Bar Chart">
              <ChartCard
                title="Shift Hours"
                subtitle="Daily Regular hours vs Overtime hours"
              >
                <BarChart
                  series={SHIFT_SERIES}
                  labels={SHIFT_LABELS}
                  variant="stacked"
                  height={280}
                  showLegend
                />
              </ChartCard>
            </Section>

            <Section title="Gradient Bar Chart (Credit Usage Over Time style)">
              <ChartCard
                title="Credit Usage Over Time"
                subtitle="Total credits consumed per day"
              >
                <BarChart
                  variant="gradient"
                  series={[{
                    label: 'Credits',
                    data: [0, 12000, 38000, 24000, 0, 8400, 56200, 42100, 18000, 9100, 0, 31000, 47800, 22000],
                  }]}
                  labels={[
                    'Apr 17','Apr 18','Apr 19','Apr 20','Apr 21','Apr 22','Apr 23',
                    'Apr 24','Apr 25','Apr 26','Apr 27','Apr 28','Apr 29','Apr 30',
                  ]}
                  height={220}
                  yUnit=""
                />
              </ChartCard>
            </Section>

            <Section title="Gradient Bar Chart with custom colors">
              <ChartCard
                title="Time Saved"
                subtitle="Estimated minutes saved per day — green→teal gradient"
              >
                <BarChart
                  variant="gradient"
                  gradientFrom="#16a34a"
                  gradientTo="#0ea5e9"
                  series={[{
                    label: 'Minutes saved',
                    data: [12, 32, 18, 64, 41, 28, 53, 71, 22, 38, 47, 55, 33, 60],
                  }]}
                  labels={Array.from({ length: 14 }, (_, i) => `Day ${i + 1}`)}
                  height={220}
                  yUnit="m"
                  formatTooltipValue={(v) => `${v} min`}
                />
              </ChartCard>
            </Section>

            <Section title="Mono-scale stacked (single-hue scale)">
              <ChartCard
                title="Activations by tier"
                subtitle="Blue scale — bottom fades, middle/top solid, single dark cap line"
              >
                <BarChart
                  variant="stacked"
                  stackStyle="mono-scale"
                  capColor="var(--Alloy-blue-500)"
                  colors={[
                    'var(--Alloy-blue-150)', // bottom — light, fades to transparent
                    'var(--Alloy-blue-200)', // middle — solid
                    'var(--Alloy-blue-300)', // top — solid
                  ]}
                  series={[
                    { label: 'Tier 1', data: [22, 18, 24, 30, 28, 26, 32] },
                    { label: 'Tier 2', data: [10, 12, 8, 14, 16, 11, 13] },
                    { label: 'Tier 3', data: [4, 6, 3, 7, 5, 8, 6] },
                  ]}
                  labels={SHIFT_LABELS}
                  height={240}
                  showLegend
                />
              </ChartCard>
            </Section>

            <Section title="Configurable palette (colors prop)">
              <ChartCard
                title="Activity Trend"
                subtitle="Daily run volume by outcome — series colors come from the palette"
              >
                <BarChart
                  series={[
                    { label: 'Success', data: [12, 18, 9, 22, 30, 17, 24] },
                    { label: 'In Progress', data: [4, 6, 3, 7, 9, 5, 6] },
                    { label: 'Incomplete', data: [2, 1, 4, 2, 3, 2, 1] },
                  ]}
                  labels={SHIFT_LABELS}
                  variant="stacked"
                  height={240}
                  showLegend
                  colors={[
                    'var(--Alloy-green-500)',
                    'var(--Alloy-orange-400)',
                    'var(--Alloy-slate-300)',
                  ]}
                />
              </ChartCard>
            </Section>

            <Section title="Grouped Bar Chart">
              <Grid isMobile={isMobile}>
                <ChartCard title="Fill Rate" subtitle="Dec. 12 – Dec. 18, 2025">
                  <BarChart series={FILL_SERIES} labels={FILL_LABELS} variant="grouped" height={220} yUnit="k" />
                </ChartCard>
                <ChartCard title="Multi-Series Comparison" subtitle="Two locations">
                  <BarChart
                    series={[
                      { label: 'New York', data: [820, 932, 901, 934, 1290, 1330, 1320] },
                      { label: 'Chicago', data: [620, 732, 701, 734, 990, 1030, 1120] },
                    ]}
                    labels={LINE_LABELS}
                    variant="grouped"
                    height={220}
                    showLegend
                  />
                </ChartCard>
              </Grid>
            </Section>
          </>
        )}

        {/* ─── LINE CHART ─── */}
        {activeSection === 'line' && (
          <>
            <Section title="Multi-Series Line (with area fill)">
              <ChartCard title="Staffing Volume" subtitle="Weekly fill count by location">
                <LineChart
                  series={LINE_SERIES}
                  labels={LINE_LABELS}
                  height={280}
                  showLegend
                  showGrid
                />
              </ChartCard>
            </Section>

            <Section title="Single Line">
              <Grid isMobile={isMobile}>
                <ChartCard title="Fill Rate Trend" subtitle="Dec. 12 – Dec. 18">
                  <LineChart
                    series={[{ label: 'Fill Rate', data: [1750, 1100, 1620, 1200, 1750, 400, 450] }]}
                    labels={FILL_LABELS}
                    height={220}
                    showGrid
                  />
                </ChartCard>
                <ChartCard title="Two Series" subtitle="Per-series colors — green vs red">
                  <LineChart
                    series={[
                      { label: 'Revenue', data: [100, 340, 220, 480, 350, 500, 430], color: 'var(--Alloy-green-400)' },
                      { label: 'Churn',   data: [200, 180, 320, 290, 450, 380, 510], color: 'var(--Alloy-red-400)' },
                    ]}
                    labels={LINE_LABELS}
                    height={220}
                    showLegend
                    showGrid
                  />
                </ChartCard>
              </Grid>
            </Section>
          </>
        )}

        {/* ─── DONUT / PIE ─── */}
        {activeSection === 'donut' && (
          <>
            <Section title="Donut with Stat Legend">
              <Grid isMobile={isMobile}>
                <ChartCard title="Risk Distribution" subtitle="Dec. 12 – Dec. 18, 2025">
                  <DonutChart
                    segments={RISK_SEGMENTS}
                    innerRadius={60}
                    size={188}
                    legendVariant="stat"
                    showLegend
                  />
                </ChartCard>
              </Grid>
            </Section>

            <Section title="Pie Chart (innerRadius=0) + List Legend">
              <Grid isMobile={isMobile}>
                <ChartCard title="Shift Type Mix" subtitle="Current week">
                  <DonutChart
                    segments={[
                      { label: 'Day shift', value: 45 },
                      { label: 'Evening', value: 30 },
                      { label: 'Night', value: 25 },
                    ]}
                    innerRadius={0}
                    size={180}
                    legendVariant="list"
                    showLegend
                  />
                </ChartCard>
                <ChartCard title="Location Split" subtitle="5 locations">
                  <DonutChart
                    segments={[
                      { label: 'New York', value: 34 },
                      { label: 'Chicago', value: 22 },
                      { label: 'Denver', value: 18 },
                      { label: 'Seattle', value: 15 },
                      { label: 'Other', value: 11 },
                    ]}
                    innerRadius={50}
                    size={180}
                    legendVariant="list"
                    showLegend
                  />
                </ChartCard>
              </Grid>
            </Section>
          </>
        )}

        {/* ─── HEATMAP ─── */}
        {activeSection === 'heatmap' && (
          <>
            <Section title="Coverage Heatmap (Green / Yellow / Red)">
              <ChartCard
                title="Coverage Heatmap"
                subtitle="Dec. 12, 2025 – Dec. 18, 2025"
              >
                <HeatMap
                  cells={HEATMAP_CELLS}
                  rows={HEATMAP_ROWS}
                  cols={HEATMAP_COLS}
                  cellRadius={4}
                  cellGap={6}
                  showTooltip
                />
              </ChartCard>
            </Section>

            <Section title="Custom color scale">
              <ChartCard title="Intensity Map" subtitle="Blue scale">
                <HeatMap
                  cells={HEATMAP_CELLS}
                  rows={HEATMAP_ROWS}
                  cols={HEATMAP_COLS}
                  colorScale={(v) => {
                    if (v < 0.33) return 'var(--Alloy-blue-100)'
                    if (v < 0.66) return 'var(--Alloy-blue-300)'
                    return 'var(--Alloy-blue-500)'
                  }}
                  cellRadius={4}
                  cellGap={6}
                />
              </ChartCard>
            </Section>
          </>
        )}

        {/* ─── ACTIVITY HEATMAP (GitHub-style) ─── */}
        {activeSection === 'activity' && (
          <>
            <Section title="Activity Heatmap (52 weeks)">
              <ChartCard
                title="Specialist Activations"
                subtitle="Daily activity over the past year"
              >
                <ActivityHeatMap
                  days={(() => {
                    // Build 52 weeks × 7 = 364 days of pseudo-random activity
                    const out = []
                    let seed = 1
                    const rand = () => {
                      seed = (seed * 9301 + 49297) % 233280
                      return seed / 233280
                    }
                    const start = new Date()
                    start.setDate(start.getDate() - 364)
                    for (let i = 0; i < 364; i++) {
                      const d = new Date(start)
                      d.setDate(start.getDate() + i)
                      const r = rand()
                      const count = r < 0.45 ? 0 : Math.floor(r * 12)
                      out.push({
                        date: d.toISOString().slice(0, 10),
                        count,
                        label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                      })
                    }
                    return out
                  })()}
                />
              </ChartCard>
            </Section>

            <Section title="Custom level colors (green ramp)">
              <ChartCard title="Contributions" subtitle="GitHub-style green ramp">
                <ActivityHeatMap
                  days={Array.from({ length: 7 * 20 }, (_, i) => ({
                    date: `2025-${String(Math.floor(i / 30) + 1).padStart(2, '0')}-${String((i % 30) + 1).padStart(2, '0')}`,
                    count: Math.max(0, Math.floor(Math.sin(i / 4) * 6 + 4)),
                  }))}
                  levelColors={[
                    'var(--color-bg-tertiary)',
                    'var(--Alloy-green-100)',
                    'var(--Alloy-green-300)',
                    'var(--Alloy-green-500)',
                    'var(--Alloy-green-700)',
                  ]}
                />
              </ChartCard>
            </Section>
          </>
        )}

        {/* ─── RATIO BAR ─── */}
        {activeSection === 'ratio' && (
          <>
            <Section title="Outcome Ratio (AI gradient)">
              <ChartCard title="Goals by Outcome" subtitle="Hover a segment to highlight">
                <RatioBar
                  aiGradient
                  height={48}
                  segments={[
                    { label: 'Goal Achieved', value: 142, color: 'var(--Alloy-green-500)' },
                    { label: 'Completed No Action', value: 38, color: 'var(--Alloy-slate-400)' },
                    { label: 'In Progress', value: 21, color: 'var(--Alloy-blue-500)' },
                  ]}
                  showLegend
                />
              </ChartCard>
            </Section>

            <Section title="Flat colors (no gradient)">
              <Grid isMobile={isMobile}>
                <ChartCard title="Status mix" subtitle="Three-segment ratio">
                  <RatioBar
                    flat
                    height={20}
                    segments={[
                      { label: 'Filled', value: 64 },
                      { label: 'Open', value: 22 },
                      { label: 'Late', value: 14 },
                    ]}
                    showLegend
                  />
                </ChartCard>
                <ChartCard title="Two-segment" subtitle="Used vs remaining">
                  <RatioBar
                    flat
                    height={20}
                    colors={['var(--Alloy-purple-500)', 'var(--Alloy-slate-200)']}
                    segments={[
                      { label: 'Used', value: 72 },
                      { label: 'Remaining', value: 28 },
                    ]}
                  />
                </ChartCard>
              </Grid>
            </Section>
          </>
        )}

        {/* ─── STRIPED BAR (tally-stripe progress) ─── */}
        {activeSection === 'striped' && (
          <>
            <Section title="Credit Usage (AI gradient default)">
              <ChartCard
                title="Current Bill Period"
                subtitle="Resets in 12 days"
              >
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontFamily: 'var(--font-sans)',
                  fontSize: 'var(--text-xs)',
                  color: 'var(--color-content-secondary)',
                  marginBottom: 8,
                }}>
                  <span>720,000 used</span>
                  <span>280,000 remaining</span>
                </div>
                <StripedBar value={72} max={100} ariaLabel="Monthly credit usage" />
              </ChartCard>
            </Section>

            <Section title="Custom fill colors">
              <Grid isMobile={isMobile}>
                <ChartCard title="Solid green" subtitle="No gradient">
                  <StripedBar value={45} fill="var(--Alloy-green-500)" />
                </ChartCard>
                <ChartCard title="Solid blue" subtitle="Custom track">
                  <StripedBar
                    value={88}
                    fill="var(--Alloy-blue-500)"
                    trackColor="var(--Alloy-slate-100)"
                  />
                </ChartCard>
              </Grid>
            </Section>

            <Section title="Larger height">
              <ChartCard title="Heroic bar" subtitle="height=24">
                <StripedBar value={62} height={24} />
              </ChartCard>
            </Section>
          </>
        )}

        {/* ─── HORIZONTAL BAR ─── */}
        {activeSection === 'horizontal' && (
          <>
            <Section title="Horizontal Bar Chart">
              <ChartCard
                title="Overtime %"
                subtitle="By Location"
              >
                <BarChart
                  series={OVERTIME_SERIES}
                  labels={OVERTIME_LABELS}
                  variant="horizontal"
                  yUnit="%"
                />
              </ChartCard>
            </Section>

            <Section title="Horizontal with multiple colors">
              <ChartCard title="Performance by Region" subtitle="Q4 2025">
                <BarChart
                  series={[{
                    label: 'Score',
                    data: [88, 74, 91, 63, 82, 77],
                    color: 'var(--Alloy-purple-500)',
                  }]}
                  labels={['Northeast', 'Southeast', 'Midwest', 'Southwest', 'Northwest', 'Central']}
                  variant="horizontal"
                  yUnit="%"
                />
              </ChartCard>
            </Section>
          </>
        )}

      </div>
    </div>
  )
}
