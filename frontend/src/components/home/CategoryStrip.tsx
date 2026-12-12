/** Landing page category shortcuts linking into filtered event listings. */
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { IMAGES } from '@/assets/images';
import { Section } from '@/components/ui/Section';
import { SectionHeading } from '@/components/ui/SectionHeading';

const categories = [
  { name: 'Music', desc: 'Concerts & live nights', image: IMAGES.categories.music },
  { name: 'Sports', desc: 'Games that thrill', image: IMAGES.categories.sports },
  { name: 'Comedy', desc: 'Laugh out loud', image: IMAGES.categories.comedy },
  { name: 'Tech', desc: 'Ideas & innovation', image: IMAGES.categories.tech },
  { name: 'Festivals', desc: 'Moments that last', image: IMAGES.categories.festivals },
  { name: 'Theatre', desc: 'Stories on stage', image: IMAGES.categories.theatre },
];

export function CategoryStrip() {
  return (
    <Section className="bg-[#090e19]">
      <SectionHeading
        eyebrow="Browse by category"
        title="Whatever moves you"
        description="From front-row concerts to centre-stage theatre—find experiences made for you."
      />

      <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => (
          <Link
            key={c.name}
            to={`/events?category=${encodeURIComponent(c.name.toLowerCase())}`}
            className="group relative isolate overflow-hidden rounded-[20px] border border-white/10 bg-[#11182a] transition-all duration-300 hover:border-white/[0.14] hover:-translate-y-1"
          >
            <div className="aspect-[16/10]">
              <img
                src={c.image}
                alt={`${c.name} events`}
                loading="lazy"
                width={1200}
                height={750}
                className="h-full w-full object-cover opacity-75 transition duration-700 group-hover:scale-[1.05] group-hover:opacity-90"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-t from-[#070b14] via-[#070b14]/30 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6">
              <div>
                <p className="font-['Plus_Jakarta_Sans'] text-2xl font-semibold tracking-[-0.01em] text-white">{c.name}</p>
                <p className="mt-1 text-sm text-[#c1cada]">{c.desc}</p>
              </div>
              <span className="mb-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white backdrop-blur transition group-hover:bg-white/[0.14]">
                <ArrowUpRight size={20} strokeWidth={1.75} />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </Section>
  );
}