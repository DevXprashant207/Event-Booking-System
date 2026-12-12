/** Reusable button primitive with shared styling variants/sizes. */
import type { ButtonHTMLAttributes } from 'react';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
};

const variantStyles = {
  primary: 'group relative inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#6366f1] to-[#8b5cf6] px-6 text-sm font-semibold text-white shadow-[0_10px_30px_rgba(99,102,241,0.35)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(99,102,241,0.45)]',
  secondary: 'inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.03] px-6 text-sm font-semibold text-white backdrop-blur transition-all duration-200 hover:bg-white/[0.07]',
  ghost: 'inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.03] px-6 text-sm font-semibold text-[#e6ebf5] backdrop-blur transition-all duration-200 hover:bg-white/[0.07]',
  outline: 'inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-white/10 bg-white/[0.03] px-6 text-sm font-semibold text-[#e6ebf5] backdrop-blur transition-all duration-200 hover:bg-white/[0.07]',
};

const sizeStyles = {
  sm: 'h-10 px-4 text-xs',
  md: 'h-12 px-6 text-sm',
  lg: 'h-14 px-8 text-base',
};

export const Button = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  className = '',
  disabled,
  children,
  ...props
}: Props) => {
  return (
    <button
      className={`${variantStyles[variant]} ${sizeStyles[size]} ${disabled || isLoading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`.trim()}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading && (
        <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
        </svg>
      )}
      {children}
    </button>
  );
};

Button.displayName = 'Button';