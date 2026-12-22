import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RotateCcw } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { QuoteCalculatorSection } from './components/QuoteCalculatorSection';
import { ServicesSection } from './components/ServicesSection';
import { CommercialQuoteSection } from './components/CommercialQuoteSection';
import { WhyChooseSection } from './components/WhyChooseSection';
import { ProcessSection } from './components/ProcessSection';
import { BeforeAfterGallery } from './components/BeforeAfterGallery';
import { ReviewsSection } from './components/ReviewsSection';
import { FaqSection } from './components/FaqSection';
import { BookingSection } from './components/BookingSection';
import { Footer } from './components/Footer';
import { WhatsAppFab } from './components/WhatsAppFab';
import { DirtyScreenIntro } from './components/DirtyScreenIntro';
import { HeroBottleStage } from './scene/HeroBottleStage';
import { CLEANING_SERVICES } from './data/cleancouData';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(CLEANING_SERVICES[0].id);
  const [prefillNote, setPrefillNote] = useState<string>('');
  const [showIntro, setShowIntro] = useState(true);
  const [introKey, setIntroKey] = useState(0);
  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [galleryModalOpen, setGalleryModalOpen] = useState(false);
  const sprayPulseRef = useRef(0);

  useEffect(() => {
    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener('load', onLoad);
    return () => window.removeEventListener('load', onLoad);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
    window.setTimeout(() => ScrollTrigger.refresh(), 60);
  }, []);

  const handleReplayIntro = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setIntroKey((prev) => prev + 1);
    setShowIntro(true);
  }, []);

  const scrollToId = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectService = useCallback(
    (serviceId: string) => {
      setSelectedServiceId(serviceId);
      scrollToId('booking');
    },
    [scrollToId],
  );

  const handleProceedFromCalculator = useCallback(
    (payload: { serviceId: string; price: number; summary: string }) => {
      setSelectedServiceId(payload.serviceId);
      setPrefillNote(`Calculator estimate: ₹${payload.price} — ${payload.summary}`);
      scrollToId('booking');
    },
    [scrollToId],
  );

  const handleSelectCommercial = useCallback(
    (summary: string) => {
      setSelectedServiceId('office-cleaning');
      setPrefillNote(summary);
      scrollToId('booking');
    },
    [scrollToId],
  );

  const selectedServiceName = useMemo(
    () => CLEANING_SERVICES.find((s) => s.id === selectedServiceId)?.name ?? 'a cleaning',
    [selectedServiceId],
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F4F0]">
      {/* Signature Dirty-to-Clean Squeegee Intro revealing the real CleanCountry homepage */}
      {showIntro && (
        <DirtyScreenIntro key={introKey} onComplete={handleIntroComplete} />
      )}

      {/* Prominent persistent 3D Yellow Cleaning Spray Bottle + Scrubbing Sponge following scroll */}
      <HeroBottleStage
        visible={!showIntro}
        externalSprayRef={sprayPulseRef}
        disableHitZone={serviceModalOpen || galleryModalOpen}
      />

      <Navbar
        onBookClick={() => scrollToId('quote')}
        onMobileBookClick={() => scrollToId('booking')}
      />

      <main className="flex-1">
        <HeroSection
          onBookClick={() => scrollToId('booking')}
          onExploreClick={() => scrollToId('services')}
        />
        <QuoteCalculatorSection onProceedToBook={handleProceedFromCalculator} />
        <ServicesSection
          selectedServiceId={selectedServiceId}
          onSelectService={handleSelectService}
          onModalChange={setServiceModalOpen}
        />
        <CommercialQuoteSection onSelectCommercial={handleSelectCommercial} />
        <WhyChooseSection />
        <ProcessSection />
        <BeforeAfterGallery onModalChange={setGalleryModalOpen} />
        <ReviewsSection />
        <FaqSection />
        <BookingSection
          selectedServiceId={selectedServiceId}
          onServiceChange={setSelectedServiceId}
          prefillNote={prefillNote}
        />
      </main>

      <Footer
        onSelectService={handleSelectService}
        onBookClick={() => scrollToId('booking')}
      />

      {/* Quiet Replay Clean intro button only (users click the actual 3D bottle to spray!) */}
      {!showIntro && (
        <button
          type="button"
          onClick={handleReplayIntro}
          aria-label="Replay dirty-to-clean glass intro"
          className="fixed bottom-5 left-5 z-40 inline-flex items-center gap-1.5 h-10 px-3.5 rounded-full bg-[#071426]/90 hover:bg-[#0B1F3A] text-white border border-white/15 text-xs font-medium shadow-md transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#FACC15]" />
          <span className="hidden sm:inline">Replay Clean</span>
        </button>
      )}

      <WhatsAppFab selectedServiceName={selectedServiceName} />
    </div>
  );
}
