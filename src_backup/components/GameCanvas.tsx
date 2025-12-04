import React, { useEffect, useRef } from 'react';
import type { Grid } from '../engine/types';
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
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ grid, robot, skinColor, particleEvent, theme: themeId, ghostPath }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const theme = getTheme(themeId);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const cellSize = 60;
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
                    ctx.fillStyle = theme.colors.start + '40'; // Transparent
                    ctx.fillRect(posX + 4, posY + 4, cellSize - 8, cellSize - 8);
                    ctx.strokeStyle = theme.colors.start;
                    ctx.lineWidth = 2;
                    ctx.strokeRect(posX + 8, posY + 8, cellSize - 16, cellSize - 16);

                    // Text "S"
                    ctx.fillStyle = theme.colors.start;
                    ctx.font = 'bold 20px Arial';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('S', posX + cellSize / 2, posY + cellSize / 2);
                } else if (cell.type === 'end') {
                    ctx.fillStyle = theme.colors.end + '40';
                    ctx.fillRect(posX + 4, posY + 4, cellSize - 8, cellSize - 8);
                    ctx.strokeStyle = theme.colors.end;
                    ctx.lineWidth = 2;
                    ctx.strokeRect(posX + 8, posY + 8, cellSize - 16, cellSize - 16);

                    // Text "E"
                    ctx.fillStyle = theme.colors.end;
                    ctx.font = 'bold 20px Arial';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText('E', posX + cellSize / 2, posY + cellSize / 2);
                }

                // Draw Items
                if (cell.item) {
                    if (cell.item.type === 'gear') {
                        // Draw Gear
                        ctx.fillStyle = '#F59E0B';
                        ctx.beginPath();
                        ctx.arc(posX + cellSize / 2, posY + cellSize / 2, 10, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.strokeStyle = '#D97706';
                        ctx.lineWidth = 3;
                        ctx.stroke();
                    } else if (cell.item.type === 'battery') {
                        // Draw Battery
                        ctx.fillStyle = '#10B981';
                        ctx.fillRect(posX + 20, posY + 15, 20, 30);
                        ctx.fillStyle = '#059669';
                        ctx.fillRect(posX + 25, posY + 10, 10, 5);
                    }
                }
            });
        });

        // Draw Ghost Path
        if (ghostPath && ghostPath.length > 0) {
            ctx.beginPath();
            ctx.strokeStyle = theme.colors.start + '80'; // Semi-transparent
            ctx.lineWidth = 4;
            ctx.setLineDash([10, 10]); // Dashed line

            // Start from current robot position or first point?
            // Ghost path includes start position.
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
            ctx.setLineDash([]); // Reset dash
        }

        // Draw Robot
        const robotX = robot.x * cellSize + cellSize / 2;
        const robotY = robot.y * cellSize + cellSize / 2;

        ctx.save();
        ctx.translate(robotX, robotY);

        // Rotation
        const rotation = { 'N': -90, 'E': 0, 'S': 90, 'W': 180 }[robot.facing];
        ctx.rotate((rotation * Math.PI) / 180);

        // Robot Body (Rounded Rectangle)
        ctx.fillStyle = skinColor;
        const bodySize = 40;
        const radius = 8;
        ctx.beginPath();
        ctx.roundRect(-bodySize / 2, -bodySize / 2, bodySize, bodySize, radius);
        ctx.fill();

        // Robot Face (Emoji)
        // We need to un-rotate the emoji if we want it to always face 'up' relative to the body?
        // No, usually we want the face to look in the direction of movement.
        // But an emoji face is always "front" view.
        // If we rotate the canvas 90deg, the face will be sideways.
        // Let's try keeping the rotation so it looks like the robot turned.

        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // Adjust emoji position slightly if needed
        ctx.fillText('🤖', 0, 2);

        // Direction Indicator (Small triangle/arrow on top or front?)
        // If we use the emoji, it might be hard to tell direction if it's just a face.
        // Let's add a small indicator or rely on the rotation.
        // The rotation of the square body helps.
        // Let's add a small arrow at the "front" (right side since 0 deg is East)

        ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.beginPath();
        ctx.moveTo(bodySize / 2 - 5, -5);
        ctx.lineTo(bodySize / 2 + 5, 0);
        ctx.lineTo(bodySize / 2 - 5, 5);
        ctx.fill();

        ctx.restore();

    }, [grid, robot, skinColor, theme, ghostPath]);

    if (!grid || grid.length === 0 || !grid[0]) return null;

    const cellSize = 60; // Must match the one in useEffect
    const width = grid[0].length * cellSize;
    const height = grid.length * cellSize;

    return (
        <div className="inline-block border-4 border-gray-800 bg-gray-900 p-2 rounded-lg shadow-xl relative">
            <canvas ref={canvasRef} className="block" style={{ width: width, height: height }} />

            {/* Particle Layer - Rendered as React component on top of canvas */}
            {particleEvent && (
                <ParticleSystem
                    x={particleEvent.x * cellSize + cellSize / 2}
                    y={particleEvent.y * cellSize + cellSize / 2}
                    active={true}
                />
            )}
        </div>
    );
};
