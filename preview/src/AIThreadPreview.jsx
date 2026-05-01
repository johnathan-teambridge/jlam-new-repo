/* ─────────────────────────────────────────────────────────────────────────────
   Teambridge AI · Preview hub
   Parent preview page for the AI Thread family. Mirrors the ChartsPreview
   pattern: a left sub-nav lists each AI surface (Thread, Activity, Composer,
   Avatar, Loader, Core Button, Composer Actions); the right pane renders
   the selected sub-page's full preview component.

   Each sub-page keeps its own page shell (100vh wrapper, header, sections),
   so this hub is intentionally thin — it owns nothing but the sub-nav and
   the active-tab routing.
   ───────────────────────────────────────────────────────────────────────────── */

import { useState } from 'react'
import { useIsMobile } from './useIsMobile.js'

import AIThreadComponentPreview from './AIThreadComponentPreview.jsx'
import AIActivityPreview        from './AIActivityPreview.jsx'
import AIComposerPreview        from './AIComposerPreview.jsx'
import ComposerActionsPreview   from './ComposerActionsPreview.jsx'
import AIAvatarPreview          from './AIAvatarPreview.jsx'
import AILoaderPreview          from './AILoaderPreview.jsx'

/* Order matches the layered consumption: the high-level surfaces (Thread,
   Activity, Composer) come first, then the layout primitive (Composer
   Actions), then the visual atoms (Avatar, Loader) that the higher
   surfaces compose. AI Core Button is intentionally NOT here — it's a
   stand-alone trigger surface that doesn't participate in a thread, so
   it sits as a sibling entry in the main sidebar. */
const NAV = [
  { id: 'thread',           label: 'AI Thread',        component: AIThreadComponentPreview },
  { id: 'activity',         label: 'AI Activity',      component: AIActivityPreview },
  { id: 'composer',         label: 'AI Composer',      component: AIComposerPreview },
  { id: 'composer-actions', label: 'Composer Actions', component: ComposerActionsPreview },
  { id: 'avatar',           label: 'AI Avatar',        component: AIAvatarPreview },
  { id: 'loader',           label: 'AI Loader',        component: AILoaderPreview },
]

export default function AIThreadPreview() {
  const isMobile = useIsMobile()
  const [activeSection, setActiveSection] = useState('thread')

  const ActiveComponent =
    NAV.find(item => item.id === activeSection)?.component

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: isMobile ? 'column' : 'row',
        minHeight: '100vh',
      }}
    >
      {/* ── Inner sub-nav ───────────────────────────────────────────── */}
      <div
        style={{
          width: isMobile ? '100%' : 180,
          flexShrink: 0,
          padding: '24px 12px',
          borderRight: isMobile ? 'none' : '1px solid var(--color-border-opaque)',
          borderBottom: isMobile ? '1px solid var(--color-border-opaque)' : 'none',
          display: 'flex',
          flexDirection: isMobile ? 'row' : 'column',
          flexWrap: 'wrap',
          gap: 2,
          background: 'var(--color-bg-primary)',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-xs)',
            fontWeight: 'var(--font-weight-medium)',
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            color: 'var(--color-content-disabled)',
            padding: '0 8px',
            marginBottom: 8,
            display: 'block',
            width: '100%',
          }}
        >
          Teambridge AI
        </span>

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
              background:
                activeSection === item.id
                  ? 'var(--color-bg-tertiary)'
                  : 'transparent',
              fontFamily: 'var(--font-sans)',
              fontSize: 'var(--text-sm)',
              fontWeight:
                activeSection === item.id
                  ? 'var(--font-weight-semibold)'
                  : 'var(--font-weight-medium)',
              color:
                activeSection === item.id
                  ? 'var(--color-content-primary)'
                  : 'var(--color-content-tertiary)',
              textAlign: 'left',
              cursor: 'pointer',
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* ── Active sub-page ─────────────────────────────────────────────
         The right pane is a plain scrolling region with no padding of its
         own — each sub-page brings its own 100vh wrapper, header, and
         sections. */}
      <div
        style={{
          flex: 1,
          minWidth: 0,
          overflowY: 'auto',
        }}
      >
        {ActiveComponent && <ActiveComponent />}
      </div>
    </div>
  )
}
