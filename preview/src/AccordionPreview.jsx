/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · Accordion Preview
   Eight labeled scenarios — minimum, with icon + badge, selectable, sizes,
   nested (3 levels), single-expand group, disabled-in-group, controlled.
   ───────────────────────────────────────────────────────────────────────────── */

import { useState } from 'react'
import { Accordion, AccordionItem } from '../../src/components/Accordion'
import { Badge } from '../../src/components/Badge'
import { Tag } from '../../src/components/Tag'
import { FolderIcon }       from '../../src/components/icons/FolderIcon'
import { Settings01Icon }   from '../../src/components/icons/Settings01Icon'
import { Users03Icon }      from '../../src/components/icons/Users03Icon'
import { File04Icon }       from '../../src/components/icons/File04Icon'
import { useIsMobile } from './useIsMobile.js'

/* ── Shared layout primitives ─────────────────────────────────────────────── */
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
const note = {
  fontSize: 'var(--text-xs)',
  color: 'var(--color-content-tertiary)',
  fontFamily: 'var(--font-mono)',
  maxWidth: 540,
  marginBottom: 16,
  lineHeight: 1.55,
}
const footer = {
  padding: '40px 48px 0',
  fontSize: 'var(--text-sm)',
  color: 'var(--color-content-tertiary)',
  borderTop: '1px solid var(--color-border-opaque)',
  margin: '0 48px',
}

/* Wraps a bare AccordionItem (or group) in a card frame so the preview
   reads as a single contained widget per scenario. */
const cardFrame = {
  border: '1px solid var(--color-border-opaque)',
  borderRadius: 'var(--radius-lg)',
  backgroundColor: 'var(--color-bg-primary)',
  overflow: 'hidden',
}

/* ── Scenario 8: Controlled — external button toggles a specific item ──── */
function ControlledExample() {
  const [open, setOpen] = useState([])

  const toggleSecond = () => {
    setOpen(prev =>
      prev.includes('two') ? prev.filter(v => v !== 'two') : [...prev, 'two'],
    )
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggleSecond}
        style={{
          marginBottom: 16,
          padding: '8px 12px',
          fontFamily: 'var(--font-sans)',
          fontSize: 'var(--text-sm)',
          fontWeight: 'var(--font-weight-medium)',
          color: 'var(--color-content-inverse-primary)',
          backgroundColor: 'var(--color-bg-inverse-primary)',
          border: '0',
          borderRadius: 'var(--radius-button)',
          cursor: 'pointer',
        }}
      >
        {open.includes('two') ? 'Collapse "Section two"' : 'Expand "Section two"'}
      </button>
      <div style={cardFrame}>
        <Accordion value={open} onValueChange={setOpen}>
          <AccordionItem value="one"   label="Section one"   icon={<FolderIcon />}>Body of section one.</AccordionItem>
          <AccordionItem value="two"   label="Section two"   icon={<FolderIcon />}>Body of section two — controlled by the external button above.</AccordionItem>
          <AccordionItem value="three" label="Section three" icon={<FolderIcon />}>Body of section three.</AccordionItem>
        </Accordion>
      </div>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────────────────────────── */
export default function AccordionPreview() {
  const isMobile = useIsMobile()

  const dynHeader = { ...header, padding: isMobile ? '24px 16px 0' : '48px 48px 0' }
  const dynSection = (extra = {}) => ({
    ...section(extra),
    margin: isMobile ? '0 0 32px' : '0 48px 32px',
    padding: isMobile ? '20px' : '32px',
  })
  const dynFooter = { ...footer, padding: isMobile ? '40px 16px 0' : '40px 48px 0', margin: isMobile ? '0 0' : '0 48px' }

  return (
    <div style={wrap}>
      <div style={dynHeader}>
        <p style={label}>Data display</p>
        <h1 style={title}>Accordion</h1>
        <p style={subtitle}>
          Expandable rows with optional checkbox, icon, description, and trailing content.
          Use <code>Accordion</code> to coordinate a group with single- or multi-expand semantics,
          or <code>AccordionItem</code> standalone for an isolated disclosure.
        </p>
      </div>

      {/* ── 1. Minimum ── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>1 · Minimum</p>
        <p style={note}>
          Just a label. Chevron sits flush left after the row's standard 12 px padding —
          no reserved icon or checkbox space when neither is provided.
        </p>
        <div style={cardFrame}>
          <AccordionItem label="Frequently asked questions">
            Plain text body. Anything React can render.
          </AccordionItem>
        </div>
      </div>

      {/* ── 2. Icon + trailing Badge (count style) ── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>2 · With icon + trailing Badge</p>
        <div style={cardFrame}>
          <AccordionItem
            label="Documents"
            icon={<FolderIcon />}
            trailingSlot={<Badge>12</Badge>}
          >
            12 files in this folder.
          </AccordionItem>
        </div>
      </div>

      {/* ── 3. Selectable + icon + description + trailing Tag group ── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>3 · Selectable + icon + description + trailing Tags</p>
        <div style={cardFrame}>
          <AccordionItem
            selectable
            defaultChecked
            label="Customer profile"
            description="Personal details, contact info, and preferences"
            icon={<Users03Icon />}
            trailingSlot={
              <>
                <Tag color="green">Active</Tag>
                <Tag color="blue">Verified</Tag>
              </>
            }
          >
            Body content describing the customer profile section in detail.
          </AccordionItem>
        </div>
      </div>

      {/* ── 4. All three sizes side-by-side ── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>4 · Sizes — sm / md / lg</p>
        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr 1fr' }}>
          {['sm', 'md', 'lg'].map(s => (
            <div key={s}>
              <p style={{ ...note, marginBottom: 8 }}>{s} · {s === 'sm' ? '36px' : s === 'md' ? '48px' : '56px'}</p>
              <div style={cardFrame}>
                <AccordionItem
                  size={s}
                  label="Account settings"
                  description="Manage password, sessions, and 2FA"
                  icon={<Settings01Icon />}
                >
                  Body sized to {s}.
                </AccordionItem>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── 5. Nested (3 levels deep) ── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>5 · Nested — three levels</p>
        <p style={note}>
          Each depth adds 24 px to the header's left padding automatically. Arrow keys
          navigate within a single level, never crossing depth boundaries.
        </p>
        <div style={cardFrame}>
          <AccordionItem
            value="root"
            label="Workspace"
            icon={<FolderIcon />}
            defaultExpanded
          >
            <AccordionItem
              value="docs"
              label="Documents"
              icon={<FolderIcon />}
              defaultExpanded
            >
              <AccordionItem
                value="reports"
                label="Reports"
                icon={<FolderIcon />}
              >
                Three levels deep.
              </AccordionItem>
              <AccordionItem
                value="contracts"
                label="Contracts"
                icon={<File04Icon />}
                trailingSlot={<Badge>3</Badge>}
              >
                3 files.
              </AccordionItem>
            </AccordionItem>
            <AccordionItem
              value="settings"
              label="Settings"
              icon={<Settings01Icon />}
            >
              Workspace-level settings.
            </AccordionItem>
          </AccordionItem>
        </div>
      </div>

      {/* ── 6. Single-expand group, non-collapsible ── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>6 · Single-expand · non-collapsible</p>
        <p style={note}>
          <code>type="single"</code>, <code>collapsible={false}</code>. Exactly one item is open
          at all times — clicking the open one is a no-op.
        </p>
        <div style={cardFrame}>
          <Accordion type="single" collapsible={false} defaultValue="profile">
            <AccordionItem value="profile" label="Profile"  icon={<Users03Icon />}>Profile body.</AccordionItem>
            <AccordionItem value="billing" label="Billing"  icon={<File04Icon />}>Billing body.</AccordionItem>
            <AccordionItem value="prefs"   label="Preferences" icon={<Settings01Icon />}>Preferences body.</AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* ── 7. Disabled item inside an active group ── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>7 · Disabled item inside a group</p>
        <div style={cardFrame}>
          <Accordion>
            <AccordionItem value="a" label="Available section"        icon={<FolderIcon />}>This one expands.</AccordionItem>
            <AccordionItem value="b" label="Locked section" disabled  icon={<FolderIcon />} description="Upgrade to access">
              You won't see me — disabled items don't open.
            </AccordionItem>
            <AccordionItem value="c" label="Another available"        icon={<FolderIcon />}>This one too.</AccordionItem>
          </Accordion>
        </div>
      </div>

      {/* ── 8. Controlled ── */}
      <div style={dynSection()}>
        <p style={sectionTitle}>8 · Controlled</p>
        <p style={note}>
          The button below toggles "Section two" via the <code>value</code> /
          <code> onValueChange</code> contract on <code>Accordion</code>.
        </p>
        <ControlledExample />
      </div>

      <div style={dynFooter}>
        <strong style={{ color: 'var(--color-content-secondary)' }}>Accordion</strong>
        {' — '}Data display
      </div>
    </div>
  )
}
