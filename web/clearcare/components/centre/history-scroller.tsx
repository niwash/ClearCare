// components/centre/history-scroller.tsx
"use client";

import { useEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";

// The scroll box of the judgment grid (judgement-grid.tsx). Where the grid is wider than the screen
// it scrolls sideways inside this box, so the page never does. It opens at the right-hand end, where
// the newest inspections are, and while it scrolls it can be focused, so the keyboard's arrow keys
// scroll it too (WCAG 2.1.1).
export function HistoryScroller({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // Whether it scrolls depends on the screen's width, so it is measured, and again when that changes.
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const box = ref.current;
    if (!box) return;
    box.scrollLeft = box.scrollWidth;
    const titles = box.querySelector("thead th");
    const observer = new ResizeObserver(() => {
      setScrolls(box.scrollWidth > box.clientWidth);
      if (titles) box.style.scrollPaddingLeft = `${titles.getBoundingClientRect().width + 4}px`;
    });
    observer.observe(box);
    if (titles) observer.observe(titles);
    return () => observer.disconnect();
  }, []);

  function revealFocusedCell({ currentTarget: box, target }: FocusEvent<HTMLDivElement>) {
    if (!target.matches(":focus-visible")) return;
    const cell = target.closest("td");
    const titles = cell?.parentElement?.querySelector("th");
    if (!cell || !titles || box.scrollWidth <= box.clientWidth) return;

    // The browser can see a cell as already in view even when a sticky title covers it.
    const left = titles.getBoundingClientRect().right;
    const right = box.getBoundingClientRect().left + box.clientWidth;
    const bounds = cell.getBoundingClientRect();
    if (bounds.left < left) box.scrollLeft += bounds.left - left;
    else if (bounds.right > right) box.scrollLeft += bounds.right - right;
  }

  return (
    // relative: keeps the sr-only text inside this scroll box so it can't widen the page. The box
    // cuts off what reaches past it. Scroll padding keeps a focused cell clear of the sticky titles.
    <div
      ref={ref}
      onFocusCapture={revealFocusedCell}
      {...(scrolls && { tabIndex: 0, role: "region", "aria-label": "Judgments for each regulation, scrolls sideways" })}
      className="relative mt-3 overflow-x-auto pr-1.5 pb-1.5 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ink print:overflow-visible"
    >
      {children}
    </div>
  );
}
