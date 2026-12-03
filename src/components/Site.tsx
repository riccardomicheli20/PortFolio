import { Hero } from "./Hero";
import { ContentSections } from "./ContentSections";

export function Site() {
  // The spacer's height is set by ContentSections, which measures how much
  // scroll the sections need (slide-in + content + rest) on the current screen.
  return (
    <div
      id="scroll-spacer"
      className="relative select-none bg-black lg:cursor-none"
    >
      <Hero />
      <ContentSections />
    </div>
  );
}
