/** Landing page composition (hero, featured events, trust/how-it-works, CTA). */
import { HeroSection } from '@/components/home/HeroSection';
import { SearchBar } from '@/components/home/SearchBar';
import { StatsStrip } from '@/components/home/StatsStrip';
import { FeaturedEventsSection } from '@/components/home/FeaturedEventsSection';
import { CategoryStrip } from '@/components/home/CategoryStrip';
import { HowItWorks } from '@/components/home/HowItWorks';
import { TrustSection } from '@/components/home/TrustSection';
import { FinalCta } from '@/components/home/FinalCta';

export function HomePage() {
  return (
    <div className="bg-[#070b14]">
      <HeroSection />
      <SearchBar />
      <div className="pt-16 md:pt-24">
        <StatsStrip />
      </div>
      <FeaturedEventsSection />
      <CategoryStrip />
      <HowItWorks />
      <TrustSection />
      <FinalCta />
    </div>
  );
}
