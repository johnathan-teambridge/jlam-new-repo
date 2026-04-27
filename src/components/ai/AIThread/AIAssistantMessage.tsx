/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIAssistantMessage
   Inbound (AI / assistant) message. Left-aligned, full width, no bubble —
   reads as long-form prose so streaming responses feel like text and not
   chat snippets. Header (avatar/label) is optional and renders above the
   body; timestamp slot hangs below and reveals on hover/focus.
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from './AIThread.module.css';
import { AILabel } from './AILabel';
import { AITimestamp } from './AITimestamp';

export interface AIAssistantMessageProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /**
   * Optional small label above the message, e.g. "Teambridge AI".
   * Pass either a string (rendered through <AILabel>) or any node — pre-built
   * <AILabel> compositions with a custom avatar work too.
   */
  label?: ReactNode;
  /**
   * Optional timestamp displayed beneath the message on hover / focus.
   * Pass a Date / epoch-ms / formatted string, or a pre-built <AITimestamp>.
   */
  time?: Date | number | string | ReactNode;
  children: ReactNode;
}

/**
 * Heuristic: anything that isn't a primitive becomes a rendered node as-is.
 * Strings / numbers / Dates flow through the helper components so callers
 * get the right typography/positioning without importing them.
 */
function renderTime(time: AIAssistantMessageProps['time']): ReactNode {
  if (time == null) return null;
  if (
    typeof time === 'string' ||
    typeof time === 'number' ||
    time instanceof Date
  ) {
    return <AITimestamp align="ai" value={time} />;
  }
  return time;
}

function renderLabel(label: ReactNode): ReactNode {
  if (label == null) return null;
  if (typeof label === 'string' || typeof label === 'number') {
    return <AILabel align="ai">{label}</AILabel>;
  }
  return label;
}

export const AIAssistantMessage = forwardRef<HTMLDivElement, AIAssistantMessageProps>(
  ({ label, time, className, children, ...rest }, ref) => (
    <div
      ref={ref}
      data-author="ai"
      className={clsx(styles.messageBlock, styles.messageBlockAi, className)}
      {...rest}
    >
      {renderLabel(label)}
      <div className={clsx(styles.messageBody, styles.messageBodyAi)}>
        {children}
      </div>
      {renderTime(time)}
    </div>
  ),
);

AIAssistantMessage.displayName = 'AIAssistantMessage';
