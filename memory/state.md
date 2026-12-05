# state.md — Current Workspace State

## Active Goals & Todo
- [x] **ARCADE ARCHITECTS — INFINITE DRAGGABLE SERVICES GALLERY REDESIGN** ([`src/components/ServicesSection.tsx`](file:///d:/Arcade%20Architects%20Website/src/components/ServicesSection.tsx)):
  - [x] Replaced variable-sized snapping carousel with a perfectly uniform 4:3 architectural filmstrip (500x375 desktop, 380x285 tablet, 280x210 mobile, 16px gap, zero rounded corners, zero 3D distortion).
  - [x] Engineered continuous frame-rate-independent auto-scrolling moving right-to-left at 24.97 px/s (target 25 px/s).
  - [x] Implemented 5 repeating sets (35 tiles) with modular position wrapping for 100% seamless infinite continuity in both directions.
  - [x] Added bidirectional mouse grabbing and touch dragging (`touch-action: pan-y`) with realistic exponential momentum decay blending back into auto-speed.
  - [x] Built closed-form $O(1)$ screen-center active item detection, eliminating React state updates on animation frames.
  - [x] Integrated masked typography crossfade beneath active image and inquiry button handoff to `/contacts`.
  - [x] Added hover-pause lock (`isHoveredRef`): hovering over either the filmstrip stage or the caption/CTA area pauses auto-scrolling (`0.00px` drift) and decays flick momentum to `0` so a selected or hovered image stays completely still until `onMouseLeave`.
  - [x] All 8 Playwright verification suites passed in real Chrome across 1920x1080, 1440x900, 768x1024, 390x844 with 0 console errors and passing build (`8.22s`).
- [x] **Strict Privacy & Gitignore Rule for personal_info.md**:
  - Untracked `memory/personal_info.md` from git index (`git rm --cached`).
  - Added `memory/personal_info.md` to `.gitignore`.
  - Added mandatory global rule to `C:\Users\Hasin\.gemini\config\AGENTS.md` and synced/pushed to `D:\custom-antigravity`.
- [x] **GSAP COMPONENT-031 PRELOADER + CINEMATIC HERO REVEAL** ([`src/components/Preloader.tsx`](file:///d:/arcade-architects-website/src/components/Preloader.tsx), [`src/context/IntroContext.tsx`](file:///d:/arcade-architects-website/src/context/IntroContext.tsx), [`src/lib/gsap.ts`](file:///d:/arcade-architects-website/src/lib/gsap.ts), [`src/components/Hero.tsx`](file:///d:/arcade-architects-website/src/components/Hero.tsx), [`src/components/Navbar.tsx`](file:///d:/arcade-architects-website/src/components/Navbar.tsx)):
  - [x] Implemented `gsap` + `@gsap/react` with Component 031 CustomEases (`introOpen`, `introFan`, `introSettle`, `introUnveil`, `introTally`) and `SplitText` masked line reveals.
  - [x] Built 7-frame Arcade Architects clip-path stack (`0.55s` reveal, `0.13s` stagger), geometric fan-out (`fanRatio: 0.68`, `fanGap: 0.12`, `centerHeight: 0.24`, `1.15s`), synchronized `0 -> 100` tabular-nums counter, and `1.6s` fullscreen expansion (`scale(1.16 -> 1)`) overlapping `SplitText` hero lines and `Navbar` entrance.
  - [x] Extracted `/assets/hero-poster.jpg` from frame 0 of `/assets/hero.mp4` and paused video at `t=0` until handoff for a zero-flash, zero-crop-shift transition.
  - [x] Integrated Lenis scroll locking, reload-always / SPA-once gating (runs on every `F5`/`Ctrl+F5` load on `/`, skipped on internal route returns), `?intro=1` replay support, `prefers-reduced-motion` bypass, and slow-network timeout guards.
  - [x] Verified via Playwright across `1440×900` (with video recording + milestone captures), `1920×1080`, `768×1024`, `390×844`, reduced motion, slow network, reload, and `/contacts -> /` route return; `npm run build` passed in `1.57s`.
- [x] **CTA BACKGROUND IMAGE SWAP (`public/assets/Random/3.png`)** ([`src/components/CTASection.tsx`](file:///d:/arcade-architects-website/src/components/CTASection.tsx#L44-L46)):
  - [x] Replaced external Webflow Ubud CDN image with local `/assets/Random/3.png`.
- [x] **HERO BACKGROUND VIDEO SWAP (`public/assets/hero.mp4`)** ([`src/components/Hero.tsx`](file:///d:/arcade-architects-website/src/components/Hero.tsx#L21)):
  - [x] Replaced external Bloom3D video (`https://bloom-viz.b-cdn.net/Video_calab4k_cler.webm`, `type="video/webm"`) with local `/assets/hero.mp4` (`type="video/mp4"`).
- [x] **FIX WHY-WORK-WITH-US RAF ANIMATION STARVATION BUG** ([`src/components/WhyUsSection.tsx`](file:///d:/Arcade%20Architects%20Website/src/components/WhyUsSection.tsx)):
  - [x] Root Cause: In `WhyUsSection.tsx`, `onScroll` had a debounce pattern `if (rafId) cancelAnimationFrame(rafId); rafId = requestAnimationFrame(updateStrokes);`. Because both Lenis and native window scroll emit events in rapid succession on every frame during smooth scroll, `cancelAnimationFrame` was continuously cancelling pending RAF frames before the browser could paint, causing the entire progress stroke and accordion animation to freeze completely during active scrolling, snapping abruptly only when scrolling stopped.
  - [x] Solution: Replaced the debouncing `cancelAnimationFrame` with a true RAF throttle lock `isTicking`:
    ```tsx
    const onScroll = () => {
      if (!isTicking) {
        isTicking = true;
        requestAnimationFrame(() => {
          updateStrokes();
          isTicking = false;
        });
      }
    };
    ```
  - [x] Verification: Verified via Playwright test script (`scripts/test_about_to_advantages.py`). Stokes now draw progressively and uninterruptedly at 60/120fps (`scaleX(0.017) -> 0.322 -> 0.640 -> 0.951 -> 1.000`), advancing through items 01 -> 02 -> 03 -> 04 seamlessly with zero freezing.
  - [x] Build: `npm run build` compiled cleanly with 0 errors.

- [x] **URGENT PERMANENT FIX — GLOBAL WEBSITE GLITCHES CAUSED BY NAVIGATION MENU**:
  - [x] Git Snapshot: Created local branch `snapshot/pre-nav-glitch-fix` on commit `f122716` before code edits.
  - [x] Root Cause Confirmed:
    1. Persistent GPU Compositing RenderLayer: Fullscreen Obsidian menu overlay remained permanently mounted in DOM at `z-[950]` with `scale-[0.98]` and 4 full-bleed background preview images (`scale-105`, filters), creating texture occlusion hazards under Chrome's Skia GPU compositor when hovering child scaled images (`group-hover:scale-[1.03]`), dropping texture and exposing container background (`#161616`).
    2. Lenis / Curtain Race Condition: `handleNavClick` and `useEffect([drawerOpen])` called `lenis.start()` while `navigateWithCurtain` was stopping Lenis during curtain wipe, causing desynchronization and frame drops.
    3. Canvas Pixel Sampling: `samplePixelDarkness` traversed hidden menu elements calling `ctx.getImageData()`, causing synchronous GPU-CPU pipeline stalls.
  - [x] Implemented Permanent Lifecycle Fix in `src/components/Navbar.tsx`:
    - Controlled mounting/unmounting lifecycle: `isMenuMounted` mounts overlay on open; unmounts completely after 500ms close transition, removing the entire GPU layer and all background images from DOM when closed.
    - Synchronized Lenis control: only calls `lenis.start()` when `drawerOpen === false` AND `curtainPhase === 'idle'`.
    - Excluded `[data-navbar-menu]` and `[data-lenis-prevent]` from `samplePixelDarkness`.
  - [x] Implemented Safety Guards in `src/context/PageTransitionContext.tsx`:
    - Added fallback watchdog timers (900ms) for both `'covering'` and `'revealing'` phases to guarantee `curtainPhase` never stays stuck.
    - Set `pointer-events-none` on curtain during `'revealing'` phase.
  - [x] Mandatory Verification (Step 5):
    - Executed all 7 mandatory verification flows in real Chrome via Playwright (`scripts/verify_all_flows.py`):
      1. Home -> Menu -> Contacts -> Hover 4 images: 0.00% black pixels on images 0 and 3, <0.11% on images 1 and 2. Zero black rectangles.
      2. Home -> Menu -> Portfolio -> Hover cards: 10 cards found, 0 artifacts.
      3. Home -> Menu -> Services -> Drag and hover: active slide image fully rendered (complete: true, naturalWidth: 1365px). Zero missing images.
      4. Home -> Menu -> About -> Scroll scrub: word illumination verified.
      5. Contacts -> Menu -> About: cross-page curtain transition to in-page anchor at `scrollY: 4987px`.
      6. Repeated Open/Close (3 cycles) & navigation: clean mounting/unmounting with 0 lingering overlays.
      7. Browser Back/Forward: Back to Home, Forward to Contacts, 0.00% black pixels.
    - Console errors: 0 (`console_errors: []`).
    - Build: `npm run build` compiled cleanly with 0 errors.

- [x] Fix Services Navigation Black Bar Bug:
  - [x] Diagnosed root cause: Cold network latency on massive 3MB uncompressed image assets combined with Navbar hover image mismatch (`Cafe/1.jpg` was preloaded instead of the primary active slide `CHANDINA PROJECT/3.jpg`).
  - [x] Web-optimized all 7 service images to progressive JPEGs (reduced from 12.4 MB to 2.3 MB).
  - [x] Updated `Navbar.tsx` so `hoverImages.services` points to the primary active service (`/assets/Exterior/CHANDINA PROJECT/3.jpg`), ensuring instant browser cache hit upon navigation.
  - [x] Added eager image preloading on component mount in `ServicesSection.tsx`.
  - [x] Added `loading="eager"`, `fetchPriority="high"`, `decoding="async"`, and an architectural subtle skeleton placeholder.
  - [x] Added `relative z-20` to `ServicesSection` and guarded pointer events.
  - [x] Verified via Playwright across desktop & tablet viewports with non-black center rendering.
- [x] Baseline Bloom3D Foundation (Phases 1–6 Complete & Audited)
  - [x] Phase 1: Foundations & Shell (Stone `#F7F7F7`, Swiss typography, corner-pinned logo/hamburger, 480px white slide-out drawer)
  - [x] Phase 2: Full-Bleed Hero & Pinned Curtain Scroll (`px-8 pt-8` navbar, `px-20 pb-20` bottom insets, stationary video, rising curtain)
  - [x] Phase 3: Zero-Margin Full-Bleed Portfolio Grid (2-3 alternating rhythm, 2px hairline gaps, hover zoom and title reveal, project modal)
  - [x] Phase 4: 3D Cylindrical Perspective Services Carousel (Baseline snapshot preserved in Git)
  - [x] Phase 5: About Manifesto Word-by-Word Scroll Scrub & 300vh Pinned Split Advantages Stage (01–04 sequential activation + image cross-fade)
  - [x] Phase 6: Fullscreen Parallax CTA, Editorial 2-Column Minimal FAQ Accordion, and Dark Architectural Studio Footer
- [x] Baseline Snapshot: Local Git commit created (`70ddb77 feat(baseline): complete phase 1-6 bloom3d foundation snapshot`), zero remote pushes.
- [x] **PHASE 7 — CUSTOMIZATION 01: SNØHETTA-STYLE SERVICES GALLERY**:
  - [x] Replaced 3D cylinder in `src/components/ServicesSection.tsx` with horizontally draggable variable-scale gallery.
  - [x] Continuous dynamic scaling: active slide `36%` (desktop) / `68%` (mobile), immediate neighbors `24%` / `50%`, outer neighbors `16%` / `50%`, exact `3:2` aspect ratio, `0px` gaps, flush top alignment.
  - [x] Tested with Playwright across desktop & mobile.
- [x] **PHASE 7 — CUSTOMIZATION 02: REAL-TIME PIXEL LUMINANCE SAMPLING NAVBAR**:
  - [x] Replaced static section tagging with a real-time pixel extraction engine in `src/components/Navbar.tsx`.
  - [x] In-memory 1x1 `<canvas>` with `ctx.getImageData()` extracts true pixel data from underlying `<img>` (mapped to `naturalWidth`/`naturalHeight`), `<video>`, and computed CSS backgrounds at `(x=64, y=48)` for Logo and `(x=innerWidth-48, y=48)` for Hamburger on every scroll/resize rAF tick.
  - [x] Computes ITU-R BT.709 relative luminance `(0.2126*R + 0.7152*G + 0.0722*B) / 255`.
  - [x] Logo and Hamburger adapt **INDIVIDUALLY and INDEPENDENTLY**: Dark pixel underneath (< 0.5) -> element is WHITE (`#FFFFFF`); Light pixel underneath (>= 0.5) -> element is DARK (`#2E2E2E`).
  - [x] Verified independent switching: at Y=1500px, Logo is over bright facade (DARK) while Hamburger is over dark shadow (WHITE); at Y=4800px, Logo is over black canvas (WHITE) while Hamburger is over bright slide (DARK).
  - [x] Drawer open override preserved (Hamburger stays dark `#222222` over white drawer).
  - [x] Playwright audit collage generated at `audit/comparisons/navbar_pixel_calculation_audit.png`.

- [x] **PHASE 7 — CUSTOMIZATION 03: SUBTLE INERTIA SMOOTH SCROLLING (LENIS)**:
  - [x] Integrated `lenis` smooth scrolling with `lenis/dist/lenis.css` in `src/App.tsx`.
  - [x] Configured architectural motion profile: `duration: 1.25s`, exponential deceleration curve `(t) => Math.min(1, 1.001 - Math.pow(2, -10 * t))`, `smoothWheel: true`, `wheelMultiplier: 0.95`, `touchInertiaExponent: 1.6`, `anchors: true`.
  - [x] Preserved sticky hero curtain overlap, 300vh advantages progression, and real-time pixel sampling navbar updates during inertial glide.
  - [x] Handled modal/drawer isolation: `lenis.stop()` when InquiryModal, ScheduleCallModal, or Navbar drawer opens; `data-lenis-prevent` on drawer and modal overlays.
  - [x] Verified via Playwright frame-by-frame velocity audit (`audit/scroll_inertia_audit.json` and profile chart `audit/comparisons/scroll_inertia_curve.png`).
  - [x] Clean production build (`npm run build`), zero errors.

- [x] **PHASE 7 — CUSTOMIZATION 04: NUMBERED PROJECT PHOTOS MIGRATION**:
  - [x] Converted and renamed all project images across all 10 project directories in `Resources/` and `public/assets/` to sequential numbers only (`1.jpg`, `2.jpg`, `3.jpg`, `4.jpg`...).
  - [x] Preserved brand identity files in `Resources/Logo/` (`Logo.png`, `Logo_01.png`).
  - [x] Updated all project definitions and galleries in `src/data/projects.ts` (74 asset references total).
  - [x] Updated `src/data/services.ts`, `src/components/Hero.tsx`, `src/components/CTASection.tsx`, `src/components/WhyUsSection.tsx`, and `src/components/ServicesSection.tsx`.
  - [x] Verified via Playwright live network/DOM audit (`scripts/verify_images_loaded.py`): 24 on-page images loaded, 0 broken, 0 failed requests (400+), modal gallery verified.
  - [x] Clean production build (`npm run build`), zero errors.

- [x] **PHASE 7 — CUSTOMIZATION 05: SEPARATION OF RESOURCES & ASSETS (CLEAN SINGLE SOURCE)**:
  - [x] Decoupled `Resources/` completely: it is now an independent external storage/archive directory, untouched by Vite or build tooling.
  - [x] `public/assets/` is the sole, direct single source of truth for all website assets.
  - [x] Cleaned `vite.config.ts` (removed sync plugin completely, standard React Vite setup).
  - [x] Verified clean production build (`npm run build` in 2.5s).

- [x] **PHASE 7 — CUSTOMIZATION 06: ARCHITECTURAL RECONSTRUCTION OF ALL 3 MODALS**:
  - [x] Completely purged all legacy SaaS styling (rounded-3xl bubbles, orange badges `#e45d36`, generic borders, confetti particles).
  - [x] Rebuilt `src/components/ProjectModal.tsx`:
    - Luxury deep architectural shell (`#161616` with hairline `#2A2A2A` borders).
    - 16:9 widescreen render lightbox, glass controls, Swiss monospace counter (`01 / 04`).
    - Thumbnail strip with active border highlighting.
    - Keyboard arrow navigation (`ArrowLeft` / `ArrowRight` to step through gallery, `Escape` to close).
    - Structured architectural specifications card with Bloom3D double-layer sliding inquiry button.
  - [x] Rebuilt `src/components/InquiryModal.tsx`:
    - Editorial proposal brief submission modal.
    - Architectural category and budget selectors with high-contrast active states.
    - Dark inputs with focus border transitions.
    - Bloom3D sliding submit button, clean architectural confirmation state.
  - [x] Rebuilt `src/components/ScheduleCallModal.tsx`:
    - Clean consultation booking modal with date/time pickers and platform selection.
  - [x] Verified via Playwright end-to-end testing and collage generation (`audit/comparisons/modals_architectural_audit.png`).
  - [x] Clean production build (`npm run build` in 1.99s). Bundle size reduced.

- [x] **PHASE 7 — CUSTOMIZATION 07: BLOOM3D EDITORIAL ROUTING (ZERO MODALS)**:
  - [x] Installed `react-router-dom` v7.
  - [x] Eradicated all 3 popup modals from the live application flow.
  - [x] Built `src/pages/ProjectDetailPage.tsx` (`/projects/:projectId`):
    - Full-bleed cinematic hero render (`project_hero_img`).
    - Swiss architectural specifications table (Year, Location, Typology, Scale, Status).
    - Editorial brief narrative and scope tags.
    - Vertical stacked multi-angle render gallery from `public/assets/`.
    - Next Project transition cards (`section_project_nav`) for continuous project exploration.
  - [x] Built `src/pages/ContactsPage.tsx` (`/contacts`):
    - 2-column asymmetrical studio layout.
    - Directorate quote, direct studio channels, dimming social links, Calendly consultation booking trigger.
    - Editorial architectural inquiry brief form with bottom hairline underlines and sliding Bloom3D submit button.
  - [x] Built `src/components/ScrollToTop.tsx` to handle Lenis scroll reset across route changes.
  - [x] Refactored `src/components/PortfolioSection.tsx`: all cards are native `<Link>` triggers navigating to `/projects/:projectId`.
  - [x] Refactored `src/components/Navbar.tsx`: off-canvas drawer links directly to `/`, `/#portfolio`, `/#services`, and `/contacts`.
  - [x] Refactored `Hero.tsx`, `CTASection.tsx`, and `Footer.tsx` action buttons to route directly to `/contacts`.
  - [x] Production build passing in 1.57s. Verified live via Playwright with 0 modals mounted and seamless URL navigation.

- [x] **PHASE 7 — CUSTOMIZATION 08: CINEMATIC ROUTE TRANSITION & CONTACT PAGE REDESIGN**:
  - [x] Engineered `src/context/PageTransitionContext.tsx`:
    - Fullscreen architectural warm stone (`#F7F7F7`) curtain wipe with custom cubic-bezier `[0.76, 0, 0.24, 1]`.
    - Automatically stops Lenis momentum, swaps route behind the curtain, and resets scroll to `Y=0` with zero white flash and zero visible scroll jump.
    - Handled `prefers-reduced-motion` and standard browser back/forward history navigation.
  - [x] Created `src/config/contact.ts`: centralized verified studio channels, eliminated all fabricated quotes, fake phone numbers, and false delivery claims.
  - [x] Rebuilt `src/pages/ContactsPage.tsx` matching Bloom3D's authentic editorial architecture:
    - 2-Column asymmetrical layout: Left column with Swiss typography (`48px` heading), studio philosophy manifesto, dimming social links (`opacity: 0.3` on unhovered), and consultation trigger.
    - Right column with a continuous vertical monograph of 4 high-res architectural renders (`aspect-[5/6]`) from `public/assets/`.
    - Transparent non-production form validation notice with direct mailto fallback.
  - [x] Verified via Playwright at 1440x900 (desktop) and 390x844 (mobile). Captured 5-frame transition filmstrip and side-by-side comparison collages.
  - [x] Production build clean in 1.24s. ZERO remote pushes.

- [x] **PHASE 7 — CUSTOMIZATION 09: GLOBAL CURTAIN UNIFICATION & ARCHITECTURAL FLUID CURSOR**:
  - [x] Unified curtain transition across ALL project cards in `PortfolioSection.tsx` and `ProjectDetailPage.tsx`:
    - Clicking any project card or bottom Next Project card triggers the full-screen warm stone (`#F7F7F7`) curtain wipe.
    - Zero abrupt page cuts anywhere on the site.
  - [x] Fixed `Navbar.tsx` pixel luminance contrast engine:
    - Added `location.pathname` dependency and delayed paint triggers (0ms, 120ms, 450ms).
    - Contrast switches instantly when navigating between dark and light routes without requiring user scroll or resize.
  - [x] Engineered `src/components/CustomCursor.tsx`:
    - Butter-smooth spring follower (`stiffness: 320, damping: 28, mass: 0.5`) with zero lag center dot.
    - Inverts colors dynamically over dark and light sections via `mix-blend-difference`.
    - Automatically detects `data-cursor="view"` over project cards and morphs into a high-contrast `"VIEW"` pill.
    - Automatically detects `data-cursor="drag"` over the Snøhetta services gallery and morphs into a `"↔ DRAG"` pill.
    - Scales into a subtle magnetic pointer ring over clickable buttons and links.
    - Gracefully disabled on touch devices (`@media (pointer: coarse)`).
  - [x] Added OpenGraph and Twitter SEO meta tags to `index.html`.
  - [x] Fixed OS cursor override: Injected global `@media (pointer: fine) { *, *::before, *::after { cursor: none !important; } }` in `src/index.css`. Completely hides the native Windows arrow/hand while preserving natural `cursor: text` on form inputs and textareas.
  - [x] Fixed cursor visibility on white/stone backgrounds: Replaced fragile CSS `mix-blend-difference` with **dual-tone architectural contrast**:
    - Center precision dot has a jet black `#121212` core wrapped in a crisp 1.5px white ring `#FFFFFF`.
    - Follower ring has a dual dark border (`#121212/75`) and outer white halo (`white/90`).
    - Guarantees 100% immediate contrast against pure white (`#FFFFFF`), stone (`#F7F7F7`), and pitch-black photo surfaces simultaneously.
  - [x] Verified via Playwright end-to-end testing: computed cursor is `none` across body, links, buttons, and divs; `text` on inputs. Captured 4-quadrant visual audit in `audit/comparisons/cursor_contrast_verified.png`.
  - [x] Pushed Fix 1, Fix 4, and contacts redesign to GitHub prod (`commit e5d8c20`).
  - [x] **PHASE 7 — CUSTOMIZATION 10: ABOUT SECTION STATISTICS STRIP REDESIGN & DATA AUDIT**:
    - [x] Fixed phantom grid item layout bug in `src/components/AboutSection.tsx`: eliminated extra divider nodes that broke `lg:grid-cols-4` into an awkward 2x2 cluster with empty right column space.
    - [x] Distributed 4 columns evenly across desktop container width with thin vertical hairline dividers (`border-r border-[#E5E5E5]`) and zero right-edge divider.
    - [x] Engineered responsive 2-column mobile layout (`grid-cols-2`) with centered vertical divider and balanced vertical spacing.
    - [x] Compacted vertical whitespace between manifesto text and stats strip (~104px total, matching Bloom3D's 105px).
    - [x] Locked in Hasin's chosen studio metrics: `25+ Projects`, `100% Satisfaction`, `8+ Years Experience`, `2 Team Members`.
    - [x] Verified via Playwright screenshots at 1440px desktop (`about_stats_desktop_1440.png`) and 390px mobile (`about_stats_mobile_390.png`). Clean production build (1.92s). ZERO remote pushes.
  - [x] **PHASE 7 — CUSTOMIZATION 11: WHY WORK WITH US ANIMATED STROKE PROGRESSION**:
    - [x] Engineered continuous scroll-scrubbing top stroke dividers in `src/components/WhyUsSection.tsx`:
      - Base hairline divider (`#E5E5E5`) and animated high-contrast stroke (`#161616`, `1.5px`) on top of EACH item (01, 02, 03, 04).
      - Solved "stucky / not smooth" stutter: eliminated 150ms CSS transition conflict with scroll ticks and full React component re-renders. Replaced with direct DOM `ref` GPU `scaleX` transforms hooked directly to Lenis's `scroll` ticker and `requestAnimationFrame`. Zero layout reflow, 120fps liquid gliding.
      - Completed items remain fully drawn at 100% width with subtle dimmed opacity (`0.35`) matching Bloom3D's GSAP interaction.
      - Clicking any item smoothly glides scroll position to that item's runway segment.
      - Added bottom closing border to cleanly frame the list.
    - [x] Captured 4-stage scroll progression collage (`animated_stroke_progression.png`) and full viewport capture (`full_viewport_stroke.png`).
    - [x] Clean production build in 1.84s. ZERO remote pushes.
  - [x] **PHASE 7 — CUSTOMIZATION 12: FAQ DEFAULT COLLAPSED ACCORDION STATE**:
    - [x] In `src/components/FAQSection.tsx`, changed `openIndex` default state from `0` to `null`.
    - [x] All 6 FAQ items now start cleanly collapsed with geometric `+` icons on page load.
    - [x] Clicking any item toggles open/close with smooth accordion height transition.
    - [x] Verified via Playwright screenshot (`faq_collapsed_default.png`). Clean build. ZERO remote pushes.

  - [x] **PHASE 7 — CUSTOMIZATION 13: REVERT GLASSMORPHIC NAVBAR**:
    - [x] Reverted experimental glassmorphic navbar in `src/components/Navbar.tsx` back to original minimal transparent pinned top bar (`fixed top-0 px-8 pt-8`, zero backdrop background or borders).
    - [x] Kept clean real-time pixel luminance contrast sampling engine intact.
    - [x] Verified `npm run build` in 1.25s with zero errors. Git working tree 100% clean.

  - [x] **PHASE 7 — CUSTOMIZATION 14: AWWWARDS NAVIGATION SANDBOX LAB (4 INTERACTIVE OPTIONS)**:
    - [x] Engineered dedicated interactive sandbox page at `/menu-sandbox` (`src/pages/MenuSandboxPage.tsx`) to prototype 4 award-winning alternatives to Bloom3D's standard 480px white drawer.
    - [x] **Option 1 (Obsidian Gallery)**: Fullscreen dark takeover with dynamic hover image previews (Chandina, Cafe, Hazi Bari, Ford), focus typography dimming, live Dhaka clock, and studio coordinates.
    - [x] **Option 2 (50/50 Dual-Pane Split)**: Left monograph showcase card (`Chandina Residence`) + hard studio metrics; right Swiss index with nested services accordion.
    - [x] **Option 3 (Brutalist 4-Col Grid)**: Technical architectural specification sheet divided by hairline grid lines into Directory, Scope, Comms, and Execution columns.
    - [x] **Option 4 (Floating Island Dock)**: Asymmetric top-right frosted carbon glass card with tactile link badges, leaving the page visible behind.
    - [x] Connected route in `src/App.tsx`, isolated global `Navbar` when on `/menu-sandbox`, verified via Playwright visual audit collage (`audit/menu_4_options_collage.png`). Clean production build in 1.51s. ZERO remote pushes.

  - [x] **PHASE 7 — CUSTOMIZATION 15: CINEMATIC OBSIDIAN GALLERY OVERHAUL (= TO X MORPH, WHITE STROKES, ZERO GREEN)**:
    - [x] Restored the iconic `=` to `X` morphing animation on the trigger in [`src/components/Navbar.tsx`](file:///D:/Arcade%20Architects%20Website/src/components/Navbar.tsx): 2 parallel horizontal lines that rotate and translate smoothly into a solid white `X` when open, adapting independently to underlying pixel luminance.
    - [x] Added crisp full-width white horizontal bottom strokes (`divide-y divide-white/20 border-t border-b border-white/20`) to every single menu item row (`01 Portfolio`, `02 Services`, `03 About`, `04 Contacts`).
    - [x] Completely purged all green colors: numbers `01`–`04` are now in clean architectural muted white (`text-white/40`), zero green dots or badges anywhere.
    - [x] Retained dynamic background render swapping on hover (Chandina, Cafe, Hazi Bari, Ford) and 25% sibling focus dimming.
    - [x] Verified via Playwright live desktop (1440px) & mobile (390px) screenshots (`audit/option1_live_audit.png`). Clean production build in 1.30s. ZERO remote pushes.

  - [x] **PHASE 7 — CUSTOMIZATION 16: FULL CROSS-PAGE NAVIGATION REPAIR & CONTACTS BLACK BOX ELIMINATION**:
    - [x] **Root Cause 1 (Contacts Black Box)**: In `src/pages/ContactsPage.tsx`, the gallery photos were wrapped in `<motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ margin: '-50px' }}>`. Because Lenis smooth-scroll does not trigger standard native DOM scroll events while stopped or initialized, Framer Motion remained stuck at `opacity: 0`, exposing the raw `#161616` container background as a giant black rectangle over the photos. Replaced with standard eager-loading containers; images are now 100% visible immediately.
    - [x] **Root Cause 2 ("Buttons don't take me nowhere")**:
      - In `src/components/Navbar.tsx`, when drawer was open, Lenis was stopped. Calling `lenis.scrollTo(el)` while Lenis was stopped silently dropped the scroll request. Fixed by calling `lenis.start()` immediately on click before triggering scroll.
      - In `src/components/ScrollToTop.tsx`, any route change from `/contacts` to `/` unconditionally forced scroll to `(0, 0)`, clobbering the target section hash (`#portfolio`, `#services`, `#about`). Fixed by checking for `arcade_scroll_target` or `hash`.
      - In `src/pages/HomePage.tsx`, added cross-page target coordinator: when arriving from another page via curtain transition, it waits for the curtain reveal and smoothly glides to the target section element.
    - [x] Verified via Playwright end-to-end automation (`scripts/test_navigation_and_contacts.py`): all 4 gallery images verified (`complete: true`, `width > 0`), cross-page Portfolio scroll verified (`scrollY=880`), Services scroll verified (`scrollY=4064`), About scroll verified (`scrollY=5063`), Contacts navigation verified. Clean production build in 2.13s. ZERO remote pushes.

## Last Session (Convo 623208e2-820a-4eb8-a6d6-a0f80bf54fae)
- Fixed slow-network black images/video bug in `Preloader.tsx`, `IntroContext.tsx`, and `Hero.tsx` (real 0-100 download/decode progress before loader exits & Hero reveal plays, 30s slow-network cap, `hero-poster.jpg` video poster).
- Added client-requested Footer Services discipline index, Studio Hours, mobile Footer grid reorder, and verified client contact details (`+880 1673-641140`, WhatsApp, `a.architects21@gmail.com`, Mohakhali DOHS address, Facebook) across `contact.ts`, `Footer.tsx`, `Navbar.tsx`, `ContactsPage.tsx`, and `FloatingActionDock.tsx` (smoked glass + colored icons), scrubbing all personal links.
- Wired Web3Forms email dispatch (`ContactsPage.tsx` + `VITE_WEB3FORMS_ACCESS_KEY`) and backed up `.env` via `git-crypt` to `my-project-secrets`.
- Completed 3-pass multi-agent audit, verification, and remediation across the entire codebase:
  - Pass 1 fixed Sanity image guards (`sanity.ts`, `useProjects.ts`), absolute OG URLs (`index.html`), routing/Lenis/scroll-lock (`App.tsx`, `PageTransitionContext.tsx`, `IntroContext.tsx`, `HomePage.tsx`, `ScrollToTop.tsx`, `Navbar.tsx`, `Preloader.tsx`), `ProjectDetailPage.tsx`, `ContactsPage.tsx`, `ServicesSection.tsx` (active-card click lock, scoped keyboard, offscreen rAF, mouse-only hover), `WhyUsSection.tsx` (mobile `100dvh`, semantic `<button>`s, resize listener), `FAQSection.tsx` (focus-visible, ARIA, `duration-300`), `CustomCursor.tsx` (stale `isVisible` ref, touch/hybrid & blur handling), `FloatingActionDock.tsx` (`Escape`/outside-click, `safe-area-inset`, `44px` targets), `index.css` (`@media (hover: hover)`, `prefers-reduced-motion`), `vercel.json` (security + immutable asset cache headers), and removed unused `services.ts` + 4 unused npm packages + `New Microsoft Word Document.docx`.
  - Pass 2 & Pass 3 caught and fixed `ServicesSection.tsx` reduced-motion division-by-zero (`duration <= 0`), `index.html` `overflow-x-clip` on `<body>`, `IntroContext` `replayCount` for `?intro=1` from `/`, and `Footer.tsx` Cmd/Ctrl+Click + safe `sessionStorage`.
  - Purged 38 unreferenced media/template files (`97.20 MB`) from `public/`.
  - Added `SmoothAutoscroll.tsx` (middle-click speed-capped 4200 px/s engine), orbital Arcade Arch `Preloader.tsx` + `index.html` instant shell, `SoundContext.tsx` + `ambientAudio.ts` (`/assets/ambient.mp3` at 100%, 4-bar equalizer + continuous pulse + mute slash + `"Tap for sound"` stacked under mobile menu), and `FloatingActionDock.tsx` hidden over Hero with discovery pulse.
  - Completed final 3-agent breaking-bug audit + Pass-2 re-audit: fixed iOS Safari 8s `audio.load()` preloader hang, `fonts.ready` timeout cap, `Hero` invisible content on safety timeout, `ambientAudio` `inFlightStart` race & OS `play`/`pause` sync, `Navbar` `lenis.scrollTo(..., { force: true })` & mobile `DhakaClock` `xs` fix & `overflow-y-auto` menu, `SmoothAutoscroll` float `virtualYRef` accumulator, `vercel.json` split cache headers (hashed JS/CSS immutable vs unhashed media SWR), `useProjects` error caching, empty `coverImage` guards, and `ContactsPage` whitespace validation + Schedule reset. Zero critical/high/medium bugs remain (`npm run build` 1.12s).

## Current Blockers & Notes
- **LIVE IN PRODUCTION**:
  - Website: `https://arcadearchitects.vercel.app/` (auto-deploys from `Hasinish/arcade-architects-website` `main`, env vars `VITE_SANITY_PROJECT_ID=qzcb7k4c` and `VITE_SANITY_DATASET=production` configured, `vercel.json` SPA rewrites active).
  - Sanity Studio CMS: `https://arcade-architects.sanity.studio/` (`qzcb7k4c/production`, seeded with all 10 projects, CORS allowed for `https://arcadearchitects.vercel.app` and `http://localhost:5173`).
  - Secrets backed up & `git-crypt` encrypted in `Hasinish/my-project-secrets` (`eeb1d41`).
- Remaining if desired later: wire contact form backend dispatch in `src/pages/ContactsPage.tsx`.
