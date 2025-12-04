import type { Skin, SkinId, PlayerProgress } from '../engine/types';

interface SkinSelectorProps {
    progress: PlayerProgress;
    onUnlock: (skinId: SkinId) => void;
    onEquip: (skinId: SkinId) => void;
    isOpen: boolean;
    onClose: () => void;
}

const AVAILABLE_SKINS: Skin[] = [
    { id: 'default', name: 'Clássico', color: '#60A5FA', unlockCost: 0, unlocked: true },
    { id: 'red', name: 'Veloz', color: '#EF4444', unlockCost: 50, unlocked: false },
    { id: 'green', name: 'Ecológico', color: '#10B981', unlockCost: 100, unlocked: false },
    { id: 'gold', name: 'Mestre', color: '#F59E0B', unlockCost: 200, unlocked: false },
    { id: 'blue', name: 'Cyber', color: '#3B82F6', unlockCost: 150, unlocked: false },
];

export function SkinSelector({ progress, onUnlock, onEquip, isOpen, onClose }: SkinSelectorProps) {
    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-gray-900 border border-gray-700 p-6 rounded-lg shadow-xl max-w-2xl w-full">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-white font-pixel">Oficina de Skins</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white">✕</button>
                </div>

                <div className="mb-6 flex items-center gap-2 bg-gray-800 p-3 rounded">
                    <span className="text-yellow-400 text-xl">⚙️</span>
                    <span className="text-white font-bold">{progress.totalItemsCollected} Peças Disponíveis</span>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {AVAILABLE_SKINS.map(skin => {
                        const isUnlocked = progress.unlockedSkins.includes(skin.id);
                        const isEquipped = progress.currentSkin === skin.id;
                        const canUnlock = progress.totalItemsCollected >= skin.unlockCost;

                        return (
                            <div
                                key={skin.id}
                                className={`border rounded-lg p-4 flex flex-col items-center gap-3 transition-all ${isEquipped ? 'border-yellow-500 bg-yellow-900/20' : 'border-gray-700 bg-gray-800'
                                    }`}
                            >
                                <div
                                    className="w-16 h-16 rounded shadow-lg flex items-center justify-center text-2xl"
                                    style={{ backgroundColor: skin.color }}
                                >
                                    🤖
                                </div>

                                <div className="text-center">
                                    <h3 className="font-bold text-white">{skin.name}</h3>
                                    {!isUnlocked && (
                                        <p className="text-sm text-yellow-400">Custo: {skin.unlockCost} ⚙️</p>
                                    )}
                                </div>

                                {isUnlocked ? (
                                    <button
                                        onClick={() => onEquip(skin.id)}
                                        disabled={isEquipped}
                                        className={`w-full py-1 rounded font-bold text-sm ${isEquipped
                                            ? 'bg-green-600 text-white cursor-default'
                                            : 'bg-gray-700 hover:bg-gray-600 text-white'
                                            }`}
                                    >
                                        {isEquipped ? 'Equipado' : 'Equipar'}
                                    </button>
                                ) : (
                                    <button
                                        onClick={() => onUnlock(skin.id)}
                                        disabled={!canUnlock}
                                        className={`w-full py-1 rounded font-bold text-sm ${canUnlock
                                            ? 'bg-yellow-600 hover:bg-yellow-500 text-white'
                                            : 'bg-gray-800 text-gray-500 cursor-not-allowed'
                                            }`}
                                    >
                                        Desbloquear
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
