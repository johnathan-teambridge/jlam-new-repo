/* ─────────────────────────────────────────────────────────────────────────────
   Teambridge AI · AIThread Preview
   ───────────────────────────────────────────────────────────────────────────── */

import { useEffect, useRef, useState } from 'react'
import {
  AIThread,
  AIAssistantMessage,
  AIUserMessage,
  AILabel,
  AITimestamp,
  AIAvatar,
  AIComposer,
  AIComposerInput,
  AILoader,
  ComposerActions,
  ComposerAttachment,
  ComposerVoiceButton,
  ComposerSendButton,
} from '../../src'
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
const footer = {
  padding: '40px 48px 0',
  fontSize: 'var(--text-sm)',
  color: 'var(--color-content-tertiary)',
  borderTop: '1px solid var(--color-border-opaque)',
  margin: '0 48px',
}

/* ── Static gallery — every primitive at rest ─────────────────────────── */
function StaticGallery() {
  const t = Date.now()
  return (
    <div style={{ height: 360, display: 'flex' }}>
      <AIThread>
        <AIAssistantMessage
          label={<AILabel align="ai" avatar={<AIAvatar />}>Teambridge AI</AILabel>}
          time={t - 1000 * 60 * 4}
        >
          Hi! I'm your workflow assistant. I'll help you build and track changes
          to this workflow. Start by adding a trigger to kick things off — or
          ask me anything.
        </AIAssistantMessage>

        <AIUserMessage label="You" time={t - 1000 * 60 * 3}>
          Add a trigger that fires when a new ticket is created.
        </AIUserMessage>

        <AIAssistantMessage time={t - 1000 * 60 * 2}>
          Trigger added. What should happen next?
        </AIAssistantMessage>

        <AIUserMessage label="You" time={t}>
          Route to a specialist if priority is high.
        </AIUserMessage>
      </AIThread>
    </div>
  )
}

/* ── Compact density — for popover / side-panel surfaces ──────────────── */
function CompactVariant() {
  return (
    <div style={{ height: 220, display: 'flex', maxWidth: 460 }}>
      <AIThread density="compact" padding="sm">
        <AIAssistantMessage>What can I generate for you?</AIAssistantMessage>
        <AIUserMessage>A monthly KPI summary email.</AIUserMessage>
        <AIAssistantMessage>
          Sure — should it pull from the last calendar month or the last 30 days?
        </AIAssistantMessage>
        <AIUserMessage>Last 30 days.</AIUserMessage>
        <AIAssistantMessage>Got it. Drafting now.</AIAssistantMessage>
        <AILoader variant="gradient-fill" size={20} state="loading" />
      </AIThread>
    </div>
  )
}

/* ── Full builder-panel composition (interactive) ─────────────────────── */
function FullComposition() {
  const [entries, setEntries] = useState([
    {
      id: 'seed',
      kind: 'ai',
      content:
        "Hi! I'm your workflow assistant. Tell me what you want to automate — I'll draft the steps.",
      time: Date.now() - 1000 * 60,
    },
  ])
  const [text, setText] = useState('')
  const [streaming, setStreaming] = useState(false)
  const idRef = useRef(0)

  // Mock AI reply — fires 700ms after a user message.
  useEffect(() => {
    if (!streaming) return
    const id = window.setTimeout(() => {
      setEntries(prev => [
        ...prev,
        {
          id: `ai-${++idRef.current}`,
          kind: 'ai',
          content:
            "Got it. I'd start with a trigger, then a condition on priority, then a routing action. Sound right?",
          time: Date.now(),
        },
      ])
      setStreaming(false)
    }, 700)
    return () => window.clearTimeout(id)
  }, [streaming])

  const handleSend = () => {
    const trimmed = text.trim()
    if (!trimmed || streaming) return
    setEntries(prev => [
      ...prev,
      { id: `u-${++idRef.current}`, kind: 'user', content: trimmed, time: Date.now() },
    ])
    setText('')
    setStreaming(true)
  }

  const sendState =
    streaming ? 'streaming' :
    text.trim().length === 0 ? 'hidden' :
    'ready'

  return (
    <div style={{ height: 520, display: 'flex' }}>
      <AIComposer>
        <AIThread>
          {entries.map(e =>
            e.kind === 'ai' ? (
              <AIAssistantMessage
                key={e.id}
                label={<AILabel align="ai" avatar={<AIAvatar />}>Teambridge AI</AILabel>}
                time={e.time}
              >
                {e.content}
              </AIAssistantMessage>
            ) : (
              <AIUserMessage key={e.id} label="You" time={e.time}>
                {e.content}
              </AIUserMessage>
            ),
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <AILoader
              variant="gradient-fill"
              size={24}
              state={streaming ? 'loading' : 'ready'}
            />
          </div>
        </AIThread>

        <AIComposerInput
          value={text}
          onChange={setText}
          onSubmit={handleSend}
          placeholder="Ask AI anything…"
        >
          <ComposerActions size="md">
            <ComposerAttachment  state="idle" />
            <ComposerVoiceButton state="idle" />
            <ComposerSendButton  state={sendState} onClick={handleSend} />
          </ComposerActions>
        </AIComposerInput>
      </AIComposer>
    </div>
  )
}

/* ── Helpers shown standalone ─────────────────────────────────────────── */
function HelperGallery() {
  const t = Date.now()
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
      <div>
        <p style={{ ...noteText, marginBottom: 12 }}>{`<AILabel align="ai" avatar={<AIAvatar />}>`}</p>
        <AILabel align="ai" avatar={<AIAvatar />}>Teambridge AI</AILabel>
      </div>
      <div>
        <p style={{ ...noteText, marginBottom: 12 }}>{`<AILabel align="user">`}</p>
        <AILabel align="user">You</AILabel>
      </div>
      <div>
        <p style={{ ...noteText, marginBottom: 12 }}>{`<AITimestamp align="ai" value={Date.now()} />`}</p>
        <div style={{ position: 'relative', minHeight: 24 }}>
          {/* AITimestamp is normally hover-revealed inside a message; render
              it standalone here by forcing visibility for documentation. */}
          <AITimestamp
            align="ai"
            value={t}
            style={{ opacity: 1, transform: 'none', position: 'static' }}
          />
        </div>
      </div>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────────────────────── */
export default function AIThreadComponentPreview() {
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
        <h1 style={title}>AI Thread</h1>
        <p style={subtitle}>
          The scrollable conversation surface and the two message primitives
          that live inside it. <code>&lt;AIAssistantMessage&gt;</code> is
          left-aligned plain prose; <code>&lt;AIUserMessage&gt;</code> is a
          right-aligned pill bubble. <code>&lt;AILabel&gt;</code> and
          <code>&nbsp;&lt;AITimestamp&gt;</code> are tiny helpers exposed in case
          you want more control than the prop shorthands give you. Hover any
          message to reveal its time.
        </p>
      </div>

      <div style={dynSection()}>
        <p style={sectionTitle}>Static gallery — both message types</p>
        <p style={noteText}>
          Hover a message to reveal its timestamp. Note the slide-in animation
          on the most recent user message; reduced-motion users get a plain fade.
        </p>
        <StaticGallery />
      </div>

      <div style={dynSection()}>
        <p style={sectionTitle}>Full composition — AIThread inside AIComposer</p>
        <p style={noteText}>
          Type and send. The thread auto-scrolls to follow new content but
          only when you're already near the bottom — scroll up and new
          messages won't yank the viewport. Mock AI replies after 700ms.
        </p>
        <FullComposition />
      </div>

      <div style={dynSection()}>
        <p style={sectionTitle}>Compact density — popover / side panel</p>
        <p style={noteText}>
          <code>density="compact"</code> halves the gap between messages.
          Useful for the canvas-node popover or any inline AI surface where
          the timestamp isn't shown.
        </p>
        <CompactVariant />
      </div>

      <div style={dynSection()}>
        <p style={sectionTitle}>Helpers — AILabel &amp; AITimestamp</p>
        <p style={noteText}>
          You normally pass strings or epoch-ms numbers to the message
          components and never see these directly. They're exported so you
          can compose richer headers (multiple labels, custom avatars) or
          render time outside a message context.
        </p>
        <HelperGallery />
      </div>

      <div style={dynFooter}>
        <strong style={{ color: 'var(--color-content-secondary)' }}>AIThread</strong>
        {' — '}Teambridge AI
      </div>
    </div>
  )
}
