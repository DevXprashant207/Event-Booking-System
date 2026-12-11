import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { IMAGES } from '@/assets/images';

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
    <section className="bg-[#090e19] py-24 sm:py-28">
      <div className="mx-auto max-w-[1280px] px-5 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#8b93ff]">Browse by category</p>
          <h2 className="mt-4 font-display text-3xl font-bold tracking-[-0.02em] text-white sm:text-4xl lg:text-5xl">
            Whatever moves you
          </h2>
          <p className="mt-4 text-base leading-7 text-[#9aa4bf]">
            From front-row concerts to centre-stage theatre—find experiences made for you.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.name}
              to={`/events?category=${encodeURIComponent(c.name.toLowerCase())}`}
              className="group relative isolate overflow-hidden rounded-2xl border border-white/[0.06] bg-[#11182a]"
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
                  <p className="font-display text-2xl font-semibold tracking-[-0.01em] text-white">{c.name}</p>
                  <p className="mt-1 text-sm text-[#c1cada]">{c.desc}</p>
                </div>
                <span className="mb-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.06] text-white backdrop-blur transition group-hover:bg-white/[0.14]">
                  <ArrowUpRight size={16} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
