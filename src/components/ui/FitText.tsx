"use client";

import { useLayoutEffect, useRef } from "react";

/**
 * Scales its single line of text so it spans exactly the container width —
 * independent of font, brand length or viewport. Re-fits on resize and after
 * web fonts load. Renders at a vw-based size first, so there is no layout jump.
 */
export function FitText({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const b = box.current;
    const t = text.current;
    if (!b || !t) return;
    const fit = () => {
      t.style.fontSize = "100px";
      const w = t.scrollWidth;
      if (w > 0) t.style.fontSize = `${(b.clientWidth / w) * 100 * 0.995}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(b);
    document.fonts?.ready.then(fit).catch(() => {});
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} className={`w-full overflow-hidden ${className}`}>
      <span ref={text} className="inline-block whitespace-nowrap text-[15vw]">
        {children}
      </span>
    </div>
  );
}
