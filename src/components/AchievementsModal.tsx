import React from 'react';
import { ACHIEVEMENTS } from '../engine/WinCondition';
import type { PlayerProgress } from '../engine/types';

interface AchievementsModalProps {
    isOpen: boolean;
    onClose: () => void;
    progress: PlayerProgress;
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({ isOpen, onClose, progress }) => {
    if (!isOpen) return null;

    const unlockedIds = progress.achievements || [];

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border-2 border-yellow-500 rounded-lg p-6 max-w-md w-full shadow-2xl relative">
                <button
                    onClick={onClose}
                    className="absolute top-2 right-2 text-gray-400 hover:text-white"
                >
                    ✕
                </button>

                <h2 className="text-2xl font-bold text-yellow-500 mb-6 text-center flex items-center justify-center gap-2">
                    🏆 Conquistas
                </h2>

                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    {ACHIEVEMENTS.map(achievement => {
                        const isUnlocked = unlockedIds.includes(achievement.id);
                        return (
                            <div
                                key={achievement.id}
                                className={`p-4 rounded-lg border flex items-center gap-4 transition-all ${isUnlocked
                                        ? 'bg-yellow-900/20 border-yellow-500/50'
                                        : 'bg-gray-800 border-gray-700 opacity-60 grayscale'
                                    }`}
                            >
                                <div className="text-4xl">
                                    {achievement.icon}
                                </div>
                                <div>
                                    <h3 className={`font-bold ${isUnlocked ? 'text-yellow-400' : 'text-gray-400'}`}>
                                        {achievement.name}
                                    </h3>
                                    <p className="text-sm text-gray-300">
                                        {achievement.description}
                                    </p>
                                </div>
                                {isUnlocked && (
                                    <div className="ml-auto text-green-400 text-xl">
                                        ✓
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};
