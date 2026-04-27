/* ─────────────────────────────────────────────────────────────────────────────
   Teambridge AI · AIAvatar Preview
   ───────────────────────────────────────────────────────────────────────────── */

import { AIAvatar, AILabel, AIAssistantMessage, AIThread } from '../../src'
import { useIsMobile } from './useIsMobile.js'

/* ── Shared layout primitives — match neighbouring previews ──────────────── */
const wrap = {
  minHeight: '100vh',
  backgroundColor: 'var(--color-bg-secondary)',
  fontFamily: 'var(--font-sans)',
  paddingBottom: '80px',
}
const header = { padding: '48px 48px 0', marginBottom: '40px' }
const label = {
  fontSize: 'var(--text-xs)',
  fontWeight: 'var(--font-weight-semibold)',
  letterSpacing: 'var(--tracking-wider)',
  textTransform: 'uppercase',
  color: 'var(--color-content-tertiary)',
  marginBottom: '8px',
}
const title = {
  fontSize: 'var(--text-3xl)',
  fontWeight: 'var(--font-weight-bold)',
  color: 'var(--color-content-primary)',
  margin: '0 0 8px',
}
const subtitle = {
  fontSize: 'var(--text-base)',
  color: 'var(--color-content-secondary)',
  margin: 0,
}
const section = (extra = {}) => ({
  margin: '0 48px 32px',
  backgroundColor: 'var(--color-bg-primary)',
  borderRadius: 'var(--radius-xl)',
  padding: '32px',
  border: '1px solid var(--color-border-opaque)',
  ...extra,
})
const sectionTitle = {
  fontSize: 'var(--text-xs)',
  fontWeight: 'var(--font-weight-semibold)',
  letterSpacing: 'var(--tracking-wider)',
  textTransform: 'uppercase',
  color: 'var(--color-content-tertiary)',
  marginBottom: '24px',
}
const noteText = {
  fontSize: 'var(--text-xs)',
  color: 'var(--color-content-tertiary)',
  maxWidth: 520,
  lineHeight: 1.45,
  fontFamily: 'var(--font-mono)',
  marginBottom: 20,
}
const cellLabel = {
  fontSize: 'var(--text-xs)',
  color: 'var(--color-content-secondary)',
  fontFamily: 'var(--font-mono)',
}
const footer = {
  padding: '40px 48px 0',
  fontSize: 'var(--text-sm)',
  color: 'var(--color-content-tertiary)',
  borderTop: '1px solid var(--color-border-opaque)',
  margin: '0 48px',
}

const SIZES = [
  { size: 'xs', label: 'xs · 14 px', note: 'Tight inline contexts; densest UIs.' },
  { size: 'sm', label: 'sm · 18 px', note: 'Default — matches the AILabel avatar slot.' },
  { size: 'md', label: 'md · 24 px', note: 'Header / standalone surfaces.' },
  { size: 'lg', label: 'lg · 32 px', note: 'Prominent placement (cards, callouts).' },
]

/* ── Page ─────────────────────────────────────────────────────────────── */
export default function AIAvatarPreview() {
  const isMobile = useIsMobile()
  const dynHeader = { ...header, padding: isMobile ? '24px 16px 0' : '48px 48px 0' }
  const dynSection = (extra = {}) => ({
    ...section(extra),
    margin: isMobile ? '0 0 32px' : '0 48px 32px',
    padding: isMobile ? '20px' : '32px',
  })
  const dynFooter = {
    ...footer,
    padding: isMobile ? '40px 16px 0' : '40px 48px 0',
    margin: isMobile ? '0 0' : '0 48px',
  }

  return (
    <div style={wrap}>
      <div style={dynHeader}>
        <p style={label}>Teambridge AI</p>
        <h1 style={title}>AI Avatar</h1>
        <p style={subtitle}>
          Compact circular brand mark for AI surfaces — Teambridge AI gradient on a
          disc with the AI star on top. Used in the avatar slot of <code>&lt;AILabel&gt;</code>,
          beside model names in headers, or anywhere a small "this is AI" cue is needed.
        </p>
      </div>

      {/* ── Sizes ─────────────────────────────────────────────────── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>Sizes</p>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 32, flexWrap: 'wrap' }}>
          {SIZES.map(({ size, label: l, note }) => (
            <div key={size} style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10, minWidth: 120 }}>
              <div style={{
                width: 56, height: 56,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: 'var(--radius-lg)',
                backgroundColor: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border-opaque)',
              }}>
                <AIAvatar size={size} />
              </div>
              <span style={{ ...cellLabel, color: 'var(--color-content-primary)', fontWeight: 'var(--font-weight-semibold)' }}>{l}</span>
              <span style={{ ...cellLabel, color: 'var(--color-content-tertiary)', maxWidth: 200, lineHeight: 1.4 }}>{note}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Inside AILabel ────────────────────────────────────────── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>In AILabel · message header</p>
        <p style={noteText}>
          The <code>avatar</code> slot of <code>&lt;AILabel&gt;</code> takes any node;
          dropping <code>&lt;AIAvatar /&gt;</code> in is the canonical Teambridge usage.
        </p>
        <AIThread density="compact" padding="sm">
          <AIAssistantMessage label={<AILabel align="ai" avatar={<AIAvatar />}>Teambridge AI</AILabel>}>
            Hi — I can help you build or edit a workflow. What do you want to automate today?
          </AIAssistantMessage>
        </AIThread>
      </div>

      {/* ── Inline with text ──────────────────────────────────────── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>Inline with text</p>
        <p style={noteText}>
          Avatars are inline-flex, so they sit on the same baseline as adjacent text
          and inherit the surrounding typography's line height.
        </p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-sm)', color: 'var(--color-content-secondary)' }}>
            <AIAvatar size="xs" />
            <span>14 px next to body text</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 'var(--text-base)', color: 'var(--color-content-primary)' }}>
            <AIAvatar size="sm" />
            <span>Teambridge AI</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 'var(--text-lg)', fontWeight: 'var(--font-weight-medium)', color: 'var(--color-content-primary)' }}>
            <AIAvatar size="md" />
            <span>Working with Teambridge AI</span>
          </div>
        </div>
      </div>

      <div style={dynFooter}>
        <strong style={{ color: 'var(--color-content-secondary)' }}>AIAvatar</strong>
        {' — '}Teambridge AI
      </div>
    </div>
  )
}
