import { forwardRef } from 'react';
import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from './ChartCard.module.css';

export interface ChartCardProps extends ComponentPropsWithoutRef<'div'> {
  /** Primary label (chart name). */
  title: string;
  /** Secondary label (description / time scope). */
  subtitle?: string;
  /** Top-right slot — typically a SegmentedControl for time-range. */
  action?: ReactNode;
  /** Large hero stat (e.g. "43%", "67%", "1,284"). Rendered between header and chart body. */
  value?: ReactNode;
  /** Trend indicator slot — typically a <ValueChangeLabel /> next to the hero value. */
  valueChange?: ReactNode;
  /** Optional inline content next to the hero value (small caption, secondary value, etc). */
  valueCaption?: ReactNode;
  /** Legend slot — pinned to the bottom-right of the card. */
  legend?: ReactNode;
  /** Use the recessed `--color-bg-secondary` surface instead of the primary card background. */
  secondary?: boolean;
  /** Chart graph content. */
  children: ReactNode;
}

export const ChartCard = forwardRef<HTMLDivElement, ChartCardProps>(
  (
    {
      title,
      subtitle,
      action,
      value,
      valueChange,
      valueCaption,
      legend,
      secondary,
      children,
      className,
      ...props
    },
    ref
  ) => (
    <div
      ref={ref}
      className={clsx(styles.root, secondary && styles.secondary, className)}
      {...props}
    >
      <div className={styles.header}>
        <div className={styles.headerText}>
          <h3 className={styles.title}>{title}</h3>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {action && <div className={styles.action}>{action}</div>}
      </div>

      {(value !== undefined || valueChange || valueCaption) && (
        <div className={styles.hero}>
          {value !== undefined && <span className={styles.heroValue}>{value}</span>}
          {valueChange && <span className={styles.heroChange}>{valueChange}</span>}
          {valueCaption && <span className={styles.heroCaption}>{valueCaption}</span>}
        </div>
      )}

      <div className={styles.body}>{children}</div>

      {legend && <div className={styles.legend}>{legend}</div>}
    </div>
  )
);

ChartCard.displayName = 'ChartCard';
