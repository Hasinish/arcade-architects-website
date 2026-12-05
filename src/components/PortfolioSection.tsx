import React from 'react';
import { useCinematicNavigation } from '../context/PageTransitionContext';
import type { Project } from '../types';
import { useProjects } from '../hooks/useProjects';

function chunkAlternatingRows(items: Project[]): Array<{ items: Project[]; cols: 2 | 3 }> {
  const rows: Array<{ items: Project[]; cols: 2 | 3 }> = [];
  let index = 0;
  let useTwo = true;

  while (index < items.length) {
    const cols: 2 | 3 = useTwo ? 2 : 3;
    rows.push({ items: items.slice(index, index + cols), cols });
    index += cols;
    useTwo = !useTwo;
  }

  return rows;
}

export const PortfolioSection: React.FC = () => {
  const { navigateWithCurtain } = useCinematicNavigation();
  const { projects } = useProjects();

  // Group projects into alternating rows matching Bloom3D: 2, 3, 2, 3...
  const rows = chunkAlternatingRows(projects);

  const renderProjectCard = (project: Project) => {
    return (
      <a
        key={project.id}
        href={`/projects/${project.id}`}
        data-cursor="view"
        onClick={(e) => {
          if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
            e.preventDefault();
            navigateWithCurtain(`/projects/${project.id}`);
          }
        }}
        className="group relative w-full aspect-[5/6] overflow-hidden rounded-xl sm:rounded-2xl bg-[#222222] block cursor-pointer"
        aria-label={`View ${project.title} Case Study`}
      >
        {/* Full-Bleed Architectural Visual */}
        {project.coverImage && (
          <img
            src={project.coverImage}
            alt={project.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:scale-[1.035]"
          />
        )}

        {/* Ambient Dark Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors duration-500 ease-out pointer-events-none" />

        {/* Bottom Ambient Dark Gradient for Legibility (always visible on mobile, hover-revealed on desktop) */}
        <div className="absolute inset-x-0 bottom-0 h-36 sm:h-44 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity duration-400 ease-out pointer-events-none" />

        {/* Bottom Project Details (Visible on mobile, slides up on hover on desktop) */}
        <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6 md:p-8 flex items-end justify-between gap-3 pointer-events-none z-10 overflow-hidden">
          {/* Left: Project Title with Expanding Underline */}
          <div className="flex flex-col items-start min-w-0 transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] translate-y-0 md:translate-y-8 md:group-hover:translate-y-0">
            <h3 className="font-sans text-[15px] sm:text-[18px] md:text-[19px] font-medium tracking-[0.15px] text-white leading-snug line-clamp-2">
              {project.title}
            </h3>
            <div className="w-0 md:group-hover:w-full h-[1.5px] bg-white transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] delay-75 mt-0.5" />
          </div>

          {/* Right: Location / Country */}
          <div className="shrink-0 max-w-[42%] transition-transform duration-500 ease-[cubic-bezier(0.23,1,0.32,1)] translate-y-0 md:translate-y-8 md:group-hover:translate-y-0 text-right">
            <span className="font-sans text-[13px] sm:text-[15px] md:text-[17px] font-normal text-white/90 block truncate">
              {project.location}
            </span>
          </div>
        </div>
      </a>
    );
  };

  return (
    <section id="portfolio" data-nav-theme="light" className="relative w-full bg-transparent text-[#2E2E2E]">
      {/* Solid #F7F7F7 Header with Negative-Inverted (Difference) Cutout Lettering Only */}
      <div className="relative w-full h-44 sm:h-52 md:h-64 overflow-hidden flex items-center justify-center select-none">
        {/* Transparent frosted glass layer inset from edges so zero subpixel dark seam bleeds at borders */}
        <div
          aria-hidden="true"
          className="absolute inset-2 z-10 bg-white/10 backdrop-blur-md backdrop-saturate-150 pointer-events-none"
        />

        {/* Solid #F7F7F7 rectangle with letter cutouts in the exact Hero font */}
        <svg
          className="relative z-20 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <mask id="featured-projects-cutout-mask">
              <rect width="100%" height="100%" fill="white" />
              <text
                x="50%"
                y="50%"
                textAnchor="middle"
                dominantBaseline="central"
                fill="black"
                className="font-sans font-normal tracking-[-0.03em] text-[42px] sm:text-[58px] md:text-[76px]"
              >
                Featured Projects
              </text>
            </mask>
          </defs>

          <rect
            width="100%"
            height="100%"
            fill="#F7F7F7"
            mask="url(#featured-projects-cutout-mask)"
          />
          {/* Subtle frosted glass sheen & crisp edge rim inside the letters */}
          <text
            x="50%"
            y="50%"
            textAnchor="middle"
            dominantBaseline="central"
            fill="rgba(255, 255, 255, 0.06)"
            stroke="rgba(37, 37, 37, 0.14)"
            strokeWidth="0.9"
            className="font-sans font-normal tracking-[-0.03em] text-[42px] sm:text-[58px] md:text-[76px]"
          >
            Featured Projects
          </text>
        </svg>

        <h2 className="sr-only">Featured Projects</h2>
      </div>

      {/* Architectural Grid with Comfortable Breathing Room & Rounded Frames (-mt-px eliminates SVG subpixel seam) */}
      <div className="relative z-20 -mt-px w-full bg-[#F7F7F7] px-4 sm:px-8 md:px-12 pb-16 md:pb-24">
        {rows.map((row, rowIndex) => {
          const isLast = rowIndex === rows.length - 1;
          const gridClass =
            row.cols === 2
              ? 'grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 md:gap-5'
              : 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 md:gap-5';
          return (
            <div
              key={row.items.map((p) => p.id).join('-')}
              className={`${gridClass}${isLast ? '' : ' mb-3 sm:mb-4 md:mb-5'}`}
            >
              {row.items.map(renderProjectCard)}
            </div>
          );
        })}
      </div>
    </section>
  );
};
