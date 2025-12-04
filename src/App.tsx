import { useState } from 'react';
import { LevelManager } from './engine/LevelManager';
import { WinModal } from './components/WinModal';
import { CommandHelpModal } from './components/CommandHelpModal';
import { SkinSelector } from './components/SkinSelector';
import { TutorialOverlay } from './components/TutorialOverlay';
import { Header } from './components/Header';
import { GameView } from './components/GameView';
import { EditorPanel } from './components/EditorPanel';
import { LevelEditor } from './components/LevelEditor';
import { AchievementsModal } from './components/AchievementsModal';
import { useGameEngine } from './hooks/useGameEngine';
import type { SkinId } from './engine/types';

// Helper for skin colors
const getSkinColor = (id: SkinId) => {
  switch (id) {
    case 'red': return '#EF4444';
    case 'green': return '#10B981';
    case 'gold': return '#F59E0B';
    case 'blue': return '#3B82F6';
    default: return '#60A5FA';
  }
};

function App() {
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [isAchievementsOpen, setIsAchievementsOpen] = useState(false);
  const {
    levelId, setLevelId,
    isHelpOpen, setIsHelpOpen,
    isSkinSelectorOpen, setIsSkinSelectorOpen,
    grid,
    robot,
    code, setCode,
    isRunning,
    activeLine,
    error,
    particleEvent,
    ghostPath,
    progress,
    levelStars,
    showWinModal, setShowWinModal,
    showTutorial,
    levelConfig,
    currentSkin,
    handleTutorialComplete,
    handleRun,
    handleStop,
    handleNextLevel,
    handleRestartGame,
    handleUnlockSkin,
    handleEquipSkin,
    enemies,
    failedAttempts,
    handleUseHint,
    handleUseSolution,
  } = useGameEngine();

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans flex flex-col">
      {isEditorOpen && (
        <LevelEditor
          onClose={() => setIsEditorOpen(false)}
          onSave={(config) => {
            console.log('Level saved:', config);
            // Here we could add it to LevelManager if we wanted to play it immediately
            setIsEditorOpen(false);
          }}
        />
      )}

      <AchievementsModal
        isOpen={isAchievementsOpen}
        onClose={() => setIsAchievementsOpen(false)}
        progress={progress}
      />

      <WinModal
        isOpen={showWinModal}
        onNextLevel={handleNextLevel}
        hasNextLevel={!!LevelManager.getNextLevel(levelId)}
        onReplay={() => setShowWinModal(false)}
        onRestartGame={handleRestartGame}
        isLastLevel={!LevelManager.getNextLevel(levelId)}
        stars={levelStars}
      />

      <CommandHelpModal
        isOpen={isHelpOpen}
        onClose={() => setIsHelpOpen(false)}
        levelId={levelId}
      />

      <SkinSelector
        isOpen={isSkinSelectorOpen}
        onClose={() => setIsSkinSelectorOpen(false)}
        progress={progress}
        onUnlock={handleUnlockSkin}
        onEquip={handleEquipSkin}
      />

      <TutorialOverlay
        isActive={showTutorial}
        onComplete={handleTutorialComplete}
        steps={[
          { targetId: 'code-editor-container', message: 'Digite seus comandos aqui para controlar o robô.', position: 'left' },
          { targetId: 'control-panel', message: 'Use o botão Play para executar seu código.', position: 'top' },
          { targetId: 'level-selector', message: 'Navegue entre os níveis aqui.', position: 'bottom' }
        ]}
      />

      <Header
        progress={progress}
        levelId={levelId}
        setLevelId={setLevelId}
        onOpenSkins={() => setIsSkinSelectorOpen(true)}
        onOpenHelp={() => setIsHelpOpen(true)}
        onOpenAchievements={() => setIsAchievementsOpen(true)}
        onOpenLevelEditor={() => setIsEditorOpen(true)}
      />

      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <GameView
          grid={grid}
          robot={robot}
          skinColor={getSkinColor(currentSkin)}
          particleEvent={particleEvent}
          theme={levelConfig?.theme}
          ghostPath={ghostPath}
          error={error}
          enemies={enemies}
        />

        <EditorPanel
          code={code}
          onChange={setCode}
          onRun={handleRun}
          onStop={handleStop}
          isRunning={isRunning}
          activeLine={activeLine}
          levelConfig={levelConfig}
          failedAttempts={failedAttempts}
          onShowHint={() => {
            if (levelConfig?.hint) {
              if (confirm('Usar uma dica custará 1 estrela. Deseja continuar?')) {
                handleUseHint();
                alert(`Dica: ${levelConfig.hint}`);
              }
            }
          }}
          onShowSolution={() => {
            if (levelConfig?.solution) {
              if (confirm('Ver a solução custará todas as estrelas desta tentativa. Deseja continuar?')) {
                handleUseSolution();
              }
            }
          }}
        />
      </main>
    </div>
  );
}

export default App;
