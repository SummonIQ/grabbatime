'use client';

import { useEffect, useRef, useCallback } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  opacity: number;
  life: number;
  maxLife: number;
  fadeInDuration: number;
  depth: number; // 0-1, affects size, speed, and blur
}

const COLORS = ['#ec4899', '#d946ef', '#a855f7', '#8b5cf6', '#7c3aed', '#c084fc'];

export function HeroBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const particlesRef = useRef<Particle[]>([]);
  const animationRef = useRef<number>(0);
  const isVisibleRef = useRef(true);

  const hexToRgb = useCallback((hex: string) => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const parent = canvas.parentElement;
      const height = parent ? parent.offsetHeight : window.innerHeight;
      canvas.width = window.innerWidth;
      canvas.height = height;
    };

    resize();
    window.addEventListener('resize', resize);

    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', handleMouseMove);

    const getHeight = () => {
      const parent = canvas.parentElement;
      return parent ? parent.offsetHeight : window.innerHeight;
    };

    const createParticle = (): Particle => {
      const depth = Math.random();
      const maxLife = Math.random() * 400 + 200;
      return {
        x: Math.random() * window.innerWidth,
        y: Math.random() * getHeight(),
        vx: (Math.random() - 0.5) * 0.3 * (0.5 + depth * 0.5),
        vy: (Math.random() - 0.5) * 0.3 * (0.5 + depth * 0.5),
        radius: (Math.random() * 2 + 1) * (0.5 + depth * 1.5),
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        opacity: (Math.random() * 0.4 + 0.3) * (0.5 + depth * 0.5),
        life: maxLife,
        maxLife,
        fadeInDuration: 60 + Math.random() * 40,
        depth,
      };
    };

    particlesRef.current = Array.from({ length: 150 }, createParticle);

    let time = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;

      // Clear to transparent - let page background show through
      ctx.clearRect(0, 0, width, height);

      // Flowing aurora blob 1 - subtle overlay effects only
      const blob1X = width * 0.25 + Math.sin(time * 0.0008) * width * 0.15;
      const blob1Y = height * 0.35 + Math.cos(time * 0.0006) * height * 0.1;
      const gradient1 = ctx.createRadialGradient(blob1X, blob1Y, 0, blob1X, blob1Y, width * 0.5);
      gradient1.addColorStop(0, 'rgba(139, 92, 246, 0.2)');
      gradient1.addColorStop(0.3, 'rgba(168, 85, 247, 0.12)');
      gradient1.addColorStop(0.6, 'rgba(192, 132, 252, 0.05)');
      gradient1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient1;
      ctx.fillRect(0, 0, width, height);

      // Flowing aurora blob 2
      const blob2X = width * 0.75 + Math.cos(time * 0.0007) * width * 0.12;
      const blob2Y = height * 0.6 + Math.sin(time * 0.0009) * height * 0.15;
      const gradient2 = ctx.createRadialGradient(blob2X, blob2Y, 0, blob2X, blob2Y, width * 0.45);
      gradient2.addColorStop(0, 'rgba(236, 72, 153, 0.18)');
      gradient2.addColorStop(0.35, 'rgba(217, 70, 239, 0.1)');
      gradient2.addColorStop(0.7, 'rgba(168, 85, 247, 0.04)');
      gradient2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient2;
      ctx.fillRect(0, 0, width, height);

      // Flowing aurora blob 3 (subtle accent)
      const blob3X = width * 0.5 + Math.sin(time * 0.0005 + 2) * width * 0.2;
      const blob3Y = height * 0.2 + Math.cos(time * 0.0004) * height * 0.08;
      const gradient3 = ctx.createRadialGradient(blob3X, blob3Y, 0, blob3X, blob3Y, width * 0.35);
      gradient3.addColorStop(0, 'rgba(124, 58, 237, 0.12)');
      gradient3.addColorStop(0.5, 'rgba(139, 92, 246, 0.06)');
      gradient3.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = gradient3;
      ctx.fillRect(0, 0, width, height);

      const sortedParticles = [...particlesRef.current].sort((a, b) => a.depth - b.depth);

      // Draw far particles
      sortedParticles
        .filter((p) => p.depth < 0.5)
        .forEach((particle, _idx) => {
          drawParticle(
            ctx,
            particle,
            particlesRef.current.indexOf(particle),
            createParticle,
            width,
            height,
            time
          );
        });

      // Draw near particles
      sortedParticles
        .filter((p) => p.depth >= 0.5)
        .forEach((particle) => {
          drawParticle(
            ctx,
            particle,
            particlesRef.current.indexOf(particle),
            createParticle,
            width,
            height,
            time
          );
        });

      // Draw connections between nearby particles (only for closer ones)
      particlesRef.current
        .filter((p) => p.depth > 0.4)
        .forEach((p1, i) => {
          particlesRef.current.slice(i + 1, i + 12).forEach((p2) => {
            if (p2.depth < 0.4) return;
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 120) {
              const fadeIn1 = Math.min(1, (p1.maxLife - p1.life) / p1.fadeInDuration);
              const fadeIn2 = Math.min(1, (p2.maxLife - p2.life) / p2.fadeInDuration);
              const fadeOut1 = Math.min(1, p1.life / 60);
              const fadeOut2 = Math.min(1, p2.life / 60);
              const opacity =
                (1 - distance / 120) *
                0.2 *
                fadeIn1 *
                fadeIn2 *
                fadeOut1 *
                fadeOut2 *
                p1.depth *
                p2.depth;

              const gradient = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
              const rgb1 = hexToRgb(p1.color);
              const rgb2 = hexToRgb(p2.color);
              if (rgb1 && rgb2) {
                gradient.addColorStop(0, `rgba(${rgb1.r}, ${rgb1.g}, ${rgb1.b}, ${opacity})`);
                gradient.addColorStop(1, `rgba(${rgb2.r}, ${rgb2.g}, ${rgb2.b}, ${opacity})`);
                ctx.strokeStyle = gradient;
                ctx.lineWidth = 0.8;
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
              }
            }
          });
        });

      time++;
      if (isVisibleRef.current) {
        animationRef.current = requestAnimationFrame(render);
      }
    };

    const drawParticle = (
      ctx: CanvasRenderingContext2D,
      particle: Particle,
      index: number,
      createParticle: () => Particle,
      width: number,
      height: number,
      _time: number
    ) => {
      particle.life--;

      if (particle.life <= 0) {
        particlesRef.current[index] = createParticle();
        return;
      }

      const dx = mouseRef.current.x - particle.x;
      const dy = mouseRef.current.y - particle.y;
      const distance = Math.sqrt(dx * dx + dy * dy);

      // Only interact with closer particles
      if (distance < 180 && distance > 0 && particle.depth > 0.3) {
        const force = (1 - distance / 180) * 0.6 * particle.depth;
        particle.vx += (dx / distance) * force;
        particle.vy += (dy / distance) * force;
      }

      particle.vx *= 0.985;
      particle.vy *= 0.985;
      particle.x += particle.vx;
      particle.y += particle.vy;

      if (particle.x < 0) particle.x = width;
      if (particle.x > width) particle.x = 0;
      if (particle.y < 0) particle.y = height;
      if (particle.y > height) particle.y = 0;

      // Smooth fade in and fade out
      const fadeIn = Math.min(1, (particle.maxLife - particle.life) / particle.fadeInDuration);
      const fadeOut = Math.min(1, particle.life / 60);
      const lifeFade = fadeIn * fadeOut;

      const currentOpacity = particle.opacity * lifeFade;
      const rgb = hexToRgb(particle.color);

      if (rgb && currentOpacity > 0.01) {
        const glowSize = particle.radius * (4 + particle.depth * 4);

        // Outer glow
        const outerGlow = ctx.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          glowSize * 1.5
        );
        outerGlow.addColorStop(0, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${currentOpacity * 0.5})`);
        outerGlow.addColorStop(0.3, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${currentOpacity * 0.25})`);
        outerGlow.addColorStop(0.6, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${currentOpacity * 0.08})`);
        outerGlow.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

        ctx.fillStyle = outerGlow;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, glowSize * 1.5, 0, Math.PI * 2);
        ctx.fill();

        // Inner bright core
        const innerGlow = ctx.createRadialGradient(
          particle.x,
          particle.y,
          0,
          particle.x,
          particle.y,
          particle.radius * 2
        );
        innerGlow.addColorStop(0, `rgba(255, 255, 255, ${currentOpacity * 0.8})`);
        innerGlow.addColorStop(0.4, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${currentOpacity * 0.6})`);
        innerGlow.addColorStop(1, `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0)`);

        ctx.fillStyle = innerGlow;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius * 2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    // Pause animation when canvas is not visible
    const observer = new IntersectionObserver(
      ([entry]) => {
        const wasVisible = isVisibleRef.current;
        isVisibleRef.current = entry.isIntersecting;
        // Resume the loop when becoming visible again
        if (!wasVisible && entry.isIntersecting) {
          animationRef.current = requestAnimationFrame(render);
        }
      },
      { threshold: 0 }
    );
    observer.observe(canvas);

    render();

    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [hexToRgb]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" />;
}
