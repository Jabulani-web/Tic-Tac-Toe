import { useEffect, useRef } from "react";

const COLORS = ["#5eead4", "#22d3ee", "#fbbf24", "#fb7185", "#a3e635", "#e8f4ff"];

export default function Confetti({ burst, disabled = false }) {
  const canvasRef = useRef(null);
  const rafRef = useRef(0);

  useEffect(() => {
    if (!burst || disabled) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const context = canvas.getContext("2d");
    if (!context) return undefined;

    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;

    canvas.width = width * ratio;
    canvas.height = height * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);

    const particles = Array.from({ length: 150 }, () => {
      const angle = Math.random() * Math.PI - Math.PI;
      const speed = 4 + Math.random() * 13;
      return {
        x: width / 2 + (Math.random() - 0.5) * 140,
        y: height * 0.42 + (Math.random() - 0.5) * 40,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 7,
        size: 3 + Math.random() * 7,
        rotation: Math.random() * Math.PI,
        spin: (Math.random() - 0.5) * 0.36,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: Math.random() > 0.45 ? "rect" : "circle",
        life: 1,
      };
    });

    const startedAt = performance.now();
    let lastFrame = startedAt;

    const frame = (now) => {
      const elapsed = now - startedAt;
      const delta = Math.min(34, now - lastFrame) / 16.7;
      lastFrame = now;

      context.clearRect(0, 0, width, height);

      particles.forEach((particle) => {
        particle.vy += 0.34 * delta;
        particle.vx *= 0.994;
        particle.x += particle.vx * delta;
        particle.y += particle.vy * delta;
        particle.rotation += particle.spin * delta;
        particle.life = Math.max(0, 1 - elapsed / 3400);

        context.save();
        context.globalAlpha = particle.life;
        context.translate(particle.x, particle.y);
        context.rotate(particle.rotation);
        context.fillStyle = particle.color;

        if (particle.shape === "rect") {
          context.fillRect(
            -particle.size / 2,
            -particle.size / 2,
            particle.size,
            particle.size * 0.55,
          );
        } else {
          context.beginPath();
          context.arc(0, 0, particle.size / 2, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      });

      if (elapsed < 3500) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        context.clearRect(0, 0, width, height);
      }
    };

    rafRef.current = window.requestAnimationFrame(frame);
    return () => window.cancelAnimationFrame(rafRef.current);
  }, [burst, disabled]);

  return <canvas ref={canvasRef} className="confetti" aria-hidden="true" />;
}
