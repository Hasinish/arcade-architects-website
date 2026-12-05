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
    'bg-gradient-to-b from-white/28 via-white/12 to-black/25 backdrop-blur-xl backdrop-saturate-150 text-white border border-white/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_-1px_2px_rgba(0,0,0,0.28),0_8px_28px_rgba(0,0,0,0.22)] hover:from-white/38 hover:via-white/18 hover:to-black/30 hover:border-white/65 transition-all duration-200';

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
          className={`group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full ${glassPill}`}
          aria-label="Email Studio"
        >
          <span className="text-[11px] uppercase tracking-[1.4px] font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]">
            Email
          </span>
          <Mail className="w-4 h-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]" />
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
          <span className="text-[11px] uppercase tracking-[1.4px] font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]">
            Book Call
          </span>
          <Calendar className="w-4 h-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]" />
        </button>

        <a
          href={studioContactConfig.whatsappUrl}
          target="_blank"
          rel="noreferrer"
          onClick={() => setOpen(false)}
          className={`group flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full ${glassPill}`}
          aria-label="Chat on WhatsApp"
        >
          <span className="text-[11px] uppercase tracking-[1.4px] font-medium drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]">
            WhatsApp
          </span>
          <MessageCircle className="w-4 h-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]" />
        </a>
      </div>

      {/* Main Dock Toggle */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        className={`w-11 h-11 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 cursor-pointer ${glassPill}`}
      >
        {open ? (
          <X className="w-4 h-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]" />
        ) : (
          <Plus className="w-4 h-4 drop-shadow-[0_1px_2px_rgba(0,0,0,0.55)]" />
        )}
      </button>
    </div>
  );
};
