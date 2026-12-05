import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Calendar, Mail, MessageCircle, Plus, X } from 'lucide-react';
import { useIntro } from '../context/IntroContext';
import { useCinematicNavigation } from '../context/PageTransitionContext';
import { studioContactConfig } from '../config/contact';

export const FloatingActionDock: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [hasClicked, setHasClicked] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const dockRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const { shouldRunIntro, status } = useIntro();
  const { navigateWithCurtain } = useCinematicNavigation();

  // Hide dock over Hero (where Explore/Start CTAs sit) and reveal smoothly once scrolled past
  useEffect(() => {
    const updateVisibility = () => {
      if (location.pathname !== '/') {
        setIsVisible(true);
        return;
      }
      const pastHero = window.scrollY > window.innerHeight * 0.55;
      setIsVisible(pastHero);
      if (!pastHero) setOpen(false);
    };

    updateVisibility();
    window.addEventListener('scroll', updateVisibility, { passive: true });
    window.addEventListener('resize', updateVisibility, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateVisibility);
      window.removeEventListener('resize', updateVisibility);
    };
  }, [location.pathname]);

  useEffect(() => {
    if (shouldRunIntro && status !== 'done') {
      setOpen(false);
    }
  }, [shouldRunIntro, status]);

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

  const facebookUrl =
    studioContactConfig.socials.find((s) => s.label === 'Facebook')?.url ??
    'https://www.facebook.com/profile.php?id=61558662402007';

  const glassPill =
    'bg-[#161616]/55 backdrop-blur-xl backdrop-saturate-150 text-white border border-white/30 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45),0_8px_24px_rgba(0,0,0,0.22)] hover:bg-[#161616]/75 hover:border-white/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 transition-all duration-200';

  const dockPositionStyle = {
    bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1.25rem)',
    right: 'calc(env(safe-area-inset-right, 0px) + 1.25rem)',
  };

  return (
    <>
      {isVisible && !hasClicked && !open && (
        <div
          aria-hidden="true"
          style={dockPositionStyle}
          className="fixed z-[889] w-11 h-11 rounded-full pointer-events-none hero-negative"
        >
          <span className="absolute inset-0 rounded-full bg-current/15" />
          <span className="absolute inset-0 rounded-full bg-current/25 border border-current/45 animate-ping" />
        </div>
      )}

      <div
        ref={dockRef}
        role="region"
        aria-label="Quick Studio Actions"
        style={dockPositionStyle}
        className={`fixed z-[890] flex flex-col items-end gap-2.5 transition-all duration-300 ${
          isVisible ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'
        }`}
      >
      {/* Expandable Action Buttons */}
      {open && (
        <div className="flex flex-col items-end gap-2">
          <a
            href={facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className={`group flex items-center gap-2.5 h-11 pl-4 pr-3.5 rounded-full ${glassPill}`}
            aria-label="Visit Facebook"
          >
            <span className="text-[11px] uppercase tracking-[1.4px] font-medium text-[#60A5FA]">
              Facebook
            </span>
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              fill="currentColor"
              className="w-4 h-4 text-[#60A5FA]"
            >
              <path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.13c-.3-.04-1.31-.13-2.49-.13-2.46 0-4.15 1.5-4.15 4.26v2.34H7.37v3.2h2.78V22h3.35z" />
            </svg>
          </a>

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
            <span className="text-[11px] uppercase tracking-[1.4px] font-medium text-[#C084FC]">
              Book Call
            </span>
            <Calendar className="w-4 h-4 text-[#C084FC]" />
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

      {/* Main Dock Toggle */}
      <button
        type="button"
        onClick={() => {
          setHasClicked(true);
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-label={open ? 'Close quick actions' : 'Open quick actions'}
        className={`relative w-11 h-11 rounded-full flex items-center justify-center active:scale-95 cursor-pointer ${glassPill}`}
      >
        <span className="relative z-10 flex items-center justify-center">
          {open ? <X className="w-4 h-4 text-white" /> : <Plus className="w-4 h-4 text-white" />}
        </span>
      </button>
    </div>
    </>
  );
};
