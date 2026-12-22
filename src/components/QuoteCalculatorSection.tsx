import React, { useMemo, useState } from 'react';
import { ArrowRight, MessageCircle, Minus, Plus } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/cleancouData';

type CleanPlanId = 'regular' | 'deep' | 'move';

interface QuoteExtra {
  id: string;
  label: string;
  price: number;
}

const CLEAN_PLANS: { id: CleanPlanId; serviceId: string; title: string; subtitle: string; base: number; baseHrs: number }[] = [
  { id: 'regular', serviceId: 'home-cleaning', title: 'Regular Clean', subtitle: 'Ongoing upkeep', base: 119, baseHrs: 2.5 },
  { id: 'deep', serviceId: 'deep-cleaning', title: 'Deep Clean', subtitle: 'Top-to-bottom reset', base: 209, baseHrs: 4.5 },
  { id: 'move', serviceId: 'move-in-out-cleaning', title: 'Move-In / Out', subtitle: 'Handover-ready', base: 289, baseHrs: 6.0 },
];

const EXTRAS: QuoteExtra[] = [
  { id: 'oven', label: 'Inside Oven', price: 45 },
  { id: 'fridge', label: 'Inside Fridge', price: 35 },
  { id: 'carpet', label: 'Carpet Steam', price: 65 },
  { id: 'sofa', label: 'Sofa Clean', price: 75 },
  { id: 'glass', label: 'Interior Windows', price: 55 },
  { id: 'balcony', label: 'Balcony Detail', price: 30 },
];

interface QuoteCalculatorSectionProps {
  onProceedToBook: (payload: { serviceId: string; price: number; summary: string }) => void;
}

/**
 * Recreates the reference video's signature interactive Residential Quote Calculator (0:04–0:06):
 * Left: Type of clean cards (yellow active fill), room steppers, toggleable extras.
 * Right: High-contrast dark navy live price card framed directly beside the floating 3D spray bottle.
 */
export const QuoteCalculatorSection: React.FC<QuoteCalculatorSectionProps> = ({
  onProceedToBook,
}) => {
  const [planId, setPlanId] = useState<CleanPlanId>('deep');
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [selectedExtras, setSelectedExtras] = useState<string[]>(['fridge']);
  const [frequency, setFrequency] = useState<'once' | 'fortnightly' | 'weekly'>('once');

  const activePlan = useMemo(
    () => CLEAN_PLANS.find((p) => p.id === planId) ?? CLEAN_PLANS[0],
    [planId],
  );

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const { subtotal, discount, total, estHours, extrasTotal } = useMemo(() => {
    const roomCost = Math.max(0, bedrooms - 1) * 28 + Math.max(0, bathrooms - 1) * 32;
    const extrasCost = selectedExtras.reduce((acc, id) => {
      const ex = EXTRAS.find((e) => e.id === id);
      return acc + (ex ? ex.price : 0);
    }, 0);
    const raw = activePlan.base + roomCost + extrasCost;
    const discPct = frequency === 'weekly' ? 0.15 : frequency === 'fortnightly' ? 0.1 : 0;
    const disc = Math.round(raw * discPct);
    const hours =
      activePlan.baseHrs +
      Math.max(0, bedrooms - 1) * 0.45 +
      Math.max(0, bathrooms - 1) * 0.55 +
      selectedExtras.length * 0.35;
    return {
      subtotal: raw,
      discount: disc,
      total: raw - disc,
      estHours: Math.round(hours * 2) / 2,
      extrasTotal: extrasCost,
    };
  }, [activePlan, bedrooms, bathrooms, selectedExtras, frequency]);

  const summaryText = useMemo(() => {
    const exNames = selectedExtras
      .map((id) => EXTRAS.find((e) => e.id === id)?.label)
      .filter(Boolean)
      .join(', ');
    return `${activePlan.title} · ${bedrooms} bed, ${bathrooms} bath${exNames ? ` · Extras: ${exNames}` : ''} · ${frequency}`;
  }, [activePlan, bedrooms, bathrooms, selectedExtras, frequency]);

  return (
    <section
      id="quote"
      className="bg-white text-[#071426] py-20 md:py-28 border-b border-[#0B1F3A]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-medium text-[#0066FF] tracking-wide mb-2.5">
            Instant Estimate
          </p>
          <h2
            className="font-display font-extrabold tracking-[-0.03em] text-[#071426] leading-[1.06]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
          >
            Your exact price, then pick a time.
          </h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start lg:mr-14">
          {/* Left Interactive Configurator Panel */}
          <div className="lg:col-span-7 bg-[#F5F4F0] rounded-2xl border border-[#0B1F3A]/10 p-6 sm:p-8 space-y-7">
            {/* Step indicator bar */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pb-5 border-b border-[#0B1F3A]/10 text-xs font-medium text-[#0B1F3A]/65">
              <span className="text-[#071426] font-semibold">1. Your space</span>
              <span aria-hidden="true">→</span>
              <span>2. Extras &amp; cadence</span>
              <span aria-hidden="true">→</span>
              <span>3. Date &amp; confirm</span>
            </div>

            {/* Type of Clean selector cards (yellow active fill matches reference 0:04–0:05) */}
            <div>
              <div className="text-xs font-semibold text-[#0B1F3A]/75 mb-3">
                Type of clean
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {CLEAN_PLANS.map((plan) => {
                  const active = plan.id === planId;
                  return (
                    <button
                      key={plan.id}
                      type="button"
                      onClick={() => setPlanId(plan.id)}
                      className={`text-left p-4 rounded-xl border transition-all duration-150 cursor-pointer ${
                        active
                          ? 'bg-[#FACC15] border-[#EAB308] text-[#071426]'
                          : 'bg-white border-[#0B1F3A]/12 text-[#071426] hover:border-[#071426]/40'
                      }`}
                    >
                      <div className="font-display text-sm font-bold">{plan.title}</div>
                      <div
                        className={`text-xs mt-1 ${
                          active ? 'text-[#071426]/80' : 'text-slate-500'
                        }`}
                      >
                        {plan.subtitle}
                      </div>
                      <div className="font-mono-num text-xs font-semibold mt-2.5">
                        From ₹{plan.base}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Room Steppers + Frequency */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="flex items-center justify-between bg-white rounded-xl border border-[#0B1F3A]/12 px-4 py-3">
                <div>
                  <div className="text-sm font-semibold text-[#071426]">Bedrooms</div>
                  <div className="text-xs text-slate-500">+₹28 each extra</div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease bedrooms"
                    onClick={() => setBedrooms((b) => Math.max(1, b - 1))}
                    className="w-8 h-8 rounded-md bg-[#F5F4F0] hover:bg-[#E5E4DE] flex items-center justify-center text-[#071426] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-num text-base font-semibold w-5 text-center">
                    {bedrooms}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase bedrooms"
                    onClick={() => setBedrooms((b) => Math.min(7, b + 1))}
                    className="w-8 h-8 rounded-md bg-[#F5F4F0] hover:bg-[#E5E4DE] flex items-center justify-center text-[#071426] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between bg-white rounded-xl border border-[#0B1F3A]/12 px-4 py-3">
                <div>
                  <div className="text-sm font-semibold text-[#071426]">Bathrooms</div>
                  <div className="text-xs text-slate-500">+₹32 each extra</div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease bathrooms"
                    onClick={() => setBathrooms((b) => Math.max(1, b - 1))}
                    className="w-8 h-8 rounded-md bg-[#F5F4F0] hover:bg-[#E5E4DE] flex items-center justify-center text-[#071426] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-num text-base font-semibold w-5 text-center">
                    {bathrooms}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase bathrooms"
                    onClick={() => setBathrooms((b) => Math.min(6, b + 1))}
                    className="w-8 h-8 rounded-md bg-[#F5F4F0] hover:bg-[#E5E4DE] flex items-center justify-center text-[#071426] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Frequency Segmented Toggle */}
            <div>
              <div className="text-xs font-semibold text-[#0B1F3A]/75 mb-2.5">
                How often?
              </div>
              <div className="grid grid-cols-3 gap-1 p-1 bg-white rounded-lg border border-[#0B1F3A]/12">
                {[
                  { id: 'once' as const, label: 'One-Time' },
                  { id: 'fortnightly' as const, label: 'Bi-Weekly (−10%)' },
                  { id: 'weekly' as const, label: 'Weekly (−15%)' },
                ].map((opt) => {
                  const active = frequency === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFrequency(opt.id)}
                      className={`py-2 px-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap truncate ${
                        active
                          ? 'bg-[#071426] text-white'
                          : 'text-slate-600 hover:text-[#071426]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Toggleable Extras Check Buttons */}
            <div>
              <div className="text-xs font-semibold text-[#0B1F3A]/75 mb-2.5">
                Add extras
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {EXTRAS.map((extra) => {
                  const active = selectedExtras.includes(extra.id);
                  return (
                    <button
                      key={extra.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => toggleExtra(extra.id)}
                      className={`flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#071426] border-[#071426] text-white'
                          : 'bg-white border-[#0B1F3A]/12 text-[#071426] hover:border-[#0066FF]'
                      }`}
                    >
                      <span className="truncate">{extra.label}</span>
                      <span
                        className={`font-mono-num shrink-0 ${
                          active ? 'text-[#FACC15]' : 'text-slate-500'
                        }`}
                      >
                        +₹{extra.price}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Dark Navy Live Price Card (matches reference video 0:04–0:05) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 bg-[#071426] text-white rounded-2xl p-7 sm:p-8 shadow-xl border border-white/10">
            <div className="flex items-center justify-between text-xs text-white/60 mb-3">
              <span>Estimated total</span>
              <span className="font-mono-num">{estHours} hrs approx</span>
            </div>

            <div className="font-mono-num text-5xl sm:text-6xl font-semibold text-white tracking-tight leading-none">
              ₹{total}
            </div>

            <div className="mt-6 pt-5 border-t border-white/12 space-y-2.5 text-sm">
              <div className="flex justify-between text-white/80">
                <span>{activePlan.title} base</span>
                <span className="font-mono-num">₹{activePlan.base}</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>
                  {bedrooms} bed · {bathrooms} bath
                </span>
                <span className="font-mono-num">
                  +₹{subtotal - activePlan.base - extrasTotal}
                </span>
              </div>
              {extrasTotal > 0 && (
                <div className="flex justify-between text-white/80">
                  <span>{selectedExtras.length} selected extra(s)</span>
                  <span className="font-mono-num">+₹{extrasTotal}</span>
                </div>
              )}
              {discount > 0 && (
                <div className="flex justify-between text-[#FACC15]">
                  <span>Recurring discount</span>
                  <span className="font-mono-num">−₹{discount}</span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() =>
                onProceedToBook({
                  serviceId: activePlan.serviceId,
                  price: total,
                  summary: summaryText,
                })
              }
              className="mt-7 w-full inline-flex items-center justify-center gap-2 min-h-12 px-5 py-3.5 text-sm font-bold text-[#071426] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors cursor-pointer"
            >
              <span>Choose a time &amp; book</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <a
              href={buildWhatsAppUrl(
                `Hello Jalsa Home Cleaning! I'd like to lock in this quote:\n${summaryText}\nEstimated price: ₹${total}`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 w-full inline-flex items-center justify-center gap-2 min-h-11 px-5 py-2.5 text-sm font-medium text-white border border-white/20 hover:border-white/45 rounded-md transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Send price on WhatsApp</span>
            </a>

            <p className="mt-5 text-[11px] text-white/50 text-center leading-relaxed">
              Fixed price locked before arrival · Eco-safe supplies included
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
