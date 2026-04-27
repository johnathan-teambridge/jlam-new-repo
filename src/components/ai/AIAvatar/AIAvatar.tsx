/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIAvatar
   Small circular brand mark for AI surfaces. The Teambridge AI gradient on
   the disc, the AI 4-pointed star (same path the AILoader animates) on
   top. Used in the avatar slot of <AILabel>, in composer headers, or
   anywhere a compact "this is AI" cue is needed.
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef } from 'react';
import { clsx } from 'clsx';
import styles from './AIAvatar.module.css';

export type AIAvatarSize = 'xs' | 'sm' | 'md' | 'lg';

export interface AIAvatarProps extends ComponentPropsWithoutRef<'span'> {
  /**
   * Disc diameter.
   *  · `xs` 14 px — tight inline contexts
   *  · `sm` 18 px — default; matches <AILabel>'s avatar slot
   *  · `md` 24 px — header / standalone contexts
   *  · `lg` 32 px — prominent placement
   * @default 'sm'
   */
  size?: AIAvatarSize;
}

/* Same 4-pointed star used by AILoader. Kept inline so AIAvatar stays a
   tiny standalone primitive — no SVG asset import, no icon-package
   dependency. If the AI brand mark ever changes, update both files. */
const STAR_PATH =
  'M22.2808 11.6847C17.6641 9.97486 14.0252 6.33591 12.3153 1.71918C12.2076 1.42694 11.7937 1.42694 11.6847 1.71918C9.97486 6.33591 6.33591 9.97482 1.71918 11.6847C1.42694 11.7924 1.42694 12.2063 1.71918 12.3153C6.33591 14.0251 9.97482 17.6641 11.6847 22.2808C11.7924 22.5731 12.2063 22.5731 12.3153 22.2808C14.0251 17.6641 17.6641 14.0252 22.2808 12.3153C22.5731 12.2076 22.5731 11.7937 22.2808 11.6847Z';

export const AIAvatar = forwardRef<HTMLSpanElement, AIAvatarProps>(
  ({ size = 'sm', className, ...rest }, ref) => (
    <span
      ref={ref}
      data-size={size}
      aria-hidden="true"
      className={clsx(styles.root, styles[`size-${size}`], className)}
      {...rest}
    >
      <svg
        viewBox="0 0 24 24"
        className={styles.star}
        fill="none"
        aria-hidden="true"
      >
        <path d={STAR_PATH} fill="currentColor" />
      </svg>
    </span>
  ),
);

AIAvatar.displayName = 'AIAvatar';
