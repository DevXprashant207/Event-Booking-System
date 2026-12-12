/** Link styled like the Button primitive for navigation CTAs. */
import { Link as RouterLink, type To } from 'react-router-dom';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';

type SharedProps = {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  children: React.ReactNode;
};

type LinkButtonProps = SharedProps & {
  to: To;
  href?: never;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'to'>;

type HrefButtonProps = SharedProps & {
  to?: never;
  href: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'to'>;

type ButtonOnlyProps = SharedProps & {
  to?: never;
  href?: never;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'>;

export type Props = LinkButtonProps | HrefButtonProps | ButtonOnlyProps;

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

export const LinkButton = ({
  variant = 'primary',
  size = 'md',
  className = '',
  to,
  href,
  children,
  ...props
}: Props) => {
  const baseClass = `${variantStyles[variant]} ${sizeStyles[size]} ${className}`.trim();

  if (to) {
    return (
      <RouterLink className={baseClass} {...(props as Record<string, unknown>)} to={to}>
        {children}
      </RouterLink>
    );
  }

  if (href) {
    return (
      <a className={baseClass} href={href} {...(props as Record<string, unknown>)}>
        {children}
      </a>
    );
  }

  return (
    <button className={baseClass} type="button" {...(props as Record<string, unknown>)}>
      {children}
    </button>
  );
};

LinkButton.displayName = 'LinkButton';