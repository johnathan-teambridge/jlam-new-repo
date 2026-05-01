/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · ChartLegend Preview
   Compact swatch+label legend used inside ChartCard. Always uses rounded-square
   swatches (matches the GitHub-style activity heatmap legend treatment).
   ───────────────────────────────────────────────────────────────────────────── */

import { useIsMobile } from './useIsMobile.js'
import {
  ChartLegend,
  ChartCard,
  BarChart,
  ActivityHeatMap,
  RatioBar,
  StripedBar,
  ValueChangeLabel,
} from '../../src/index.ts'
import '../../src/styles/tokens.css'

/* ── Shell helpers (matches the ButtonPreview / ValueChangeLabelPreview shell) ─ */

function Section({ title, subtitle, children, isMobile }) {
  return (
    <div
      style={{
        background: 'var(--color-bg-primary)',
        borderRadius: 'var(--radius-xl)',
        padding: isMobile ? '20px' : '32px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
      }}
    >
      <div>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-weight-semibold)',
            letterSpacing: 'var(--tracking-wider)',
            textTransform: 'uppercase',
            color: 'var(--color-content-tertiary)',
            marginBottom: '4px',
          }}
        >
          {title}
        </p>
        {subtitle && (
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--color-content-secondary)' }}>
            {subtitle}
          </p>
        )}
      </div>
      {children}
    </div>
  )
}

function Label({ children }) {
  return (
    <span style={{ fontFamily: 'var(--font-mono)', fontSize: 'var(--text-xs)', color: 'var(--color-content-tertiary)' }}>
      {children}
    </span>
  )
}

function Row({ children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
      {children}
    </div>
  )
}

/* ── Sample data ──────────────────────────────────────────────────────────────── */

const AI_RAMP = [
  { color: 'var(--color-bg-tertiary)' },
  { color: 'linear-gradient(to right, rgba(140,79,226,0.25), rgba(68,108,255,0.25))' },
  { color: 'linear-gradient(to right, rgba(140,79,226,0.5), rgba(68,108,255,0.5))' },
  { color: 'linear-gradient(to right, rgba(140,79,226,0.75), rgba(68,108,255,0.75))' },
  { color: 'linear-gradient(to right, #8c4fe2 0%, #446cff 100%)' },
]

const HEATMAP_DAYS = Array.from({ length: 7 * 26 }, (_, i) => ({
  date: `2026-${String(Math.floor(i / 30) + 1).padStart(2, '0')}-${String((i % 30) + 1).padStart(2, '0')}`,
  count: Math.floor(Math.abs(Math.sin(i * 0.7)) * 12),
}))

/* ── Preview ──────────────────────────────────────────────────────────────────── */

export default function ChartLegendPreview() {
  const isMobile = useIsMobile()

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg-secondary)', padding: isMobile ? '24px 16px' : '48px 40px' }}>
      {/* Header */}
      <div style={{ marginBottom: '40px' }}>
        <p
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-sm)',
            fontWeight: 'var(--font-weight-medium)',
            letterSpacing: 'var(--tracking-wider)',
            textTransform: 'uppercase',
            color: 'var(--color-content-tertiary)',
            marginBottom: '8px',
          }}
        >
          DATA DISPLAY · CHARTS
        </p>
        <h1
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-4xl)',
            fontWeight: 'var(--font-weight-bold)',
            color: 'var(--color-content-primary)',
            lineHeight: 'var(--line-height-tight)',
            marginBottom: '12px',
          }}
        >
          Chart Legend
        </h1>
        <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-lg)', color: 'var(--color-content-secondary)' }}>
          Compact swatch + label rows pinned to the bottom-right of a ChartCard. Swatches are always rounded squares (12×12, radius 2) to stay consistent with the activity-heatmap intensity scale.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* ── Anatomy ── */}
        <Section
          title="ANATOMY"
          subtitle="Swatch (rounded square) + label. Optional before / after bookend text for ramp-style legends."
          isMobile={isMobile}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <Row>
              <Label>single item · color + label</Label>
              <ChartLegend items={[{ color: 'var(--Alloy-blue-500)', label: 'Credits' }]} />
            </Row>
            <Row>
              <Label>swatch only · no label</Label>
              <ChartLegend items={[{ color: 'var(--Alloy-blue-500)' }]} />
            </Row>
            <Row>
              <Label>before / after bookend text</Label>
              <ChartLegend before="Less" after="More" items={AI_RAMP} />
            </Row>
          </div>
        </Section>

        {/* ── Series legend variants ── */}
        <Section
          title="MULTI-SERIES LEGENDS"
          subtitle="Use one item per chart series — semantic colors, brand tokens, or custom hex."
          isMobile={isMobile}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Row>
              <Label>semantic outcome series</Label>
              <ChartLegend
                items={[
                  { color: 'var(--Alloy-green-500)', label: 'Goal Achieved' },
                  { color: 'var(--Alloy-slate-400)', label: 'Completed No Action' },
                  { color: 'var(--Alloy-blue-500)', label: 'In Progress' },
                ]}
              />
            </Row>
            <Row>
              <Label>status / severity</Label>
              <ChartLegend
                items={[
                  { color: 'var(--color-success-fill)', label: 'Success' },
                  { color: 'var(--color-warning-fill)', label: 'Warning' },
                  { color: 'var(--color-error-fill)', label: 'Error' },
                  { color: 'var(--color-info-fill)', label: 'Info' },
                ]}
              />
            </Row>
            <Row>
              <Label>brand palette</Label>
              <ChartLegend
                items={[
                  { color: 'var(--Alloy-purple-500)', label: 'Engage' },
                  { color: 'var(--Alloy-blue-500)', label: 'Engage-less' },
                  { color: 'var(--Alloy-pink-500)', label: 'Ponder' },
                  { color: 'var(--Alloy-orange-500)', label: 'Workflow' },
                ]}
              />
            </Row>
          </div>
        </Section>

        {/* ── Bookend variants ── */}
        <Section
          title="RAMP / SCALE LEGENDS"
          subtitle="Use the before / after props for intensity scales (heatmaps, gradients). Items can be swatch-only."
          isMobile={isMobile}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Row>
              <Label>AI gradient ramp · "Less / More"</Label>
              <ChartLegend before="Less" after="More" items={AI_RAMP} />
            </Row>
            <Row>
              <Label>blue mono-scale · "Low / High"</Label>
              <ChartLegend
                before="Low"
                after="High"
                items={[
                  { color: 'var(--Alloy-blue-100)' },
                  { color: 'var(--Alloy-blue-300)' },
                  { color: 'var(--Alloy-blue-500)' },
                  { color: 'var(--Alloy-blue-700)' },
                  { color: 'var(--Alloy-blue-900)' },
                ]}
              />
            </Row>
            <Row>
              <Label>risk diverging · "Safe / Critical"</Label>
              <ChartLegend
                before="Safe"
                after="Critical"
                items={[
                  { color: 'var(--Alloy-green-500)' },
                  { color: 'var(--Alloy-yellow-400)' },
                  { color: 'var(--Alloy-orange-500)' },
                  { color: 'var(--Alloy-red-500)' },
                ]}
              />
            </Row>
          </div>
        </Section>

        {/* ── Variant ── */}
        <Section
          title="VARIANT"
          subtitle={`Swatch shape. Default 'square'. Use 'line' for LineChart legends (short horizontal bar), 'dot' for donut/pie series.`}
          isMobile={isMobile}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Row>
              <Label>variant="square" (default)</Label>
              <ChartLegend
                items={[
                  { color: 'var(--Alloy-blue-500)', label: 'New York' },
                  { color: 'var(--Alloy-green-500)', label: 'Chicago' },
                ]}
              />
            </Row>
            <Row>
              <Label>variant="line" · used by LineChart by default</Label>
              <ChartLegend
                variant="line"
                items={[
                  { color: 'var(--Alloy-blue-500)', label: 'New York' },
                  { color: 'var(--Alloy-green-500)', label: 'Chicago' },
                ]}
              />
            </Row>
            <Row>
              <Label>variant="dot" · donut / pie style</Label>
              <ChartLegend
                variant="dot"
                items={[
                  { color: 'var(--Alloy-green-500)', label: 'Low' },
                  { color: 'var(--Alloy-yellow-400)', label: 'Medium' },
                  { color: 'var(--Alloy-red-500)', label: 'High' },
                ]}
              />
            </Row>
          </div>
        </Section>

        {/* ── Swatch size ── */}
        <Section title="SWATCH SIZE" subtitle="Default 12px. Override with the swatchSize prop." isMobile={isMobile}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Row>
              <Label>swatchSize=10</Label>
              <ChartLegend swatchSize={10} items={[{ color: 'var(--Alloy-blue-500)', label: 'Credits' }]} />
            </Row>
            <Row>
              <Label>swatchSize=12 (default)</Label>
              <ChartLegend items={[{ color: 'var(--Alloy-blue-500)', label: 'Credits' }]} />
            </Row>
            <Row>
              <Label>swatchSize=16</Label>
              <ChartLegend swatchSize={16} items={[{ color: 'var(--Alloy-blue-500)', label: 'Credits' }]} />
            </Row>
          </div>
        </Section>

        {/* ── In context: bottom-right of a ChartCard ── */}
        <Section
          title="IN CONTEXT — bottom-right of ChartCard"
          subtitle="Pass the legend element to ChartCard's `legend` slot. It pins to the bottom-right of the card."
          isMobile={isMobile}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)',
              gap: 'var(--space-4)',
            }}
          >
            <ChartCard
              title="Credit Usage Over Time"
              subtitle="Total credits consumed per day"
              value="1,284"
              valueChange={<ValueChangeLabel mode="trend" value="+12.4%" trend="up" severity="positive" />}
              valueCaption="credits"
              legend={<ChartLegend items={[{ color: 'var(--Alloy-blue-500)', label: 'Credits' }]} />}
            >
              <BarChart
                variant="gradient"
                series={[{ label: 'Credits', data: [0, 12000, 38000, 24000, 8400, 56200, 42100] }]}
                labels={['Apr 24', 'Apr 25', 'Apr 26', 'Apr 27', 'Apr 28', 'Apr 29', 'Apr 30']}
                height={180}
                showLegend={false}
              />
            </ChartCard>

            <ChartCard
              title="Specialist Activations"
              subtitle="Daily activity over the past year"
              value="8,432"
              valueChange={<ValueChangeLabel mode="trend" value="+8.2%" trend="up" severity="positive" />}
              valueCaption="Activations"
              legend={<ChartLegend before="Less" after="More" items={AI_RAMP} />}
            >
              <ActivityHeatMap showLegend={false} days={HEATMAP_DAYS} />
            </ChartCard>

            <ChartCard
              secondary
              title="Goals by Outcome"
              subtitle="Breakdown across the current period"
              value="67%"
              valueChange={<ValueChangeLabel mode="trend" value="2.4%" trend="up" severity="positive" />}
              legend={
                <ChartLegend
                  items={[
                    { color: 'var(--Alloy-green-500)', label: 'Achieved' },
                    { color: 'var(--Alloy-slate-400)', label: 'No Action' },
                    { color: 'var(--Alloy-blue-500)', label: 'In Progress' },
                  ]}
                />
              }
            >
              <RatioBar
                aiGradient
                height={12}
                segments={[
                  { label: 'Goal Achieved', value: 67, emphasized: true },
                  { label: 'Completed No Action', value: 22 },
                  { label: 'In Progress', value: 11 },
                ]}
              />
            </ChartCard>

            <ChartCard
              title="Current Bill Period"
              subtitle="Resets in 16 days"
              value="43%"
              valueChange={<ValueChangeLabel mode="trend" value="+204.0%" trend="up" severity="negative" />}
              valueCaption="than last month: 70,100"
              legend={
                <ChartLegend
                  items={[
                    { color: 'linear-gradient(to right, #8c4fe2 0%, #446cff 100%)', label: 'Used' },
                    { color: 'var(--color-bg-tertiary)', label: 'Remaining' },
                  ]}
                />
              }
            >
              <StripedBar value={43} max={100} height={12} />
            </ChartCard>
          </div>
        </Section>

        {/* ── Specimen / API ── */}
        <Section title="SPECIMEN" subtitle="Quick-reference table for naming variants when prompting." isMobile={isMobile}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <Row>
              <Label>{`<ChartLegend items={[{ color, label? }]} />`}</Label>
              <ChartLegend items={[{ color: 'var(--Alloy-blue-500)', label: 'Series' }]} />
            </Row>
            <Row>
              <Label>{`<ChartLegend before="Less" after="More" items={[…]} />`}</Label>
              <ChartLegend before="Less" after="More" items={AI_RAMP} />
            </Row>
            <Row>
              <Label>{`<ChartLegend swatchSize={n} items={[…]} />`}</Label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
                <ChartLegend swatchSize={8} items={[{ color: 'var(--Alloy-blue-500)', label: '8px' }]} />
                <ChartLegend swatchSize={12} items={[{ color: 'var(--Alloy-blue-500)', label: '12px' }]} />
                <ChartLegend swatchSize={16} items={[{ color: 'var(--Alloy-blue-500)', label: '16px' }]} />
                <ChartLegend swatchSize={20} items={[{ color: 'var(--Alloy-blue-500)', label: '20px' }]} />
              </div>
            </Row>
          </div>
        </Section>
      </div>
    </div>
  )
}
