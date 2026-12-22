import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PROCESS_STEPS } from '../data/cleancouData';

gsap.registerPlugin(ScrollTrigger);

export const ProcessSection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = sectionRef.current;
    const rail = railRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (rail) {
        gsap.fromTo(
          rail,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 72%',
              end: 'center 55%',
              scrub: 0.4,
            },
          },
        );
      }

      gsap.fromTo(
        el.querySelectorAll('[data-process-step]'),
        { y: 22, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: el,
            start: 'top 78%',
            once: true,
          },
        },
      );
    }, el);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="process"
      ref={sectionRef}
      className="bg-[#F5F4F0] text-[#071426] py-20 md:py-28 border-b border-[#0B1F3A]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-14 lg:mr-14">
          <p className="text-xs font-medium text-[#0066FF] tracking-wide mb-2.5">
            How It Works
          </p>
          <h2
            className="font-display font-extrabold tracking-[-0.03em] text-[#071426] leading-[1.06]"
            style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
          >
            From quick quote to spotless handover in four steps.
          </h2>
        </div>

        {/* Horizontal scroll-driven progress rail on desktop */}
        <div className="relative lg:mr-14">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-5 left-0 right-0 h-px bg-[#0B1F3A]/20"
          />
          <div
            ref={railRef}
            aria-hidden="true"
            className="hidden lg:block absolute top-5 left-0 right-0 h-0.5 bg-[#FACC15] origin-left"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6">
            {PROCESS_STEPS.map((step) => (
              <div key={step.index} data-process-step className="relative">
                <div className="relative z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#071426] text-xs font-mono-num font-semibold text-[#FACC15] mb-6">
                  {step.index}
                </div>

                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span>{step.subtitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-num">{step.timing}</span>
                </div>

                <h3 className="font-display text-xl font-bold text-[#071426]">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
