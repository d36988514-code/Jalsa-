import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Building2,
  ChevronLeft,
  ChevronRight,
  Columns2,
  Maximize2,
  MoveHorizontal,
  X,
} from 'lucide-react';
import { BEFORE_AFTER_ITEMS, BeforeAfterItem, IMAGES } from '../data/cleancouData';

gsap.registerPlugin(ScrollTrigger);

interface LightboxPhoto {
  src: string;
  alt: string;
  label: string;
  title: string;
  caption: string;
}

interface ComparisonCardProps {
  item: BeforeAfterItem;
  mode: 'split' | 'side-by-side';
  onOpenPhoto: (src: string) => void;
}

const ComparisonCard: React.FC<ComparisonCardProps> = ({ item, mode, onOpenPhoto }) => {
  const [position, setPosition] = useState(50);
  const draggingRef = useRef(false);
  const [beforeErr, setBeforeErr] = useState(false);
  const [afterErr, setAfterErr] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updateFromClientX = (clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(96, Math.max(4, pct)));
  };

  const endDrag = (el?: HTMLDivElement, pointerId?: number) => {
    draggingRef.current = false;
    if (el && pointerId !== undefined) {
      try {
        el.releasePointerCapture(pointerId);
      } catch {
        // Ignore if not captured
      }
    }
  };

  return (
    <article
      data-gallery-card
      className="flex flex-col gap-4"
    >
      {mode === 'split' ? (
        <div
          ref={containerRef}
          className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 select-none touch-none cursor-ew-resize"
          onPointerDown={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            draggingRef.current = true;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore synthetic pointer capture errors
            }
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            updateFromClientX(e.clientX);
          }}
          onPointerUp={(e) => endDrag(e.currentTarget, e.pointerId)}
          onPointerCancel={(e) => endDrag(e.currentTarget, e.pointerId)}
          onLostPointerCapture={() => {
            draggingRef.current = false;
          }}
          onTouchStart={(e) => {
            if ((e.target as HTMLElement).closest('button')) return;
            draggingRef.current = true;
            if (e.touches[0]) updateFromClientX(e.touches[0].clientX);
          }}
          onTouchMove={(e) => {
            if (!draggingRef.current || !e.touches[0]) return;
            updateFromClientX(e.touches[0].clientX);
          }}
          onTouchEnd={() => {
            draggingRef.current = false;
          }}
          onTouchCancel={() => {
            draggingRef.current = false;
          }}
        >
          {/* After layer (base) */}
          {afterErr ? (
            <div className="absolute inset-0 bg-[#0B1F3A] flex items-center justify-center text-white/70 text-sm">
              After Cleaning
            </div>
          ) : (
            <img
              src={item.afterSrc}
              alt={item.afterAlt}
              referrerPolicy="no-referrer"
              onError={() => setAfterErr(true)}
              draggable={false}
              className="absolute inset-0 w-full h-full object-cover pointer-events-none"
            />
          )}

          {/* Before layer (clipped) */}
          <div
            className="absolute inset-0 overflow-hidden"
            style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
          >
            {beforeErr ? (
              <div className="w-full h-full bg-slate-300 flex items-center justify-center text-slate-700 text-sm">
                Before Cleaning
              </div>
            ) : (
              <img
                src={item.beforeSrc}
                alt={item.beforeAlt}
                referrerPolicy="no-referrer"
                onError={() => setBeforeErr(true)}
                draggable={false}
                className="w-full h-full object-cover pointer-events-none"
              />
            )}
          </div>

          {/* Expand button to inspect photos in lightbox */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenPhoto(position >= 50 ? item.beforeSrc : item.afterSrc);
            }}
            aria-label={`Open full-size gallery view for ${item.title}`}
            title="Inspect full-size image"
            className="absolute top-3 right-3 z-10 w-9 h-9 rounded-md bg-[#050E1D]/70 hover:bg-[#050E1D]/90 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>

          {/* Crisp corner scrim labels */}
          <span className="pointer-events-none absolute bottom-3.5 left-3.5 px-2.5 py-1 text-xs font-medium text-white bg-[#050E1D]/75 rounded">
            Before
          </span>
          <span className="pointer-events-none absolute bottom-3.5 right-3.5 px-2.5 py-1 text-xs font-medium text-white bg-[#0066FF]/90 rounded">
            After
          </span>

          {/* Vertical Divider Line + Drag Handle */}
          <div
            className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white shadow-sm"
            style={{ left: `${position}%` }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white text-[#0B1F3A] shadow-md flex items-center justify-center">
              <MoveHorizontal className="w-4 h-4" />
            </div>
          </div>

          {/* Accessible range input for keyboard navigation */}
          <input
            type="range"
            min={4}
            max={96}
            value={Math.round(position)}
            onChange={(e) => setPosition(Number(e.target.value))}
            aria-label={`Adjust before and after comparison for ${item.title}`}
            className="sr-only"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onOpenPhoto(item.beforeSrc)}
            aria-label={`Open before photo for ${item.title}`}
            className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 text-left cursor-pointer"
          >
            <img
              src={item.beforeSrc}
              alt={item.beforeAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute bottom-3 left-3 px-2.5 py-1 text-xs font-medium text-white bg-[#050E1D]/75 rounded">
              Before
            </span>
            <span className="absolute top-3 right-3 w-8 h-8 rounded-md bg-[#050E1D]/65 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Maximize2 className="w-3.5 h-3.5" />
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenPhoto(item.afterSrc)}
            aria-label={`Open after photo for ${item.title}`}
            className="group relative aspect-[4/3] rounded-xl overflow-hidden bg-slate-100 text-left cursor-pointer"
          >
            <img
              src={item.afterSrc}
              alt={item.afterAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            <span className="absolute bottom-3 left-3 px-2.5 py-1 text-xs font-medium text-white bg-[#0066FF]/90 rounded">
              After
            </span>
            <span className="absolute top-3 right-3 w-8 h-8 rounded-md bg-[#050E1D]/65 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
              <Maximize2 className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      )}

      {/* Editorial caption */}
      <div className="pt-1">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
          <span>{item.service}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">{item.duration}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono-num">{item.area}</span>
        </div>
        <h3 className="font-display text-xl font-bold text-[#0B1F3A]">{item.title}</h3>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">{item.summary}</p>
      </div>
    </article>
  );
};

interface BeforeAfterGalleryProps {
  onModalChange?: (open: boolean) => void;
}

export const BeforeAfterGallery: React.FC<BeforeAfterGalleryProps> = ({ onModalChange }) => {
  const [mode, setMode] = useState<'split' | 'side-by-side'>('split');
  const [officeErr, setOfficeErr] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const officeWrapRef = useRef<HTMLDivElement>(null);

  const lightboxPhotos = useMemo<LightboxPhoto[]>(() => {
    const items: LightboxPhoto[] = [];
    for (const item of BEFORE_AFTER_ITEMS) {
      items.push({
        src: item.beforeSrc,
        alt: item.beforeAlt,
        label: 'Before',
        title: item.title,
        caption: `${item.service} · ${item.duration} · ${item.area}`,
      });
      items.push({
        src: item.afterSrc,
        alt: item.afterAlt,
        label: 'After',
        title: item.title,
        caption: `${item.service} · ${item.duration} · ${item.area}`,
      });
    }
    items.push({
      src: IMAGES.serviceOffice,
      alt: 'Pristine contemporary corporate office lobby and glass conference space after Jalsa Home Cleaning commercial maintenance',
      label: 'Commercial',
      title: 'Executive spaces kept ready before 7 a.m.',
      caption: '12,000+ sq ft capacity · Evening & weekend shifts · Insured teams',
    });
    return items;
  }, []);

  const openPhotoBySrc = useCallback(
    (src: string) => {
      const idx = lightboxPhotos.findIndex((p) => p.src === src);
      setLightboxIndex(idx >= 0 ? idx : 0);
    },
    [lightboxPhotos],
  );

  const goPrev = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev - 1 + lightboxPhotos.length) % lightboxPhotos.length,
    );
  }, [lightboxPhotos.length]);

  const goNext = useCallback(() => {
    setLightboxIndex((prev) =>
      prev === null ? null : (prev + 1) % lightboxPhotos.length,
    );
  }, [lightboxPhotos.length]);

  useEffect(() => {
    const open = lightboxIndex !== null;
    onModalChange?.(open);
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === 'ArrowRight') goNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      onModalChange?.(false);
    };
  }, [lightboxIndex, goPrev, goNext, onModalChange]);

  useEffect(() => {
    const el = sectionRef.current;
    const office = officeWrapRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = gsap.context(() => {
      if (office) {
        gsap.fromTo(
          office,
          { clipPath: 'inset(0% 10% 0% 0% round 12px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 12px)',
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: office,
              start: 'top 82%',
              once: true,
            },
          },
        );
      }

      gsap.fromTo(
        el.querySelectorAll('[data-gallery-card]'),
        { y: 24, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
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

  const activePhoto = lightboxIndex !== null ? lightboxPhotos[lightboxIndex] : null;

  return (
    <section
      id="gallery"
      ref={sectionRef}
      className="bg-white text-[#071426] py-20 md:py-28 border-b border-[#0B1F3A]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="lg:mr-14 flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#0066FF] tracking-wide mb-2.5">
              Before &amp; After Gallery
            </p>
            <h2
              className="font-display font-extrabold tracking-[-0.03em] text-[#071426] leading-[1.06]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
            >
              Visible clarity you can drag and inspect.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Gallery view mode"
            className="inline-flex items-center gap-1 p-1 bg-[#F5F4F0] border border-[#0B1F3A]/10 rounded-lg self-start md:self-end"
          >
            <button
              type="button"
              aria-pressed={mode === 'split'}
              onClick={() => setMode('split')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'split'
                  ? 'bg-[#071426] text-white'
                  : 'text-slate-600 hover:text-[#071426]'
              }`}
            >
              <MoveHorizontal className="w-3.5 h-3.5" />
              <span>Split Slider</span>
            </button>
            <button
              type="button"
              aria-pressed={mode === 'side-by-side'}
              onClick={() => setMode('side-by-side')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                mode === 'side-by-side'
                  ? 'bg-[#071426] text-white'
                  : 'text-slate-600 hover:text-[#071426]'
              }`}
            >
              <Columns2 className="w-3.5 h-3.5" />
              <span>Side by Side</span>
            </button>
          </div>
        </div>

        {/* Two Interactive Before/After Comparison Cards */}
        <div className="lg:mr-14 grid grid-cols-1 lg:grid-cols-2 gap-10">
          {BEFORE_AFTER_ITEMS.map((item) => (
            <ComparisonCard
              key={item.id}
              item={item}
              mode={mode}
              onOpenPhoto={openPhotoBySrc}
            />
          ))}
        </div>

        {/* Commercial Office Showcase Feature with GSAP Clip-Path Reveal */}
        <div className="mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center pt-14 border-t border-slate-200">
          <div className="lg:col-span-7">
            <div
              ref={officeWrapRef}
              className="relative aspect-[16/9] w-full rounded-xl overflow-hidden bg-[#0B1F3A]"
            >
              {officeErr ? (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/75">
                  <Building2 className="w-9 h-9 text-[#66B2FF]" />
                  <span className="text-sm">Commercial Office Atrium</span>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => openPhotoBySrc(IMAGES.serviceOffice)}
                  aria-label="Open commercial office showcase image full screen"
                  className="group relative w-full h-full block cursor-pointer"
                >
                  <img
                    src={IMAGES.serviceOffice}
                    alt="Pristine contemporary corporate office lobby and glass conference space after Jalsa Home Cleaning commercial maintenance"
                    referrerPolicy="no-referrer"
                    onError={() => setOfficeErr(true)}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                  />
                  <span className="absolute top-3 right-3 w-9 h-9 rounded-md bg-[#050E1D]/70 text-white opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Maximize2 className="w-4 h-4" />
                  </span>
                </button>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <p className="text-xs text-[#0066FF] font-medium mb-2">
              Commercial Showcase
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A]">
              Executive spaces kept ready before 7 a.m.
            </h3>
            <p className="mt-3.5 text-sm sm:text-base text-slate-600 leading-relaxed">
              Dedicated night teams care for frameless conference glass, terrazzo lobbies, and
              shared workstations with quiet HEPA extraction and monthly SLA inspection reports.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
              <span className="font-mono-num">12,000+ sq ft capacity</span>
              <span aria-hidden="true">·</span>
              <span>Evening &amp; weekend shifts</span>
              <span aria-hidden="true">·</span>
              <span>Insured teams</span>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Size Gallery Lightbox Modal */}
      {activePhoto && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Gallery viewer: ${activePhoto.title}`}
          className="fixed inset-0 z-[70] bg-[#050E1D]/92 flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close gallery image viewer"
            className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            aria-label="Previous gallery image"
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            aria-label="Next gallery image"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          <div
            className="max-w-5xl w-full flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full max-h-[75vh] flex items-center justify-center rounded-xl overflow-hidden bg-black/40">
              <img
                src={activePhoto.src}
                alt={activePhoto.alt}
                referrerPolicy="no-referrer"
                className="max-h-[75vh] w-auto max-w-full object-contain"
              />
              <span
                className={`absolute bottom-3 left-3 px-2.5 py-1 text-xs font-semibold text-white rounded ${
                  activePhoto.label === 'After'
                    ? 'bg-[#0066FF]/90'
                    : activePhoto.label === 'Commercial'
                      ? 'bg-[#FACC15] text-[#071426]'
                      : 'bg-[#050E1D]/80'
                }`}
              >
                {activePhoto.label}
              </span>
            </div>

            <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-white px-1">
              <div>
                <h4 className="font-display text-base sm:text-lg font-bold">
                  {activePhoto.title}
                </h4>
                <p className="text-xs sm:text-sm text-white/65">{activePhoto.caption}</p>
              </div>
              <div className="font-mono-num text-xs text-white/70 shrink-0">
                {lightboxIndex + 1} / {lightboxPhotos.length}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
