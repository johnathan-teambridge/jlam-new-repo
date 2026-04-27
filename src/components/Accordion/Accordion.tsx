/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · Accordion
   Two flat exports from one file: <Accordion> (optional group root) and
   <AccordionItem> (the expandable row).

   AccordionItem works standalone — managing its own uncontrolled state — or
   inside an Accordion group. When grouped, the group's context owns
   expansion state; the item's own `expanded` / `defaultExpanded` props are
   ignored (onExpandedChange still fires so consumers can observe).

   Items track depth via a dedicated context so nested items can be placed
   inside another item's `children` and pick up the correct indentation
   without the consumer ever passing a depth prop.
   ───────────────────────────────────────────────────────────────────────────── */

import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import type {
  ComponentPropsWithoutRef,
  KeyboardEvent,
  ReactNode,
} from 'react';
import { clsx } from 'clsx';
import styles from './Accordion.module.css';
import { ChevronRightIcon } from '../icons/ChevronRightIcon';
import { Checkbox } from '../Checkbox';

// ── Types ────────────────────────────────────────────────────────────────────

export type AccordionType = 'single' | 'multiple';
export type AccordionSize = 'sm' | 'md' | 'lg';

export interface AccordionProps extends Omit<ComponentPropsWithoutRef<'div'>, 'onChange'> {
  /** @default 'multiple' */
  type?: AccordionType;
  /** Only meaningful when `type='single'`. @default true */
  collapsible?: boolean;
  /** Controlled. String for `single`, array for `multiple`. */
  value?: string | string[];
  /** Uncontrolled initial state. */
  defaultValue?: string | string[];
  /** Fires on any expand/collapse. */
  onValueChange?: (value: string | string[]) => void;
  /** Render 1 px borders between items. @default true */
  divider?: boolean;
  /** Forwarded to children via context. @default 'md' */
  size?: AccordionSize;
  /** Disable every item in the group. @default false */
  disabled?: boolean;
}

export interface AccordionItemProps extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** Required when inside `<Accordion>`. Ignored standalone. */
  value?: string;
  /** Main header text. Required. */
  label: ReactNode;
  /** Secondary line under label. */
  description?: ReactNode;
  /**
   * Decorative element rendered between checkbox and label.
   * Expects an Alloy icon component or any node with width/height = 100% of its slot.
   */
  icon?: ReactNode;
  /**
   * Escape hatch — replaces the default `[checkbox][icon]` cluster.
   * Does not replace the chevron.
   */
  leadingSlot?: ReactNode;
  /** Right-edge content: badges, tags, counts, ValueChangeLabel, etc. */
  trailingSlot?: ReactNode;
  /** Renders the built-in Checkbox between chevron and icon. @default false */
  selectable?: boolean;
  /** Controlled checkbox. */
  checked?: boolean;
  /** Uncontrolled checkbox. @default false */
  defaultChecked?: boolean;
  /** @default false */
  indeterminate?: boolean;
  /** Fires from the checkbox. Does NOT toggle expansion. */
  onCheckedChange?: (checked: boolean) => void;
  /** Controlled (standalone only — ignored in group mode). */
  expanded?: boolean;
  /** Uncontrolled (standalone only — ignored in group mode). @default false */
  defaultExpanded?: boolean;
  /** Fires in both standalone and group modes. */
  onExpandedChange?: (expanded: boolean) => void;
  /** @default false */
  disabled?: boolean;
  /** Inherits from parent group, else `'md'`. */
  size?: AccordionSize;
  /** Body content — accepts any nodes, including nested AccordionItems. */
  children?: ReactNode;
}

// ── Group context ────────────────────────────────────────────────────────────
// When present, the AccordionItem reads expansion state from here instead
// of managing its own. Absence = standalone mode.

interface AccordionGroupCtxValue {
  type: AccordionType;
  collapsible: boolean;
  size: AccordionSize;
  disabled: boolean;
  isExpanded: (value: string) => boolean;
  toggle: (value: string) => void;
}

const AccordionGroupCtx = createContext<AccordionGroupCtxValue | null>(null);

// ── Depth context ────────────────────────────────────────────────────────────
// Increments by 1 each time an AccordionItem renders its children. Drives
// the left-padding indentation and scopes keyboard navigation to one level.

const AccordionDepthCtx = createContext<number>(0);

// ── Accordion (group root) ───────────────────────────────────────────────────

export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(
  (
    {
      type = 'multiple',
      collapsible = true,
      value: controlledValue,
      defaultValue,
      onValueChange,
      divider = true,
      size = 'md',
      disabled = false,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    // Normalize uncontrolled initial state to a Set for `multiple` and a
    // string-or-undefined for `single`. Internal storage is always Set so
    // toggle logic stays uniform.
    const initialSet = useMemo<Set<string>>(() => {
      if (Array.isArray(defaultValue)) return new Set(defaultValue);
      if (typeof defaultValue === 'string') return new Set([defaultValue]);
      return new Set();
    }, []);  // eslint-disable-line react-hooks/exhaustive-deps

    const [internal, setInternal] = useState<Set<string>>(initialSet);

    const isControlled = controlledValue !== undefined;
    const expandedSet = useMemo<Set<string>>(() => {
      if (!isControlled) return internal;
      if (Array.isArray(controlledValue)) return new Set(controlledValue);
      if (typeof controlledValue === 'string') return new Set([controlledValue]);
      return new Set();
    }, [isControlled, controlledValue, internal]);

    const isExpanded = useCallback(
      (v: string) => expandedSet.has(v),
      [expandedSet],
    );

    const toggle = useCallback(
      (v: string) => {
        const next = new Set(expandedSet);
        if (type === 'single') {
          if (next.has(v)) {
            // Already open
            if (collapsible) next.delete(v);
            // else: ignore — single+non-collapsible means click-on-open is a no-op
          } else {
            next.clear();
            next.add(v);
          }
        } else {
          if (next.has(v)) next.delete(v);
          else next.add(v);
        }

        if (!isControlled) setInternal(next);

        if (onValueChange) {
          onValueChange(
            type === 'single'
              ? (next.values().next().value ?? '')
              : Array.from(next),
          );
        }
      },
      [expandedSet, type, collapsible, isControlled, onValueChange],
    );

    const ctxValue = useMemo<AccordionGroupCtxValue>(
      () => ({ type, collapsible, size, disabled, isExpanded, toggle }),
      [type, collapsible, size, disabled, isExpanded, toggle],
    );

    return (
      <div
        ref={ref}
        data-accordion-root=""
        data-divider={divider || undefined}
        data-disabled={disabled || undefined}
        data-size={size}
        className={clsx(styles.root, divider && styles.divider, className)}
        {...props}
      >
        <AccordionGroupCtx.Provider value={ctxValue}>
          <AccordionDepthCtx.Provider value={0}>
            {children}
          </AccordionDepthCtx.Provider>
        </AccordionGroupCtx.Provider>
      </div>
    );
  },
);

Accordion.displayName = 'Accordion';

// ── Keyboard navigation helper ───────────────────────────────────────────────
// Walks the surrounding accordion-root for sibling header buttons at the
// same depth so arrow keys cycle peers without crossing nesting boundaries.

function moveFocus(
  current: HTMLButtonElement,
  direction: 'next' | 'prev' | 'first' | 'last',
) {
  const root = current.closest('[data-accordion-root]') as HTMLElement | null;
  // Standalone mode (no group root) — arrow keys do nothing.
  if (!root) return;

  const depth = current.getAttribute('data-accordion-depth');
  const all = Array.from(
    root.querySelectorAll<HTMLButtonElement>(
      `[data-accordion-header-button][data-accordion-depth="${depth}"]`,
    ),
  ).filter(btn => btn.closest('[data-accordion-root]') === root);

  if (all.length === 0) return;

  const idx = all.indexOf(current);

  let target: HTMLButtonElement;
  switch (direction) {
    case 'first': target = all[0]; break;
    case 'last':  target = all[all.length - 1]; break;
    case 'next':  target = all[(idx + 1) % all.length]; break;
    case 'prev':  target = all[(idx - 1 + all.length) % all.length]; break;
  }

  target.focus();
}

// ── AccordionItem ────────────────────────────────────────────────────────────

export const AccordionItem = forwardRef<HTMLDivElement, AccordionItemProps>(
  (
    {
      value,
      label,
      description,
      icon,
      leadingSlot,
      trailingSlot,
      selectable = false,
      checked: controlledChecked,
      defaultChecked = false,
      indeterminate = false,
      onCheckedChange,
      expanded: controlledExpanded,
      defaultExpanded = false,
      onExpandedChange,
      disabled: itemDisabled = false,
      size: itemSize,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const group = useContext(AccordionGroupCtx);
    const depth = useContext(AccordionDepthCtx);

    const inGroup = group !== null;

    // ── Resolved size + disabled (group wins, else item, else 'md' / false)
    const size: AccordionSize = itemSize ?? group?.size ?? 'md';
    const disabled = itemDisabled || group?.disabled || false;

    // ── Expansion state ─────────────────────────────────────────────────
    // Group mode: read from group context. Item-level expanded/defaultExpanded
    // are ignored (per spec); onExpandedChange still fires.
    // Standalone: standard controlled/uncontrolled pattern.
    const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);

    let expanded: boolean;
    if (inGroup) {
      expanded = value !== undefined ? group!.isExpanded(value) : false;
    } else if (controlledExpanded !== undefined) {
      expanded = controlledExpanded;
    } else {
      expanded = internalExpanded;
    }

    const toggleExpanded = useCallback(() => {
      if (disabled) return;

      if (inGroup) {
        if (value === undefined) return;
        const wasExpanded = group!.isExpanded(value);
        group!.toggle(value);
        // After toggle, the new state is the inverse — except for
        // single+non-collapsible attempting to collapse the open one.
        const willBeExpanded =
          group!.type === 'single' && !group!.collapsible && wasExpanded
            ? true
            : !wasExpanded;
        onExpandedChange?.(willBeExpanded);
        return;
      }

      // Standalone
      const next = !expanded;
      if (controlledExpanded === undefined) setInternalExpanded(next);
      onExpandedChange?.(next);
    }, [
      disabled,
      inGroup,
      group,
      value,
      expanded,
      controlledExpanded,
      onExpandedChange,
    ]);

    // ── Checkbox plumbing ───────────────────────────────────────────────
    // Adapter: spec exposes `onCheckedChange`; underlying Checkbox uses
    // `onChange` with the same `(checked) => void` signature.
    const handleCheckboxChange = useCallback(
      (next: boolean) => onCheckedChange?.(next),
      [onCheckedChange],
    );

    // ── Header keyboard ─────────────────────────────────────────────────
    const handleHeaderKeyDown = useCallback(
      (e: KeyboardEvent<HTMLButtonElement>) => {
        // Toggle on Enter / Space
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          toggleExpanded();
          return;
        }
        // Arrow nav only inside a group
        if (!inGroup) return;
        switch (e.key) {
          case 'ArrowDown': e.preventDefault(); moveFocus(e.currentTarget, 'next');  break;
          case 'ArrowUp':   e.preventDefault(); moveFocus(e.currentTarget, 'prev');  break;
          case 'Home':      e.preventDefault(); moveFocus(e.currentTarget, 'first'); break;
          case 'End':       e.preventDefault(); moveFocus(e.currentTarget, 'last');  break;
        }
      },
      [toggleExpanded, inGroup],
    );

    // ── Stable IDs for aria-controls / aria-labelledby pairing ──────────
    const reactId = useId();
    const headerId = `${reactId}-header`;
    const bodyId   = `${reactId}-body`;

    // Chevron / icon size — drives both pixel size on the SVG and CSS slot
    const chevronPx = size === 'sm' ? 16 : size === 'md' ? 18 : 20;

    // Resolved leading cluster — when leadingSlot is provided it replaces
    // the [checkbox][icon] cluster entirely.
    const leadingCluster: ReactNode = leadingSlot ?? (
      <>
        {selectable && (
          <span className={styles.checkboxWrap}>
            <Checkbox
              size={size}
              checked={controlledChecked}
              defaultChecked={defaultChecked}
              indeterminate={indeterminate}
              disabled={disabled}
              onChange={handleCheckboxChange}
            />
          </span>
        )}
        {icon && <span className={styles.iconSlot} aria-hidden="true">{icon}</span>}
      </>
    );

    return (
      <div
        ref={ref}
        data-accordion-item=""
        data-expanded={expanded || undefined}
        data-disabled={disabled || undefined}
        data-size={size}
        data-depth={depth}
        className={clsx(styles.item, styles[`size_${size}`], className)}
        style={{ ['--accordion-depth' as never]: depth }}
        {...props}
      >
        <div className={styles.header}>
          {/* Hit target — full-row invisible button. Sits first in DOM so it
              gets focus before checkbox / trailing interactive elements. */}
          <button
            type="button"
            id={headerId}
            data-accordion-header-button=""
            data-accordion-depth={depth}
            className={styles.hitTarget}
            aria-expanded={expanded}
            aria-controls={bodyId}
            aria-disabled={disabled || undefined}
            disabled={disabled}
            onClick={toggleExpanded}
            onKeyDown={handleHeaderKeyDown}
          />

          {/* Visible content layered on top — pointer-events disabled by
              default so clicks fall through to the hit target. Interactive
              children opt back in via `.interactive`. */}
          <div className={styles.headerContent}>
            <span className={styles.chevron} aria-hidden="true">
              <ChevronRightIcon size={chevronPx} color="currentColor" />
            </span>

            {leadingCluster}

            <div className={styles.labelBlock}>
              <span className={styles.label}>{label}</span>
              {description && (
                <span className={styles.description}>{description}</span>
              )}
            </div>

            {trailingSlot && (
              <div className={styles.trailingSlot}>
                {trailingSlot}
              </div>
            )}
          </div>
        </div>

        {/* Body — CSS-only height animation via grid-template-rows: 0fr ↔ 1fr */}
        <div
          id={bodyId}
          role="region"
          aria-labelledby={headerId}
          className={styles.body}
          aria-hidden={!expanded}
        >
          <div className={styles.bodyInner}>
            <div className={styles.bodyContent}>
              <AccordionDepthCtx.Provider value={depth + 1}>
                {children}
              </AccordionDepthCtx.Provider>
            </div>
          </div>
        </div>
      </div>
    );
  },
);

AccordionItem.displayName = 'AccordionItem';
