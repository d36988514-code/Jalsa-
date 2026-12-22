export type ServiceCategory = 'all' | 'residential' | 'commercial' | 'specialized';

export interface CleaningServiceItem {
  id: string;
  index: string;
  name: string;
  category: Exclude<ServiceCategory, 'all'>;
  categoryLabel: string;
  tagline: string;
  description: string;
  duration: string;
  basePrice: number;
  priceUnit: string;
  highlights: string[];
  featured?: boolean;
  iconKey:
    | 'home'
    | 'sparkles'
    | 'building'
    | 'sofa'
    | 'layers'
    | 'utensils'
    | 'droplets'
    | 'truck';
}

export interface ProcessStep {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  timing: string;
}

export interface ProofMetric {
  value: string;
  label: string;
  detail: string;
}

export interface WhyPillar {
  index: string;
  title: string;
  description: string;
}

export interface BeforeAfterItem {
  id: string;
  title: string;
  service: string;
  duration: string;
  area: string;
  summary: string;
  beforeSrc: string;
  afterSrc: string;
  beforeAlt: string;
  afterAlt: string;
}

export interface CustomerReview {
  id: string;
  name: string;
  role: string;
  location: string;
  service: string;
  outcome: string;
  quote: string;
  rating: number;
  date: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const RAW_WHATSAPP_CONFIG =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_WHATSAPP_NUMBER) ||
  'YOUR_WHATSAPP_NUMBER';

/**
 * Business WhatsApp configuration placeholder.
 * Set VITE_WHATSAPP_NUMBER in your environment (digits only, with country code)
 * to route WhatsApp messages directly to your business number.
 */
export const WHATSAPP_NUMBER = RAW_WHATSAPP_CONFIG.trim();

export function isWhatsAppConfigured(): boolean {
  const digits = WHATSAPP_NUMBER.replace(/\D/g, '');
  return digits.length >= 7;
}

export const COMPANY_PHONE_DISPLAY = isWhatsAppConfigured()
  ? WHATSAPP_NUMBER
  : 'Configure business number (VITE_WHATSAPP_NUMBER)';

export const COMPANY_EMAIL = 'hello@jalsahomecleaning.com';

export function buildWhatsAppUrl(message: string): string {
  const encoded = encodeURIComponent(message);
  if (isWhatsAppConfigured()) {
    const digits = WHATSAPP_NUMBER.replace(/\D/g, '');
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  // Safe fallback: opens WhatsApp with the formatted enquiry message without routing to a fake number
  return `https://wa.me/?text=${encoded}`;
}

export const IMAGES = {
  beforeKitchen: '/src/assets/images/before_kitchen_grime_1797794160716.jpg',
  afterKitchen: '/src/assets/images/after_kitchen_spotless_1797794160996.jpg',
  beforeLivingRoom: '/src/assets/images/before_living_room_1797794162991.jpg',
  afterLivingRoom: '/src/assets/images/after_living_room_1797794163151.jpg',
  serviceDeepClean: '/src/assets/images/service_deep_clean_1797794166008.jpg',
  serviceOffice: '/src/assets/images/service_commercial_office_1797794164650.jpg',
} as const;

export const CLEANING_SERVICES: CleaningServiceItem[] = [
  {
    id: 'home-cleaning',
    index: '01',
    name: 'Home Cleaning',
    category: 'residential',
    categoryLabel: 'Residential',
    tagline: 'Consistent upkeep for serene everyday living.',
    description:
      'Scheduled weekly, bi-weekly, or one-time maintenance covering living areas, bedrooms, dusting, HEPA vacuuming, damp mopping, and surface sanitizing.',
    duration: '2.5 – 4 hrs',
    basePrice: 129,
    priceUnit: 'per visit',
    highlights: ['All living zones & bedrooms', 'HEPA-13 floor filtration', 'Eco-safe surface wipe-down'],
    featured: true,
    iconKey: 'home',
  },
  {
    id: 'deep-cleaning',
    index: '02',
    name: 'Deep Cleaning',
    category: 'residential',
    categoryLabel: 'Residential',
    tagline: 'Top-to-bottom restoration for every overlooked edge.',
    description:
      'Intensive detail work across baseboards, window tracks, ceiling vents, grout lines, light switches, cabinet exteriors, and hard-to-reach corners.',
    duration: '4.5 – 7 hrs',
    basePrice: 249,
    priceUnit: 'per visit',
    highlights: ['Baseboards, vents & door frames', 'High-heat steam sanitizing', 'Detailed grout & edge recovery'],
    featured: true,
    iconKey: 'sparkles',
  },
  {
    id: 'office-cleaning',
    index: '03',
    name: 'Office Cleaning',
    category: 'commercial',
    categoryLabel: 'Commercial',
    tagline: 'Quiet, after-hours care for productive workspaces.',
    description:
      'Tailored maintenance for studios, clinics, and multi-floor offices including glass partitions, conference rooms, workstations, pantries, and restrooms.',
    duration: 'Custom schedule',
    basePrice: 199,
    priceUnit: 'per visit',
    highlights: ['After-hours flexible teams', 'Frameless glass & lobby polish', 'High-touch point disinfection'],
    iconKey: 'building',
  },
  {
    id: 'sofa-cleaning',
    index: '04',
    name: 'Sofa Cleaning',
    category: 'specialized',
    categoryLabel: 'Specialized',
    tagline: 'Low-moisture extraction that revives fine upholstery.',
    description:
      'pH-balanced fabric pre-treatment and gentle hot-water extraction to lift stains, body oils, pet dander, and odors from linen, velvet, and microfiber sofas.',
    duration: '1.5 – 2.5 hrs',
    basePrice: 89,
    priceUnit: 'per sofa',
    highlights: ['Safe for delicate weaves', 'Allergen & odor neutralization', 'Fast 3-hour dry finish'],
    iconKey: 'sofa',
  },
  {
    id: 'carpet-cleaning',
    index: '05',
    name: 'Carpet Cleaning',
    category: 'specialized',
    categoryLabel: 'Specialized',
    tagline: 'Deep fiber lift for plush carpets and woven rugs.',
    description:
      'Commercial dual-pass steam extraction removes embedded grit, traffic lane dullness, and stubborn spots while restoring soft pile texture.',
    duration: '2 – 3.5 hrs',
    basePrice: 109,
    priceUnit: 'per zone',
    highlights: ['Traffic-lane stain recovery', 'Residue-free pure water rinse', 'Pile grooming finish'],
    iconKey: 'layers',
  },
  {
    id: 'kitchen-cleaning',
    index: '06',
    name: 'Kitchen Cleaning',
    category: 'specialized',
    categoryLabel: 'Specialized',
    tagline: 'Food-safe degreasing and mirror-finish steel.',
    description:
      'Complete degreasing of range hoods, stovetops, oven exteriors, marble or quartz countertops, backsplashes, sink basins, and cabinet fronts.',
    duration: '2 – 3.5 hrs',
    basePrice: 119,
    priceUnit: 'per kitchen',
    highlights: ['Hood & stovetop degreasing', 'Marble-safe streak-free polish', 'Sink & faucet descaling'],
    iconKey: 'utensils',
  },
  {
    id: 'bathroom-cleaning',
    index: '07',
    name: 'Bathroom Cleaning',
    category: 'specialized',
    categoryLabel: 'Specialized',
    tagline: 'Clinical-grade freshness with zero harsh fumes.',
    description:
      'Descaling of glass shower enclosures, chrome fixtures, ceramic tile grout, vanities, mirrors, and high-touch sanitation using low-VOC botanical agents.',
    duration: '1.5 – 2.5 hrs',
    basePrice: 95,
    priceUnit: 'per bath',
    highlights: ['Hard-water & soap scum removal', 'Crystal-clear shower glass', 'Steam-sanitized tile grout'],
    iconKey: 'droplets',
  },
  {
    id: 'move-in-out-cleaning',
    index: '08',
    name: 'Move-In / Move-Out',
    category: 'residential',
    categoryLabel: 'Residential',
    tagline: 'Handover-ready precision for empty residences.',
    description:
      'Comprehensive inspection-grade reset covering inside drawers, closets, oven & fridge interiors, window sills, baseboards, and every floor surface.',
    duration: '5 – 8 hrs',
    basePrice: 289,
    priceUnit: 'per property',
    highlights: ['Inside cabinets & appliances', 'Lease-deposit checklist alignment', 'Move-in ready sanitization'],
    iconKey: 'truck',
  },
];

export const PROOF_METRICS: ProofMetric[] = [
  {
    value: '4,800+',
    label: 'Spaces cleaned',
    detail: 'Completed residential & commercial appointments',
  },
  {
    value: '99.4%',
    label: 'On-time arrival',
    detail: 'Measured across the last 12 months',
  },
  {
    value: '100%',
    label: 'Eco-safe formulas',
    detail: 'Biodegradable, pet- & child-safe chemistry',
  },
  {
    value: '4.9 / 5',
    label: 'Verified rating',
    detail: 'From 1,120+ post-visit client reviews',
  },
];

export const WHY_PILLARS: WhyPillar[] = [
  {
    index: '01',
    title: 'HEPA-13 & Color-Coded Systems',
    description:
      'Dedicated microfiber cloths for kitchen, bath, and living zones eliminate cross-contamination while hospital-grade filtration captures 99.95% of fine dust.',
  },
  {
    index: '02',
    title: 'Vetted, Full-Time Specialists',
    description:
      'Every Jalsa Home Cleaning technician completes background verification, surface-safety training, and marble, timber, and upholstery care certification before entering your space.',
  },
  {
    index: '03',
    title: 'Transparent Fixed Quotes',
    description:
      'You see your exact scope and price estimate before we dispatch. No surprise hourly overruns, hidden travel fees, or aggressive upselling.',
  },
  {
    index: '04',
    title: '24-Hour Re-Clean Guarantee',
    description:
      'If any corner falls short of our checklist, message us within 24 hours and a specialist team returns to restore the area at no additional cost.',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    index: '01',
    title: 'Choose & Quote',
    subtitle: 'Instant online estimate',
    description:
      'Select your cleaning service, property size, and any add-ons via our booking form or WhatsApp. Receive a transparent fixed quote within minutes.',
    timing: 'Under 2 min',
  },
  {
    index: '02',
    title: 'Pick Your Time',
    subtitle: 'Flexible 7-day slots',
    description:
      'Book a morning, afternoon, or after-hours commercial window that fits your routine, with SMS and WhatsApp arrival confirmation.',
    timing: 'Same-week slots',
  },
  {
    index: '03',
    title: 'Precision Cleaning',
    subtitle: 'Fully equipped arrival',
    description:
      'Our uniformed specialists bring HEPA vacuums, steam units, and eco-safe formulas—working methodically from our 48-point quality checklist.',
    timing: '2 – 7 hrs',
  },
  {
    index: '04',
    title: 'Final Walkthrough',
    subtitle: 'Verified spotless finish',
    description:
      'We inspect glass clarity, high-touch points, and floor gleam together (or send photo proof for unattended visits), backed by our 24-hour guarantee.',
    timing: '100% checked',
  },
];

export const BEFORE_AFTER_ITEMS: BeforeAfterItem[] = [
  {
    id: 'kitchen-transformation',
    title: 'Culinary Suite Deep Reset',
    service: 'Kitchen & Deep Cleaning',
    duration: '3.5 hours',
    area: '340 sq ft',
    summary:
      'Grease film on the Wolf range hood, clouded glass cabinets, and dull marble counters restored to crisp, food-safe reflective clarity.',
    beforeSrc: IMAGES.beforeKitchen,
    afterSrc: IMAGES.afterKitchen,
    beforeAlt: 'Modern kitchen stovetop and marble countertops before Jalsa Home Cleaning deep cleaning showing grease smudges and clutter.',
    afterAlt: 'Modern kitchen stovetop and white marble countertops after Jalsa Home Cleaning deep cleaning with mirror-bright stainless steel and spotless glass.',
  },
  {
    id: 'living-room-restoration',
    title: 'Living Room Upholstery & Rug Revival',
    service: 'Sofa & Carpet Cleaning',
    duration: '2.5 hours',
    area: '480 sq ft',
    summary:
      'Hot-water fabric extraction refreshed the light-gray linen sofa, lifted traffic marks from the woven rug, and restored crystal clarity to the glass table.',
    beforeSrc: IMAGES.beforeLivingRoom,
    afterSrc: IMAGES.afterLivingRoom,
    beforeAlt: 'Minimalist living room sofa, rug, and smudged glass coffee table before Jalsa Home Cleaning upholstery and carpet care.',
    afterAlt: 'Minimalist living room with steam-cleaned sofa, groomed carpet lines, and gleaming glass coffee table after Jalsa Home Cleaning service.',
  },
];

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    name: 'Hannah Lindholm',
    role: 'Homeowner',
    location: 'Harborview District',
    service: 'Deep Cleaning & Kitchen',
    outcome: 'Booked bi-weekly maintenance after first visit',
    quote:
      'Our marble island and stainless hood had two years of cooking haze we thought was permanent. Jalsa Home Cleaning restored every surface in one afternoon with zero chemical smell.',
    rating: 5,
    date: 'November 2026',
  },
  {
    id: 'rev-2',
    name: 'Daniel Okafor',
    role: 'Operations Director, Northbridge Legal',
    location: 'Downtown Financial Core',
    service: 'Office Cleaning',
    outcome: '12,000 sq ft floor kept spotless after hours',
    quote:
      'Switching to Jalsa Home Cleaning cut our client-area complaints to zero. Their night crew leaves our frameless conference glass and white terrazzo lobby gleaming by 7 a.m. every morning.',
    rating: 5,
    date: 'October 2026',
  },
  {
    id: 'rev-3',
    name: 'Priya Nair',
    role: 'Apartment Tenant',
    location: 'Midtown Terrace',
    service: 'Move-Out Cleaning',
    outcome: 'Full security deposit returned in 5 days',
    quote:
      'The landlord walked through the apartment after Jalsa Home Cleaning finished and literally asked if we had repainted the baseboards. Booking via WhatsApp took less than two minutes.',
    rating: 5,
    date: 'October 2026',
  },
  {
    id: 'rev-4',
    name: 'Marco Bellini',
    role: 'Architect & Studio Founder',
    location: 'Westside Loft Quarter',
    service: 'Sofa & Carpet Cleaning',
    outcome: 'Coffee & dust lifted without shrinkage',
    quote:
      'As an architect I notice lighting on glass and floor lines immediately. Jalsa Home Cleaning extracted stains from our wool rug and linen sectional and both dried soft in three hours.',
    rating: 5,
    date: 'September 2026',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-supplies',
    question: 'Do I need to supply cleaning equipment or solutions?',
    answer:
      'No. Jalsa Home Cleaning teams arrive fully equipped with commercial HEPA-13 vacuums, color-coded microfiber systems, steam extraction units, and eco-safe plant-derived formulas. Just let us know if you prefer we use a specific product on delicate custom stone or wood.',
  },
  {
    id: 'faq-safety',
    question: 'Are your products safe for babies, pets, and sensitive allergies?',
    answer:
      'Yes. All standard Jalsa Home Cleaning services use biodegradable, low-VOC, non-toxic cleaning agents that evaporate cleanly without synthetic fragrance overload or harsh bleach residues.',
  },
  {
    id: 'faq-pricing',
    question: 'How is the quote calculated before you arrive?',
    answer:
      'Your estimate depends on service type, property square footage, room count, and any specialized upholstery or carpet add-ons. We confirm a fixed transparent price before dispatching the crew.',
  },
  {
    id: 'faq-presence',
    question: 'Do I have to be home during the cleaning?',
    answer:
      'No—many clients provide smart-lock codes, lockbox details, or concierge pickup. Upon completion, we send a checklist summary and optional photo confirmation right to your WhatsApp or email.',
  },
  {
    id: 'faq-commercial',
    question: 'Do you offer recurring commercial or after-hours office cleaning?',
    answer:
      'Yes. We support daily, tri-weekly, and weekly commercial contracts with uniformed evening and weekend crews, dedicated account coordinators, and streamlined monthly invoicing.',
  },
  {
    id: 'faq-reschedule',
    question: 'What is your cancellation or rescheduling policy?',
    answer:
      'You can reschedule or cancel free of charge up to 24 hours before your scheduled arrival window via WhatsApp, phone, or email.',
  },
  {
    id: 'faq-guarantee',
    question: 'What if something is missed during my visit?',
    answer:
      'Every Jalsa Home Cleaning booking is backed by our 24-hour re-clean guarantee. Send us a quick note or photo within 24 hours and we will dispatch a team to address that area at zero additional cost.',
  },
];
