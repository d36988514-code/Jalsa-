import React, { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { buildWhatsAppUrl, IMAGES } from '../data/cleancouData';

type SiteType = 'Office' | 'Clinic / Medical' | 'Retail / Studio' | 'Strata / Lobby';

const SITE_TYPES: { id: SiteType; ratePer1k: number }[] = [
  { id: 'Office', ratePer1k: 115 },
  { id: 'Clinic / Medical', ratePer1k: 145 },
  { id: 'Retail / Studio', ratePer1k: 105 },
  { id: 'Strata / Lobby', ratePer1k: 125 },
];

interface CommercialQuoteSectionProps {
  onSelectCommercial: (summary: string) => void;
}

/**
 * Recreates the reference video's dark commercial band (0:07–0:09):
 * "Offices, clinics & studios, cleaned after hours." with live site selector,
 * floor size slider, weekly visit cadence, and crisp live per-visit quote card.
 */
export const CommercialQuoteSection: React.FC<CommercialQuoteSectionProps> = ({
  onSelectCommercial,
}) => {
  const [siteType, setSiteType] = useState<SiteType>('Office');
  const [floorSqFt, setFloorSqFt] = useState(2500);
  const [visitsPerWeek, setVisitsPerWeek] = useState(2);
  const [imgErr, setImgErr] = useState(false);

  const { perVisitPrice, monthlyEstimate } = useMemo(() => {
    const config = SITE_TYPES.find((s) => s.id === siteType) ?? SITE_TYPES[0];
    const volumeDiscount = visitsPerWeek >= 4 ? 0.85 : visitsPerWeek >= 2 ? 0.92 : 1.0;
    const raw = Math.max(120, Math.round(((floorSqFt / 1000) * config.ratePer1k * volumeDiscount) / 5) * 5);
    return {
      perVisitPrice: raw,
      monthlyEstimate: raw * visitsPerWeek * 4,
    };
  }, [siteType, floorSqFt, visitsPerWeek]);

  return (
    <section
      id="commercial"
      className="bg-[#071426] text-white py-20 md:py-28 border-t border-b border-white/10 overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center lg:mr-14">
          {/* Left Interactive Commercial Controls */}
          <div className="lg:col-span-7 space-y-7">
            <div>
              <p className="text-xs font-medium text-[#FACC15] tracking-wide mb-2.5">
                Commercial Cleaning
              </p>
              <h2
                className="font-display font-extrabold tracking-[-0.03em] leading-[1.06]"
                style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
              >
                Offices, clinics &amp; studios, cleaned after hours.
              </h2>
              <p className="mt-4 text-sm sm:text-base text-white/70 leading-relaxed max-w-xl">
                Quiet evening and weekend crews keep frameless glass, terrazzo floors, restrooms,
                and workstations spotless by 7 a.m.
              </p>
            </div>

            {/* Site Type Tabs */}
            <div>
              <span className="block text-xs font-medium text-white/60 mb-2.5">
                Type of site
              </span>
              <div className="flex flex-wrap gap-2">
                {SITE_TYPES.map((s) => {
                  const active = siteType === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSiteType(s.id)}
                      className={`px-4 py-2 text-xs sm:text-sm font-semibold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#FACC15] border-[#FACC15] text-[#071426]'
                          : 'bg-white/5 border-white/15 text-white/85 hover:border-white/40'
                      }`}
                    >
                      {s.id}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Floor Size Slider */}
            <div className="max-w-lg">
              <div className="flex items-center justify-between text-xs mb-2">
                <label htmlFor="cc-commercial-size" className="font-medium text-white/70">
                  Floor size
                </label>
                <span className="font-mono-num text-[#FACC15] font-semibold">
                  {floorSqFt.toLocaleString()} sq ft
                </span>
              </div>
              <input
                id="cc-commercial-size"
                type="range"
                min={800}
                max={12000}
                step={200}
                value={floorSqFt}
                onChange={(e) => setFloorSqFt(Number(e.target.value))}
                className="w-full accent-[#FACC15] cursor-pointer"
              />
            </div>

            {/* Visits Per Week Selector */}
            <div>
              <span className="block text-xs font-medium text-white/60 mb-2.5">
                Visits a week
              </span>
              <div className="inline-flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((n) => {
                  const active = visitsPerWeek === n;
                  return (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setVisitsPerWeek(n)}
                      className={`w-11 h-10 rounded-md font-mono-num text-sm font-semibold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-white border-white text-[#071426]'
                          : 'bg-transparent border-white/20 text-white/80 hover:border-white/50'
                      }`}
                    >
                      {n}x
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Live Commercial Quote Card + Office Preview */}
          <div className="lg:col-span-5 space-y-5">
            <div className="rounded-2xl bg-[#0B1F3A] border border-white/15 p-7 shadow-xl">
              <div className="flex items-center justify-between text-xs text-white/60 mb-2">
                <span>Estimated per visit</span>
                <span>{siteType}</span>
              </div>

              <div className="font-mono-num text-5xl font-semibold text-white tracking-tight">
                ₹{perVisitPrice}
              </div>

              <div className="mt-2 text-xs text-[#FACC15] font-mono-num">
                ~₹{monthlyEstimate.toLocaleString()} / month ({visitsPerWeek}× weekly)
              </div>

              <ul className="mt-6 pt-5 border-t border-white/12 space-y-2 text-xs text-white/80">
                {[
                  'Background-checked after-hours teams',
                  'Dedicated account coordinator & SLA log',
                  'HEPA-13 & hospital-grade touchpoint sanitizing',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#FACC15] shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() =>
                  onSelectCommercial(
                    `Commercial ${siteType} · ${floorSqFt.toLocaleString()} sq ft · ${visitsPerWeek}x/week (est. ₹${perVisitPrice}/visit)`,
                  )
                }
                className="mt-6 w-full inline-flex items-center justify-center gap-2 min-h-12 px-5 py-3 text-sm font-bold text-[#071426] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors cursor-pointer"
              >
                <span>Request Commercial Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <a
                href={buildWhatsAppUrl(
                  `Hello Jalsa Home Cleaning Commercial Team! Site: ${siteType}, ~${floorSqFt.toLocaleString()} sq ft, ${visitsPerWeek}x per week. Estimated ₹${perVisitPrice}/visit.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 block text-center text-xs text-white/70 hover:text-white underline underline-offset-4 py-1"
              >
                Or discuss on WhatsApp
              </a>
            </div>

            {!imgErr && (
              <div className="rounded-xl overflow-hidden border border-white/10 aspect-[16/8]">
                <img
                  src={IMAGES.serviceOffice}
                  alt="Spotless commercial office space and conference glass cleaned after hours by Jalsa Home Cleaning"
                  referrerPolicy="no-referrer"
                  onError={() => setImgErr(true)}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
