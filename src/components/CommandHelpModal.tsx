import React, { useState } from 'react';
import { CommandManager, type CommandMetadata } from '../engine/CommandManager';
import { CommandExampleModal } from './CommandExampleModal';

interface CommandHelpModalProps {
    isOpen: boolean;
    onClose: () => void;
    levelId: string;
}

export const CommandHelpModal: React.FC<CommandHelpModalProps> = ({ isOpen, onClose, levelId }) => {
    const [selectedCommand, setSelectedCommand] = useState<CommandMetadata | null>(null);

    if (!isOpen) return null;

    const availableCommandIds = CommandManager.getAvailableCommands(levelId);
    const commands = availableCommandIds
        .map(id => CommandManager.getCommandMetadata(id))
        .filter((cmd): cmd is CommandMetadata => !!cmd);

    return (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-gray-900 border border-gray-700 rounded-lg max-w-2xl w-full max-h-[80vh] flex flex-col shadow-2xl">
                <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-850 rounded-t-lg">
                    <h2 className="text-xl font-bold text-yellow-400 font-pixel">Comandos Disponíveis</h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        ✕
                    </button>
                </div>

                <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4">
                    {commands.map(cmd => (
                        <div
                            key={cmd.id}
                            className="bg-gray-800 border border-gray-700 rounded p-4 hover:border-yellow-500/50 transition-colors group relative"
                        >
                            <div className="flex justify-between items-start mb-2">
                                <code className="text-green-400 font-mono text-sm bg-gray-900 px-2 py-1 rounded">
                                    {cmd.label}
                                </code>
                                <button
                                    onClick={() => setSelectedCommand(cmd)}
                                    className="text-gray-500 hover:text-yellow-400 transition-colors"
                                    title="Ver exemplo"
                                >
                                    <span className="text-lg">?</span>
                                </button>
                            </div>
                            <p className="text-gray-400 text-sm leading-relaxed">
                                {cmd.description}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="p-4 border-t border-gray-800 bg-gray-850 rounded-b-lg text-center text-gray-500 text-xs">
                    Novos comandos são desbloqueados conforme você avança nos níveis!
                </div>
            </div>

            {selectedCommand && (
                <CommandExampleModal
                    command={selectedCommand}
                    onClose={() => setSelectedCommand(null)}
                />
            )}
        </div>
    );
};
