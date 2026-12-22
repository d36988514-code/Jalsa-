import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../data/cleancouData';

gsap.registerPlugin(ScrollTrigger);

export const ReviewsSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const [pageSize, setPageSize] = useState<number>(() =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 1 : 2,
  );
  const [pageIndex, setPageIndex] = useState(0);

  useEffect(() => {
    const onResize = () => {
      const nextSize = window.innerWidth < 768 ? 1 : 2;
      setPageSize((prev) => {
        if (prev !== nextSize) setPageIndex(0);
        return nextSize;
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const totalPages = Math.max(1, Math.ceil(CUSTOMER_REVIEWS.length / pageSize));
  const safePageIndex = Math.min(pageIndex, totalPages - 1);
  const visibleReviews = CUSTOMER_REVIEWS.slice(
    safePageIndex * pageSize,
    safePageIndex * pageSize + pageSize,
  );

  const handlePrev = () => {
    setPageIndex((prev) => (prev - 1 + totalPages) % totalPages);
  };

  const handleNext = () => {
    setPageIndex((prev) => (prev + 1) % totalPages);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') handlePrev();
    if (e.key === 'ArrowRight') handleNext();
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-review-card]'),
        { y: 20, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 80%',
            once: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="reviews"
      ref={sectionRef}
      className="bg-[#F5F4F0] text-[#071426] py-20 md:py-28 border-b border-[#0B1F3A]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="lg:mr-14 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12 pb-8 border-b border-[#0B1F3A]/12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0066FF] tracking-wide mb-2.5">
              Customer Reviews
            </p>
            <h2
              className="font-display font-extrabold tracking-[-0.03em] text-[#071426] leading-[1.06]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
            >
              Trusted by homeowners and operations teams alike.
            </h2>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <div className="font-mono-num text-3xl sm:text-4xl font-semibold text-[#071426]">
              4.9
            </div>
            <div className="text-xs text-slate-600 leading-snug">
              <div className="flex items-center gap-0.5 text-[#EAB308] mb-1" aria-label="5 out of 5 stars">
                {[0, 1, 2, 3, 4].map((s) => (
                  <Star key={s} className="w-3.5 h-3.5 fill-current" />
                ))}
              </div>
              <div>1,120+ verified visits</div>
            </div>
          </div>
        </div>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Customer reviews carousel"
          tabIndex={0}
          onKeyDown={handleKeyDown}
          className="lg:mr-14 focus:outline-none"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {visibleReviews.map((review) => (
              <blockquote
                key={review.id}
                data-review-card
                className="bg-white rounded-xl border border-slate-200/80 p-7 sm:p-8 flex flex-col justify-between gap-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div
                      className="flex items-center gap-0.5 text-[#0066FF]"
                      aria-label={`${review.rating} out of 5 stars`}
                    >
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <span className="text-xs text-slate-500">{review.date}</span>
                  </div>

                  <p className="text-base sm:text-lg text-[#0B1F3A] leading-relaxed font-normal">
                    “{review.quote}”
                  </p>
                </div>

                <footer className="pt-5 border-t border-slate-100 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                  <div>
                    <div className="font-display font-bold text-sm text-[#0B1F3A]">
                      {review.name}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {review.role} · {review.location}
                    </div>
                  </div>
                  <div className="text-xs text-[#0066FF] font-medium sm:text-right">
                    <div>{review.service}</div>
                    <div className="text-slate-500 font-normal mt-0.5">{review.outcome}</div>
                  </div>
                </footer>
              </blockquote>
            ))}
          </div>

          {/* Carousel Controls */}
          <div className="mt-8 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2" role="tablist" aria-label="Review pages">
              {Array.from({ length: totalPages }).map((_, idx) => {
                const active = idx === safePageIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show reviews page ${idx + 1} of ${totalPages}`}
                    onClick={() => setPageIndex(idx)}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      active
                        ? 'w-7 bg-[#071426]'
                        : 'w-2 bg-[#0B1F3A]/20 hover:bg-[#0B1F3A]/45'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono-num text-xs text-slate-500 mr-2">
                {safePageIndex + 1} / {totalPages}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous reviews"
                className="w-10 h-10 rounded-md bg-white hover:bg-[#FACC15] border border-[#0B1F3A]/15 text-[#071426] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next reviews"
                className="w-10 h-10 rounded-md bg-white hover:bg-[#FACC15] border border-[#0B1F3A]/15 text-[#071426] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
