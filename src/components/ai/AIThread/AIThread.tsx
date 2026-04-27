/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIThread
   Scrollable conversation surface. Lays children out in a flex column with
   the gap rhythm the message components expect, and (opt-in, on by default)
   follows new content when the user is already near the bottom — without
   yanking the viewport if they have scrolled up.
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef, useCallback, useEffect, useRef, useState } from 'react';
import type { ComponentPropsWithoutRef, ReactNode, RefCallback } from 'react';
import { clsx } from 'clsx';
import styles from './AIThread.module.css';

/* Threshold (in px) before flipping the fade booleans — keeps a 1-pixel
   rounding error from toggling the fade visibility on or off. */
const FADE_EDGE_THRESHOLD = 8;

export type AIThreadDensity = 'comfortable' | 'compact';
export type AIThreadPadding = 'none' | 'sm' | 'md';

export interface AIThreadProps extends ComponentPropsWithoutRef<'div'> {
  /**
   * Vertical rhythm between entries. `comfortable` (32px) leaves room for
   * the hover-reveal timestamps that hang beneath each message; `compact`
   * (16px) suits popovers and inline panels where the timestamp isn't
   * shown. @default 'comfortable'
   */
  density?: AIThreadDensity;
  /** Inset around the scroll content. @default 'md' */
  padding?: AIThreadPadding;
  /**
   * Auto-scroll the thread to follow growing content. Engages only while
   * the user is already near the bottom; if they've scrolled up to read
   * back, the viewport stays put. @default true
   */
  autoScroll?: boolean;
  /**
   * Distance (in px) from the bottom inside which `autoScroll` re-engages
   * after a user scroll. @default 80
   */
  autoScrollThreshold?: number;
  children: ReactNode;
}

function assignRef<T>(ref: React.Ref<T> | undefined, value: T | null): void {
  if (typeof ref === 'function') ref(value);
  else if (ref) (ref as React.MutableRefObject<T | null>).current = value;
}

/**
 * AIThread — scrollable conversation container.
 *
 * @example
 *   <AIThread>
 *     <AIAssistantMessage label="Teambridge AI" time={Date.now()}>
 *       Hi — how can I help?
 *     </AIAssistantMessage>
 *     <AIUserMessage label="You" time={Date.now()}>
 *       Summarize this thread.
 *     </AIUserMessage>
 *   </AIThread>
 */
export const AIThread = forwardRef<HTMLDivElement, AIThreadProps>(
  (
    {
      density             = 'comfortable',
      padding             = 'md',
      autoScroll          = true,
      autoScrollThreshold = 80,
      className,
      children,
      ...rest
    },
    forwardedRef,
  ) => {
    const scrollerRef = useRef<HTMLDivElement | null>(null);
    const contentRef  = useRef<HTMLDivElement | null>(null);
    const wasNearBottomRef = useRef(true);

    /* Edge-fade visibility — true when there is content scrolled past the
       respective edge (above the viewport or below it). Drive the CSS
       pseudo-elements via data attributes on the scroller. */
    const [hasScrolledAbove, setHasScrolledAbove] = useState(false);
    const [hasScrolledBelow, setHasScrolledBelow] = useState(false);

    const mergedScrollerRef = useCallback<RefCallback<HTMLDivElement>>(
      (node) => {
        scrollerRef.current = node;
        assignRef(forwardedRef, node);
      },
      [forwardedRef],
    );

    useEffect(() => {
      const scroller = scrollerRef.current;
      const content  = contentRef.current;
      if (!scroller || !content) return;

      const isNearBottom = (): boolean => {
        const { scrollTop, scrollHeight, clientHeight } = scroller;
        return scrollHeight - scrollTop - clientHeight < autoScrollThreshold;
      };

      const scrollToBottom = (smooth: boolean): void => {
        scroller.scrollTo({
          top: scroller.scrollHeight,
          behavior: smooth ? 'smooth' : 'auto',
        });
      };

      /* Recompute fade visibility from current scroller geometry. Used by
         both the scroll listener and the ResizeObserver so any change in
         content size re-evaluates the edges (e.g. a new message growing
         the scrollHeight reveals the bottom fade). */
      const updateFadeEdges = (): void => {
        const { scrollTop, scrollHeight, clientHeight } = scroller;
        const above = scrollTop                         > FADE_EDGE_THRESHOLD;
        const below = scrollHeight - scrollTop - clientHeight > FADE_EDGE_THRESHOLD;
        setHasScrolledAbove(prev => (prev === above ? prev : above));
        setHasScrolledBelow(prev => (prev === below ? prev : below));
      };

      /* Land at the bottom on mount when autoScroll is on; otherwise leave
         the scroller at its natural rest position (top). */
      if (autoScroll) {
        scrollToBottom(false);
        wasNearBottomRef.current = true;
      }
      updateFadeEdges();

      const onScroll = (): void => {
        wasNearBottomRef.current = isNearBottom();
        updateFadeEdges();
      };
      scroller.addEventListener('scroll', onScroll, { passive: true });

      /* ResizeObserver covers two scenarios at once:
           1. Content grew (new message / streaming text) — autoScroll
              follows when the user was already near the bottom.
           2. Either content or scroller dimensions changed — re-evaluate
              the fade edges so the fade appears once content overflows
              and disappears once it no longer does.                       */
      const ro = new ResizeObserver(() => {
        if (autoScroll && wasNearBottomRef.current) scrollToBottom(true);
        updateFadeEdges();
      });
      ro.observe(content);
      ro.observe(scroller);

      return () => {
        scroller.removeEventListener('scroll', onScroll);
        ro.disconnect();
      };
    }, [autoScroll, autoScrollThreshold]);

    /* The fade pseudo-elements live on a non-scrolling wrapper (.fadeFrame)
       rather than on the scroller itself. With `position: absolute` inside
       a scroll container, `top: 0` anchors to the top of the SCROLLABLE
       AREA (which moves out of view as the user scrolls), not the visible
       viewport. Putting the pseudos on a static frame around the scroller
       guarantees they stay pinned to the visible edges. The wrapper inherits
       flex sizing so the scroller still grows inside any flex column. */
    return (
      <div
        className={styles.fadeFrame}
        data-fade-top={hasScrolledAbove}
        data-fade-bottom={hasScrolledBelow}
      >
        <div
          ref={mergedScrollerRef}
          className={clsx(
            styles.scroller,
            styles[`padding-${padding}`],
            className,
          )}
          {...rest}
        >
          <div
            ref={contentRef}
            className={clsx(styles.content, styles[`density-${density}`])}
          >
            {children}
          </div>
        </div>
      </div>
    );
  },
);

AIThread.displayName = 'AIThread';
