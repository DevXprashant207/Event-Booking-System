/** Reusable section heading (eyebrow/title/description) pattern. */
type Props = {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
};

export function SectionHeading({ eyebrow, title, description, align = 'left', className = '' }: Props) {
  const center = align === 'center';
  return (
    <div className={`${center ? 'mx-auto max-w-2xl text-center' : 'max-w-2xl'} ${className}`.trim()}>
      {eyebrow && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8b93ff]">{eyebrow}</p>
      )}
      <h2 className="mt-6 font-['Plus_Jakarta_Sans'] text-[clamp(2rem,4vw,3rem)] font-bold leading-[1.05] tracking-[-0.02em] text-white">
        {title}
      </h2>
      {description && <p className="mt-4 text-base leading-[1.75] text-[#9aa4bf]">{description}</p>}
    </div>
  );
}