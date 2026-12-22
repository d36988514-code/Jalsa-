import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  CLEANING_SERVICES,
  CleaningServiceItem,
  ServiceCategory,
} from '../data/cleancouData';

gsap.registerPlugin(ScrollTrigger);

const FILTER_TABS: { id: ServiceCategory; label: string }[] = [
  { id: 'all', label: 'All Services' },
  { id: 'residential', label: 'Residential' },
  { id: 'commercial', label: 'Commercial' },
  { id: 'specialized', label: 'Specialized' },
];

interface ServicesSectionProps {
  selectedServiceId: string;
  onSelectService: (serviceId: string) => void;
  onModalChange?: (open: boolean) => void;
}

/**
 * Reference-matched crisp Services Rate Matrix (video 0:06–0:07):
 * Flat hairline architectural grid showing all 8 CleanCountry services + tabular pricing
 * paired immediately below with the 24-Hour Re-Clean Guarantee Banner.
 */
export const ServicesSection: React.FC<ServicesSectionProps> = ({
  selectedServiceId,
  onSelectService,
  onModalChange,
}) => {
  const [filter, setFilter] = useState<ServiceCategory>('all');
  const [activeService, setActiveService] = useState<CleaningServiceItem | null>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const visibleServices = useMemo(() => {
    if (filter === 'all') return CLEANING_SERVICES;
    return CLEANING_SERVICES.filter((s) => s.category === filter);
  }, [filter]);

  useEffect(() => {
    onModalChange?.(Boolean(activeService));
    if (!activeService) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveService(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      onModalChange?.(false);
    };
  }, [activeService, onModalChange]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el.querySelectorAll('[data-matrix-cell]'),
        { y: 18, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.55,
          stagger: 0.045,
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
  }, [filter]);

  const handleBookCoveredVisit = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const bookingEl = document.getElementById('booking');
    if (bookingEl) {
      e.preventDefault();
      bookingEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section
      id="services"
      ref={sectionRef}
      className="editorial-grid-bg text-[#071426] py-20 md:py-28 border-b border-[#0B1F3A]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 lg:mr-14">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0066FF] tracking-wide mb-2.5">
              Our Services &amp; Transparent Rates
            </p>
            <h2
              className="font-display font-extrabold tracking-[-0.03em] text-[#071426] leading-[1.06]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
            >
              Built around every surface in your space.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Filter cleaning services"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-[#0B1F3A]/12 rounded-lg self-start lg:self-end"
          >
            {FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#071426] text-white'
                      : 'text-slate-600 hover:text-[#071426]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Crisp flat-bordered architectural pricing matrix matching video frame 0:06–0:07 */}
        <div className="lg:mr-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-l border-[#0B1F3A]/15 bg-white">
          {visibleServices.map((service) => {
            const isSelected = selectedServiceId === service.id;
            return (
              <button
                key={service.id}
                type="button"
                data-matrix-cell
                onClick={() => setActiveService(service)}
                aria-label={`Learn more about ${service.name}`}
                className={`group text-left p-6 border-r border-b border-[#0B1F3A]/15 flex flex-col justify-between gap-6 transition-colors duration-150 cursor-pointer ${
                  isSelected
                    ? 'bg-[#071426] text-white'
                    : 'bg-white hover:bg-[#FACC15]/14 text-[#071426]'
                }`}
              >
                <div>
                  <div
                    className={`flex items-center justify-between text-[11px] mb-4 ${
                      isSelected ? 'text-white/60' : 'text-slate-500'
                    }`}
                  >
                    <span className="font-mono-num">{service.index}</span>
                    <span>{service.duration}</span>
                  </div>

                  <div className="font-mono-num text-3xl font-semibold tracking-tight leading-none mb-2">
                    ₹{service.basePrice}
                  </div>
                  <div
                    className={`text-xs mb-4 ${
                      isSelected ? 'text-[#FACC15]' : 'text-slate-500'
                    }`}
                  >
                    {service.priceUnit} · {service.categoryLabel}
                  </div>

                  <h3 className="font-display text-lg font-bold leading-snug">
                    {service.name}
                  </h3>
                  <p
                    className={`mt-1.5 text-xs leading-relaxed ${
                      isSelected ? 'text-white/72' : 'text-slate-600'
                    }`}
                  >
                    {service.tagline}
                  </p>
                </div>

                <div
                  className={`flex items-center justify-between pt-3 border-t text-xs font-semibold ${
                    isSelected
                      ? 'border-white/15 text-[#FACC15]'
                      : 'border-[#0B1F3A]/10 text-[#071426] group-hover:text-[#0066FF]'
                  }`}
                >
                  <span>{isSelected ? 'Selected · Learn More' : 'Learn More'}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </button>
            );
          })}
        </div>

        {/* 24-Hour Re-Clean Guarantee Banner (matches frame 0:07 below pricing grid) */}
        <div className="lg:mr-14 mt-8 rounded-xl bg-white border border-[#0B1F3A]/12 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 rounded-lg bg-[#FACC15] text-[#071426] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-display text-base sm:text-lg font-bold text-[#071426]">
                The 24-hour re-clean guarantee
              </h3>
              <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
                If any inspected corner misses our 48-point checklist, message us within 24 hours
                and we return to re-clean it free of charge.
              </p>
            </div>
          </div>

          <a
            href="#booking"
            onClick={handleBookCoveredVisit}
            className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-[#071426] bg-[#F5F4F0] hover:bg-[#FACC15] border border-[#0B1F3A]/15 rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            Book Covered Visit
          </a>
        </div>
      </div>

      {/* Service Details Modal */}
      {activeService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-detail-title"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-[#050E1D]/75"
          onClick={() => setActiveService(null)}
        >
          <div
            className="relative w-full max-w-xl bg-white text-[#071426] rounded-2xl border border-[#0B1F3A]/15 shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Dark navy header band matching site palette */}
            <div className="bg-[#071426] text-white px-6 sm:px-8 py-6 flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#FACC15] font-medium mb-1.5">
                  <span className="font-mono-num">{activeService.index}</span>
                  <span aria-hidden="true">·</span>
                  <span>{activeService.categoryLabel}</span>
                </div>
                <h3
                  id="service-detail-title"
                  className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight"
                >
                  {activeService.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveService(null)}
                aria-label="Close service details"
                className="w-9 h-9 rounded-md bg-white/10 hover:bg-white/20 text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="px-6 sm:px-8 py-6 overflow-y-auto space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <span className="font-mono-num text-3xl sm:text-4xl font-semibold text-[#071426]">
                    ₹{activeService.basePrice}
                  </span>
                  <span className="ml-2 text-xs text-slate-500">
                    starting {activeService.priceUnit}
                  </span>
                </div>
                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 bg-[#F5F4F0] px-3 py-1.5 rounded-md border border-[#0B1F3A]/10">
                  <Clock className="w-3.5 h-3.5 text-[#0066FF]" />
                  <span>{activeService.duration}</span>
                </div>
              </div>

              <div>
                <p className="text-sm sm:text-base font-medium text-[#071426] leading-relaxed">
                  {activeService.tagline}
                </p>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {activeService.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-[#071426] uppercase tracking-wider mb-3">
                  What&apos;s included
                </h4>
                <ul className="space-y-2.5">
                  {activeService.highlights.map((highlight) => (
                    <li
                      key={highlight}
                      className="flex items-start gap-2.5 text-sm text-slate-700"
                    >
                      <span className="mt-0.5 w-5 h-5 rounded-full bg-[#FACC15]/30 text-[#071426] flex items-center justify-center shrink-0">
                        <Check className="w-3 h-3" />
                      </span>
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-[#F5F4F0] border border-[#0B1F3A]/10 flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                <span>
                  Includes commercial HEPA-13 filtration, biodegradable pet- &amp; child-safe
                  formulas, and Jalsa Home Cleaning&apos;s 24-hour re-clean guarantee.
                </span>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const id = activeService.id;
                    setActiveService(null);
                    onSelectService(id);
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 min-h-12 px-5 py-3 text-sm font-bold text-[#071426] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors cursor-pointer"
                >
                  <span>Book This Service</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <a
                  href={buildWhatsAppUrl(
                    `Hello Jalsa Home Cleaning! I'd like details and availability for ${activeService.name} (starting ₹${activeService.basePrice} ${activeService.priceUnit}).`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-12 px-5 py-3 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp Enquiry</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
