/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIActivityTrail
   Vertical timeline of agent activity steps (thinking, tool calls, file
   reads, web fetches, code execution). Owns the header summary, the
   expand/collapse interaction, and the live → done state transitions.
   Children are <AIActivityStep> nodes; the trail does not introspect them
   beyond counting and reading their `status` prop for the summary.
   ───────────────────────────────────────────────────────────────────────────── */

import {
  Children,
  cloneElement,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  ComponentPropsWithoutRef,
  ReactElement,
  ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { ChevronDownIcon } from '../../icons/ChevronDownIcon';
import styles from './AIActivityTrail.module.css';
import { AIActivityStep } from './AIActivityStep';
import type { AIActivityStepProps } from './AIActivityStep';

export type AIActivityTrailState = 'live' | 'done' | 'error';

export interface AIActivityTrailProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'onToggle'> {
  /**
   * Lifecycle of the trail as a whole.
   *  · `live`  — the agent is still working; expanded by default.
   *  · `done`  — completed; collapsed by default to a single summary line.
   *  · `error` — failed mid-run; expanded so the user can see where it stopped.
   * @default 'live'
   */
  state?: AIActivityTrailState;
  /**
   * Override the default expanded behavior. Uncontrolled by default — the
   * trail manages its own expand state from `state`. Pass `expanded` (with
   * `onToggle`) to fully control it from outside.
   */
  expanded?: boolean;
  /** Initial expanded state when uncontrolled. Overrides the state-derived default. */
  defaultExpanded?: boolean;
  /**
   * Called when the user toggles the chevron (or activates it via keyboard).
   * Always fires; combine with `expanded` for controlled mode.
   */
  onToggle?: (expanded: boolean) => void;
  /**
   * Optional duration label shown in the collapsed summary, e.g. "4s".
   * Renders as "Thought for 4s · 3 steps".
   */
  duration?: string;
  /**
   * Override the summary line. By default the trail derives one from the
   * state, the step count, and `duration` (e.g. "Thought for 4s · 3 steps").
   * Provide a custom node for full control.
   */
  summary?: ReactNode;
  /** Children are typically <AIActivityStep> nodes. */
  children: ReactNode;
}

function deriveDefaultExpanded(state: AIActivityTrailState): boolean {
  // Only errors auto-expand — the failure has to be visible.
  // Live runs collapse to a single shimmering summary line so the thread
  // stays calm while work is in progress; the user can click to peek.
  // Completed runs collapse for the same tidy-thread reason.
  return state === 'error';
}

function defaultSummary(
  state: AIActivityTrailState,
  stepCount: number,
  duration: string | undefined,
): string {
  const stepLabel = stepCount === 1 ? '1 step' : `${stepCount} steps`;
  const parts: string[] = [];

  if (state === 'live') {
    parts.push('Working');
  } else if (state === 'error') {
    parts.push('Stopped');
  } else {
    // done
    parts.push(duration ? `Thought for ${duration}` : 'Thought');
  }

  parts.push(stepLabel);
  return parts.join(' · ');
}

/**
 * AIActivityTrail — collapsible vertical timeline of agent steps.
 *
 * @example
 *   <AIActivityTrail state="live">
 *     <AIActivityStep type="thinking" status="done">
 *       Considering whether to query the workflows table
 *     </AIActivityStep>
 *     <AIActivityStep type="tool" status="active" detail="12 results">
 *       Searching workflows
 *     </AIActivityStep>
 *   </AIActivityTrail>
 */
export const AIActivityTrail = forwardRef<HTMLDivElement, AIActivityTrailProps>(
  (
    {
      state           = 'live',
      expanded:       expandedProp,
      defaultExpanded,
      onToggle,
      duration,
      summary,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const isControlled = expandedProp !== undefined;

    // Uncontrolled state: track our own expanded value, seeded from
    // `defaultExpanded` if provided, else from the lifecycle state.
    const [internalExpanded, setInternalExpanded] = useState<boolean>(
      defaultExpanded ?? deriveDefaultExpanded(state),
    );

    // When the lifecycle transitions (live → done is the common one), update
    // the uncontrolled default unless the user has already toggled. We detect
    // "user has toggled" by tracking whether `state` changed — a simple
    // heuristic that matches the common case (collapse on completion only if
    // the user hasn't already opened or closed it manually).
    const [userToggled, setUserToggled] = useState(false);
    useEffect(() => {
      if (isControlled || userToggled) return;
      setInternalExpanded(deriveDefaultExpanded(state));
    }, [state, isControlled, userToggled]);

    const expanded = isControlled ? Boolean(expandedProp) : internalExpanded;

    const toggle = useCallback(() => {
      const next = !expanded;
      if (!isControlled) {
        setInternalExpanded(next);
        setUserToggled(true);
      }
      onToggle?.(next);
    }, [expanded, isControlled, onToggle]);

    // Walk the children once: count step-shaped elements for the summary,
    // inject the parent's `groupState`, and filter out pending steps so the
    // trail reads as a progressive log of work-so-far rather than a preview
    // of work-to-come. The total count includes pending steps so the summary
    // line ("4 steps") still reflects the consumer's intent.
    const { enhancedChildren, stepCount } = useMemo(() => {
      let totalSteps = 0;
      const enhanced = Children.map(children, (child) => {
        if (!isValidElement(child)) return child;
        // Only treat elements with `type` or `status` props as steps. Anything
        // else (custom rows the caller wants to interleave) passes through
        // unchanged.
        const childProps = child.props as Partial<AIActivityStepProps>;
        const looksLikeStep =
          'type' in childProps || 'status' in childProps;
        if (!looksLikeStep) return child;
        totalSteps += 1;
        // Hide pending — a future step shouldn't preview while another is
        // still running.
        if ((childProps.status ?? 'done') === 'pending') return null;
        return injectGroupState(child, state);
      });
      return { enhancedChildren: enhanced, stepCount: totalSteps };
    }, [children, state]);

    const summaryNode =
      summary ?? defaultSummary(state, stepCount, duration);

    return (
      <div
        ref={ref}
        data-state={state}
        data-expanded={expanded}
        className={clsx(styles.root, className)}
        {...rest}
      >
        <button
          type="button"
          className={styles.header}
          onClick={toggle}
          aria-expanded={expanded}
          aria-label={expanded ? 'Collapse activity trail' : 'Expand activity trail'}
        >
          <span className={styles.headerSummary}>{summaryNode}</span>
          <span
            className={clsx(
              styles.headerChevron,
              expanded && styles.headerChevronExpanded,
            )}
            aria-hidden
          >
            <ChevronDownIcon size={14} />
          </span>
        </button>

        <div
          className={clsx(
            styles.body,
            expanded ? styles.bodyExpanded : styles.bodyCollapsed,
          )}
          // Keep the body in the DOM even when collapsed so screen readers can
          // still find it; aria-hidden + visibility handle the visual hide.
          aria-hidden={!expanded}
        >
          <div className={styles.bodyInner}>
            <div className={styles.bodyContent}>
              {enhancedChildren}
              {/* Terminal "Done" marker — appended when the trail finishes
                  successfully. Lives outside the consumer's children so the
                  summary's step count still reflects the original list. */}
              {state === 'done' && (
                <AIActivityStep type="content" status="done" groupState="done">
                  Done
                </AIActivityStep>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  },
);

AIActivityTrail.displayName = 'AIActivityTrail';

/* ── Helper — cloneElement that preserves typing for our injected props ─ */

function injectGroupState(
  element: ReactElement,
  groupState: AIActivityTrailState,
): ReactElement {
  return cloneElement(element, { groupState } as Record<string, unknown>);
}
