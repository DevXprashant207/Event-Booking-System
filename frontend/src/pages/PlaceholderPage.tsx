/** Generic placeholder page used for unfinished/demo routes. */
import { Container } from '@/components/ui/Container';

interface Props { title: string; description: string; }

export function PlaceholderPage({ title, description }: Props) {
  return (
    <div className="bg-[#070b14] pt-[72px]">
      <Container className="py-16 md:py-24">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8b93ff]">Coming in next phases</p>
        <h1 className="mt-4 font-display text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.1] tracking-[-0.02em] text-white">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#9aa4bf]">{description}</p>
        <div className="mt-12 rounded-[20px] border border-white/10 bg-[#0e1424] p-8 text-sm leading-7 text-[#9aa4bf]">
          UI and backend integration for this page will be implemented in the assigned phase.
        </div>
      </Container>
    </div>
  );
}
