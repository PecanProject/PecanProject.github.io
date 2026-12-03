import React, { useRef } from "react";
import { flushSync } from "react-dom";
import { useColorMode } from "@docusaurus/theme-common";
import ColorModeToggle from "@theme-original/ColorModeToggle";

let activeReveal;

export default function ThemeToggle({ className, onChange, ...props }) {
  const { colorMode } = useColorMode();
  const controls = useRef(null);

  async function changeMode() {
    const root = document.documentElement;
    function toggle() {
      const next = root.dataset.theme === "dark" ? "light" : "dark";
      const system = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      onChange(next === system ? null : next);
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reducedMotion) {
      toggle();
      return;
    }

    const button = controls.current.querySelector("button");
    const { left, top, width, height } = button.getBoundingClientRect();
    const x = left + width / 2;
    const y = top + height / 2;
    const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    root.style.setProperty("--theme-origin", `${x}px ${y}px`);
    root.style.setProperty("--theme-radius", `${radius}px`);
    root.classList.add("theme-reveal");
    let reveal;
    try {
      reveal = document.startViewTransition(() => flushSync(toggle));
      // Starting another transition skips the old snapshot but still applies its update.
      reveal.ready.catch(() => {});
      activeReveal = reveal;
      await reveal.finished;
    } catch {
      if (!reveal) toggle();
    } finally {
      // A newer click can start a reveal before the previous one finishes.
      if (!reveal || activeReveal === reveal) {
        activeReveal = undefined;
        root.classList.remove("theme-reveal");
        root.style.removeProperty("--theme-origin");
        root.style.removeProperty("--theme-radius");
      }
    }
  }

  return (
    <div className={className} ref={controls}>
      <ColorModeToggle
        {...props}
        value={colorMode}
        respectPrefersColorScheme={false}
        onChange={changeMode}
      />
    </div>
  );
}
