'use client';

import { useEffect, useRef } from 'react';

interface Props {
    className?: string;
    interactive?: boolean;
    density?: number;
}

type Particle = {
    x: number;
    y: number;
    z: number;
    ox: number;
    oy: number;
    phase: number;
    speed: number;
    size: number;
};

const SilverParticles = ({
    className,
    interactive = true,
    density = 1,
}: Props) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const mouseRef = useRef({ x: 0.5, y: 0.5 });
    const rafRef = useRef<number>(0);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d', { alpha: true });
        if (!ctx) return;

        const reduceMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        ).matches;
        const isMobile = window.matchMedia('(max-width: 768px)').matches;

        let width = 0;
        let height = 0;
        let particles: Particle[] = [];
        let running = true;

        const count = Math.floor(
            (isMobile ? 42 : 90) * density * (reduceMotion ? 0.35 : 1),
        );

        const resize = () => {
            const parent = canvas.parentElement;
            if (!parent) return;
            const rect = parent.getBoundingClientRect();
            width = rect.width;
            height = rect.height;
            const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = `${width}px`;
            canvas.style.height = `${height}px`;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            particles = Array.from({ length: count }, () => {
                const x = Math.random() * width;
                const y = Math.random() * height;
                return {
                    x,
                    y,
                    ox: x,
                    oy: y,
                    z: Math.random(),
                    phase: Math.random() * Math.PI * 2,
                    speed: 0.15 + Math.random() * 0.35,
                    size: 0.6 + Math.random() * 1.4,
                };
            });
        };

        const onMove = (e: MouseEvent) => {
            if (!interactive || isMobile) return;
            mouseRef.current.x = e.clientX / window.innerWidth;
            mouseRef.current.y = e.clientY / window.innerHeight;
        };

        resize();
        window.addEventListener('resize', resize);
        if (interactive && !isMobile) {
            window.addEventListener('mousemove', onMove, { passive: true });
        }

        const draw = (time: number) => {
            if (!running) return;
            ctx.clearRect(0, 0, width, height);

            const t = time * 0.001;
            const mx = (mouseRef.current.x - 0.5) * 18;
            const my = (mouseRef.current.y - 0.5) * 12;

            for (const p of particles) {
                const driftX =
                    Math.sin(t * p.speed + p.phase) * (8 + p.z * 14);
                const driftY =
                    Math.cos(t * p.speed * 0.85 + p.phase) * (6 + p.z * 10);

                p.x = p.ox + driftX + mx * p.z * 0.35;
                p.y = p.oy + driftY + my * p.z * 0.35;

                const alpha = 0.08 + p.z * 0.22;
                ctx.beginPath();
                ctx.fillStyle = `rgba(210, 215, 225, ${alpha})`;
                ctx.arc(p.x, p.y, p.size * (0.7 + p.z * 0.6), 0, Math.PI * 2);
                ctx.fill();
            }

            if (!reduceMotion) {
                rafRef.current = requestAnimationFrame(draw);
            }
        };

        if (reduceMotion) {
            draw(0);
        } else {
            rafRef.current = requestAnimationFrame(draw);
        }

        return () => {
            running = false;
            cancelAnimationFrame(rafRef.current);
            window.removeEventListener('resize', resize);
            window.removeEventListener('mousemove', onMove);
        };
    }, [density, interactive]);

    return (
        <canvas
            ref={canvasRef}
            className={className}
            aria-hidden
        />
    );
};

export default SilverParticles;
