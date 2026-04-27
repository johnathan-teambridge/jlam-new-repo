/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIComposer
   Outer shell for the Teambridge AI composer experience. Provides the card,
   border, radius, shadow, and a top-edge fade so content scrolled under the
   rounded top dissolves instead of snapping off.
   Does NOT own the textarea, the action row, or thread rendering — callers
   compose those inside via <AIComposerInput> (+ <ComposerActions>) and any
   message/thread primitive of their choice.
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from './AIComposer.module.css';

export interface AIComposerProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Content inside the shell. Typical usage: optional thread / message list
   * first, then an <AIComposerInput> last so it pins to the bottom of the
   * shell. May be omitted for a single-state "input only" layout, in which
   * case the shell collapses to fit the input card.
   */
  children: ReactNode;
}

/**
 * AIComposer — outer shell for an AI composer.
 *
 * @example
 *   <AIComposer>
 *     <AIComposerInput value={v} onChange={setV} onSubmit={send}>
 *       <ComposerActions>
 *         <ComposerAttachment ... />
 *         <ComposerVoiceButton ... />
 *         <ComposerSendButton ... />
 *       </ComposerActions>
 *     </AIComposerInput>
 *   </AIComposer>
 */
export const AIComposer = forwardRef<HTMLDivElement, AIComposerProps>(
  ({ className, children, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.shell, className)} {...rest}>
      {children}
    </div>
  ),
);

AIComposer.displayName = 'AIComposer';
