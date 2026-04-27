/* ─────────────────────────────────────────────────────────────────────────────
   Alloy · AIActivityStep
   A single row inside <AIActivityTrail>. Renders an icon (driven by `type`),
   a label, and an optional detail string. Status drives the visual emphasis:
     · `pending` — muted, no animation (queued, not yet started)
     · `active`  — full color, subtle pulse on the icon
     · `done`    — full color, static
     · `error`   — error-color icon + text
   ───────────────────────────────────────────────────────────────────────────── */

import { forwardRef, useCallback, useEffect, useState } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import { MessageDotsSquareIcon } from '../../icons/MessageDotsSquareIcon';
import { SearchMdIcon }          from '../../icons/SearchMdIcon';
import { File04Icon }            from '../../icons/File04Icon';
import { Globe01Icon }           from '../../icons/Globe01Icon';
import { Code02Icon }            from '../../icons/Code02Icon';
import { Tool01Icon }            from '../../icons/Tool01Icon';
import { CheckIcon }             from '../../icons/CheckIcon';
import { AlertCircleIcon }       from '../../icons/AlertCircleIcon';
import { ChevronDownIcon }       from '../../icons/ChevronDownIcon';
import styles from './AIActivityTrail.module.css';
import type { AIActivityTrailState } from './AIActivityTrail';

export type AIActivityStepType =
  | 'thinking'   // reasoning / planning
  | 'tool'       // generic tool call (no built-in icon match)
  | 'search'     // database / index search
  | 'file'       // file read / write
  | 'web'        // web fetch / browse
  | 'code'       // code execution
  | 'content';   // content generated / written back

export type AIActivityStepStatus = 'pending' | 'active' | 'done' | 'error';

export interface AIActivityStepProps
  extends Omit<ComponentPropsWithoutRef<'div'>, 'children'> {
  /** What kind of activity this row represents. Drives the icon. */
  type: AIActivityStepType;
  /** Lifecycle of this individual step. @default 'done' */
  status?: AIActivityStepStatus;
  /**
   * Optional trailing detail — typically a result count or short qualifier.
   * Rendered as muted text after the label, separated by " · ".
   * Examples: "12 results", "234 lines", "200 OK".
   */
  detail?: ReactNode;
  /** Override the default icon for this step type. */
  icon?: ReactNode;
  /** The primary label — e.g. "Searching workflows", "Reading BuilderPage.tsx". */
  children: ReactNode;
  /**
   * Sub-activity log lines rendered beneath the step's primary label,
   * indented under the icon. Each new entry mounts with a typewriter
   * reveal animation (clip-based, no JS) while the parent trail is `live`.
   * Once the trail transitions to `done` / `error`, new entries appear
   * without animation so a stalled run doesn't feel busy.
   *
   * Append-only is the intended usage — push new lines onto the end as
   * the agent emits them. Reordering or removing items isn't supported
   * (it'll re-trigger animations on existing lines).
   *
   * Items can be strings (rendered as monospace log lines) or any
   * ReactNode for richer content.
   */
  subActivities?: ReactNode[];
  /**
   * Injected by <AIActivityTrail>. Lets the row know whether the parent run
   * is still live; once the run is `done`, animations stop even on rows
   * still marked `active` (so cancelled/orphaned active rows go static).
   * @internal
   */
  groupState?: AIActivityTrailState;
}

const DEFAULT_ICON_FOR_TYPE: Record<AIActivityStepType, ReactNode> = {
  thinking: <MessageDotsSquareIcon size={14} />,
  tool:     <Tool01Icon            size={14} />,
  search:   <SearchMdIcon          size={14} />,
  file:     <File04Icon            size={14} />,
  web:      <Globe01Icon           size={14} />,
  code:     <Code02Icon            size={14} />,
  content:  <CheckIcon             size={14} />,
};

export const AIActivityStep = forwardRef<HTMLDivElement, AIActivityStepProps>(
  (
    {
      type,
      status     = 'done',
      detail,
      icon,
      subActivities,
      groupState = 'done',
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    // Steps marked `active` only animate while the parent trail is `live`.
    // Once the trail completes, even a step that was never updated to `done`
    // should stop pulsing — otherwise an interrupted run feels glitchy.
    const animate = status === 'active' && groupState === 'live';

    // Typewriter reveal on new sub-activity lines runs only while THIS step
    // is the live work-in-progress. Done/error/pending steps render the
    // list statically (re-expanding a completed step shouldn't replay the
    // typing animation on lines the user has already seen).
    const subActivitiesAnimating = status === 'active' && groupState === 'live';

    // Sub-step expansion — auto-derived from status (active or error stays
    // open so the user can follow / debug; done collapses), with a manual
    // override that resets whenever status changes so each lifecycle phase
    // starts from the auto default.
    const autoExpanded = status === 'active' || status === 'error';
    const [expandOverride, setExpandOverride] = useState<boolean | null>(null);
    const subExpanded = expandOverride !== null ? expandOverride : autoExpanded;
    useEffect(() => { setExpandOverride(null); }, [status]);
    const toggleSub = useCallback(
      () => setExpandOverride(!subExpanded),
      [subExpanded],
    );

    const hasSubActivities = !!subActivities && subActivities.length > 0;
    const subCount = subActivities?.length ?? 0;

    const iconNode =
      status === 'error' ? <AlertCircleIcon size={14} />
      : icon ?? DEFAULT_ICON_FOR_TYPE[type];

    return (
      <div
        ref={ref}
        data-step-type={type}
        data-step-status={status}
        className={clsx(
          styles.step,
          styles[`step-${status}`],
          animate && styles.stepAnimating,
          className,
        )}
        {...rest}
      >
        <span className={styles.stepIcon} aria-hidden>
          {iconNode}
        </span>
        <span className={styles.stepBody}>
          {/* Head row — label + optional " · detail". Wrapped so the pill
              and sub-activity list below stack as separate flex rows. */}
          <span className={styles.stepHead}>
            <span className={styles.stepLabel}>{children}</span>
            {detail != null && (
              <>
                <span className={styles.stepSeparator} aria-hidden> · </span>
                <span className={styles.stepDetail}>{detail}</span>
              </>
            )}
          </span>


          {hasSubActivities && (
            <>
              {/* Pill toggle — visible whenever a step has sub-activities,
                  shows the count + a rotating chevron as the affordance for
                  expand/collapse. Auto-collapses on completion via the
                  `subExpanded` state above. */}
              <button
                type="button"
                className={styles.subToggle}
                onClick={toggleSub}
                aria-expanded={subExpanded}
                data-expanded={subExpanded || undefined}
              >
                <span className={styles.subToggleCount}>
                  {subCount} {subCount === 1 ? 'step' : 'steps'}
                </span>
                <span className={styles.subToggleChevron} aria-hidden>
                  <ChevronDownIcon size={10} />
                </span>
              </button>

              {/* Collapsible region — grid-template-rows trick gives a
                  CSS-only height transition without JS measurement. */}
              <div
                className={clsx(
                  styles.subActivityWrap,
                  subExpanded ? styles.subActivityExpanded : styles.subActivityCollapsed,
                )}
                aria-hidden={!subExpanded}
              >
                <div className={styles.subActivityClip}>
                  <ul
                    className={styles.subActivityList}
                    data-animating={subActivitiesAnimating || undefined}
                  >
                    {subActivities!.map((item, idx) => (
                      // Index-as-key is intentional: we expect append-only
                      // updates, so a stable index lets React identify
                      // already-rendered lines and skip re-mounting them.
                      // New lines mount with the typewriter animation;
                      // existing lines stay put.
                      <li key={idx} className={styles.subActivity}>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          )}
        </span>
      </div>
    );
  },
);

AIActivityStep.displayName = 'AIActivityStep';
