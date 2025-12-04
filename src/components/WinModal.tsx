

interface WinModalProps {
    isOpen: boolean;
    onNextLevel: () => void;
    hasNextLevel: boolean;
    onReplay: () => void;
    onRestartGame: () => void;
    isLastLevel: boolean;
    stars: number;
}

export function WinModal({
    isOpen,
    onNextLevel,
    hasNextLevel,
    onReplay,
    onRestartGame,
    stars
}: WinModalProps) {
    if (!isOpen) return null;

    return (
        <div className="absolute inset-0 bg-black/80 flex items-center justify-center z-50 backdrop-blur-sm">
            <div className="bg-gray-900 border-2 border-yellow-500 p-8 rounded-lg shadow-2xl max-w-md w-full text-center transform scale-100 animate-bounce-in">
                <h2 className="text-3xl font-bold text-yellow-400 mb-2 font-pixel">NÍVEL CONCLUÍDO!</h2>

                <div className="flex justify-center gap-2 mb-6">
                    {[1, 2, 3].map((star) => (
                        <span key={star} className={`text-4xl ${star <= stars ? 'text-yellow-400' : 'text-gray-600'}`}>
                            ★
                        </span>
                    ))}
                </div>

                <p className="text-gray-300 mb-8">
                    {stars === 3 ? 'Excelente! Solução perfeita!' :
                        stars === 2 ? 'Muito bom! Mas dá para otimizar.' :
                            'Você conseguiu! Tente usar menos linhas.'}
                </p>

                <div className="flex flex-col gap-3">
                    {hasNextLevel ? (
                        <button
                            onClick={onNextLevel}
                            className="w-full py-3 bg-green-600 hover:bg-green-500 text-white font-bold rounded shadow-lg transition-colors"
                        >
                            PRÓXIMO NÍVEL ➔
                        </button>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <div className="p-4 bg-gray-800 rounded text-yellow-200 border border-yellow-600/50 mb-2">
                                🎉 Você completou todos os níveis!
                            </div>
                            <button
                                onClick={onRestartGame}
                                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded shadow-lg transition-colors"
                            >
                                REINICIAR JOGO ↺
                            </button>
                        </div>
                    )}

                    <button
                        onClick={onReplay}
                        className="w-full py-2 bg-gray-700 hover:bg-gray-600 text-gray-300 font-bold rounded transition-colors"
                    >
                        Jogar Novamente
                    </button>
                </div>
            </div>
        </div>
    );
}
