import React from 'react';
import { useStore } from '../context/StoreContext';
import { INITIAL_ANNOUNCEMENTS } from '../data/seedDefaults';

export const AnnouncementStrip: React.FC = () => {
  const { settings } = useStore();
  const messages =
    settings.announcementMessages && settings.announcementMessages.length > 0
      ? settings.announcementMessages
      : INITIAL_ANNOUNCEMENTS;

  return (
    <div
      className="bg-gradient-to-r from-[#423026] via-[#503A2E] to-[#423026] h-7 sm:h-8 flex items-center overflow-hidden select-none"
      aria-label="Store announcements"
    >
      <div className="animate-marquee-ltr flex items-center">
        {[0, 1].map((dupIndex) => (
          <div
            key={dupIndex}
            aria-hidden={dupIndex === 1}
            className="flex items-center shrink-0"
          >
            {messages.map((msg, idx) => (
              <span
                key={`${dupIndex}-${idx}`}
                className="inline-flex items-center text-[10px] sm:text-[11px] tracking-[0.22em] uppercase text-[#E9C992] font-medium whitespace-nowrap"
              >
                <span className="px-6 sm:px-9">{msg}</span>
                <span className="text-[#C98F83]/85 text-[9px]" aria-hidden="true">
                  ✦
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
