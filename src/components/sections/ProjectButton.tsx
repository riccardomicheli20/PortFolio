import type { ReactNode } from "react";

// Shared SVG filter used by the glowing edges of every ProjectButton. Render it
// once, next to the buttons.
export function ProjectButtonFilter() {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      style={{ position: "absolute", width: 0, height: 0 }}
    >
      <filter id="proj-unopaq" width="3000%" x="-1000%" height="3000%" y="-1000%">
        <feColorMatrix values="1 0 0 0 0 0 1 0 0 0 0 0 1 0 0 0 0 0 3 0" />
      </filter>
    </svg>
  );
}

export function ProjectButton({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="proj-btn"
    >
      <span className="proj-a proj-l" />
      <span className="proj-a proj-r" />
      <span className="proj-a proj-t" />
      <span className="proj-a proj-b" />
      <span className="proj-text">{children}</span>
    </a>
  );
}
