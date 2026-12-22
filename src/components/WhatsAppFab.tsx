import React from 'react';
import { MessageCircle } from 'lucide-react';
import { buildWhatsAppUrl } from '../data/cleancouData';

interface WhatsAppFabProps {
  selectedServiceName: string;
}

export const WhatsAppFab: React.FC<WhatsAppFabProps> = ({ selectedServiceName }) => {
  const url = buildWhatsAppUrl(
    `Hello Jalsa Home Cleaning! I'd like to ask about booking ${selectedServiceName} and check available time slots.`,
  );

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Book on WhatsApp"
      className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 h-12 px-4 rounded-full bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98]"
    >
      <MessageCircle className="w-5 h-5 shrink-0" />
      <span className="hidden sm:inline text-sm font-semibold whitespace-nowrap">WhatsApp</span>
    </a>
  );
};
