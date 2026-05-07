import clsx from 'clsx';
import type { HTMLAttributes } from 'react';
import styles from './Badge.module.css';

type Variant = 'orange' | 'cyan' | 'deepOrange' | 'deepCyan' | 'lightOrange' | 'black';

export function Badge({
  variant = 'orange',
  className,
  ...rest
}: HTMLAttributes<HTMLSpanElement> & { variant?: Variant }) {
  return <span className={clsx(styles.badge, styles[variant], className)} {...rest} />;
}
