import React, { useEffect, useRef, useState } from 'react';
import type { Grid, Enemy } from '../engine/types';
import type { RobotState } from '../engine/Robot';

import { ParticleSystem } from './ParticleSystem';
import { getTheme } from '../engine/themes';

interface GameCanvasProps {
    grid: Grid;
    robot: RobotState;
    skinColor: string;
    particleEvent?: { x: number; y: number } | null;
    theme?: string;
    ghostPath?: { x: number; y: number }[];
    enemies?: Enemy[];
}

// Animation state
interface AnimationState {
    x: number;
    y: number;
    rotation: number;
    progress: number;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ grid, robot, skinColor, particleEvent, theme: themeId, ghostPath, enemies }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const theme = getTheme(themeId);

    const [cellSize, setCellSize] = useState(60);
    const animationRef = useRef<number>();
    const [animatedRobot, setAnimatedRobot] = useState<AnimationState>({ x: robot.x, y: robot.y, rotation: 0, progress: 1 });
    const prevRobotRef = useRef(robot);

    // Responsive canvas sizing - fixed to prevent shrinking
    useEffect(() => {
        const updateSize = () => {
            // Use viewport dimensions instead of container for stability
            const viewportWidth = window.innerWidth;
            const viewportHeight = window.innerHeight;

            const gridWidth = grid[0]?.length || 1;
            const gridHeight = grid.length || 1;

            // Calculate based on available viewport space
            // Account for header (~80px), padding, and editor panel (33% on desktop)
            const availableWidth = viewportWidth > 1024 ? viewportWidth * 0.65 : viewportWidth - 40;
            const availableHeight = viewportHeight - 200; // Header + padding

            const maxCellWidth = Math.floor(availableWidth / gridWidth);
            const maxCellHeight = Math.floor(availableHeight / gridHeight);

            const newCellSize = Math.max(30, Math.min(60, Math.min(maxCellWidth, maxCellHeight)));
            setCellSize(newCellSize);
        };

        updateSize();
        window.addEventListener('resize', updateSize);
        return () => window.removeEventListener('resize', updateSize);
    }, [grid]);

    // Smooth animation logic
    useEffect(() => {
        const prevRobot = prevRobotRef.current;

        // Check if robot moved or rotated
        const moved = prevRobot.x !== robot.x || prevRobot.y !== robot.y;
        const rotated = prevRobot.facing !== robot.facing;

        if (moved || rotated) {
            // Start animation
            const startTime = Date.now();
            const duration = 300; // 300ms animation

            const startX = prevRobot.x;
            const startY = prevRobot.y;
            const targetX = robot.x;
            const targetY = robot.y;

            const startRotation = { 'N': -90, 'E': 0, 'S': 90, 'W': 180 }[prevRobot.facing];
            const targetRotation = { 'N': -90, 'E': 0, 'S': 90, 'W': 180 }[robot.facing];

            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / duration, 1);

                // Easing function (ease out cubic)
                const eased = 1 - Math.pow(1 - progress, 3);

                // Interpolate position
                const currentX = startX + (targetX - startX) * eased;
                const currentY = startY + (targetY - startY) * eased;

                // Interpolate rotation (handle wrapping)
                let rotDiff = targetRotation - startRotation;
                if (Math.abs(rotDiff) > 180) {
                    rotDiff = rotDiff > 0 ? rotDiff - 360 : rotDiff + 360;
                }
                const currentRotation = startRotation + rotDiff * eased;

                setAnimatedRobot({ x: currentX, y: currentY, rotation: currentRotation, progress: eased });

                if (progress < 1) {
                    animationRef.current = requestAnimationFrame(animate);
                } else {
                    setAnimatedRobot({ x: targetX, y: targetY, rotation: targetRotation, progress: 1 });
                }
            };

            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
            animationRef.current = requestAnimationFrame(animate);
        }

        prevRobotRef.current = robot;

        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [robot]);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = grid[0].length * cellSize;
        const height = grid.length * cellSize;

        canvas.width = width;
        canvas.height = height;

        // Clear background
        ctx.fillStyle = theme.colors.background;
        ctx.fillRect(0, 0, width, height);

        // Draw Grid
        grid.forEach((row, y) => {
            row.forEach((cell, x) => {
                const posX = x * cellSize;
                const posY = y * cellSize;

                // Base floor
                ctx.fillStyle = theme.colors.gridBase;
                ctx.fillRect(posX, posY, cellSize, cellSize);

                // Grid lines
                ctx.strokeStyle = theme.colors.gridLine;
                ctx.strokeRect(posX, posY, cellSize, cellSize);

                if (cell.type === 'wall') {
                    ctx.fillStyle = theme.colors.wall;
                    ctx.fillRect(posX + 2, posY + 2, cellSize - 4, cellSize - 4);

                    // Wall detail (3D effect)
                    ctx.fillStyle = 'rgba(0,0,0,0.2)';
                    ctx.fillRect(posX + 2, posY + cellSize - 8, cellSize - 4, 6);
                } else if (cell.type === 'start') {
                    ctx.fillStyle = theme.colors.start + '40';
                    ctx.fillRect(posX + 4, posY + 4, cellSize - 8, cellSize - 8);
                    ctx.strokeStyle = theme.colors.start;
                    ctx.lineWidth = 2;
                    ctx.strokeRect(posX + 8, posY + 8, cellSize - 16, cellSize - 16);

                    ctx.fillStyle = theme.colors.start;
                    ctx.font = `bold ${Math.floor(cellSize / 3)}px Arial`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('S', posX + cellSize / 2, posY + cellSize / 2);
                } else if (cell.type === 'end') {
                    ctx.fillStyle = theme.colors.end + '40';
                    ctx.fillRect(posX + 4, posY + 4, cellSize - 8, cellSize - 8);
                    ctx.strokeStyle = theme.colors.end;
                    ctx.lineWidth = 2;
                    ctx.strokeRect(posX + 8, posY + 8, cellSize - 16, cellSize - 16);

                    ctx.fillStyle = theme.colors.end;
                    ctx.font = `bold ${Math.floor(cellSize / 3)}px Arial`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('E', posX + cellSize / 2, posY + cellSize / 2);
                }

                // Draw Items and Mechanics
                if (cell.type === 'teleporter') {
                    const centerX = posX + cellSize / 2;
                    const centerY = posY + cellSize / 2;
                    ctx.fillStyle = '#8B5CF6';
                    ctx.beginPath();
                    ctx.arc(centerX, centerY, cellSize / 3, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = '#7C3AED';
                    ctx.lineWidth = 2;
                    ctx.stroke();

                    ctx.strokeStyle = '#C4B5FD';
                    ctx.beginPath();
                    ctx.arc(centerX, centerY, cellSize / 5, 0, Math.PI * 1.5);
                    ctx.stroke();
                } else if (cell.type === 'door') {
                    ctx.fillStyle = cell.isOpen ? '#10B981' : '#EF4444';
                    ctx.fillRect(posX + 5, posY + 5, cellSize - 10, cellSize - 10);
                    ctx.strokeStyle = '#1F2937';
                    ctx.lineWidth = 2;
                    ctx.strokeRect(posX + 5, posY + 5, cellSize - 10, cellSize - 10);

                    ctx.fillStyle = '#1F2937';
                    ctx.fillRect(posX + cellSize / 2 - 2, posY + 5, 4, cellSize - 10);
                } else if (cell.type === 'button') {
                    const centerX = posX + cellSize / 2;
                    const centerY = posY + cellSize / 2;
                    ctx.fillStyle = '#EF4444';
                    ctx.beginPath();
                    ctx.arc(centerX, centerY, cellSize / 4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.strokeStyle = '#B91C1C';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }

                if (cell.item) {
                    if (cell.item.type === 'gear') {
                        const centerX = posX + cellSize / 2;
                        const centerY = posY + cellSize / 2;
                        const scaleFactor = cellSize / 60;
                        const outerRadius = 14 * scaleFactor;
                        const innerRadius = 10 * scaleFactor;
                        const holeRadius = 4 * scaleFactor;
                        const teeth = 8;

                        ctx.fillStyle = '#F59E0B';
                        ctx.strokeStyle = '#D97706';
                        ctx.lineWidth = 2;

                        ctx.beginPath();
                        for (let i = 0; i < teeth * 2; i++) {
                            const angle = (Math.PI * 2 * i) / (teeth * 2);
                            const radius = i % 2 === 0 ? outerRadius : innerRadius;
                            const x = centerX + Math.cos(angle) * radius;
                            const y = centerY + Math.sin(angle) * radius;
                            if (i === 0) ctx.moveTo(x, y);
                            else ctx.lineTo(x, y);
                        }
                        ctx.closePath();
                        ctx.fill();
                        ctx.stroke();

                        ctx.beginPath();
                        ctx.arc(centerX, centerY, holeRadius, 0, Math.PI * 2);
                        ctx.fillStyle = '#1F2937';
                        ctx.fill();
                    } else if (cell.item.type === 'battery') {
                        const scaleFactor = cellSize / 60;
                        ctx.fillStyle = '#10B981';
                        ctx.fillRect(posX + 20 * scaleFactor, posY + 15 * scaleFactor, 20 * scaleFactor, 30 * scaleFactor);
                        ctx.fillStyle = '#059669';
                        ctx.fillRect(posX + 25 * scaleFactor, posY + 10 * scaleFactor, 10 * scaleFactor, 5 * scaleFactor);
                    }
                }
            });
        });

        // Draw Ghost Path
        if (ghostPath && ghostPath.length > 0) {
            ctx.beginPath();
            ctx.strokeStyle = theme.colors.start + '80';
            ctx.lineWidth = 4;
            ctx.setLineDash([10, 10]);

            if (ghostPath.length > 0) {
                const startX = ghostPath[0].x * cellSize + cellSize / 2;
                const startY = ghostPath[0].y * cellSize + cellSize / 2;
                ctx.moveTo(startX, startY);

                for (let i = 1; i < ghostPath.length; i++) {
                    const px = ghostPath[i].x * cellSize + cellSize / 2;
                    const py = ghostPath[i].y * cellSize + cellSize / 2;
                    ctx.lineTo(px, py);
                }
            }

            ctx.stroke();
            ctx.setLineDash([]);
        }

        // Draw Enemies
        if (enemies) {
            enemies.forEach(enemy => {
                const enemyX = enemy.x * cellSize + cellSize / 2;
                const enemyY = enemy.y * cellSize + cellSize / 2;
                const scaleFactor = cellSize / 60;

                ctx.fillStyle = '#DC2626';
                ctx.beginPath();
                ctx.arc(enemyX, enemyY, (cellSize / 3), 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#FFFFFF';
                ctx.beginPath();
                ctx.arc(enemyX - 5 * scaleFactor, enemyY - 2 * scaleFactor, 4 * scaleFactor, 0, Math.PI * 2);
                ctx.arc(enemyX + 5 * scaleFactor, enemyY - 2 * scaleFactor, 4 * scaleFactor, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#000000';
                ctx.beginPath();
                ctx.arc(enemyX - 5 * scaleFactor, enemyY - 2 * scaleFactor, 2 * scaleFactor, 0, Math.PI * 2);
                ctx.arc(enemyX + 5 * scaleFactor, enemyY - 2 * scaleFactor, 2 * scaleFactor, 0, Math.PI * 2);
                ctx.fill();
            });
        }

        // Draw Robot with smooth animation
        const robotX = animatedRobot.x * cellSize + cellSize / 2;
        const robotY = animatedRobot.y * cellSize + cellSize / 2;

        ctx.save();
        ctx.translate(robotX, robotY);
        ctx.rotate((animatedRobot.rotation * Math.PI) / 180);

        // Robot shadow (for depth)
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(2, 4, cellSize / 3, cellSize / 4.5, 0, 0, Math.PI * 2);
        ctx.fill();

        // Robot Body
        ctx.fillStyle = skinColor;
        const bodySize = cellSize * 0.66;
        const radius = cellSize * 0.13;
        ctx.beginPath();
        ctx.roundRect(-bodySize / 2, -bodySize / 2, bodySize, bodySize, radius);
        ctx.fill();

        // Robot Face
        const fontSize = Math.floor(cellSize * 0.5);
        ctx.font = `${fontSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🤖', 0, 2);

        // Direction Indicator
        ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.beginPath();
        ctx.moveTo(bodySize / 2 - 5, -5);
        ctx.lineTo(bodySize / 2 + 5, 0);
        ctx.lineTo(bodySize / 2 - 5, 5);
        ctx.fill();

        ctx.restore();

    }, [grid, animatedRobot, skinColor, theme, ghostPath, enemies, cellSize]);

    if (!grid || grid.length === 0 || !grid[0]) return null;

    const width = grid[0].length * cellSize;
    const height = grid.length * cellSize;

    return (
        <div ref={containerRef} className="w-full h-full flex items-center justify-center p-2">
            <div className="inline-block border-4 border-gray-800 bg-gray-900 p-2 rounded-lg shadow-xl relative">
                <canvas
                    ref={canvasRef}
                    className="block"
                    style={{ width: width, height: height, maxWidth: '100%', maxHeight: '100%' }}
                />

                {particleEvent && (
                    <ParticleSystem
                        x={particleEvent.x * cellSize + cellSize / 2}
                        y={particleEvent.y * cellSize + cellSize / 2}
                        active={true}
                    />
                )}
            </div>
        </div>
    );
};
