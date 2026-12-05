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

  return (
    <div
      className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[890] flex flex-col items-end gap-2.5"
      aria-label="Quick Studio Actions"
    >
      {/* Expandable Action Buttons */}
      <div
        className={`flex flex-col items-end gap-2 transition-all duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          open ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-3 pointer-events-none'
        }`}
      >
        <a
          href={`mailto:${studioContactConfig.primaryEmail}`}
          onClick={() => setOpen(false)}
          className="group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full bg-[#161616]/45 backdrop-blur-md text-white border border-white/35 shadow-[0_4px_24px_rgba(0,0,0,0.22)] hover:bg-[#161616]/65 hover:border-white/55 transition-all"
          aria-label="Email Studio"
        >
          <span className="text-[11px] uppercase tracking-[1.4px] font-medium">
            Email
          </span>
          <Mail className="w-4 h-4" />
        </a>

        <button
          type="button"
          onClick={() => {
            setOpen(false);
            navigateWithCurtain('/contacts');
          }}
          className="group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full bg-[#161616]/45 backdrop-blur-md text-white border border-white/35 shadow-[0_4px_24px_rgba(0,0,0,0.22)] hover:bg-[#161616]/65 hover:border-white/55 transition-all cursor-pointer"
          aria-label="Schedule Consultation"
        >
          <span className="text-[11px] uppercase tracking-[1.4px] font-medium">
            Book Call
          </span>
          <Calendar className="w-4 h-4" />
        </button>

        <a
          href={studioContactConfig.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => setOpen(false)}
          className="group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full bg-[#161616]/45 backdrop-blur-md text-white border border-white/35 shadow-[0_4px_24px_rgba(0,0,0,0.22)] hover:bg-[#161616]/65 hover:border-white/55 transition-all"
          aria-label="Chat on WhatsApp"
        >
          <span className="text-[11px] uppercase tracking-[1.4px] font-medium">
            WhatsApp
          </span>
          <MessageCircle className="w-4 h-4" />
        </a>
      </div>

      {/* Main Dock Toggle */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        className="w-11 h-11 rounded-full bg-[#161616]/45 backdrop-blur-md text-white border border-white/40 shadow-[0_4px_24px_rgba(0,0,0,0.25)] flex items-center justify-center hover:bg-[#161616]/65 hover:border-white/60 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
      >
        {open ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
      </button>
    </div>
  );
};
