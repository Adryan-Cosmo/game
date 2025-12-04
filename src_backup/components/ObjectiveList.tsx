import React from 'react';
import type { LevelObjective } from '../engine/types';

interface ObjectiveListProps {
    objectives: LevelObjective[];
    // No futuro, podemos passar o estado atual para marcar como concluído em tempo real
    // Por enquanto, é estático até a vitória
}

export const ObjectiveList: React.FC<ObjectiveListProps> = ({ objectives }) => {
    return (
        <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 mb-4">
            <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">Objetivos</h3>
            <ul className="space-y-2">
                {objectives.map((obj, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm text-gray-200">
                        <span className="w-4 h-4 border-2 border-gray-500 rounded-sm flex items-center justify-center">
                            {/* Checkbox vazio por enquanto */}
                        </span>
                        {obj.description}
                    </li>
                ))}
            </ul>
        </div>
    );
};
