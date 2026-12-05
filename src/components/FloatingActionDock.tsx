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

  const glassSurface =
    'bg-white/15 backdrop-blur-xl backdrop-saturate-150 border border-white/45 shadow-[inset_0_1px_1px_rgba(255,255,255,0.65),inset_0_-1px_2px_rgba(0,0,0,0.18),0_8px_24px_rgba(0,0,0,0.12)] hover:bg-white/25 hover:border-white/65 transition-all duration-200';

  return (
    <>
      {/* Layer 1: Interactive Refractive Glass Pills (fixed stacking context) */}
      <div
        className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[890] flex flex-col items-end gap-2.5"
        aria-label="Quick Studio Actions"
      >
        {open && (
          <div className="flex flex-col items-end gap-2">
            <a
              href={`mailto:${studioContactConfig.primaryEmail}`}
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full ${glassSurface}`}
              aria-label="Email Studio"
            >
              <span className="invisible text-[11px] uppercase tracking-[1.4px] font-medium">
                Email
              </span>
              <Mail className="w-4 h-4 invisible" />
            </a>

            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigateWithCurtain('/contacts');
              }}
              className={`flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full cursor-pointer ${glassSurface}`}
              aria-label="Schedule Consultation"
            >
              <span className="invisible text-[11px] uppercase tracking-[1.4px] font-medium">
                Book Call
              </span>
              <Calendar className="w-4 h-4 invisible" />
            </button>

            <a
              href={studioContactConfig.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className={`flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full ${glassSurface}`}
              aria-label="Chat on WhatsApp"
            >
              <span className="invisible text-[11px] uppercase tracking-[1.4px] font-medium">
                WhatsApp
              </span>
              <MessageCircle className="w-4 h-4 invisible" />
            </a>
          </div>
        )}

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? 'Close quick actions' : 'Open quick actions'}
          className={`w-11 h-11 rounded-full flex items-center justify-center cursor-pointer ${glassSurface}`}
        >
          <Plus className="w-4 h-4 invisible" />
        </button>
      </div>

      {/* Layer 2: Root-level mix-blend-difference Text & Icons (blends directly with page + glass) */}
      <div
        aria-hidden="true"
        className="fixed bottom-5 right-5 sm:bottom-7 sm:right-7 z-[891] flex flex-col items-end gap-2.5 pointer-events-none mix-blend-difference text-white"
      >
        {open && (
          <div className="flex flex-col items-end gap-2">
            <div className="flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full border border-transparent">
              <span className="text-[11px] uppercase tracking-[1.4px] font-medium">
                Email
              </span>
              <Mail className="w-4 h-4" />
            </div>

            <div className="flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full border border-transparent">
              <span className="text-[11px] uppercase tracking-[1.4px] font-medium">
                Book Call
              </span>
              <Calendar className="w-4 h-4" />
            </div>

            <div className="flex items-center gap-2.5 h-10 pl-3.5 pr-3 rounded-full border border-transparent">
              <span className="text-[11px] uppercase tracking-[1.4px] font-medium">
                WhatsApp
              </span>
              <MessageCircle className="w-4 h-4" />
            </div>
          </div>
        )}

        <div className="w-11 h-11 rounded-full border border-transparent flex items-center justify-center">
          {open ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </div>
      </div>
    </>
  );
};
