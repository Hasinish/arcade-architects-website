import React, { useState } from 'react';
import { Calendar, Mail, MessageCircle, Plus, X } from 'lucide-react';
import { useIntro } from '../context/IntroContext';
import { useCinematicNavigation } from '../context/PageTransitionContext';
import { studioContactConfig } from '../config/contact';

export const FloatingActionDock: React.FC = () => {
  const [open, setOpen] = useState(false);
  const { shouldRunIntro, status } = useIntro();
  const { navigateWithCurtain } = useCinematicNavigation();

  if (shouldRunIntro && status !== 'done') {
    return null;
  }

  const glassPill =
    'bg-[#161616]/55 backdrop-blur-xl backdrop-saturate-150 text-white border border-white/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.22)] hover:bg-[#161616]/75 hover:border-white/50 transition-all duration-200';

  return (
    <div
      className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[890] flex flex-col items-end gap-2.5"
      aria-label="Quick Studio Actions"
    >
      {/* Expandable Action Buttons */}
      {open && (
        <div className="flex flex-col items-end gap-2">
          <a
            href={`mailto:${studioContactConfig.primaryEmail}`}
            onClick={() => setOpen(false)}
            className={`group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full ${glassPill}`}
            aria-label="Email Studio"
          >
            <span className="text-[11px] uppercase tracking-[1.4px] font-medium text-[#FBBF24]">
              Email
            </span>
            <Mail className="w-4 h-4 text-[#FBBF24]" />
          </a>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigateWithCurtain('/contacts');
            }}
            className={`group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full cursor-pointer ${glassPill}`}
            aria-label="Schedule Consultation"
          >
            <span className="text-[11px] uppercase tracking-[1.4px] font-medium text-[#60A5FA]">
              Book Call
            </span>
            <Calendar className="w-4 h-4 text-[#60A5FA]" />
          </button>

          <a
            href={studioContactConfig.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
            className={`group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full ${glassPill}`}
            aria-label="Chat on WhatsApp"
          >
            <span className="text-[11px] uppercase tracking-[1.4px] font-medium text-[#25D366]">
              WhatsApp
            </span>
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
          </a>
        </div>
      )}

      {/* Main Dock Toggle */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        className={`w-11 h-11 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 cursor-pointer ${glassPill}`}
      >
        {open ? <X className="w-4 h-4 text-white" /> : <Plus className="w-4 h-4 text-white" />}
      </button>
    </div>
  );
};
