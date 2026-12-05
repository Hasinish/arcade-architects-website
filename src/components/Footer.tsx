import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUp, Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useCinematicNavigation } from '../context/PageTransitionContext';
import { studioContactConfig } from '../config/contact';

const FOOTER_SERVICES = [
  'Architectural Design & Drawing',
  'Structural Design & Drawing',
  'Electrical, Plumbing & Sanitary',
  '3D Visualization & Animation',
  'Interior Design',
  'RAJUK Approval Drawings',
  'Soil Test & Digital Survey',
];

const CURRENT_YEAR = new Date().getFullYear();

interface FooterProps {
  onOpenInquiry?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenInquiry }) => {
  const { navigateWithCurtain } = useCinematicNavigation();

  const scrollToTop = () => {
    const lenis = (window as any).lenis;
    if (lenis) {
      lenis.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleContactClick = () => {
    if (onOpenInquiry) {
      onOpenInquiry();
    } else {
      navigateWithCurtain('/contacts');
    }
  };

  return (
    <footer data-nav-theme="dark" className="w-full px-1 lg:px-1 pb-1 bg-[#F7F7F7]">
      {/* Dark Charcoal Outer Block matching Bloom3D (#222222) */}
      <div className="w-full bg-[#222222] text-white px-8 md:px-12 lg:px-[76px] pt-16 lg:pt-[76px] pb-10">
        <div className="w-full max-w-[1440px] mx-auto">
          {/* Main Footer Grid: Left Banner (4 cols) & Right Links (8 cols) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 pb-16">
            {/* Left Column: CTA Callout (Width ~424px on 1440px) */}
            <div className="lg:col-span-4 flex flex-col justify-start items-start">
              <h2 className="font-display text-2xl lg:text-[32px] font-normal leading-[1.2] tracking-[-0.5px] text-white mb-8">
                Let’s talk about your next project
              </h2>

              <button
                type="button"
                onClick={handleContactClick}
                className="bloom-btn-wrap bloom-btn-white"
                aria-label="Get personal offer"
              >
                <span className="btn-text-track">
                  <span className="btn-text-inner">
                    <span className="btn-label">Get personal offer</span>
                    <span className="btn-label" aria-hidden="true">Get personal offer</span>
                  </span>
                </span>
              </button>
            </div>

            {/* Right Column: 4 Editorial Columns (Width ~852px on 1440px) */}
            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8">
              {/* Column 1: Services (Client Discipline Index) */}
              <div className="col-span-2 sm:col-span-1 order-1 sm:order-1 space-y-4">
                <div className="text-xs font-medium uppercase tracking-wider text-[#898989]">
                  Services
                </div>
                <ul className="space-y-2 text-[14px]">
                  {FOOTER_SERVICES.map((service) => (
                    <li key={service}>
                      <Link
                        to="/#services"
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey) {
                            e.preventDefault();
                            try {
                              sessionStorage.setItem('arcade_scroll_target', 'services');
                            } catch {
                              // ignore storage restrictions
                            }
                            navigateWithCurtain('/#services');
                          }
                        }}
                        className="text-white/75 hover:text-white transition-colors block leading-snug"
                      >
                        {service}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Column 2: Navigate */}
              <div className="col-span-1 order-2 sm:order-2 space-y-4">
                <div className="text-xs font-medium uppercase tracking-wider text-[#898989]">
                  Navigate
                </div>
                <ul className="space-y-2.5 text-[15px]">
                  {[
                    { label: 'Portfolio', hash: 'portfolio' },
                    { label: 'Services', hash: 'services' },
                    { label: 'Philosophy', hash: 'about' },
                    { label: 'Why Us', hash: 'advantages' },
                  ].map((item) => (
                    <li key={item.hash}>
                      <Link
                        to={`/#${item.hash}`}
                        onClick={(e) => {
                          if (!e.metaKey && !e.ctrlKey) {
                            e.preventDefault();
                            try {
                              sessionStorage.setItem('arcade_scroll_target', item.hash);
                            } catch {
                              // ignore storage restrictions
                            }
                            navigateWithCurtain(`/#${item.hash}`);
                          }
                        }}
                        className="text-white/80 hover:text-white transition-colors"
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={handleContactClick}
                      className="text-white/80 hover:text-white transition-colors text-left focus:outline-none focus-visible:underline"
                    >
                      Contacts
                    </button>
                  </li>
                </ul>
              </div>

              {/* Column 3: Contacts & Hours */}
              <div className="col-span-2 sm:col-span-1 order-4 sm:order-3 space-y-4">
                <div className="text-xs font-medium uppercase tracking-wider text-[#898989]">
                  Contacts
                </div>
                <ul className="space-y-3 text-[14px]">
                  <li>
                    <a
                      href={studioContactConfig.phoneTel}
                      className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 shrink-0 text-white/50" />
                      <span>{studioContactConfig.phoneDisplay}</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={studioContactConfig.whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0 text-white/50" />
                      <span>WhatsApp</span>
                    </a>
                  </li>
                  <li>
                    <a
                      href={`mailto:${studioContactConfig.primaryEmail}`}
                      className="inline-flex items-center gap-2 text-white/80 hover:text-white transition-colors break-all"
                    >
                      <Mail className="w-3.5 h-3.5 shrink-0 text-white/50" />
                      <span>{studioContactConfig.primaryEmail}</span>
                    </a>
                  </li>
                  <li className="flex items-start gap-2 text-white/65">
                    <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5 text-white/50" />
                    <span>{studioContactConfig.locations.join(' / ')}</span>
                  </li>
                  <li className="flex items-start gap-2 text-white/65">
                    <Clock className="w-3.5 h-3.5 shrink-0 mt-0.5 text-white/50" />
                    <span>{studioContactConfig.officeHours}</span>
                  </li>
                </ul>
              </div>

              {/* Column 4: Socials & Studio */}
              <div className="col-span-1 order-3 sm:order-4 space-y-4">
                <div className="text-xs font-medium uppercase tracking-wider text-[#898989]">
                  Connect
                </div>
                <ul className="space-y-2.5 text-[15px]">
                  {studioContactConfig.socials.map((social) => (
                    <li key={social.label}>
                      <a
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-white/80 hover:text-white transition-colors"
                      >
                        {social.label.split(' ')[0]}
                      </a>
                    </li>
                  ))}
                  <li>
                    <button
                      type="button"
                      onClick={handleContactClick}
                      className="text-white/80 hover:text-white transition-colors text-left focus:outline-none focus-visible:underline"
                    >
                      Schedule Consultation
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          {/* Bottom Bar: Copyright & Back to Top */}
          <div className="pt-8 border-t border-white/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-normal text-[#898989]">
            <div>
              © {CURRENT_YEAR} Arcade Architects. All rights reserved.
            </div>

            <div className="flex items-center gap-6">
              <span>Architectural & Spatial 3D Visualization Studio</span>
              <button
                onClick={scrollToTop}
                className="flex items-center gap-1.5 text-white/80 hover:text-white transition-colors group cursor-pointer"
                aria-label="Back to top"
              >
                <span>Back to top</span>
                <ArrowUp className="w-3.5 h-3.5 transition-transform group-hover:-translate-y-0.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
