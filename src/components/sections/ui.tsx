import type { ReactNode } from "react";

export const ACCENT = "#34bfd0";

// Scroll offset at which each section has just finished sliding in (content at
// its top). ContentSections recomputes this whenever the layout is measured.
let sectionTargets: number[] = [];

export function setSectionTargets(targets: number[]) {
  sectionTargets = targets;
}

export function scrollToSection(index: number) {
  window.scrollTo({
    top: sectionTargets[index] ?? (index + 1) * window.innerHeight,
    behavior: "smooth",
  });
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="nav-menu-btn mb-4 inline-block" style={{ cursor: "default" }}>
      {children}
    </span>
  );
}

export function SectionShell({
  id,
  children,
}: {
  id: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="relative h-full w-full overflow-hidden bg-black"
    >
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div
          className="absolute left-1/2 top-1/2 h-[60vh] w-[60vh] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[130px]"
          style={{ background: `${ACCENT}14` }}
        />
      </div>
      {/* The viewport spans the whole screen; ContentSections slides the content
          up inside it as part of the page scroll, so the page itself is the only
          scroller and a section is always read in full before the next one.
          The top padding lives in the content, so what scrolls away leaves
          through the top edge of the screen instead of being cut off below it. */}
      <div
        data-scroll-viewport
        className="scroll-viewport h-full w-full px-5 sm:px-12 lg:px-24"
        style={{ contain: "layout" }}
      >
        <div
          data-scroll-content
          className="mx-auto flow-root w-full max-w-6xl pb-6 pt-14 will-change-transform sm:pt-28 lg:pt-32"
        >
          {children}
        </div>
      </div>
    </section>
  );
}
