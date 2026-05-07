import clsx from 'clsx';
import type { HTMLAttributes } from 'react';
import styles from './Card.module.css';

type Accent = 'cyan' | 'orange' | 'none';

export function Card({
  accent = 'none',
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { accent?: Accent }) {
  return <div className={clsx(styles.card, accent !== 'none' && styles[accent], className)} {...rest} />;
}

export function CardBody({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={clsx(styles.body, className)} {...rest} />;
}
