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
          className="group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full bg-[#161616]/92 backdrop-blur-md text-white border border-white/15 shadow-lg hover:bg-[#2E2E2E] transition-colors"
          aria-label="Email Studio"
        >
          <span className="text-[11px] uppercase tracking-[1.4px] font-medium text-white/85 group-hover:text-white">
            Email
          </span>
          <Mail className="w-4 h-4 text-white/90" />
        </a>

        <button
          type="button"
          onClick={() => {
            setOpen(false);
            navigateWithCurtain('/contacts');
          }}
          className="group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full bg-[#161616]/92 backdrop-blur-md text-white border border-white/15 shadow-lg hover:bg-[#2E2E2E] transition-colors cursor-pointer"
          aria-label="Schedule Consultation"
        >
          <span className="text-[11px] uppercase tracking-[1.4px] font-medium text-white/85 group-hover:text-white">
            Book Call
          </span>
          <Calendar className="w-4 h-4 text-white/90" />
        </button>

        <a
          href="https://t.me/hasin_business_bot"
          target="_blank"
          rel="noreferrer"
          onClick={() => setOpen(false)}
          className="group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full bg-[#161616]/92 backdrop-blur-md text-white border border-white/15 shadow-lg hover:bg-[#2E2E2E] transition-colors"
          aria-label="Direct Message"
        >
          <span className="text-[11px] uppercase tracking-[1.4px] font-medium text-white/85 group-hover:text-white">
            Direct Chat
          </span>
          <MessageCircle className="w-4 h-4 text-white/90" />
        </a>
      </div>

      {/* Main Dock Toggle */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        className="w-11 h-11 rounded-full bg-[#161616]/92 backdrop-blur-md text-white border border-white/20 shadow-xl flex items-center justify-center hover:bg-[#2E2E2E] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
      >
        {open ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
      </button>
    </div>
  );
};
