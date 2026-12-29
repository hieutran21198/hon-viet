import type { ButtonHTMLAttributes, PropsWithChildren } from 'react';

type Props = PropsWithChildren<ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'primary' | 'ghost' | 'soft' }>;

export function Button({ variant = 'primary', className = '', ...props }: Props) {
  return <button className={`btn btn-${variant} ${className}`.trim()} {...props} />;
}
