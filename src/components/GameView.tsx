import React from 'react';
import { GameCanvas } from './GameCanvas';
import type { Grid, Enemy } from '../engine/types';
import type { RobotState } from '../engine/Robot';

interface GameViewProps {
    grid: Grid;
    robot: RobotState;
    skinColor: string;
    particleEvent: { x: number, y: number } | null;
    theme: any; // Using any for now as theme type might be complex or inferred
    ghostPath: { x: number, y: number }[];
    error?: string;
    enemies?: Enemy[];
}

export const GameView: React.FC<GameViewProps> = ({
    grid,
    robot,
    skinColor,
    particleEvent,
    theme,
    ghostPath,
    error,
    enemies,
}) => {
    return (
        <div className="flex-1 bg-gray-900 flex flex-col items-center justify-center p-4 sm:p-8 relative min-h-[50vh] lg:min-h-0 overflow-auto">
            <div className="min-w-min p-4">
                <GameCanvas
                    grid={grid}
                    robot={robot}
                    skinColor={skinColor}
                    particleEvent={particleEvent}
                    theme={theme}
                    ghostPath={ghostPath}
                    enemies={enemies}
                />
            </div>

            {error && (
                <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-red-900/90 border border-red-500 text-red-100 px-6 py-3 rounded shadow-lg animate-bounce z-10 text-center w-max max-w-[90%]">
                    ⚠️ {error}
                </div>
            )}
        </div>
    );
};
