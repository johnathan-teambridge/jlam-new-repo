/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIMessageActions
   Horizontal cluster of action buttons rendered beneath an
   <AIAssistantMessage> — typically copy, thumbs up/down, rerun. Owns
   spacing, alignment, the optional hover-reveal behavior, and an optional
   trailing timestamp (delegated to <AITimestamp inline />). The buttons
   themselves are regular <Button variant="ghost" size="xs" iconOnly />
   instances supplied by the caller, so the component stays composable with
   any action set.
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import { AITimestamp } from '../AIThread/AITimestamp';
import type { AITimestampProps } from '../AIThread/AITimestamp';
import styles from './AIMessageActions.module.css';

export type AIMessageActionsVisibility = 'hover' | 'always';
export type AIMessageActionsAlign = 'start' | 'end';

export interface AIMessageActionsProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * `always` (default) — buttons are visible at rest. Right for canonical
   * controls users actually need (regenerate, copy a long response).
   *
   * `hover` — buttons fade in when the parent message block is hovered or
   * focused, like the timestamp pattern. Right for chrome that would
   * otherwise crowd a dense thread.
   * @default 'always'
   */
  visibility?: AIMessageActionsVisibility;
  /**
   * Which side to anchor against. `start` (left, default) suits the
   * assistant-side message which is left-aligned; `end` for the user side
   * if you ever want actions there.
   * @default 'start'
   */
  align?: AIMessageActionsAlign;
  /**
   * Optional trailing timestamp. Same value shape as <AITimestamp>: a
   * Date, epoch-ms number, or pre-formatted string. When provided, the
   * cluster renders an inline <AITimestamp> after the action buttons so
   * the row reads as "[copy] [👍] [👎] [↻] · 9:41 AM". Pass a Node (e.g.
   * a pre-built <AITimestamp />) for full control.
   */
  time?: AITimestampProps['value'] | ReactNode;
  /** Custom formatter for Date / number values, mirroring AITimestamp's prop. */
  timeFormat?: AITimestampProps['format'];
  /** Action buttons. Typically <Button variant="ghost" size="xs" iconOnly />. */
  children: ReactNode;
}

/* A `time` prop value is "raw" (Date / number / string) when AIMessageActions
   should construct the <AITimestamp> itself. If the caller passes a Node
   (e.g. their own pre-built timestamp element), render it as-is so they can
   override format / classNames per-instance. */
function isRawTime(value: unknown): value is Date | number | string {
  return value instanceof Date
    || typeof value === 'number'
    || typeof value === 'string';
}

/**
 * AIMessageActions — action group for the row beneath an AI response.
 *
 * @example
 *   <AIAssistantMessage>
 *     The summary is …
 *   </AIAssistantMessage>
 *   <AIMessageActions visibility="hover">
 *     <Button variant="ghost" size="sm" iconOnly aria-label="Copy">
 *       <Copy01Icon size={14} />
 *     </Button>
 *     <Button variant="ghost" size="sm" iconOnly aria-label="Regenerate">
 *       <RefreshCcw01Icon size={14} />
 *     </Button>
 *   </AIMessageActions>
 *
 * Note on hover-reveal: the parent of this component must establish a hover
 * scope. <AIAssistantMessage> already does this via .messageBlock:hover, so
 * the common case works without setup. If you nest this elsewhere, wrap it
 * in something with `:hover` you control.
 */
export const AIMessageActions = forwardRef<HTMLDivElement, AIMessageActionsProps>(
  (
    {
      visibility = 'always',
      align      = 'start',
      time,
      timeFormat,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const timestampNode =
      time == null
        ? null
        : isRawTime(time)
          ? <AITimestamp value={time} format={timeFormat} inline />
          : time;

    return (
      <div
        ref={ref}
        data-visibility={visibility}
        data-align={align}
        className={clsx(
          styles.root,
          styles[`align-${align}`],
          visibility === 'hover' && styles.hover,
          className,
        )}
        {...rest}
      >
        {children}
        {timestampNode}
      </div>
    );
  },
);

AIMessageActions.displayName = 'AIMessageActions';
