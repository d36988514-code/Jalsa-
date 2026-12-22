import React, { useState } from 'react';
import { ArrowRight, Check, Mail, MessageCircle, Share2 } from 'lucide-react';
import {
  buildWhatsAppUrl,
  CLEANING_SERVICES,
  COMPANY_EMAIL,
  COMPANY_PHONE_DISPLAY,
  isWhatsAppConfigured,
} from '../data/cleancouData';

interface FooterProps {
  onSelectService: (id: string) => void;
  onBookClick: () => void;
}

const FOOTER_NAV = [
  { label: 'Instant Quote', href: '#quote' },
  { label: 'Services', href: '#services' },
  { label: 'Commercial', href: '#commercial' },
  { label: 'Before & After', href: '#gallery' },
  { label: 'Reviews', href: '#reviews' },
  { label: 'FAQ', href: '#faq' },
];

/**
 * Recreates the reference video's bold dark closing band & footer (frame 0:11):
 * "Your price is 30 seconds away." + signature yellow button + Jalsa Home Cleaning link columns.
 */
export const Footer: React.FC<FooterProps> = ({ onSelectService, onBookClick }) => {
  const [copied, setCopied] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const id = href.replace(/^#/, '');
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Jalsa Home Cleaning – Home & Commercial Cleaning',
          text: 'Check out Jalsa Home Cleaning for eco-safe home and commercial cleaning.',
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard copy if share sheet dismissed or unavailable
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Ignore clipboard permission errors in restricted contexts
    }
  };

  return (
    <footer className="bg-[#050E1D] text-white border-t border-white/10">
      {/* Bold Closing CTA Banner matching frame 0:11 */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-16 pb-14 border-b border-white/10">
        <div className="lg:mr-20 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-xl">
            <p className="text-xs font-medium text-[#FACC15] mb-3">Ready when you are</p>
            <h2
              className="font-display font-extrabold tracking-[-0.03em] leading-[1.04]"
              style={{ fontSize: 'clamp(2.1rem, 4.2vw, 3.5rem)' }}
            >
              Your price is 30 seconds away.
            </h2>
          </div>

          <button
            type="button"
            onClick={onBookClick}
            className="inline-flex items-center justify-center gap-2.5 min-h-12 px-7 py-3.5 text-sm sm:text-base font-bold text-[#071426] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors whitespace-nowrap shrink-0 self-start md:self-end cursor-pointer"
          >
            <span>Book a Cleaning</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Footer Link Grid */}
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 md:py-14">
        <div className="lg:mr-20 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4 space-y-4">
            <a
              href="#top"
              onClick={(e) => handleLinkClick(e, '#top')}
              className="font-display text-2xl font-extrabold tracking-tight text-white inline-block"
            >
              Jalsa Home Cleaning
            </a>
            <p className="text-sm text-white/60 leading-relaxed max-w-xs">
              A Cleaner Space. A Better Life. Eco-safe home and commercial cleaning delivered with
              precision checklists and transparent pricing.
            </p>

            {/* Working contact & share action icons (zero fake social handles) */}
            <div className="flex items-center gap-2.5 pt-1">
              <a
                href={buildWhatsAppUrl(
                  'Hello Jalsa Home Cleaning! I would like to enquire about your cleaning services.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message Jalsa Home Cleaning on WhatsApp"
                title="Message on WhatsApp"
                className="w-9 h-9 rounded-md bg-white/8 hover:bg-[#16A34A] border border-white/12 text-white flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={`mailto:${COMPANY_EMAIL}`}
                aria-label="Email Jalsa Home Cleaning"
                title={`Email ${COMPANY_EMAIL}`}
                className="w-9 h-9 rounded-md bg-white/8 hover:bg-[#0066FF] border border-white/12 text-white flex items-center justify-center transition-colors"
              >
                <Mail className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={handleShare}
                aria-label={copied ? 'Website link copied' : 'Share Jalsa Home Cleaning website'}
                title={copied ? 'Link copied!' : 'Share / copy website link'}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-white/8 hover:bg-[#FACC15] hover:text-[#071426] border border-white/12 text-white text-xs font-medium transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Share'}</span>
              </button>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-white/85 mb-4">Navigation</h3>
            <ul className="space-y-2.5 text-sm text-white/60">
              {FOOTER_NAV.map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item.href)}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-xs font-semibold text-white/85 mb-4">Cleaning Services</h3>
            <ul className="grid grid-cols-1 gap-2 text-sm text-white/60">
              {CLEANING_SERVICES.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onSelectService(service.id)}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {service.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2 space-y-2.5 text-sm text-white/60">
            <h3 className="text-xs font-semibold text-white/85 mb-4">Contact</h3>
            {isWhatsAppConfigured() ? (
              <a
                href={`tel:${COMPANY_PHONE_DISPLAY.replace(/[^\d+]/g, '')}`}
                className="block font-mono-num text-white/80 hover:text-white transition-colors"
              >
                {COMPANY_PHONE_DISPLAY}
              </a>
            ) : (
              <button
                type="button"
                onClick={onBookClick}
                className="block text-left text-xs text-white/70 hover:text-white transition-colors cursor-pointer"
                title="Set VITE_WHATSAPP_NUMBER to configure business phone"
              >
                {COMPANY_PHONE_DISPLAY}
              </button>
            )}
            <a
              href={`mailto:${COMPANY_EMAIL}`}
              className="block hover:text-white transition-colors break-all"
            >
              {COMPANY_EMAIL}
            </a>
            <div className="text-xs text-white/45 pt-1">Open daily · 7 AM – 8 PM</div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/45">
          <span>© {new Date().getFullYear()} Jalsa Home Cleaning. All rights reserved.</span>
          <span>Eco-safe residential &amp; commercial cleaning</span>
        </div>
      </div>
    </footer>
  );
};
