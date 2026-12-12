/** Glass-styled surface wrapper used across premium dark UI sections. */
import type { PropsWithChildren } from 'react';

type Props = PropsWithChildren<{
  className?: string;
  as?: 'div' | 'article' | 'section';
  hover?: boolean;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}>;

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-6',
  lg: 'p-8',
};

export function GlassCard({ children, className = '', as: Tag = 'div', hover = false, padding = 'md' }: Props) {
  return (
    <Tag
      className={`
        rounded-[20px] border border-white/10 bg-[#11182a] backdrop-blur-sm
        ${hover ? 'transition-all duration-300 hover:-translate-y-1.5 hover:border-white/[0.14] hover:shadow-[0_24px_60px_rgba(0,0,0,0.35)]' : ''}
        ${paddingMap[padding]}
        ${className}
      `.trim()}
    >
      {children}
    </Tag>
  );
}