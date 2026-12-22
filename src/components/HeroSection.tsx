import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ArrowRight, Star } from 'lucide-react';
import { IMAGES, PROOF_METRICS } from '../data/cleancouData';

interface HeroSectionProps {
  onBookClick: () => void;
  onExploreClick: () => void;
}

/**
 * Recreates the reference video's iconic Hero composition (0:02–0:03):
 * - Crisp warm off-white editorial canvas (#F5F4F0)
 * - Bold tight deep-navy headline on left with calm body copy & dual CTAs
 * - Sunlit editorial interior photo framed right beside the towering live 3D Yellow Spray Bottle
 * - Full-width high-contrast dark navy 4-column stats bar directly beneath the hero split
 */
export const HeroSection: React.FC<HeroSectionProps> = ({ onBookClick, onExploreClick }) => {
  const heroRef = useRef<HTMLElement>(null);
  const [imgErr, setImgErr] = useState(false);

  useEffect(() => {
    const el = heroRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-hero-item]'),
        { y: 18, opacity: 0.92 },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform',
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={heroRef}
      className="editorial-grid-bg pt-20 md:pt-[88px] text-[#071426] flex flex-col justify-between"
    >
      {/* Main Hero Split matching video frame 0:02–0:03 */}
      <div className="max-w-7xl mx-auto w-full px-5 sm:px-8 pt-10 pb-12 md:pt-14 md:pb-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
          {/* Left Column: Typography & Primary CTAs */}
          <div className="lg:col-span-6 pr-0 lg:pr-6">
            <div
              data-hero-item
              className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-[#0B1F3A]/70 mb-5"
            >
              <span className="inline-flex items-center gap-0.5 text-[#EAB308]" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} className="w-3.5 h-3.5 fill-current" />
                ))}
              </span>
              <span className="font-mono-num text-[#071426] font-semibold">4.9</span>
              <span aria-hidden="true">·</span>
              <span>1,120+ verified home &amp; office visits</span>
            </div>

            <h1
              data-hero-item
              className="font-display font-extrabold text-[#071426] tracking-[-0.035em] leading-[1.02]"
              style={{ fontSize: 'clamp(2.55rem, 5.1vw, 4.35rem)' }}
            >
              A Cleaner Space.
              <br />
              A Better Life.
            </h1>

            <p
              data-hero-item
              className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-lg"
            >
              Instant fixed pricing for homes, deep cleans, upholstery, and after-hours offices—
              backed by HEPA-13 filtration, eco-safe formulas, and our 24-hour re-clean guarantee.
            </p>

            <div data-hero-item className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={onBookClick}
                className="inline-flex items-center justify-center gap-2.5 min-h-12 px-7 py-3.5 text-sm sm:text-base font-semibold text-white bg-[#071426] hover:bg-[#0066FF] active:scale-[0.98] rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Book a Cleaning</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center justify-center min-h-12 px-6 py-3.5 text-sm sm:text-base font-semibold text-[#071426] bg-white hover:bg-[#FACC15]/25 border border-[#0B1F3A]/20 rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Services
              </button>
            </div>

            <p data-hero-item className="mt-6 text-xs text-slate-500">
              Click the 3D yellow spray bottle to test mist · Scroll down to watch it move through every section
            </p>
          </div>

          {/* Right Column: Lifestyle Interior Card framing the towering live 3D Yellow Spray Bottle */}
          <div className="lg:col-span-6 relative">
            <div
              data-hero-item
              className="relative w-full aspect-[4/3] lg:aspect-[5/4] rounded-2xl overflow-hidden border border-[#0B1F3A]/10 bg-[#0B1F3A] shadow-lg lg:mr-14"
            >
              {imgErr ? (
                <div className="w-full h-full bg-gradient-to-br from-[#0B1F3A] to-[#133057]" />
              ) : (
                <img
                  src={IMAGES.serviceDeepClean}
                  alt="Spotless sunlit modern living room maintained by Jalsa Home Cleaning professionals"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErr(true)}
                  className="w-full h-full object-cover"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#050E1D]/75 via-[#050E1D]/20 to-transparent"
              />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-3 text-xs text-white">
                <span className="font-semibold">Eco-Safe Residential &amp; Commercial</span>
                <span className="font-mono-num text-[#FACC15]">Fixed quotes</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Width High-Contrast Dark Navy Stats Strip matching video frame 0:03 */}
      <div className="w-full bg-[#071426] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-7 md:py-9">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-y-7 gap-x-6 lg:divide-x lg:divide-white/12">
            {PROOF_METRICS.map((metric, idx) => (
              <div
                key={metric.label}
                className={idx === 0 ? 'lg:pr-8' : 'lg:px-8'}
              >
                <div className="font-mono-num text-3xl sm:text-4xl font-semibold text-white tracking-tight">
                  {metric.value}
                </div>
                <div className="mt-1 text-sm font-medium text-[#FACC15]">
                  {metric.label}
                </div>
                <div className="mt-0.5 text-xs text-white/60 leading-snug">
                  {metric.detail}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
