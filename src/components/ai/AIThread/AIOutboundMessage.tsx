/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIOutboundMessage
   Outbound (user-side) message — the compound replacement for
   AIUserMessage. Renders a right-aligned header that combines the user
   label and an inline timestamp (no longer hover-revealed below the
   bubble), followed by the bubble itself. 88% max width, 220ms entrance
   animation, both inherited from `.messageBlockUser`.
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from './AIThread.module.css';
import { AITimestamp } from './AITimestamp';
import type { AITimestampProps } from './AITimestamp';

export interface AIOutboundMessageProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /**
   * Header label, right-aligned above the bubble. String / number renders
   * as plain medium-weight text in the header row; any node renders
   * as-is. Pass `null` to suppress the header entirely.
   * @default 'You'
   */
  label?: ReactNode;
  /**
   * Trailing inline timestamp in the header row. Same value shape as
   * <AITimestamp>: a Date, epoch-ms number, or pre-formatted string. Pass
   * a Node (e.g. a pre-built <AITimestamp />) for full control.
   */
  time?: AITimestampProps['value'] | ReactNode;
  /** Custom formatter for Date / number values, mirroring AITimestamp. */
  timeFormat?: AITimestampProps['format'];
  /** Bubble content. */
  children: ReactNode;
}

function isRawTime(value: unknown): value is Date | number | string {
  return value instanceof Date
    || typeof value === 'number'
    || typeof value === 'string';
}

export const AIOutboundMessage = forwardRef<HTMLDivElement, AIOutboundMessageProps>(
  (
    {
      label = 'You',
      time,
      timeFormat,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const timeNode =
      time == null
        ? null
        : isRawTime(time)
          ? <AITimestamp value={time} format={timeFormat} inline />
          : time;

    const labelNode =
      label == null
        ? null
        : (typeof label === 'string' || typeof label === 'number')
          ? <span className={styles.labelText}>{label}</span>
          : label;

    const showHeader = labelNode != null || timeNode != null;

    return (
      <div
        ref={ref}
        data-author="user"
        className={clsx(
          styles.messageBlock,
          styles.messageBlockUser,
          styles.outboundBlock,
          className,
        )}
        {...rest}
      >
        {showHeader && (
          <div className={clsx(styles.label, styles.labelUser, styles.outboundHeader)}>
            {labelNode}
            {timeNode}
          </div>
        )}
        <div className={clsx(styles.messageBody, styles.messageBodyUser)}>
          {children}
        </div>
      </div>
    );
  },
);

AIOutboundMessage.displayName = 'AIOutboundMessage';
