/** Section spacing wrapper to keep vertical rhythm consistent across pages. */
import type { PropsWithChildren } from 'react';
import { Container } from './Container';

type Props = PropsWithChildren<{ className?: string; containerClassName?: string; id?: string; noContainer?: boolean }>;

export function Section({ children, className = '', containerClassName = '', id, noContainer = false }: Props) {
  return (
    <section id={id} className={`py-16 md:py-24 ${className}`.trim()}>
      {noContainer ? <>{children}</> : <Container className={containerClassName}>{children}</Container>}
    </section>
  );
}