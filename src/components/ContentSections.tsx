import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { PresentationSection } from "./sections/PresentationSection";
import { EducationSection } from "./sections/EducationSection";
import { SkillsSection } from "./sections/SkillsSection";
import { ExperienceSection } from "./sections/ExperienceSection";
import { setSectionTargets } from "./sections/ui";

gsap.registerPlugin(ScrollTrigger);

const PANELS = [
  { Component: PresentationSection, z: 10 },
  { Component: EducationSection, z: 20 },
  { Component: SkillsSection, z: 30 },
  { Component: ExperienceSection, z: 40 },
];

// Extra scroll, as a fraction of the viewport height, during which a section
// stays completely on screen (after its own content has been scrolled through)
// before the next one is allowed to start sliding over it.
const DWELL = 0.7;

type Metric = { start: number; overflow: number };

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/*
 * Scroll layout, per section i (all distances in px of page scroll):
 *
 *   start_i ........ start_i + vh        the section slides up over the previous one
 *   + vh ........... + vh + overflow_i   its content scrolls (only if taller than the screen)
 *   + overflow_i ... + dwell             the whole section rests on screen
 *
 * start_{i+1} is where that rest ends, so a section can never be covered
 * before it has been shown in full.
 */
export function ContentSections() {
  const panelRefs = useRef<(HTMLDivElement | null)[]>([]);

  useGSAP(() => {
    const spacer = document.getElementById("scroll-spacer");
    const panels = panelRefs.current.filter(
      (el): el is HTMLDivElement => el !== null,
    );
    if (!spacer || panels.length !== PANELS.length) return;

    const viewports = panels.map((p) =>
      p.querySelector<HTMLElement>("[data-scroll-viewport]"),
    );
    const contents = panels.map((p) =>
      p.querySelector<HTMLElement>("[data-scroll-content]"),
    );

    let metrics: Metric[] = [];
    let total = 0;
    let vh = window.innerHeight;

    const measure = () => {
      vh = window.innerHeight;
      let cursor = 0;
      metrics = panels.map((_, i) => {
        const viewport = viewports[i];
        const content = contents[i];
        const overflow =
          viewport && content
            ? Math.max(
                0,
                Math.ceil(
                  content.getBoundingClientRect().height -
                    viewport.getBoundingClientRect().height,
                ),
              )
            : 0;
        const isLast = i === panels.length - 1;
        const rest = isLast ? 0 : Math.round(vh * DWELL);
        const metric = { start: cursor, overflow };
        cursor += vh + overflow + rest;
        return metric;
      });
      total = cursor;
      spacer.style.height = `${total + vh}px`;
      setSectionTargets(metrics.map((m) => m.start + vh));
    };

    const render = (scroll: number) => {
      panels.forEach((panel, i) => {
        const { start, overflow } = metrics[i];
        const enter = clamp((scroll - start) / vh, 0, 1);
        panel.style.transform = `translate3d(0, ${(1 - enter) * 100}%, 0)`;
        const content = contents[i];
        if (content) {
          const shift = clamp(scroll - (start + vh), 0, overflow);
          content.style.transform = `translate3d(0, ${-Math.round(shift)}px, 0)`;
        }
      });
    };

    // While a section is sliding in, never come to rest halfway: finish the
    // move (or go back) depending on the direction the user was scrolling.
    // Everywhere else (content scroll, rest) the position is left alone.
    const snapTo = (progress: number, self?: ScrollTrigger) => {
      const scroll = progress * total;
      const direction = self?.direction ?? 1;
      for (const { start } of metrics) {
        if (scroll > start && scroll < start + vh) {
          const done = (scroll - start) / vh;
          const forward = direction >= 0 ? done > 0.25 : done > 0.75;
          return (forward ? start + vh : start) / total;
        }
      }
      return progress;
    };

    measure();

    const trigger = ScrollTrigger.create({
      trigger: spacer,
      start: "top top",
      end: () => `+=${total}`,
      onUpdate: (self) => render(self.scroll()),
      onRefresh: (self) => render(self.scroll()),
      snap: {
        snapTo,
        delay: 0.12,
        duration: { min: 0.25, max: 0.7 },
        ease: "power2.inOut",
        inertia: false,
      },
    });
    ScrollTrigger.addEventListener("refreshInit", measure);
    render(window.scrollY);

    // Fonts and images change a section's height after the first paint.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    });
    contents.forEach((el) => el && observer.observe(el));
    viewports.forEach((el) => el && observer.observe(el));

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      ScrollTrigger.removeEventListener("refreshInit", measure);
      trigger.kill();
    };
  }, []);

  return (
    <>
      {PANELS.map(({ Component, z }, i) => (
        <div
          key={i}
          ref={(el) => {
            panelRefs.current[i] = el;
          }}
          className="fixed inset-0 will-change-transform"
          style={{ zIndex: z, transform: "translate3d(0, 100%, 0)" }}
        >
          <Component />
        </div>
      ))}
    </>
  );
}
