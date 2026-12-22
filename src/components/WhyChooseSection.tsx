import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { WHY_PILLARS } from '../data/cleancouData';

gsap.registerPlugin(ScrollTrigger);

/**
 * Recreates the reference video's crisp light editorial value strip (frame 0:12):
 * "What you get that the cheap quote doesn't." with 4 clean hairline columns.
 */
export const WhyChooseSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-why-col]'),
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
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
      id="why-us"
      ref={sectionRef}
      className="bg-white text-[#071426] py-20 md:py-28 border-b border-[#0B1F3A]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14 lg:mr-14">
          <p className="text-xs font-medium text-[#0066FF] tracking-wide mb-2.5">
            Why Jalsa Home Cleaning
          </p>
          <h2
            className="font-display font-extrabold tracking-[-0.03em] text-[#071426] leading-[1.06]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
          >
            What you get that the cheap quote doesn’t.
          </h2>
        </div>

        <div className="lg:mr-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-[#0B1F3A]/15 pt-10">
          {WHY_PILLARS.map((pillar) => (
            <div key={pillar.index} data-why-col className="space-y-3">
              <div className="flex items-center gap-3 mb-2">
                <span className="font-mono-num text-xs font-semibold text-[#0066FF]">
                  {pillar.index}
                </span>
                <span className="h-0.5 w-8 bg-[#FACC15]" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-[#071426] leading-snug">
                {pillar.title}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
