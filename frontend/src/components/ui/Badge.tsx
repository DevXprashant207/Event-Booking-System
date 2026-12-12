/** Small status/category badge UI primitive. */
import type { HTMLAttributes } from 'react';

type Props = HTMLAttributes<HTMLSpanElement> & {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'vip';
  size?: 'sm' | 'md';
};

const variantStyles = {
  default: 'border-white/10 bg-black/25 text-white',
  success: 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/20',
  warning: 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/20',
  danger: 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/20',
  info: 'bg-[#6366f1]/15 text-[#a5b4fc] ring-1 ring-[#6366f1]/20',
  vip: 'border-[#8b5cf6]/40 bg-[#8b5cf6]/15 text-[#efe8ff]',
};

const sizeStyles = {
  sm: 'h-6 px-2 text-[10px]',
  md: 'h-7 px-3 text-[11px]',
};

export const Badge = ({ variant = 'default', size = 'md', className = '', children, ...props }: Props) => {
  return (
    <span
      className={`
        inline-flex items-center rounded-full px-3 text-[11px] font-medium backdrop-blur-md
        ${variantStyles[variant]}
        ${sizeStyles[size]}
        ${className}
      `.trim()}
      {...props}
    >
      {children}
    </span>
  );
};

Badge.displayName = 'Badge';