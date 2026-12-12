/** Consistent icon container styling for feature/stat cards. */
import type { HTMLAttributes, ElementType } from 'react';

type Props = HTMLAttributes<HTMLSpanElement> & {
  as?: ElementType;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'default' | 'accent' | 'gold' | 'emerald';
};

const sizeStyles = {
  sm: 'h-8 w-8',
  md: 'h-11 w-11',
  lg: 'h-12 w-12',
  xl: 'h-14 w-14',
};

const variantStyles = {
  default: 'bg-gradient-to-br from-[#6366f1]/20 to-[#8b5cf6]/20 text-[#a5b4fc]',
  accent: 'bg-gradient-to-br from-[#6366f1]/20 to-[#8b5cf6]/20 text-[#a5b4fc]',
  gold: 'bg-gradient-to-br from-[#f5c26b]/20 to-[#f59e0b]/20 text-[#f5c26b]',
  emerald: 'bg-gradient-to-br from-[#10b981]/20 to-[#059669]/20 text-[#34d399]',
};

export const IconWrapper = ({
  as: Tag = 'span',
  size = 'md',
  variant = 'default',
  className = '',
  children,
  ...props
}: Props) => {
  return (
    <Tag
      className={`
        inline-flex items-center justify-center rounded-xl ring-1 ring-white/10
        ${sizeStyles[size]}
        ${variantStyles[variant]}
        ${className}
      `.trim()}
      {...props}
    >
      {children}
    </Tag>
  );
};

IconWrapper.displayName = 'IconWrapper';