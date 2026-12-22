import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { FAQ_ITEMS } from '../data/cleancouData';

export const FaqSection: React.FC = () => {
  const [openId, setOpenId] = useState<string>(FAQ_ITEMS[0].id);

  return (
    <section
      id="faq"
      className="bg-[#F5F4F0] text-[#071426] py-20 md:py-28 border-t border-[#0B1F3A]/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="lg:mr-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#0066FF] tracking-wide mb-2.5">
              Frequently Asked Questions
            </p>
            <h2
              className="font-display font-extrabold tracking-[-0.03em] text-[#071426] leading-[1.06]"
              style={{ fontSize: 'clamp(2rem, 3.6vw, 3.1rem)' }}
            >
              Before you book.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed max-w-md">
              Straight answers on supplies, eco-safe formulas, pricing, and guarantees. Still have
              a question? Reach out directly in the booking section or on WhatsApp.
            </p>
          </div>

          <div className="lg:col-span-7 divide-y divide-slate-200 border-t border-b border-slate-200">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openId === item.id;
              return (
                <div key={item.id}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`${item.id}-panel`}
                    onClick={() => setOpenId(isOpen ? '' : item.id)}
                    className="w-full py-5 sm:py-6 flex items-center justify-between gap-6 text-left cursor-pointer group"
                  >
                    <span className="font-display text-base sm:text-lg font-semibold text-[#0B1F3A] group-hover:text-[#0066FF] transition-colors">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`w-8 h-8 rounded-md flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-[#0066FF] text-white'
                          : 'bg-[#F4F7FB] text-[#0B1F3A] group-hover:bg-[#E8EEF7]'
                      }`}
                    >
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>

                  {isOpen && (
                    <div
                      id={`${item.id}-panel`}
                      role="region"
                      className="pb-6 pr-8 text-sm sm:text-base text-slate-600 leading-relaxed"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
