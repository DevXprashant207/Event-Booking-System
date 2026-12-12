/** Layout container that enforces the shared max width and horizontal padding. */
import type { PropsWithChildren } from 'react';

type Props = PropsWithChildren<{ className?: string; as?: 'div' | 'section' | 'nav' | 'header' | 'footer' | 'main' }>;

export function Container({ children, className = '', as: Tag = 'div' }: Props) {
  return <Tag className={`mx-auto w-full max-w-[1240px] px-6 md:px-10 ${className}`.trim()}>{children}</Tag>;
}