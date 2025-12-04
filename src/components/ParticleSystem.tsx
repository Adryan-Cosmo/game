import React, { useEffect, useState } from 'react';

interface Particle {
    id: number;
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
}

interface ParticleSystemProps {
    x: number;
    y: number;
    active: boolean;
    color?: string;
    count?: number;
    onComplete?: () => void;
}

export const ParticleSystem: React.FC<ParticleSystemProps> = ({
    x,
    y,
    active,
    color = '#FBBF24',
    count = 10,
    onComplete
}) => {
    const [particles, setParticles] = useState<Particle[]>([]);

    useEffect(() => {
        if (active) {
            const newParticles: Particle[] = [];
            for (let i = 0; i < count; i++) {
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * 4 + 2;
                newParticles.push({
                    id: Math.random(),
                    x: 0,
                    y: 0,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    life: 1.0,
                    color: color
                });
            }
            setParticles(newParticles);
        }
    }, [active, x, y, color, count]);

    useEffect(() => {
        if (particles.length === 0) return;

        const interval = setInterval(() => {
            setParticles(prev => {
                const updated = prev.map(p => ({
                    ...p,
                    x: p.x + p.vx,
                    y: p.y + p.vy,
                    life: p.life - 0.05,
                    vy: p.vy + 0.2 // Gravity
                })).filter(p => p.life > 0);

                if (updated.length === 0 && onComplete) {
                    onComplete();
                }

                return updated;
            });
        }, 16);

        return () => clearInterval(interval);
    }, [particles, onComplete]);

    if (particles.length === 0) return null;

    return (
        <div
            className="absolute pointer-events-none z-20"
            style={{
                left: x,
                top: y,
                width: 0,
                height: 0
            }}
        >
            {particles.map(p => (
                <div
                    key={p.id}
                    className="absolute rounded-full"
                    style={{
                        left: p.x,
                        top: p.y,
                        width: '6px',
                        height: '6px',
                        backgroundColor: p.color,
                        opacity: p.life,
                        transform: `scale(${p.life})`
                    }}
                />
            ))}
        </div>
    );
};
