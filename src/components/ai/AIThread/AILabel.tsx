/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AILabel
   Small text-xs medium-weight label rendered above a message ("You",
   "Teambridge AI", etc). Aligns to the message's edge; supports an avatar
   slot for the assistant side (e.g. a small gradient star).
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from './AIThread.module.css';

export type AILabelAlign = 'ai' | 'user';

export interface AILabelProps extends ComponentPropsWithoutRef<'div'> {
  /** Side to anchor against. @default 'ai' */
  align?: AILabelAlign;
  /** Optional avatar / icon shown before the text. */
  avatar?: ReactNode;
  children: ReactNode;
}

export const AILabel = forwardRef<HTMLDivElement, AILabelProps>(
  ({ align = 'ai', avatar, className, children, ...rest }, ref) => (
    <div
      ref={ref}
      className={clsx(
        styles.label,
        align === 'user' ? styles.labelUser : styles.labelAi,
        className,
      )}
      {...rest}
    >
      {avatar != null && <span className={styles.labelAvatar}>{avatar}</span>}
      <span className={styles.labelText}>{children}</span>
    </div>
  ),
);

AILabel.displayName = 'AILabel';
