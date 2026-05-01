/* ─────────────────────────────────────────────────────────────────────────────
   Teambridge AI · AIActivityTrail + AIMessageActions Preview
   ───────────────────────────────────────────────────────────────────────────── */

import { useEffect, useRef, useState } from 'react'
import {
  AIThread,
  AIInboundMessage,
  AIOutboundMessage,
  AIActivityTrail,
  AIActivityStep,
  AIMessageActions,
  Button,
} from '../../src'
import { Copy01Icon }       from '../../src/components/icons/Copy01Icon.tsx'
import { ThumbsUpIcon }     from '../../src/components/icons/ThumbsUpIcon.tsx'
import { ThumbsDownIcon }   from '../../src/components/icons/ThumbsDownIcon.tsx'
import { RefreshCw04Icon }  from '../../src/components/icons/RefreshCw04Icon.tsx'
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

/* ── Done trail — collapsed by default ─────────────────────────────── */
function DoneTrail() {
  return (
    <AIInboundMessage
      activity={
        /* `defaultExpanded` so the demo shows the auto-collapsed pills
           beneath each step without requiring the viewer to click first. */
        <AIActivityTrail state="done" duration="4s" defaultExpanded>
          <AIActivityStep
            type="thinking"
            status="done"
            subActivities={[
              'Identifying tables to query',
              'Selecting workflows + audit_log',
              'Estimating result size: ~12 rows',
            ]}
          >
            Considering whether to query the workflows table or the audit log
          </AIActivityStep>
          <AIActivityStep
            type="search"
            status="done"
            detail="12 results"
            subActivities={[
              'SELECT id, name, last_run FROM workflows',
              'WHERE tags @> {billing}',
              'Returned 12 rows in 84 ms',
            ]}
          >
            Searched workflows
          </AIActivityStep>
          <AIActivityStep
            type="file"
            status="done"
            subActivities={[
              'Opened src/services/billing.ts',
              'Found 4 exported functions',
              'Following imports to src/lib/stripe.ts',
            ]}
          >
            Read <code>src/services/billing.ts</code>
          </AIActivityStep>
          <AIActivityStep type="content" status="done">
            Drafted response
          </AIActivityStep>
        </AIActivityTrail>
      }
    >
      I found 4 workflows that touched billing in Q4. Three of them call out
      to the same upstream service; the fourth is an isolated batch job.
    </AIInboundMessage>
  )
}

/* ── Live trail — auto-expanded, current step animating ─────────────
   The active step exposes its sub-activity log lines so the typewriter
   reveal is visible end-to-end. */
function LiveTrail() {
  return (
    <AIInboundMessage
      activity={
        <AIActivityTrail state="live">
          <AIActivityStep type="thinking" status="done">
            Planning the query
          </AIActivityStep>
          <AIActivityStep
            type="search"
            status="active"
            subActivities={[
              'SELECT id, name, last_run FROM workflows',
              'WHERE tags @> {billing}',
              'Returned 12 rows in 84 ms',
            ]}
          >
            Searching workflows
          </AIActivityStep>
          <AIActivityStep type="file" status="pending">
            Read source files
          </AIActivityStep>
          <AIActivityStep type="content" status="pending">
            Generate response
          </AIActivityStep>
        </AIActivityTrail>
      }
    />
  )
}

/* ── Error trail — auto-expanded so the failure is visible ────────── */
function ErrorTrail() {
  return (
    <AIInboundMessage
      activity={
        <AIActivityTrail state="error">
          <AIActivityStep
            type="thinking"
            status="done"
            subActivities={[
              'Identifying tables to query',
              'Selecting workflows + audit_log',
            ]}
          >
            Planning the query
          </AIActivityStep>
          <AIActivityStep
            type="search"
            status="error"
            detail="permission denied"
            subActivities={[
              'Calling billing-service /search',
              'HTTP 403 — service account missing role',
            ]}
          >
            Searched billing service
          </AIActivityStep>
          <AIActivityStep type="content" status="pending">
            Generate response
          </AIActivityStep>
        </AIActivityTrail>
      }
    />
  )
}

/* ── Live → done → reset, on a 6s loop ──────────────────────────────
   Each step accumulates sub-activity log lines while it's active, so the
   typewriter motion on AIActivityStep.subActivities is visible end-to-end. */
function InteractiveLoop() {
  const baseSteps = [
    { type: 'thinking', status: 'pending', label: 'Planning the query',
      subActivitySource: [
        'Identifying tables to query',
        'Selecting workflows + audit_log',
        'Estimating result size: ~12 rows',
      ] },
    { type: 'search',   status: 'pending', label: 'Searching workflows', detail: '12 results',
      subActivitySource: [
        'SELECT id, name, last_run FROM workflows',
        'WHERE tags @> {billing}',
        'Returned 12 rows in 84 ms',
      ] },
    { type: 'file',     status: 'pending', label: 'Reading src/services/billing.ts',
      subActivitySource: [
        'Opened src/services/billing.ts',
        'Found 4 exported functions',
        'Following imports to src/lib/stripe.ts',
      ] },
    { type: 'content',  status: 'pending', label: 'Drafting response',
      subActivitySource: [
        'Outlining the summary',
        'Writing 3 supporting bullets',
      ] },
  ]

  // Independent state for each step's accumulating sub-activity list.
  const [steps, setSteps] = useState(() =>
    baseSteps.map(s => ({ ...s, subActivities: [] }))
  )
  const [trailState, setTrailState] = useState('live')
  const tickRef    = useRef(0)
  const subTickRef = useRef(0)

  useEffect(() => {
    let cancelled = false
    let stepTimer
    let subTimer

    const reset = () => {
      tickRef.current = 0
      subTickRef.current = 0
      setSteps(baseSteps.map(s => ({ ...s, subActivities: [] })))
      setTrailState('live')
    }

    const pumpSubActivity = () => {
      if (cancelled) return
      // Find current active step index
      const activeIdx = tickRef.current - 1
      if (activeIdx >= 0 && activeIdx < baseSteps.length) {
        const source = baseSteps[activeIdx].subActivitySource ?? []
        const next   = subTickRef.current
        if (next < source.length) {
          setSteps(prev => prev.map((s, idx) =>
            idx === activeIdx
              ? { ...s, subActivities: [...s.subActivities, source[next]] }
              : s,
          ))
          subTickRef.current += 1
        }
      }
      subTimer = window.setTimeout(pumpSubActivity, 600)
    }

    const advanceStep = () => {
      if (cancelled) return
      tickRef.current    = (tickRef.current + 1) % (baseSteps.length + 2)
      subTickRef.current = 0
      const i = tickRef.current

      if (i === 0) {
        reset()
      } else if (i <= baseSteps.length) {
        // Activate step i-1, mark prior as done. Reset sub-activities on
        // entry so each pass animates its lines fresh.
        setSteps(prev =>
          prev.map((s, idx) => ({
            ...s,
            status:
              idx <  i - 1 ? 'done'    :
              idx === i - 1 ? 'active' :
              'pending',
            subActivities: idx === i - 1 ? [] : s.subActivities,
          })),
        )
        setTrailState('live')
      } else {
        // All done — animations stop, sub-activities stay visible.
        setSteps(prev => prev.map(s => ({ ...s, status: 'done' })))
        setTrailState('done')
      }

      stepTimer = window.setTimeout(advanceStep, 2400)
    }

    stepTimer = window.setTimeout(advanceStep, 1400)
    subTimer  = window.setTimeout(pumpSubActivity, 600)
    return () => {
      cancelled = true
      window.clearTimeout(stepTimer)
      window.clearTimeout(subTimer)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <AIInboundMessage
      activity={
        <AIActivityTrail
          state={trailState}
          duration={trailState === 'done' ? '8.4s' : undefined}
        >
          {steps.map((s, idx) => (
            <AIActivityStep
              key={idx}
              type={s.type}
              status={s.status}
              detail={s.detail}
              subActivities={s.subActivities}
            >
              {s.label}
            </AIActivityStep>
          ))}
        </AIActivityTrail>
      }
    >
      {trailState === 'done'
        ? 'Found 4 billing-touching workflows. Want me to summarize each?'
        : null}
    </AIInboundMessage>
  )
}

/* ── Action group buttons — shared 24px (xs) cluster ──────────────────────
   Canonical action set beneath an AI response: copy, thumbs up, thumbs
   down, rerun. Buttons render at xs (24px square) so the row stays light
   beneath the message. The trailing <AITimestamp inline /> sits after the
   buttons in flow, separated by the cluster's natural inline gap.          */
function ActionButtons() {
  return (
    <>
      <Button variant="ghost" size="xs" iconOnly aria-label="Copy">
        <Copy01Icon size={12} />
      </Button>
      <Button variant="ghost" size="xs" iconOnly aria-label="Thumbs up">
        <ThumbsUpIcon size={12} />
      </Button>
      <Button variant="ghost" size="xs" iconOnly aria-label="Thumbs down">
        <ThumbsDownIcon size={12} />
      </Button>
      <Button variant="ghost" size="xs" iconOnly aria-label="Rerun">
        <RefreshCw04Icon size={12} />
      </Button>
    </>
  )
}

/* ── Action groups — visibility variants ──────────────────────────── */
function ActionsAlways() {
  return (
    <AIInboundMessage
      actions={
        <AIMessageActions visibility="always" time="9:41 AM">
          <ActionButtons />
        </AIMessageActions>
      }
    >
      Sure — I can help draft that. Here's a starting point.
    </AIInboundMessage>
  )
}

function ActionsHover() {
  return (
    <AIInboundMessage
      actions={
        <AIMessageActions visibility="hover" time="9:42 AM">
          <ActionButtons />
        </AIMessageActions>
      }
    >
      Hover me — actions appear below.
    </AIInboundMessage>
  )
}

/* ── Page ────────────────────────────────────────────────────────────── */
export default function AIActivityPreview() {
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
        <h1 style={title}>AI Activity & Actions</h1>
        <p style={subtitle}>
          The thread is a parent <code>&lt;AIThread&gt;</code> with
          <code>&lt;AIInboundMessage&gt;</code> (avatar header, activity
          trail, body, baked-in loader, action group) and
          <code>&lt;AIOutboundMessage&gt;</code> (right-aligned label +
          inline timestamp + bubble) as direct children.
        </p>
      </div>

      <div style={dynSection()}>
        <p style={sectionTitle}>Live → done — automatic loop</p>
        <p style={noteText}>
          Loops every 1.4s through pending → active → done states, then
          marks the trail as completed (and collapses) before resetting.
          Watch the active step's icon pulse while the trail is live; once
          the trail completes, animations stop and the summary collapses to
          a single line.
        </p>
        <div style={{ display: 'flex' }}>
          <AIThread density="comfortable">
            <AIOutboundMessage label="You" time="9:40 AM">
              Find all workflows that touched billing in Q4.
            </AIOutboundMessage>
            <InteractiveLoop />
          </AIThread>
        </div>
      </div>

      <div style={dynSection()}>
        <p style={sectionTitle}>States — done, live, error</p>
        <p style={noteText}>
          Done is collapsed by default and shows a "Thought for 4s" summary.
          Live is expanded; the active step pulses. Error is expanded so
          the failure stays visible — try clicking the headers to toggle.
        </p>
        <div style={{ display: 'flex' }}>
          <AIThread density="comfortable">
            <DoneTrail />
            <LiveTrail />
            <ErrorTrail />
          </AIThread>
        </div>
      </div>

      <div style={dynSection()}>
        <p style={sectionTitle}>Step types — icon defaults</p>
        <p style={noteText}>
          Each <code>type</code> ships with a default Alloy icon. Override
          per row with <code>icon=&#123;...&#125;</code> when you need a
          tool-specific glyph.
        </p>
        <div style={{ display: 'flex' }}>
          <AIThread density="compact" padding="sm">
            <AIInboundMessage
              avatar={false}
              label={null}
              activity={
                <AIActivityTrail state="done" duration="2s" defaultExpanded>
                  <AIActivityStep type="thinking" status="done">
                    Reasoning step (uses MessageDotsSquare)
                  </AIActivityStep>
                  <AIActivityStep type="search" status="done" detail="142 hits">
                    Search step (SearchMd)
                  </AIActivityStep>
                  <AIActivityStep type="file" status="done">
                    File read step (File04)
                  </AIActivityStep>
                  <AIActivityStep type="web" status="done" detail="200 OK">
                    Web fetch step (Globe01)
                  </AIActivityStep>
                  <AIActivityStep type="code" status="done">
                    Code execution step (Code02)
                  </AIActivityStep>
                  <AIActivityStep type="tool" status="done">
                    Generic tool step (Tool01)
                  </AIActivityStep>
                  <AIActivityStep type="content" status="done">
                    Content step (Check)
                  </AIActivityStep>
                </AIActivityTrail>
              }
            />
          </AIThread>
        </div>
      </div>

      <div style={dynSection()}>
        <p style={sectionTitle}>Inbound message — baked-in "thinking" loader</p>
        <p style={noteText}>
          Pass <code>loading</code> on <code>&lt;AIInboundMessage&gt;</code>
          to render an inline <code>&lt;AILoader&gt;</code> in place of the
          body — the canonical "we're working on it" state before streaming
          starts. <code>loaderLabel</code> overrides the default "Thinking…"
          text.
        </p>
        <div style={{ display: 'flex' }}>
          <AIThread density="comfortable">
            <AIOutboundMessage label="You" time="9:43 AM">
              Summarize last quarter's release notes.
            </AIOutboundMessage>
            <AIInboundMessage loading />
          </AIThread>
        </div>
      </div>

      <div style={dynSection()}>
        <p style={sectionTitle}>Action group — visibility variants</p>
        <p style={noteText}>
          <code>visibility="always"</code> — buttons stay visible. Right for
          canonical controls.<br />
          <code>visibility="hover"</code> — buttons fade in when the parent
          message is hovered. Right when the chrome would otherwise crowd
          the thread.
        </p>
        <div style={{ display: 'flex' }}>
          <AIThread density="comfortable">
            <ActionsAlways />
            <ActionsHover />
          </AIThread>
        </div>
      </div>

      <div style={dynFooter}>
        <strong style={{ color: 'var(--color-content-secondary)' }}>
          AIActivityTrail · AIMessageActions
        </strong>
        {' — '}Teambridge AI
      </div>
    </div>
  )
}
