/* ─────────────────────────────────────────────────────────────────────────────
   Teambridge AI · AIComposer Preview
   ───────────────────────────────────────────────────────────────────────────── */

import { useState } from 'react'
import {
  AIComposer,
  AIComposerInput,
  ComposerActions,
  ComposerSendButton,
  ComposerAttachment,
  ComposerVoiceButton,
  AILoader,
} from '../../src'
import { useIsMobile } from './useIsMobile.js'

/* ── Shared layout primitives ────────────────────────────────────────────── */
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
  maxWidth: 480,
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

/* ── Fake thread — for the "with thread" variant ─────────────────────────
   Not a shipped primitive. Kept inline here so the preview can be viewed
   without pulling in whatever thread component eventually lands. Mirrors
   the bubble styles from Automation_2.0's builder panel in miniature.     */
const threadStyles = {
  scroller: {
    flex: '1 1 0',
    minHeight: 0,
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: 24,
    padding: 'var(--space-3)',
  },
  aiBlock: {
    alignSelf: 'flex-start',
    maxWidth: '88%',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--line-height-loose)',
    color: 'var(--color-content-primary)',
  },
  userBubble: {
    alignSelf: 'flex-end',
    maxWidth: '88%',
    padding: 'var(--space-2) var(--space-3)',
    borderRadius: 'var(--radius-lg)',
    background: 'var(--color-bg-secondary)',
    color: 'var(--color-content-primary)',
    border: '1px solid var(--color-border-opaque)',
    fontSize: 'var(--text-sm)',
    lineHeight: 'var(--line-height-loose)',
  },
}

function FakeThread({ aiTyping }) {
  return (
    <div style={threadStyles.scroller}>
      <div style={threadStyles.aiBlock}>
        Hi — I can help you build or edit a workflow. What do you want to
        automate today?
      </div>
      <div style={threadStyles.userBubble}>
        Summarize this thread for me.
      </div>
      <div style={threadStyles.aiBlock}>
        Sure. Here's a three-bullet summary of what you've discussed so
        far, including the key decisions and any open questions.
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <AILoader
          variant="gradient-fill"
          size={24}
          state={aiTyping ? 'loading' : 'ready'}
        />
      </div>
    </div>
  )
}

/* ── Interactive — full shell with thread ────────────────────────────── */
function InteractiveFullComposer() {
  const [text, setText]         = useState('')
  const [attach, setAttach]     = useState('idle')
  const [voice, setVoice]       = useState('idle')
  const [streaming, setStreaming] = useState(false)

  const sendState =
    streaming ? 'streaming' :
    text.trim().length === 0 ? 'hidden' :
    'ready'

  const handleSubmit = () => {
    if (!text.trim()) return
    setStreaming(true)
    setText('')
    setTimeout(() => setStreaming(false), 1800)
  }

  return (
    <div style={{ height: 480, display: 'flex' }}>
      <AIComposer>
        <FakeThread aiTyping={streaming} />
        <AIComposerInput
          value={text}
          onChange={setText}
          onSubmit={handleSubmit}
          placeholder="Ask AI anything…"
        >
          <ComposerActions size="md">
            <ComposerAttachment state={attach} />
            <ComposerVoiceButton
              state={voice}
              onClick={() =>
                setVoice(voice === 'recording' ? 'idle' : 'recording')
              }
            />
            <ComposerSendButton
              state={sendState}
              onClick={handleSubmit}
            />
          </ComposerActions>
        </AIComposerInput>
      </AIComposer>
    </div>
  )
}

/* ── Interactive — input-only (popover-style, no thread) ─────────────── */
function InteractiveInputOnly() {
  const [text, setText] = useState('')
  return (
    <div style={{ maxWidth: 460 }}>
      <AIComposer>
        <AIComposerInput
          value={text}
          onChange={setText}
          onSubmit={() => setText('')}
          placeholder="Tell AI what you want to build…"
          maxRows={4}
        >
          <ComposerActions size="md">
            <ComposerVoiceButton state="idle" />
            <ComposerSendButton
              state={text.trim().length === 0 ? 'hidden' : 'ready'}
            />
          </ComposerActions>
        </AIComposerInput>
      </AIComposer>
    </div>
  )
}

/* ── Bare textarea — no actions slot ─────────────────────────────────── */
function BareTextarea() {
  const [text, setText] = useState('')
  return (
    <div style={{ maxWidth: 460 }}>
      <AIComposer>
        <AIComposerInput
          value={text}
          onChange={setText}
          placeholder="Draft a reply…"
        />
      </AIComposer>
    </div>
  )
}

/* ── Disabled ────────────────────────────────────────────────────────── */
function DisabledComposer() {
  return (
    <div style={{ maxWidth: 460 }}>
      <AIComposer>
        <AIComposerInput
          value=""
          onChange={() => {}}
          disabled
          placeholder="Rate-limited — try again in a moment"
        >
          <ComposerActions size="md" disabled>
            <ComposerAttachment state="disabled" disabledReason="Rate limit reached" />
            <ComposerVoiceButton state="disabled" disabledReason="Rate limit reached" />
            <ComposerSendButton state="disabled-invalid" invalidReason="Rate limit reached" />
          </ComposerActions>
        </AIComposerInput>
      </AIComposer>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────────────────────── */
export default function AIComposerPreview() {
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
        <h1 style={title}>AI Composer</h1>
        <p style={subtitle}>
          The outer shell and recessed input card that host the composer actions.
          <code>&lt;AIComposer&gt;</code> owns the card chrome; <code>&lt;AIComposerInput&gt;</code>
          owns the textarea and the AI focus-ring treatment, and slots in any
          children — typically a <code>&lt;ComposerActions&gt;</code> row.
        </p>
      </div>

      {/* ── Full shell ───────────────────────────────────────────────── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>Full shell — with thread above input</p>
        <p style={noteText}>
          Type to enable send. Submit kicks off a fake 1.8s stream during which
          the send icon morphs to stop. The fake thread is local to the preview;
          real consumers drop their own message list here.
        </p>
        <InteractiveFullComposer />
      </div>

      {/* ── Input-only ──────────────────────────────────────────────── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>Input-only — no thread (popover / node variant)</p>
        <p style={noteText}>
          Same shell, no thread content. Ideal for the canvas-node popover or
          any single-state prompt surface. <code>maxRows</code> here is 4
          instead of the default 5.
        </p>
        <InteractiveInputOnly />
      </div>

      {/* ── Bare textarea ───────────────────────────────────────────── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>Bare textarea — no actions slot</p>
        <p style={noteText}>
          Omitting children renders a headless text-entry card with the AI
          focus ring. Useful when a surface needs the composer's visual
          treatment without the three-button row.
        </p>
        <BareTextarea />
      </div>

      {/* ── Disabled ────────────────────────────────────────────────── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>Disabled state</p>
        <p style={noteText}>
          Composer-wide lockout (rate limit, offline). Propagate{' '}
          <code>disabled</code> to the textarea and{' '}
          <code>disabled</code> on <code>ComposerActions</code> so the whole
          row goes quiet together.
        </p>
        <DisabledComposer />
      </div>

      <div style={dynFooter}>
        <strong style={{ color: 'var(--color-content-secondary)' }}>AIComposer</strong>
        {' — '}Teambridge AI
      </div>
    </div>
  )
}
