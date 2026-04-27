/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIUserMessage
   Outbound (user) message. Right-aligned pill bubble on the secondary
   surface, capped at 88% width so long messages don't span the full thread.
   Entrance: 220ms fade + 16px rise, falls back to plain fade under
   prefers-reduced-motion.
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from './AIThread.module.css';
import { AILabel } from './AILabel';
import { AITimestamp } from './AITimestamp';

export interface AIUserMessageProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /**
   * Optional small label above the bubble. String renders through <AILabel>;
   * any node renders as-is.
   */
  label?: ReactNode;
  /**
   * Optional timestamp displayed beneath the bubble on hover / focus.
   * Pass a Date / epoch-ms / formatted string, or a pre-built <AITimestamp>.
   */
  time?: Date | number | string | ReactNode;
  children: ReactNode;
}

function renderTime(time: AIUserMessageProps['time']): ReactNode {
  if (time == null) return null;
  if (
    typeof time === 'string' ||
    typeof time === 'number' ||
    time instanceof Date
  ) {
    return <AITimestamp align="user" value={time} />;
  }
  return time;
}

function renderLabel(label: ReactNode): ReactNode {
  if (label == null) return null;
  if (typeof label === 'string' || typeof label === 'number') {
    return <AILabel align="user">{label}</AILabel>;
  }
  return label;
}

export const AIUserMessage = forwardRef<HTMLDivElement, AIUserMessageProps>(
  ({ label, time, className, children, ...rest }, ref) => (
    <div
      ref={ref}
      data-author="user"
      className={clsx(styles.messageBlock, styles.messageBlockUser, className)}
      {...rest}
    >
      {renderLabel(label)}
      <div className={clsx(styles.messageBody, styles.messageBodyUser)}>
        {children}
      </div>
      {renderTime(time)}
    </div>
  ),
);

AIUserMessage.displayName = 'AIUserMessage';
