import { useEffect, useRef, useState } from "react";

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

export function CyberCursorHUD() {
  const [isEnabled, setIsEnabled] = useState(false);

  const dotRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    // Only enable on desktop with fine mouse pointer and no reduced motion preference
    if (typeof window === "undefined") return;
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || prefersReducedMotion) return;

    setIsEnabled(true);
  }, []);

  useEffect(() => {
    if (!isEnabled) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const canvas = canvasRef.current;
    if (!dot || !ring || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize, { passive: true });

    // State refs for animation loop
    const mouse = { x: -100, y: -100, isVisible: false };
    const pos = { dotX: -100, dotY: -100, ringX: -100, ringY: -100 };
    let ringAngle = 0;
    let isHovering = false;
    let isClicking = false;

    const particles: SparkParticle[] = [];
    const ripples: Ripple[] = [];

    // Track mouse coordinates
    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.isVisible = true;

      // Spawn movement trail particles occasionally
      if (Math.random() < 0.45) {
        const rand = Math.random();
        const color = rand > 0.6 ? "#00D4FF" : rand > 0.3 ? "#00E5A8" : "#FF4D5A";
        particles.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 1.5,
          vy: (Math.random() - 0.5) * 1.5,
          size: Math.random() * 2 + 1,
          alpha: 0.7,
          color,
        });
      }

      // Check hovered element
      const target = e.target as HTMLElement | null;
      if (target) {
        const interactive = target.closest(
          "button, a, input, select, textarea, [role='button'], [role='link'], .clickable, label"
        );
        isHovering = !!interactive;
      }
    };

    const handleMouseLeave = () => {
      mouse.isVisible = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      isClicking = true;

      // Create digital ripple
      ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 6,
        maxRadius: 42,
        alpha: 0.9,
      });

      // Spawn spark burst
      for (let i = 0; i < 8; i++) {
        const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
        const speed = Math.random() * 2.8 + 1.2;
        particles.push({
          x: e.clientX,
          y: e.clientY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: Math.random() * 2.5 + 1.5,
          alpha: 1,
          color: i % 3 === 0 ? "#00D4FF" : i % 3 === 1 ? "#00E5A8" : "#FF4D5A",
        });
      }
    };

    const handleMouseUp = () => {
      isClicking = false;
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    document.addEventListener("mouseleave", handleMouseLeave, { passive: true });
    window.addEventListener("mousedown", handleMouseDown, { passive: true });
    window.addEventListener("mouseup", handleMouseUp, { passive: true });

    let animationFrameId: number;

    const animate = () => {
      // 1. Smooth interpolation for cursor elements
      if (pos.dotX === -100) {
        pos.dotX = mouse.x;
        pos.dotY = mouse.y;
        pos.ringX = mouse.x;
        pos.ringY = mouse.y;
      } else {
        // Fast snap for dot, slightly dampened for outer scanner ring
        pos.dotX += (mouse.x - pos.dotX) * 0.75;
        pos.dotY += (mouse.y - pos.dotY) * 0.75;
        pos.ringX += (mouse.x - pos.ringX) * 0.24;
        pos.ringY += (mouse.y - pos.ringY) * 0.24;
      }

      ringAngle += isHovering ? 0.06 : 0.02;

      // Update dot DOM
      const dotOpacity = mouse.isVisible ? "1" : "0";
      dot.style.opacity = dotOpacity;
      dot.style.transform = `translate3d(${pos.dotX}px, ${pos.dotY}px, 0) translate(-50%, -50%)`;

      // Update ring DOM
      const ringScale = isClicking ? 0.85 : isHovering ? 1.45 : 1.0;
      ring.style.opacity = dotOpacity;
      ring.style.transform = `translate3d(${pos.ringX}px, ${pos.ringY}px, 0) translate(-50%, -50%) rotate(${ringAngle}rad) scale(${ringScale})`;

      if (isHovering) {
        ring.classList.add("ring-cyber-lock");
      } else {
        ring.classList.remove("ring-cyber-lock");
      }

      // 2. Render particle trail & ripples onto canvas
      ctx.clearRect(0, 0, width, height);

      // Render ripples
      for (let r = ripples.length - 1; r >= 0; r--) {
        const rip = ripples[r]!;
        rip.radius += 2.2;
        rip.alpha *= 0.92;

        if (rip.alpha < 0.02 || rip.radius > rip.maxRadius) {
          ripples.splice(r, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 212, 255, ${rip.alpha})`;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.radius * 0.6, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 23, 68, ${rip.alpha * 0.6})`;
        ctx.lineWidth = 1;
        ctx.setLineDash([]);
        ctx.stroke();
        ctx.restore();
      }

      // Render particles
      for (let p = particles.length - 1; p >= 0; p--) {
        const pt = particles[p]!;
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.alpha *= 0.93;
        pt.size *= 0.97;

        if (pt.alpha < 0.03 || pt.size < 0.3) {
          particles.splice(p, 1);
          continue;
        }

        ctx.save();
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fillStyle = pt.color;
        ctx.globalAlpha = pt.alpha;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseleave", handleMouseLeave);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isEnabled]);

  if (!isEnabled) return null;

  return (
    <>
      {/* 1. Canvas for particle trails & digital click shockwaves */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9998]"
      />

      {/* 2. Central High-Precision Glowing Dot */}
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[10000] h-2.5 w-2.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#00d4ff,0_0_16px_#00d4ff] transition-opacity duration-200"
      >
        <span className="absolute inset-0.5 rounded-full bg-white" />
      </div>

      {/* 3. Outer Rotating Cybersecurity HUD Scanner Reticle */}
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[9999] h-9 w-9 rounded-full border border-cyan-400/40 shadow-[0_0_12px_rgba(0,212,255,0.25)] transition-[border-color,box-shadow] duration-200"
      >
        {/* HUD Scanner Ticks (Top, Right, Bottom, Left) */}
        <span className="absolute -top-1 left-1/2 h-1.5 w-0.5 -translate-x-1/2 bg-cyan-400/80" />
        <span className="absolute -bottom-1 left-1/2 h-1.5 w-0.5 -translate-x-1/2 bg-cyan-400/80" />
        <span className="absolute -left-1 top-1/2 h-0.5 w-1.5 -translate-y-1/2 bg-cyan-400/80" />
        <span className="absolute -right-1 top-1/2 h-0.5 w-1.5 -translate-y-1/2 bg-cyan-400/80" />

        {/* Threat Detection Accent Arc (Coral / Red) */}
        <span className="absolute inset-0 rounded-full border-t border-r border-rose-500/70" />
      </div>

      {/* Global Style for Interactive Hover Target Lock */}
      <style>{`
        .ring-cyber-lock {
          border-color: rgba(0, 212, 255, 0.95) !important;
          box-shadow: 0 0 18px rgba(0, 212, 255, 0.5), inset 0 0 10px rgba(0, 212, 255, 0.2) !important;
        }
      `}</style>
    </>
  );
}
