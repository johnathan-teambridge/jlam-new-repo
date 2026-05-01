/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIInboundMessage
   Inbound (assistant-side) message — the compound, slot-based replacement
   for AIAssistantMessage. Bakes in the canonical pieces of an AI response:
     · avatar + label header  (AIAvatar / AILabel)
     · activity trail         (slot — typically AIActivityTrail)
     · message body           (children)
     · "thinking" loader      (AILoader, gated on `loading`)
     · action group           (slot — typically AIMessageActions)

   Sub-sections stack with an 8px rhythm. The block also publishes its own
   `--ai-thread-gap` so a nested AIMessageActions correctly subtracts the
   *block's* gap (8px) instead of the outer thread's (32px).
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from './AIThread.module.css';
import { AILabel } from './AILabel';
import { AIAvatar } from '../AIAvatar/AIAvatar';
import { AILoader } from '../AILoader/AILoader';

export interface AIInboundMessageProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /**
   * Avatar slot at the start of the header row.
   *  · `true` (default) — render the default <AIAvatar size="sm">.
   *  · `false` — no avatar.
   *  · ReactNode — caller-supplied node (e.g. <AIAvatar size="md"> or a
   *    custom mark for white-label deployments).
   * @default true
   */
  avatar?: ReactNode | boolean;
  /**
   * Header label rendered next to the avatar. String / number flow through
   * <AILabel> with the AI alignment; any node renders as-is so callers
   * can drop in a pre-built <AILabel> for full control.
   * Pass `null` to suppress the header entirely.
   * @default 'Teambridge AI'
   */
  label?: ReactNode;
  /**
   * Activity trail rendered above the body — typically <AIActivityTrail>.
   * Optional. The trail handles its own collapsed / expanded layout.
   */
  activity?: ReactNode;
  /**
   * Action group rendered below the body — typically <AIMessageActions>.
   * The cluster owns its own spacing relative to the body via the block's
   * published `--ai-thread-gap`.
   */
  actions?: ReactNode;
  /**
   * When true, renders an inline <AILoader> in place of (or after) the
   * body. Use for the "thinking" state before streaming starts.
   * @default false
   */
  loading?: boolean;
  /**
   * Optional text rendered next to the loader. Renders only when
   * `loading` is true. Pass `null` to show only the loader glyph.
   * @default 'Thinking…'
   */
  loaderLabel?: ReactNode;
  /** Message body content. Optional — a `loading` message may have no body. */
  children?: ReactNode;
}

function renderAvatar(avatar: AIInboundMessageProps['avatar']): ReactNode {
  if (avatar === false) return null;
  if (avatar == null || avatar === true) return <AIAvatar size="sm" />;
  return avatar;
}

/* String/number labels flow through AILabel so callers don't need to import
   it. Anything else (already a ReactElement) renders as-is so a pre-built
   <AILabel> with custom avatar / styling passes through unchanged. */
function renderLabelInside(label: ReactNode, avatar: ReactNode): ReactNode {
  if (label == null && avatar == null) return null;
  if (typeof label === 'string' || typeof label === 'number' || label == null) {
    return (
      <AILabel align="ai" avatar={avatar}>
        {label}
      </AILabel>
    );
  }
  return label;
}

export const AIInboundMessage = forwardRef<HTMLDivElement, AIInboundMessageProps>(
  (
    {
      avatar,
      label = 'Teambridge AI',
      activity,
      actions,
      loading = false,
      loaderLabel = 'Thinking…',
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const avatarNode = renderAvatar(avatar);
    const headerNode = renderLabelInside(label, avatarNode);

    return (
      <div
        ref={ref}
        data-author="ai"
        className={clsx(
          styles.messageBlock,
          styles.messageBlockAi,
          styles.inboundBlock,
          className,
        )}
        {...rest}
      >
        {headerNode}
        {activity}
        {children != null && (
          <div className={clsx(styles.messageBody, styles.messageBodyAi)}>
            {children}
          </div>
        )}
        {loading && (
          <div className={styles.inboundLoader} aria-live="polite">
            <AILoader size="xs" />
            {loaderLabel != null && (
              <span className={styles.inboundLoaderLabel}>{loaderLabel}</span>
            )}
          </div>
        )}
        {actions}
      </div>
    );
  },
);

AIInboundMessage.displayName = 'AIInboundMessage';
