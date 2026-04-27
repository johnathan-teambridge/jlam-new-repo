/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIComposerInput
   Recessed input card that lives inside <AIComposer>. Owns:
     · the auto-growing textarea (JS-driven height, CSS-clamped max-height)
     · the AI gradient focus ring via :focus-within
     · the slot for ComposerActions below the textarea
   Keyboard: Enter submits, Shift+Enter inserts a newline.
   ───────────────────────────────────────────────────────────────────────────── */

import {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
} from 'react';
import type {
  ChangeEvent,
  ComponentPropsWithoutRef,
  CSSProperties,
  KeyboardEvent,
  ReactNode,
  Ref,
  RefCallback,
} from 'react';
import { clsx } from 'clsx';
import styles from './AIComposer.module.css';

// Merge an internal ref with a caller-provided forwarded ref.
function assignRef<T>(ref: Ref<T> | undefined, value: T | null) {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as React.MutableRefObject<T | null>).current = value;
}

export interface AIComposerInputProps
  extends Omit<
    ComponentPropsWithoutRef<'textarea'>,
    'value' | 'onChange' | 'children' | 'rows'
  > {
  /** Current textarea value (controlled). */
  value: string;
  /** Called on every keystroke with the new value. */
  onChange: (value: string) => void;
  /**
   * Called when the user presses Enter (without Shift). The caller is
   * responsible for any emptiness / busy-state gating — this fires
   * unconditionally so send states can respond to it.
   */
  onSubmit?: () => void;
  /** Placeholder text. @default 'Ask AI anything…' */
  placeholder?: string;
  /**
   * Maximum number of text lines to grow to before the textarea starts to
   * scroll internally. @default 5
   */
  maxRows?: number;
  /**
   * Content that follows the textarea inside the card — typically a
   * <ComposerActions> row. Omit for a bare text-entry card.
   */
  children?: ReactNode;
}

export const AIComposerInput = forwardRef<HTMLTextAreaElement, AIComposerInputProps>(
  (
    {
      value,
      onChange,
      onSubmit,
      maxRows = 5,
      placeholder = 'Ask AI anything…',
      className,
      onKeyDown,
      disabled,
      children,
      style,
      ...rest
    },
    forwardedRef,
  ) => {
    const innerRef = useRef<HTMLTextAreaElement | null>(null);

    // Keep the textarea's height in sync with its content up to the CSS
    // max-height. Runs on every value change — including external resets —
    // so the field shrinks back to a single line when cleared.
    useEffect(() => {
      const t = innerRef.current;
      if (!t) return;
      t.style.height = 'auto';
      t.style.height = `${t.scrollHeight}px`;
    }, [value]);

    const handleChange = useCallback(
      (e: ChangeEvent<HTMLTextAreaElement>) => onChange(e.target.value),
      [onChange],
    );

    const handleKeyDown = useCallback(
      (e: KeyboardEvent<HTMLTextAreaElement>) => {
        onKeyDown?.(e);
        if (e.defaultPrevented) return;
        if (e.key === 'Enter' && !e.shiftKey && onSubmit) {
          e.preventDefault();
          onSubmit();
        }
      },
      [onKeyDown, onSubmit],
    );

    const mergedRef = useCallback<RefCallback<HTMLTextAreaElement>>(
      (node) => {
        innerRef.current = node;
        assignRef(forwardedRef, node);
      },
      [forwardedRef],
    );

    // maxRows is wired to the CSS via a custom property — the formula for
    // max-height lives in AIComposer.module.css.
    const mergedStyle: CSSProperties = {
      ...(style ?? {}),
      // Cast because React's CSSProperties typing doesn't know custom props.
      ['--ai-composer-max-rows' as string]: maxRows,
    };

    return (
      <div className={clsx(styles.wrapper, className)}>
        <div className={styles.card}>
          {/* Inner clipper holds the rounded-corner overflow clipping for
              content (textarea + actions). The card itself can't clip, or
              its ::before gradient-border overlay would be cut off. */}
          <div className={styles.cardClip}>
            <textarea
              {...rest}
              ref={mergedRef}
              className={styles.textarea}
              rows={1}
              value={value}
              onChange={handleChange}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled}
              style={mergedStyle}
            />
            {children != null && (
              <div className={styles.actions}>{children}</div>
            )}
          </div>
        </div>
      </div>
    );
  },
);

AIComposerInput.displayName = 'AIComposerInput';
