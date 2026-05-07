import clsx from 'clsx';
import type { InputHTMLAttributes, LabelHTMLAttributes, TextareaHTMLAttributes } from 'react';
import styles from './Input.module.css';

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={clsx(styles.input, className)} {...rest} />;
}

export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={clsx(styles.input, styles.textarea, className)} {...rest} />;
}

export function InputLabel({ className, ...rest }: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={clsx(styles.label, className)} {...rest} />;
}
