import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import {
  buildWhatsAppUrl,
  CLEANING_SERVICES,
  COMPANY_EMAIL,
  COMPANY_PHONE_DISPLAY,
  isWhatsAppConfigured,
} from '../data/cleancouData';

interface SavedQuote {
  id: string;
  name: string;
  serviceName: string;
  sizeSqFt: number;
  estimateLow: number;
  estimateHigh: number;
  preferredDate: string;
  createdAt: string;
}

const STORAGE_KEY = 'jalsa_home_cleaning_recent_quotes_v1';

const ADD_ONS = [
  { id: 'fridge', label: 'Inside Fridge', price: 35 },
  { id: 'oven', label: 'Inside Oven', price: 45 },
  { id: 'windows', label: 'Interior Glass', price: 55 },
  { id: 'balcony', label: 'Balcony Sweep', price: 30 },
];

interface BookingSectionProps {
  selectedServiceId: string;
  onServiceChange: (id: string) => void;
  prefillNote?: string;
}

export const BookingSection: React.FC<BookingSectionProps> = ({
  selectedServiceId,
  onServiceChange,
  prefillNote,
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [propertyType, setPropertyType] = useState<'Apartment' | 'House' | 'Office / Commercial'>('Apartment');
  const [sizeSqFt, setSizeSqFt] = useState(1200);
  const todayStr = useMemo(() => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }, []);
  const [preferredDate, setPreferredDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  });
  const [timeSlot, setTimeSlot] = useState('Morning (8:00 AM – 12:00 PM)');
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedQuote, setSubmittedQuote] = useState<SavedQuote | null>(null);
  const [recentQuotes, setRecentQuotes] = useState<SavedQuote[]>([]);

  useEffect(() => {
    if (prefillNote) setNotes(prefillNote);
  }, [prefillNote]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setRecentQuotes(JSON.parse(raw));
    } catch {
      // Ignore storage access errors in private browsing
    }
  }, []);

  const currentService = useMemo(
    () => CLEANING_SERVICES.find((s) => s.id === selectedServiceId) ?? CLEANING_SERVICES[0],
    [selectedServiceId],
  );

  // Instant transparent estimate calculator
  const { estimateLow, estimateHigh, addOnTotal } = useMemo(() => {
    const sizeFactor =
      propertyType === 'Office / Commercial'
        ? Math.max(0.85, sizeSqFt / 1100)
        : Math.max(0.85, sizeSqFt / 1000);
    const extras = selectedAddOns.reduce((sum, id) => {
      const found = ADD_ONS.find((a) => a.id === id);
      return sum + (found ? found.price : 0);
    }, 0);
    const raw = Math.round((currentService.basePrice * (0.65 + sizeFactor * 0.45) + extras) / 5) * 5;
    return {
      estimateLow: raw,
      estimateHigh: raw + 35,
      addOnTotal: extras,
    };
  }, [currentService, propertyType, sizeSqFt, selectedAddOns]);

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const buildBookingMessage = () => {
    const addOnNames = selectedAddOns
      .map((id) => ADD_ONS.find((a) => a.id === id)?.label)
      .filter(Boolean)
      .join(', ');
    return [
      `Hello Jalsa Home Cleaning! I would like to book a cleaning quote.`,
      `Service: ${currentService.name}`,
      `Property: ${propertyType} (~${sizeSqFt} sq ft)`,
      `Preferred Date: ${preferredDate || 'Flexible'} (${timeSlot})`,
      addOnNames ? `Add-ons: ${addOnNames}` : null,
      `Estimated Range: ₹${estimateLow} – ₹${estimateHigh}`,
      name.trim() ? `Name: ${name.trim()}` : null,
      phone.trim() ? `Phone: ${phone.trim()}` : null,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError('Please enter your full name so we can prepare your quote.');
      return;
    }
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!emailOk) {
      setError('Please enter a valid email address.');
      return;
    }
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7) {
      setError('Please enter a valid phone or WhatsApp number.');
      return;
    }
    if (!preferredDate) {
      setError('Please choose a preferred cleaning date.');
      return;
    }
    if (preferredDate < todayStr) {
      setError('Please choose today or a future date for your booking.');
      return;
    }

    const newQuote: SavedQuote = {
      id: `JHC-${Math.floor(10000 + Math.random() * 89999)}`,
      name: name.trim(),
      serviceName: currentService.name,
      sizeSqFt,
      estimateLow,
      estimateHigh,
      preferredDate,
      createdAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setSubmittedQuote(newQuote);
    const updated = [newQuote, ...recentQuotes].slice(0, 3);
    setRecentQuotes(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage quota issues
    }
  };

  return (
    <section
      id="booking"
      className="bg-[#071426] text-white py-20 md:py-28 border-t border-white/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="max-w-2xl mb-12 lg:mr-14">
          <p className="text-xs font-medium text-[#FACC15] tracking-wide mb-2.5">
            Contact &amp; Booking
          </p>
          <h2
            className="font-display font-extrabold tracking-[-0.03em] leading-[1.06]"
            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)' }}
          >
            Request your fixed quote in under two minutes.
          </h2>
        </div>

        <div className="lg:mr-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Direct WhatsApp Booking + Contact Details + Saved Quotes */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-8">
            <div className="space-y-8">
              <div className="rounded-xl bg-[#071426] border border-white/10 p-6 sm:p-8">
                <h3 className="font-display text-xl font-bold text-white">
                  Prefer instant chat?
                </h3>
                <p className="mt-2 text-sm text-white/70 leading-relaxed">
                  Skip the form and send your selected service straight to our dispatch desk on
                  WhatsApp for fast slot confirmation.
                </p>

                <a
                  href={buildWhatsAppUrl(buildBookingMessage())}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 w-full inline-flex items-center justify-center gap-2.5 min-h-12 px-5 py-3 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Book via WhatsApp</span>
                </a>
              </div>

              <div className="space-y-5 text-sm">
                <div className="flex items-start gap-3.5">
                  <Phone className="w-4 h-4 text-[#66B2FF] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-white/55 text-xs">Phone &amp; WhatsApp</div>
                    {isWhatsAppConfigured() ? (
                      <a
                        href={`tel:${COMPANY_PHONE_DISPLAY.replace(/[^\d+]/g, '')}`}
                        className="font-mono-num text-white hover:text-[#66B2FF] transition-colors"
                      >
                        {COMPANY_PHONE_DISPLAY}
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => document.getElementById('cc-phone')?.focus()}
                        className="text-left text-white/85 hover:text-[#66B2FF] transition-colors cursor-pointer"
                        title="Set VITE_WHATSAPP_NUMBER to enable direct calling"
                      >
                        {COMPANY_PHONE_DISPLAY}
                      </button>
                    )}
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Mail className="w-4 h-4 text-[#66B2FF] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-white/55 text-xs">Email</div>
                    <a
                      href={`mailto:${COMPANY_EMAIL}`}
                      className="text-white hover:text-[#66B2FF] transition-colors"
                    >
                      {COMPANY_EMAIL}
                    </a>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <Clock className="w-4 h-4 text-[#66B2FF] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-white/55 text-xs">Operating Hours</div>
                    <div className="text-white/90">Monday – Sunday · 7:00 AM – 8:00 PM</div>
                  </div>
                </div>
                <div className="flex items-start gap-3.5">
                  <MapPin className="w-4 h-4 text-[#66B2FF] mt-0.5 shrink-0" />
                  <div>
                    <div className="text-white/55 text-xs">Service Area</div>
                    <div className="text-white/90">
                      Downtown Core, Harborview, Midtown &amp; surrounding suburbs
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Saved Recent Quote Requests (localStorage) */}
            {recentQuotes.length > 0 && (
              <div className="rounded-xl border border-white/10 bg-[#071426]/70 p-5">
                <div className="text-xs font-medium text-[#66B2FF] mb-3">
                  Your recent quote requests
                </div>
                <ul className="space-y-2.5 text-xs">
                  {recentQuotes.map((q) => (
                    <li
                      key={q.id}
                      className="flex items-center justify-between gap-3 py-1.5 border-b border-white/5 last:border-0"
                    >
                      <div>
                        <span className="font-mono-num text-white/90">{q.id}</span>
                        <span className="text-white/40 mx-1.5">·</span>
                        <span className="text-white/80">{q.serviceName}</span>
                      </div>
                      <span className="font-mono-num text-white/65 shrink-0">
                        ₹{q.estimateLow}–₹{q.estimateHigh}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Column: Interactive Quote Request Form */}
          <div className="lg:col-span-7 bg-white text-[#0B1F3A] rounded-2xl p-6 sm:p-8 lg:p-10">
            {submittedQuote ? (
              <div className="h-full flex flex-col justify-center py-6">
                <div className="w-12 h-12 rounded-full bg-[#E8F3FF] text-[#0066FF] flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <p className="font-mono-num text-xs text-[#0066FF] mb-1">
                  Reference {submittedQuote.id}
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#0B1F3A]">
                  Quote request received, {submittedQuote.name.split(' ')[0]}.
                </h3>
                <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed max-w-lg">
                  We have prepared your preliminary estimate for{' '}
                  <strong className="text-[#0B1F3A]">{submittedQuote.serviceName}</strong> (~
                  {submittedQuote.sizeSqFt} sq ft) on {submittedQuote.preferredDate}. Our
                  coordinator will confirm your exact slot shortly.
                </p>

                <div className="mt-7 p-5 rounded-xl bg-[#F4F7FB] flex items-baseline justify-between gap-4">
                  <span className="text-sm font-medium text-slate-600">Estimated fixed range</span>
                  <span className="font-mono-num text-2xl font-semibold text-[#0B1F3A]">
                    ₹{submittedQuote.estimateLow} – ₹{submittedQuote.estimateHigh}
                  </span>
                </div>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    href={buildWhatsAppUrl(buildBookingMessage())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-12 px-6 py-3 text-sm font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send Quote via WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedQuote(null)}
                    className="inline-flex items-center justify-center min-h-12 px-5 py-3 text-sm font-medium text-[#0B1F3A] border border-slate-300 hover:bg-slate-50 rounded-md transition-colors cursor-pointer"
                  >
                    Modify Request
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedQuote(null);
                      setName('');
                      setEmail('');
                      setPhone('');
                      setSelectedAddOns([]);
                      setNotes('');
                      setError(null);
                    }}
                    className="inline-flex items-center justify-center min-h-12 px-5 py-3 text-sm font-medium text-[#0066FF] hover:bg-[#F4F7FB] rounded-md transition-colors cursor-pointer"
                  >
                    Submit Another Enquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                {/* Live Estimate Header */}
                <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#0B1F3A]">
                      Quote Request Form
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Transparent estimate updates live as you configure your visit.
                    </p>
                  </div>
                  <div className="text-left sm:text-right shrink-0">
                    <span className="block text-[11px] text-slate-500">Estimated range</span>
                    <span className="font-mono-num text-xl font-semibold text-[#0066FF]">
                      ₹{estimateLow} – ₹{estimateHigh}
                    </span>
                  </div>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cc-name" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Full Name *
                    </label>
                    <input
                      id="cc-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Alex Rivera"
                      className="w-full min-h-11 px-3.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0066FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="cc-phone" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Phone / WhatsApp *
                    </label>
                    <input
                      id="cc-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="Your phone or WhatsApp number"
                      className="w-full min-h-11 px-3.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0066FF] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cc-email" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      id="cc-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (error) setError(null);
                      }}
                      placeholder="alex@example.com"
                      className="w-full min-h-11 px-3.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0066FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="cc-service" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Cleaning Service
                    </label>
                    <select
                      id="cc-service"
                      value={selectedServiceId}
                      onChange={(e) => onServiceChange(e.target.value)}
                      className="w-full min-h-11 px-3.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0B1F3A] focus:border-[#0066FF] focus:outline-none"
                    >
                      {CLEANING_SERVICES.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name} (from ₹{s.basePrice})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Property Type + Size */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="block text-xs font-medium text-slate-700 mb-1.5">
                      Property Type
                    </span>
                    <div className="grid grid-cols-3 gap-1 p-1 bg-[#F4F7FB] rounded-lg">
                      {(['Apartment', 'House', 'Office / Commercial'] as const).map((type) => {
                        const shortLabel = type === 'Office / Commercial' ? 'Office' : type;
                        const active = propertyType === type;
                        return (
                          <button
                            key={type}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setPropertyType(type)}
                            className={`py-2 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                              active
                                ? 'bg-white text-[#0B1F3A] shadow-sm'
                                : 'text-slate-600 hover:text-[#0B1F3A]'
                            }`}
                          >
                            {shortLabel}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <label htmlFor="cc-size" className="font-medium text-slate-700">
                        Approximate Area
                      </label>
                      <span className="font-mono-num text-[#0066FF] font-semibold">
                        {sizeSqFt.toLocaleString()} sq ft
                      </span>
                    </div>
                    <input
                      id="cc-size"
                      type="range"
                      min={400}
                      max={4500}
                      step={100}
                      value={sizeSqFt}
                      onChange={(e) => setSizeSqFt(Number(e.target.value))}
                      className="w-full accent-[#0066FF] cursor-pointer mt-2"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="cc-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Preferred Date
                    </label>
                    <input
                      id="cc-date"
                      type="date"
                      required
                      min={todayStr}
                      value={preferredDate}
                      onChange={(e) => {
                        setPreferredDate(e.target.value);
                        if (error) setError(null);
                      }}
                      className="w-full min-h-11 px-3.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0B1F3A] focus:border-[#0066FF] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="cc-time" className="block text-xs font-medium text-slate-700 mb-1.5">
                      Preferred Window
                    </label>
                    <select
                      id="cc-time"
                      value={timeSlot}
                      onChange={(e) => setTimeSlot(e.target.value)}
                      className="w-full min-h-11 px-3.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0B1F3A] focus:border-[#0066FF] focus:outline-none"
                    >
                      <option>Morning (8:00 AM – 12:00 PM)</option>
                      <option>Afternoon (12:30 PM – 4:30 PM)</option>
                      <option>Evening / After-Hours (5:30 PM – 9:00 PM)</option>
                    </select>
                  </div>
                </div>

                {/* Optional Add-ons (interactive toggle buttons) */}
                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-medium text-slate-700">Optional Add-Ons</span>
                    {addOnTotal > 0 && (
                      <span className="font-mono-num text-[#0066FF]">+₹{addOnTotal} added</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {ADD_ONS.map((addon) => {
                      const active = selectedAddOns.includes(addon.id);
                      return (
                        <button
                          key={addon.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => toggleAddOn(addon.id)}
                          className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#071426] border-[#071426] text-white'
                              : 'bg-white border-slate-300 text-slate-700 hover:border-[#0066FF]'
                          }`}
                        >
                          {addon.label} · +₹{addon.price}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label htmlFor="cc-notes" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Special Instructions (optional)
                  </label>
                  <textarea
                    id="cc-notes"
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Pet hair, delicate marble, gate access code, or focus areas..."
                    className="w-full p-3.5 text-sm rounded-lg border border-slate-300 bg-white text-[#0B1F3A] placeholder:text-slate-400 focus:border-[#0066FF] focus:outline-none resize-none"
                  />
                </div>

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    className="flex-1 inline-flex items-center justify-center gap-2 min-h-12 px-6 py-3 text-sm font-semibold text-white bg-[#0066FF] hover:bg-[#1E7BFF] active:scale-[0.99] rounded-md transition-all cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                    <span>Request Free Quote</span>
                  </button>
                  <a
                    href={buildWhatsAppUrl(buildBookingMessage())}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-12 px-5 py-3 text-sm font-semibold text-[#0B1F3A] border border-slate-300 hover:border-[#16A34A] hover:text-[#15803D] rounded-md transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp Quote</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
