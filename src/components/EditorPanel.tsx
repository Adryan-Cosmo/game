import React from 'react';
import { ObjectiveList } from './ObjectiveList';
import { CodeEditor } from './CodeEditor';
import { ControlPanel } from './ControlPanel';

interface EditorPanelProps {
    levelConfig: any;
    code: string;
    onChange: (code: string) => void;
    activeLine?: number;
    onRun: () => void;
    onStop: () => void;
    isRunning: boolean;
    failedAttempts: number;
    onShowHint: () => void;
    onShowSolution: () => void;
}

export const EditorPanel: React.FC<EditorPanelProps> = ({
    levelConfig,
    code,
    onChange,
    activeLine,
    onRun,
    onStop,
    isRunning,
    failedAttempts,
    onShowHint,
    onShowSolution,
}) => {
    return (
        <div className="w-full lg:w-1/3 lg:min-w-[400px] flex flex-col border-t lg:border-t-0 lg:border-l border-gray-800 bg-gray-900 h-[50vh] lg:h-auto">
            <div className="p-4 border-b border-gray-800 bg-gray-850">
                <ObjectiveList objectives={levelConfig.objectives} />
                {levelConfig.starCriteria && (
                    <div className="mt-2 text-xs text-gray-400">
                        <p>3 Estrelas: &le; {levelConfig.starCriteria.threeStars.maxLines} linhas, &le; {levelConfig.starCriteria.threeStars.maxSteps} passos</p>
                    </div>
                )}
                <div className="mt-2 flex gap-2">
                    {failedAttempts >= 5 && (
                        <button
                            onClick={onShowHint}
                            className="px-2 py-1 text-xs bg-yellow-600 hover:bg-yellow-500 text-white rounded transition-colors"
                        >
                            💡 Dica (-1 Estrela)
                        </button>
                    )}
                    {failedAttempts >= 10 && (
                        <button
                            onClick={onShowSolution}
                            className="px-2 py-1 text-xs bg-red-600 hover:bg-red-500 text-white rounded transition-colors"
                        >
                            🔓 Solução (0 Estrelas)
                        </button>
                    )}
                </div>
            </div>

            <div className="flex-1 p-4" id="code-editor-container">
                <CodeEditor
                    code={code}
                    onChange={onChange}
                    highlightLine={activeLine}
                />
            </div>
            <div className="p-4 bg-gray-850 border-t border-gray-800" id="control-panel">
                <ControlPanel
                    onRun={onRun}
                    onStop={onStop}
                    onReset={() => { }} // Reset logic handled in App/useGameEngine if needed, or remove
                    isRunning={isRunning}
                    speed={500} // Hardcoded for now as speed control was removed from props
                    setSpeed={() => { }}
                />
            </div>
        </div>
    );
};
