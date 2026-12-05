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

  const glassLayer =
    'pointer-events-none absolute inset-0 rounded-full bg-white/12 backdrop-blur-xl backdrop-saturate-150 border border-white/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_-1px_2px_rgba(0,0,0,0.18),0_8px_24px_rgba(0,0,0,0.14)] group-hover:bg-white/22 group-hover:border-white/65 transition-all duration-200';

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
            className="group relative flex items-center h-10 pl-3.5 pr-3 rounded-full"
            aria-label="Email Studio"
          >
            <span aria-hidden="true" className={glassLayer} />
            <span className="relative z-10 flex items-center gap-2.5 mix-blend-difference text-white">
              <span className="text-[11px] uppercase tracking-[1.4px] font-medium">
                Email
              </span>
              <Mail className="w-4 h-4" />
            </span>
          </a>

          <button
            type="button"
            onClick={() => {
              setOpen(false);
              navigateWithCurtain('/contacts');
            }}
            className="group relative flex items-center h-10 pl-3.5 pr-3 rounded-full cursor-pointer"
            aria-label="Schedule Consultation"
          >
            <span aria-hidden="true" className={glassLayer} />
            <span className="relative z-10 flex items-center gap-2.5 mix-blend-difference text-white">
              <span className="text-[11px] uppercase tracking-[1.4px] font-medium">
                Book Call
              </span>
              <Calendar className="w-4 h-4" />
            </span>
          </button>

          <a
            href={studioContactConfig.whatsappUrl}
            target="_blank"
            rel="noreferrer"
            onClick={() => setOpen(false)}
            className="group relative flex items-center h-10 pl-3.5 pr-3 rounded-full"
            aria-label="Chat on WhatsApp"
          >
            <span aria-hidden="true" className={glassLayer} />
            <span className="relative z-10 flex items-center gap-2.5 mix-blend-difference text-white">
              <span className="text-[11px] uppercase tracking-[1.4px] font-medium">
                WhatsApp
              </span>
              <MessageCircle className="w-4 h-4" />
            </span>
          </a>
        </div>
      )}

      {/* Main Dock Toggle */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        className="group relative w-11 h-11 rounded-full flex items-center justify-center hover:scale-105 active:scale-95 transition-transform duration-200 cursor-pointer"
      >
        <span aria-hidden="true" className={glassLayer} />
        <span className="relative z-10 mix-blend-difference text-white flex items-center justify-center">
          {open ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </span>
      </button>
    </div>
  );
};
