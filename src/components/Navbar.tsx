import React, { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  onBookClick: () => void;
  onMobileBookClick?: () => void;
}

const NAV_LINKS = [
  { label: 'Quote', href: '#quote' },
  { label: 'Services', href: '#services' },
  { label: 'Commercial', href: '#commercial' },
  { label: 'Gallery', href: '#gallery' },
  { label: 'FAQ', href: '#faq' },
];

export const Navbar: React.FC<NavbarProps> = ({ onBookClick, onMobileBookClick }) => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    const id = href.replace(/^#/, '');
    const target = document.getElementById(id);
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setMobileOpen(false);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    const onResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
    };
  }, [mobileOpen]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-200 ${
        scrolled || mobileOpen
          ? 'bg-[#F5F4F0]/95 border-b border-[#0B1F3A]/10 text-[#0B1F3A]'
          : 'bg-[#F5F4F0]/80 border-b border-[#0B1F3A]/6 text-[#0B1F3A]'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 md:h-[72px] flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <a
          href="#top"
          onClick={(e) => handleNavClick(e, '#top')}
          className="font-display text-lg sm:text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 text-[#071426]"
        >
          Jalsa Home Cleaning
        </a>

        {/* Zone 2: 5 clean single-line text navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#0B1F3A]/75"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={(e) => handleNavClick(e, link.href)}
              className="nav-link-underline hover:text-[#071426] transition-colors whitespace-nowrap shrink-0"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action (+ mobile menu trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onBookClick();
            }}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-sm font-semibold text-[#071426] bg-[#FACC15] hover:bg-[#EAB308] active:scale-[0.98] rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Get a Quote
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md text-[#071426] hover:bg-[#071426]/8 transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile Drawer */}
      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden bg-[#F5F4F0] border-t border-[#0B1F3A]/10 px-5 pt-3 pb-6"
        >
          <div className="flex flex-col divide-y divide-[#0B1F3A]/10">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className="py-3.5 text-base font-medium text-[#0B1F3A] hover:text-[#0066FF] transition-colors whitespace-nowrap"
              >
                {link.label}
              </a>
            ))}
            <a
              href="#reviews"
              onClick={(e) => handleNavClick(e, '#reviews')}
              className="py-3.5 text-base font-medium text-[#0B1F3A] hover:text-[#0066FF] transition-colors whitespace-nowrap"
            >
              Reviews
            </a>
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              (onMobileBookClick ?? onBookClick)();
            }}
            className="mt-5 w-full min-h-12 px-5 py-3 text-sm font-semibold text-[#071426] bg-[#FACC15] hover:bg-[#EAB308] rounded-md transition-colors cursor-pointer"
          >
            Book a Cleaning
          </button>
        </nav>
      )}
    </header>
  );
};
