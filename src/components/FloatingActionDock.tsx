import React, { useEffect, useRef, useState } from 'react';
import { Calendar, Mail, MessageCircle, Plus, Volume2, VolumeX, X } from 'lucide-react';
import { useIntro } from '../context/IntroContext';
import { useSound } from '../context/SoundContext';
import { useCinematicNavigation } from '../context/PageTransitionContext';
import { studioContactConfig } from '../config/contact';

export const FloatingActionDock: React.FC = () => {
  const [open, setOpen] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const { shouldRunIntro, status } = useIntro();
  const { isMuted, toggleMute } = useSound();
  const { navigateWithCurtain } = useCinematicNavigation();

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (dockRef.current && !dockRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open]);

  if (shouldRunIntro && status !== 'done') {
    return null;
  }

  const glassPill =
    'bg-[#161616]/55 backdrop-blur-xl backdrop-saturate-150 text-white border border-white/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.22)] hover:bg-[#161616]/75 hover:border-white/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 transition-all duration-200';

  return (
    <div
      ref={dockRef}
      role="region"
      aria-label="Quick Studio Actions"
      style={{
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.25rem)',
        right: 'calc(env(safe-area-inset-right, 0px) + 1.25rem)',
      }}
      className="fixed z-[890] flex flex-col items-end gap-2.5"
    >
      {/* Expandable Action Buttons */}
      {open && (
        <div className="flex flex-col items-end gap-2">
          <a
            href={`mailto:${studioContactConfig.primaryEmail}`}
            onClick={() => setOpen(false)}
            className={`group flex items-center gap-2.5 h-11 pl-4 pr-3.5 rounded-full ${glassPill}`}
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
            className={`group flex items-center gap-2.5 h-11 pl-4 pr-3.5 rounded-full cursor-pointer ${glassPill}`}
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
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className={`group flex items-center gap-2.5 h-11 pl-4 pr-3.5 rounded-full ${glassPill}`}
            aria-label="Chat on WhatsApp"
          >
            <span className="text-[11px] uppercase tracking-[1.4px] font-medium text-[#25D366]">
              WhatsApp
            </span>
            <MessageCircle className="w-4 h-4 text-[#25D366]" />
          </a>
        </div>
      )}

      {/* Bottom Dock Row: Mute/Unmute Sound + Main + Toggle */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggleMute}
          aria-pressed={isMuted}
          aria-label={isMuted ? 'Unmute sound and ambient music' : 'Mute sound and ambient music'}
          className={`h-11 px-3.5 rounded-full flex items-center gap-2 active:scale-95 cursor-pointer ${glassPill}`}
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-white/65" />
              <span className="text-[10px] uppercase tracking-[1.4px] font-medium text-white/65">
                Muted
              </span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-white" />
              <span className="text-[10px] uppercase tracking-[1.4px] font-medium text-white">
                Sound
              </span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-label={open ? 'Close quick actions' : 'Open quick actions'}
          className={`w-11 h-11 rounded-full flex items-center justify-center active:scale-95 cursor-pointer ${glassPill}`}
        >
          {open ? <X className="w-4 h-4 text-white" /> : <Plus className="w-4 h-4 text-white" />}
        </button>
      </div>
    </div>
  );
};
