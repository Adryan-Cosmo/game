import React from 'react';
import logo from '../assets/logo.png';
import { LevelManager } from '../engine/LevelManager';
import type { PlayerProgress } from '../engine/types';

interface HeaderProps {
    progress: PlayerProgress;
    levelId: string;
    setLevelId: (id: string) => void;
    onOpenSkins: () => void;
    onOpenHelp: () => void;
    onOpenAchievements: () => void;
    onOpenLevelEditor: () => void;
}

export const Header: React.FC<HeaderProps> = ({
    progress,
    levelId,
    setLevelId,
    onOpenSkins,
    onOpenHelp,
    onOpenAchievements,
    onOpenLevelEditor,
}) => {
    return (
        <header className="bg-gray-900 border-b border-gray-800 p-4 flex flex-wrap justify-between items-center gap-4">
            <div className="flex items-center gap-3">
                <img src={logo} alt="Logo" className="w-10 h-10 pixelated" />
                <h1 className="text-xl font-bold text-yellow-400 font-pixel whitespace-nowrap">
                    O Aprendiz de Código
                </h1>
            </div>
            <div className="flex flex-wrap gap-2 sm:gap-4 items-center justify-end flex-1 min-w-0">
                <button
                    onClick={onOpenSkins}
                    className="bg-gray-800 hover:bg-gray-700 border border-gray-600 px-3 py-1 rounded flex items-center gap-2 transition-colors text-sm sm:text-base shrink-0"
                >
                    <span className="text-xl">👕</span> <span className="hidden sm:inline">Skins</span>
                </button>
                <div className="text-yellow-400 font-bold flex items-center gap-2 bg-gray-800 px-3 py-1 rounded border border-yellow-600/30 text-sm sm:text-base shrink-0">
                    <span>⚙️ {progress.totalItemsCollected}</span>
                </div>
                <button
                    onClick={onOpenHelp}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded font-bold transition-colors flex items-center gap-2 text-sm sm:text-base shrink-0"
                >
                    <span>?</span> <span className="hidden sm:inline">Ajuda</span>
                </button>
                <button
                    onClick={onOpenAchievements}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-3 py-1 rounded font-bold transition-colors flex items-center gap-2 text-sm sm:text-base shrink-0"
                >
                    <span>🏆</span> <span className="hidden sm:inline">Conquistas</span>
                </button>
                <button
                    onClick={onOpenLevelEditor}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded font-bold transition-colors flex items-center gap-2 text-sm sm:text-base shrink-0"
                >
                    <span>✏️</span> <span className="hidden sm:inline">Editor</span>
                </button>
                <select
                    id="level-selector"
                    value={levelId}
                    onChange={(e) => setLevelId(e.target.value)}
                    className="bg-gray-800 border border-gray-700 rounded px-2 py-1 w-full sm:w-auto sm:max-w-[200px] text-sm sm:text-base mt-2 sm:mt-0 shrink-0 max-w-full"
                >
                    {LevelManager.getLevels().map(level => {
                        const prevLevelIndex = LevelManager.getLevels().findIndex(l => l.id === level.id) - 1;
                        const prevLevelId = prevLevelIndex >= 0 ? LevelManager.getLevels()[prevLevelIndex].id : null;
                        const unlocked = level.id === 'level-1' || (prevLevelId && progress.levels[prevLevelId]?.completed);

                        return (
                            <option key={level.id} value={level.id} disabled={!unlocked}>
                                {level.name} {progress.levels[level.id]?.completed ? '★'.repeat(progress.levels[level.id].stars) : (!unlocked ? '🔒' : '')}
                            </option>
                        );
                    })}
                </select>
            </div>
        </header>
    );
};
