import React from 'react';

interface ControlPanelProps {
    onRun: () => void;
    onReset: () => void;
    onStop: () => void;
    isRunning: boolean;
    speed: number;
    setSpeed: (speed: number) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
    onRun, onReset, onStop, isRunning, speed, setSpeed
}) => {
    return (
        <div className="flex flex-wrap items-center gap-4 p-4 bg-gray-800 rounded-lg border border-gray-700 justify-between">
            <div className="flex gap-2 flex-wrap justify-center sm:justify-start w-full sm:w-auto">
                {!isRunning ? (
                    <button
                        onClick={onRun}
                        className="px-4 sm:px-6 py-2 bg-green-600 hover:bg-green-500 text-white font-bold rounded shadow-lg active:transform active:scale-95 transition-all text-sm sm:text-base flex-1 sm:flex-none min-w-[120px]"
                    >
                        ▶ <span className="hidden sm:inline">EXECUTAR</span>
                    </button>
                ) : (
                    <button
                        onClick={onStop}
                        className="px-4 sm:px-6 py-2 bg-red-600 hover:bg-red-500 text-white font-bold rounded shadow-lg active:transform active:scale-95 transition-all text-sm sm:text-base flex-1 sm:flex-none min-w-[120px]"
                    >
                        ⏹ <span className="hidden sm:inline">PARAR</span>
                    </button>
                )}

                <button
                    onClick={onReset}
                    className="px-4 py-2 bg-gray-600 hover:bg-gray-500 text-white font-bold rounded shadow active:transform active:scale-95 transition-all text-sm sm:text-base flex-1 sm:flex-none"
                >
                    ↺ <span className="hidden sm:inline">REINICIAR</span>
                </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto mt-2 sm:mt-0 justify-center sm:justify-end">
                <span className="text-xs text-gray-400 uppercase whitespace-nowrap">Velocidade</span>
                <input
                    type="range"
                    min="100"
                    max="1000"
                    step="100"
                    value={speed}
                    onChange={(e) => setSpeed(Number(e.target.value))}
                    className="w-full sm:w-24 accent-blue-500 min-w-[100px]"
                />
            </div>
        </div>
    );
};
