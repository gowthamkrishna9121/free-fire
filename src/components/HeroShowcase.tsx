import { useEffect, useState } from 'react';
import { FreeFireLogo } from './FreeFireLogo';

interface ShowcaseSlide {
  id: string;
  title: string;
  headline: string;
  caption: string;
  image: string;
  alt: string;
}

const SLIDES: ShowcaseSlide[] = [
  {
    id: 'bermuda',
    title: 'Bermuda Dusk',
    headline: 'Drop in. Outlast every squad.',
    caption:
      'Access your survivor profile, ranked progress, and event rewards from one place.',
    image: '/src/assets/images/free_fire_hero_battleground_1797658507808.jpg',
    alt: 'Armored Free Fire survivor standing on a rain-slicked rooftop overlooking a dusk skyline with an orange flare',
  },
  {
    id: 'extraction',
    title: 'Supply Zone',
    headline: 'Built for the final circle.',
    caption:
      'Sync your region settings, squad identity, and security preferences seamlessly.',
    image: '/src/assets/images/free_fire_hero_booyah_1797658509035.jpg',
    alt: 'Tactical operative taking cover beside a steel shipping crate in a coastal battleground at sunset',
  },
  {
    id: 'harbor',
    title: 'Harbor Drop',
    headline: 'Claim every airdrop first.',
    caption:
      'Sign in quickly with email or Google to jump straight into your next match.',
    image: '/src/assets/images/free_fire_hero_dropzone_1797658507617.jpg',
    alt: 'Parachute supply drop crate on a twilight harbor dock emitting a fiery orange smoke plume',
  },
];

export function HeroShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, 8500);
    return () => window.clearInterval(timer);
  }, []);

  const activeSlide = SLIDES[activeIndex];

  return (
    <aside
      aria-label="Free Fire featured artwork"
      className="relative flex flex-col justify-between overflow-hidden bg-[#0E1014] min-h-[240px] lg:min-h-screen w-full"
    >
      {/* Background slides with crossfade & CSS fallback */}
      <div className="absolute inset-0">
        {SLIDES.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const isBroken = Boolean(failedImages[slide.id]);

          return (
            <div
              key={slide.id}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              {isBroken ? (
                <div className="w-full h-full bg-gradient-to-br from-[#1C1612] via-[#101216] to-[#0A0B0D]" />
              ) : (
                <img
                  src={slide.image}
                  alt={slide.alt}
                  referrerPolicy="no-referrer"
                  onError={() =>
                    setFailedImages((prev) => ({ ...prev, [slide.id]: true }))
                  }
                  className={`w-full h-full object-cover object-center ${
                    isActive ? 'animate-ken-burns' : ''
                  }`}
                />
              )}
            </div>
          );
        })}

        {/* Measured contrast scrims for legible typography over key art */}
        <div className="absolute inset-0 z-20 bg-gradient-to-t from-[#0A0B0D] via-[#0A0B0D]/45 to-[#0A0B0D]/35" />
        <div className="hidden lg:block absolute inset-y-0 right-0 w-24 z-20 bg-gradient-to-l from-[#0A0B0D] to-transparent" />
      </div>

      {/* Top brand mark */}
      <div className="relative z-30 flex items-center justify-between px-6 py-6 sm:px-10 sm:py-8">
        <FreeFireLogo size="md" />
        <span className="hidden sm:inline text-xs font-medium tracking-[0.08em] uppercase text-[#E4E4E7]/75 whitespace-nowrap">
          Player Portal
        </span>
      </div>

      {/* Bottom editorial caption & interactive slide switch */}
      <div className="relative z-30 px-6 pb-7 pt-16 sm:px-10 sm:pb-10 lg:pb-12">
        <div key={activeSlide.id} className="max-w-lg animate-panel-enter">
          <h2 className="font-display font-bold text-3xl sm:text-5xl lg:text-[3.5rem] leading-[0.98] tracking-[-0.01em] text-[#F4F4F5] [text-wrap:balance]">
            {activeSlide.headline}
          </h2>
          <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#D4D4D8]/90 max-w-md hidden sm:block">
            {activeSlide.caption}
          </p>
        </div>

        {/* Scene selector buttons */}
        <div
          className="mt-6 lg:mt-8 flex items-center gap-6 border-t border-white/15 pt-4"
          role="tablist"
          aria-label="Featured scenes"
        >
          {SLIDES.map((slide, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`group flex flex-col items-start text-left transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A1F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0B0D] rounded-sm ${
                  isSelected
                    ? 'text-[#F4F4F5]'
                    : 'text-[#A1A6B0] hover:text-[#E4E4E7]'
                }`}
              >
                <span className="flex items-center gap-2 text-xs font-medium whitespace-nowrap">
                  <span className="font-mono tabular-nums text-[11px] text-[#FF5A1F]">
                    0{idx + 1}
                  </span>
                  <span>{slide.title}</span>
                </span>
                <span
                  className={`mt-2 h-[2px] w-full transition-all duration-300 ${
                    isSelected
                      ? 'bg-[#FF5A1F]'
                      : 'bg-white/15 group-hover:bg-white/35'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </div>
    </aside>
  );
}
