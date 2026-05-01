/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AITimestamp
   Tertiary-color time string positioned beneath a message block. Only
   visible on hover or keyboard focus of the parent message — so the thread
   reads cleanly at rest but timing context is available on demand.
   The parent <AIAssistantMessage> / <AIUserMessage> handles position:
   relative; this component only handles the timestamp itself.
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef, useMemo } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { clsx } from 'clsx';
import styles from './AIThread.module.css';

export type AITimestampAlign = 'ai' | 'user';

export interface AITimestampProps
  extends Omit<ComponentPropsWithoutRef<'time'>, 'children' | 'dateTime'> {
  /**
   * The moment to display. Date / epoch-ms / pre-formatted string. Strings
   * are rendered as-is; Date / number values flow through `format` (default
   * locale time).
   */
  value: Date | number | string;
  /** Side to anchor against, matching the parent message. @default 'ai' */
  align?: AITimestampAlign;
  /** Custom formatter for Date / number values. */
  format?: (date: Date) => string;
  /**
   * Render as a static inline element instead of the default
   * absolute-positioned hover-revealed stamp beneath a message. Use this
   * when placing the timestamp inside an <AIMessageActions> cluster (or
   * any other inline row) so it flows alongside its siblings rather than
   * floating below the message block. @default false
   */
  inline?: boolean;
}

const defaultFormat = (d: Date): string =>
  d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

interface ResolvedStamp {
  text: string;
  iso?: string;
}

function resolve(
  value: AITimestampProps['value'],
  format: (d: Date) => string,
): ResolvedStamp | null {
  if (typeof value === 'string') return { text: value };
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return { text: format(d), iso: d.toISOString() };
}

export const AITimestamp = forwardRef<HTMLTimeElement, AITimestampProps>(
  ({ value, align = 'ai', format = defaultFormat, inline = false, className, ...rest }, ref) => {
    const stamp = useMemo(() => resolve(value, format), [value, format]);
    if (!stamp) return null;

    return (
      <time
        ref={ref}
        className={clsx(
          styles.timestamp,
          // The inline variant drops the absolute positioning + hover-reveal
          // and lets the stamp flow beside its siblings (used inside
          // AIMessageActions). The alignment classes only matter for the
          // absolute variant — they're skipped when inline.
          inline
            ? styles.timestampInline
            : (align === 'user' ? styles.timestampUser : styles.timestampAi),
          className,
        )}
        dateTime={stamp.iso}
        {...rest}
      >
        {stamp.text}
      </time>
    );
  },
);

AITimestamp.displayName = 'AITimestamp';
