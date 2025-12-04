import React from 'react';
import type { CommandMetadata } from '../engine/CommandManager';

interface CommandExampleModalProps {
    command: CommandMetadata;
    onClose: () => void;
}

export const CommandExampleModal: React.FC<CommandExampleModalProps> = ({ command, onClose }) => {
    return (
        <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-[60] p-4">
            <div className="bg-gray-800 border border-yellow-500/30 rounded-lg max-w-md w-full shadow-2xl transform scale-100 animate-in fade-in zoom-in duration-200">
                <div className="p-4 border-b border-gray-700 flex justify-between items-center">
                    <h3 className="text-lg font-bold text-white font-mono">{command.label}</h3>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-6 space-y-4">
                    <div>
                        <h4 className="text-yellow-400 text-sm font-bold mb-2 uppercase tracking-wider">Descrição</h4>
                        <p className="text-gray-300 text-sm">{command.description}</p>
                    </div>

                    <div>
                        <h4 className="text-yellow-400 text-sm font-bold mb-2 uppercase tracking-wider">Exemplo de Uso</h4>
                        <div className="bg-gray-950 p-4 rounded border border-gray-700 font-mono text-sm text-green-400 whitespace-pre-wrap">
                            {command.example}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
