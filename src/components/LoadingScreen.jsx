import { useEffect, useRef, useState } from "react";
import Brand from "./Brand";

const PHASES = [
  "Warming up the grid",
  "Calibrating NOVA",
  "Sharpening the lines",
  "Entering the arena",
];

export default function LoadingScreen({ onDone, reduceMotion }) {
  const [progress, setProgress] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    const duration = reduceMotion ? 700 : 1650;
    const start = performance.now();
    let raf = 0;
    let timeout = 0;

    const step = (now) => {
      const elapsed = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - elapsed) ** 2.6;
      setProgress(Math.round(eased * 100));

      if (elapsed < 1) {
        raf = window.requestAnimationFrame(step);
      } else if (!doneRef.current) {
        doneRef.current = true;
        timeout = window.setTimeout(onDone, 200);
      }
    };

    raf = window.requestAnimationFrame(step);
    return () => {
      window.cancelAnimationFrame(raf);
      window.clearTimeout(timeout);
    };
  }, [onDone, reduceMotion]);

  const phase = PHASES[Math.min(PHASES.length - 1, Math.floor(progress / 26))];

  return (
    <div className="loader">
      <div className="loader-halo" aria-hidden="true" />
      <div className="loader-inner">
        <Brand as="div" />
        <div className="loader-track" aria-hidden="true">
          <span style={{ width: `${progress}%` }} />
        </div>
        <div className="loader-meta">
          <span>{phase}</span>
          <span className="loader-percent">{String(progress).padStart(3, "0")}</span>
        </div>
      </div>
      <p className="loader-foot">A neon study in three moves</p>
    </div>
  );
}
