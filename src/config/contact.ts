/**
 * ARCADE ARCHITECTS — STUDIO CONTACT CONFIGURATION
 * Centralized, verified studio contact information.
 * Any unverified details are strictly omitted or marked as non-production placeholders.
 */

export interface SocialLink {
  label: string;
  url: string;
  handle?: string;
  isExternal: boolean;
}

export interface ContactConfig {
  studioName: string;
  tagline: string;
  principal: string;
  locations: string[];
  primaryEmail: string;
  phoneDisplay: string;
  phoneTel: string;
  whatsappUrl: string;
  phoneStatus: string;
  consultationStatus: string;
  socials: SocialLink[];
  submissionStatus: {
    isConfigured: boolean;
    provider: 'unconfigured' | 'formspree' | 'resend' | 'emailjs';
    directEmailFallback: string;
  };
}

export const studioContactConfig: ContactConfig = {
  studioName: 'Arcade Architects',
  tagline: 'Professional 3D Architectural Visualization & Spatial Design Studio',
  principal: 'Arcade Architects Directorate',
  locations: ['House No-194 (Level-05B), Road No-01, Mohakhali DOHS, Dhaka - 1206'],
  primaryEmail: 'a.architects21@gmail.com',
  phoneDisplay: '+880 1673-641140',
  phoneTel: 'tel:+8801673641140',
  whatsappUrl: 'https://wa.me/8801673641140',
  phoneStatus: 'Direct line and WhatsApp: +880 1673-641140',
  consultationStatus: 'Strategy sessions scheduled upon project briefing review',
  socials: [
    {
      label: 'Facebook',
      url: 'https://www.facebook.com/profile.php?id=61558662402007',
      handle: 'Arcade Architects',
      isExternal: true,
    },
  ],
  submissionStatus: {
    isConfigured: false,
    provider: 'unconfigured',
    directEmailFallback: 'a.architects21@gmail.com',
  },
};

