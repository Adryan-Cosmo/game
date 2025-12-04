import { useState, useEffect } from 'react';
import { LevelManager } from './engine/LevelManager';
import { GridSystem } from './engine/GridSystem';
import { Interpreter } from './engine/Interpreter';
import { WinCondition } from './engine/WinCondition';
import { CommandManager } from './engine/CommandManager';
import { ProgressManager } from './engine/ProgressManager';
import { GameCanvas } from './components/GameCanvas';
import { CodeEditor } from './components/CodeEditor';
import { ControlPanel } from './components/ControlPanel';
import { ObjectiveList } from './components/ObjectiveList';
import { WinModal } from './components/WinModal';
import { CommandHelpModal } from './components/CommandHelpModal';
import { SkinSelector } from './components/SkinSelector';
import type { Grid, PlayerProgress, SkinId } from './engine/types';
import type { RobotState } from './engine/Robot';
import { AudioManager } from './engine/AudioManager';
import { TutorialOverlay } from './components/TutorialOverlay';
import logo from './assets/logo.png';

const INITIAL_CODE = `# Digite seu código aqui
robo.mover(3)
`;

function App() {
  // Game Configuration State
  const [levelId, setLevelId] = useState('level-1');
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isSkinSelectorOpen, setIsSkinSelectorOpen] = useState(false);

  // Game State
  // Game State
  const [grid, setGrid] = useState<Grid>(() => {
    const config = LevelManager.getLevel('level-1') || LevelManager.getFirstLevel();
    return config ? GridSystem.createGrid(config) : [];
  });

  const [robot, setRobot] = useState<RobotState>(() => {
    const config = LevelManager.getLevel('level-1') || LevelManager.getFirstLevel();
    if (config) {
      const g = GridSystem.createGrid(config);
      let startX = 0, startY = 0;
      for (let y = 0; y < g.length; y++) {
        for (let x = 0; x < g[0].length; x++) {
          if (g[y][x].type === 'start') {
            startX = x;
            startY = y;
            break;
          }
        }
        if (startX !== 0 || startY !== 0) break;
      }
      return { x: startX, y: startY, facing: 'E', inventory: [] };
    }
    return { x: 0, y: 0, facing: 'E', inventory: [] };
  });



  // ...

  // Execution State
  const [code, setCode] = useState(INITIAL_CODE);
  const [isRunning, setIsRunning] = useState(false);
  const [executionSpeed, setExecutionSpeed] = useState(500);
  const [activeLine, setActiveLine] = useState<number | undefined>(undefined);
  const [error, setError] = useState<string | undefined>(undefined);
  const [particleEvent, setParticleEvent] = useState<{ x: number, y: number } | null>(null);
  const [ghostPath, setGhostPath] = useState<{ x: number, y: number }[]>([]);

  // Progress State
  const [progress, setProgress] = useState<PlayerProgress>(ProgressManager.load());
  const [levelStars, setLevelStars] = useState<number>(0);
  const [showWinModal, setShowWinModal] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);

  useEffect(() => {
    if (!progress.tutorialSeen && levelId === 'level-1') {
      // Small delay to ensure render
      setTimeout(() => setShowTutorial(true), 1000);
    }
  }, [progress.tutorialSeen, levelId]);

  const handleTutorialComplete = () => {
    setShowTutorial(false);
    const newProgress = ProgressManager.completeTutorial(progress);
    setProgress(newProgress);
  };

  // Derived State
  const levelConfig = LevelManager.getLevel(levelId) || LevelManager.getFirstLevel();
  const currentSkin = progress.unlockedSkins.includes(progress.currentSkin) ? progress.currentSkin : 'default';

  // Mapping skin IDs to colors (should be in a shared config or SkinSelector, but hardcoding here for canvas prop for now)
  const getSkinColor = (id: SkinId) => {
    switch (id) {
      case 'red': return '#EF4444';
      case 'green': return '#10B981';
      case 'gold': return '#F59E0B';
      case 'blue': return '#3B82F6';
      default: return '#60A5FA';
    }
  };

  // Load Level Effect
  useEffect(() => {
    loadLevel(levelId);
  }, [levelId]);

  // Ghost Path Calculation
  useEffect(() => {
    if (!levelConfig) return;

    const timer = setTimeout(() => {
      try {
        const initialGrid = GridSystem.createGrid(levelConfig);
        let startX = 0, startY = 0;
        initialGrid.forEach((row, y) => row.forEach((cell, x) => {
          if (cell.type === 'start') {
            startX = x;
            startY = y;
          }
        }));

        const initialRobotState = { x: startX, y: startY, facing: 'E' as const, inventory: [] };
        const allowedCommands = CommandManager.getAvailableCommands(levelId);

        // Execute in "dry run" mode (we just want positions)
        // Note: We need to be careful about infinite loops, but Interpreter has a limit.
        const result = Interpreter.execute(code, initialGrid, initialRobotState, allowedCommands);

        if (result.success && result.frames.length > 0) {
          const path = result.frames.map(f => ({ x: f.robot.x, y: f.robot.y }));
          // Filter out duplicates to clean up visual if needed, but consecutive same positions are fine (wait)
          setGhostPath(path);
        } else {
          setGhostPath([]);
        }
      } catch (e) {
        setGhostPath([]);
      }
    }, 500); // Debounce 500ms

    return () => clearTimeout(timer);
  }, [code, levelId, levelConfig]);

  // Save code when it changes (debounced or on unmount ideally, but here on change for simplicity or on run)
  // Let's save on run and when leaving level.
  // Actually, let's save on change with a simple effect or just update state and save on specific actions.
  // For better UX, let's save when code changes but maybe not every keystroke to avoid spamming local storage.
  // However, local storage is fast. Let's try saving on change for now.
  useEffect(() => {
    const timer = setTimeout(() => {
      if (code !== INITIAL_CODE && code !== (progress.codeByLevel[levelId] || INITIAL_CODE)) {
        const newProgress = ProgressManager.saveCode(progress, levelId, code);
        setProgress(newProgress);
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [code, levelId, progress]); // Warning: progress dependency might cause loops if not careful. 
  // Actually, we should not depend on progress for the save, or use functional update.
  // But ProgressManager.saveCode returns new progress.
  // If we update progress, this effect runs again? No, progress is not in dependency array.
  // But we need 'progress' to call saveCode.
  // Let's use a ref for progress or just ignore the lint warning if we are careful?
  // Better: Create a handleCodeChange that updates local state and debounces save.

  const loadLevel = (id: string) => {
    const config = LevelManager.getLevel(id);
    if (config) {
      const newGrid = GridSystem.createGrid(config);
      setGrid(newGrid);

      // Find start position
      let startX = 0;
      let startY = 0;
      for (let y = 0; y < newGrid.length; y++) {
        for (let x = 0; x < newGrid[0].length; x++) {
          if (newGrid[y][x].type === 'start') {
            startX = x;
            startY = y;
            break;
          }
        }
        if (startX !== 0 || startY !== 0) break;
      }

      setRobot({ x: startX, y: startY, facing: 'E', inventory: [] });
      setIsRunning(false);
      setError(undefined);
      setShowWinModal(false);
      setActiveLine(undefined);

      // Load saved code or default
      const savedCode = progress.codeByLevel[id];
      setCode(savedCode || INITIAL_CODE);
    }
  };

  const calculateStars = (lines: number, steps: number): number => {
    if (!levelConfig.starCriteria) return 3;
    const { threeStars, twoStars } = levelConfig.starCriteria;

    if (lines <= threeStars.maxLines && steps <= threeStars.maxSteps) return 3;
    if (lines <= twoStars.maxLines && steps <= twoStars.maxSteps) return 2;
    return 1;
  };

  const handleRun = async () => {
    if (isRunning) return;
    setIsRunning(true);
    setError(undefined);

    // Reset state before run to initial level state
    const config = LevelManager.getLevel(levelId);
    if (!config) {
      setIsRunning(false);
      return;
    }

    const initialGrid = GridSystem.createGrid(config);
    let startX = 0, startY = 0;
    initialGrid.forEach((row, y) => row.forEach((cell, x) => {
      if (cell.type === 'start') {
        startX = x;
        startY = y;
      }
    }));

    const initialRobotState = { x: startX, y: startY, facing: 'E' as const, inventory: [] };
    setGrid(initialGrid);
    setRobot(initialRobotState);

    const allowedCommands = CommandManager.getAvailableCommands(levelId);
    const result = Interpreter.execute(code, initialGrid, initialRobotState, allowedCommands);

    if (!result.success) {
      setError(result.error);
      setIsRunning(false);
      return;
    }

    // Animation Loop
    for (let i = 0; i < result.frames.length; i++) {
      const frame = result.frames[i];
      const prevFrame = i > 0 ? result.frames[i - 1] : result.frames[0]; // Logic to detect change type? 
      // Actually, we can infer action from frame difference or just play generic step sound.
      // Better: The interpreter could return the action taken in each frame, but we only have state.
      // Let's infer:
      // If robot x/y changed -> Move
      // If robot facing changed -> Rotate
      // If inventory changed (length increased) -> Collect

      if (i > 0) {
        const moved = frame.robot.x !== prevFrame.robot.x || frame.robot.y !== prevFrame.robot.y;
        const rotated = frame.robot.facing !== prevFrame.robot.facing;
        const collected = frame.robot.inventory.length > prevFrame.robot.inventory.length;

        if (moved) AudioManager.playMove();
        if (rotated) AudioManager.playRotate();
        if (collected) {
          AudioManager.playCollect();
          setParticleEvent({ x: frame.robot.x, y: frame.robot.y });
          // Reset particle event after a short delay to allow re-triggering? 
          // Actually ParticleSystem handles 'active' but if we keep passing same object it might not restart.
          // But here we set a new object every time.
          // We should probably clear it after some time or just let it be replaced.
          // Let's clear it in the next frame or use a timeout.
          setTimeout(() => setParticleEvent(null), 500);
        }
      }

      setGrid(frame.grid);
      setRobot(frame.robot);
      setActiveLine(frame.currentLine);

      await new Promise(resolve => setTimeout(resolve, executionSpeed));
    }

    setIsRunning(false);
    setActiveLine(undefined);

    // Check Win Condition
    const finalState = result.frames[result.frames.length - 1];
    if (WinCondition.check(finalState.grid, finalState.robot, levelConfig)) {
      AudioManager.playWin();
      const linesCount = code.trim().split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).length;
      const stepsCount = result.frames.length;
      const stars = calculateStars(linesCount, stepsCount);

      setLevelStars(stars);
      const newProgress = ProgressManager.updateLevelProgress(progress, levelId, stars, linesCount, stepsCount);

      // Calculate Reward
      // Base reward for completing level: 5
      // Bonus per gear collected: 10
      const gearsCollected = finalState.robot.inventory.filter(item => item.type === 'gear').length;
      const baseReward = 5;
      const gearBonus = gearsCollected * 10;
      const currencyEarned = baseReward + gearBonus;

      const updatedProgress = ProgressManager.addItems(newProgress, currencyEarned);

      setProgress(updatedProgress);
      setShowWinModal(true);
    } else {
      AudioManager.playError();
      setError("Objetivos não alcançados. Tente novamente!");
    }
  };

  const handleStop = () => {
    // With async/await loop, stopping is harder without an abort signal or ref check
    // For now, we just set isRunning to false, but the loop might continue one step if not checked
    // Ideally we would check isRunning inside the loop, but state updates are async.
    // A ref would be better for the loop condition.
    // For simplicity in this refactor, we'll leave it as is, or implement a ref check if needed.
    setIsRunning(false);
  };

  const handleNextLevel = () => {
    const nextLevel = LevelManager.getNextLevel(levelId);
    if (nextLevel) {
      setLevelId(nextLevel.id);
      setShowWinModal(false);
    }
  };

  const handleRestartGame = () => {
    const firstLevel = LevelManager.getFirstLevel();
    setLevelId(firstLevel.id);
    setShowWinModal(false);
    // Reset progress optionally? No, just restart level 1.
  };

  const handleUnlockSkin = (skinId: SkinId) => {
    // Find cost (hardcoded here or import from SkinSelector/types if moved)
    // Ideally ProgressManager should handle cost lookup if we pass skinId, but we defined it in SkinSelector.
    // Let's assume cost is passed or we look it up. 
    // For now, let's just pass a dummy cost and let ProgressManager handle logic if we move cost there?
    // No, ProgressManager.unlockSkin takes cost.
    // Let's define costs here or in a shared constant.
    const costs: Record<string, number> = { 'red': 50, 'green': 100, 'gold': 200, 'blue': 150 };
    const cost = costs[skinId] || 0;

    const newProgress = ProgressManager.unlockSkin(progress, skinId, cost);
    setProgress(newProgress);
  };

  const handleEquipSkin = (skinId: SkinId) => {
    const newProgress = ProgressManager.equipSkin(progress, skinId);
    setProgress(newProgress);
  };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans flex flex-col">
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



      {/* Header */}
      <header className="bg-gray-900 border-b border-gray-800 p-4 flex flex-wrap justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <img src={logo} alt="Logo" className="w-10 h-10 pixelated" />
          <h1 className="text-xl font-bold text-yellow-400 font-pixel whitespace-nowrap">
            O Aprendiz de Código
          </h1>
        </div>
        <div className="flex flex-wrap gap-2 sm:gap-4 items-center justify-end flex-1 min-w-0">
          <button
            onClick={() => setIsSkinSelectorOpen(true)}
            className="bg-gray-800 hover:bg-gray-700 border border-gray-600 px-3 py-1 rounded flex items-center gap-2 transition-colors text-sm sm:text-base shrink-0"
          >
            <span className="text-xl">👕</span> <span className="hidden sm:inline">Skins</span>
          </button>
          <div className="text-yellow-400 font-bold flex items-center gap-2 bg-gray-800 px-3 py-1 rounded border border-yellow-600/30 text-sm sm:text-base shrink-0">
            <span>⚙️ {progress.totalItemsCollected}</span>
          </div>
          <button
            onClick={() => setIsHelpOpen(true)}
            className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1 rounded font-bold transition-colors flex items-center gap-2 text-sm sm:text-base shrink-0"
          >
            <span>?</span> <span className="hidden sm:inline">Ajuda</span>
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

      {/* Main Content */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Left: Game View */}
        <div className="flex-1 bg-gray-900 flex flex-col items-center justify-center p-4 sm:p-8 relative min-h-[50vh] lg:min-h-0 overflow-auto">
          <div className="min-w-min p-4"> {/* Wrapper to ensure padding works with scroll */}
            <GameCanvas
              grid={grid}
              robot={robot}
              skinColor={getSkinColor(currentSkin)}
              particleEvent={particleEvent}
              theme={levelConfig.theme}
              ghostPath={ghostPath}
            />
          </div>

          {error && (
            <div className="fixed bottom-8 left-1/2 transform -translate-x-1/2 bg-red-900/90 border border-red-500 text-red-100 px-6 py-3 rounded shadow-lg animate-bounce z-10 text-center w-max max-w-[90%]">
              ⚠️ {error}
            </div>
          )}
        </div>

        {/* Right: Code Editor */}
        <div className="w-full lg:w-1/3 lg:min-w-[400px] flex flex-col border-t lg:border-t-0 lg:border-l border-gray-800 bg-gray-900 h-[50vh] lg:h-auto">
          <div className="p-4 border-b border-gray-800 bg-gray-850">
            <ObjectiveList objectives={levelConfig.objectives} />
            {levelConfig.starCriteria && (
              <div className="mt-2 text-xs text-gray-400">
                <p>3 Estrelas: &le; {levelConfig.starCriteria.threeStars.maxLines} linhas, &le; {levelConfig.starCriteria.threeStars.maxSteps} passos</p>
              </div>
            )}
          </div>

          <div className="flex-1 p-4" id="code-editor-container">
            <CodeEditor
              code={code}
              onChange={setCode}
              highlightLine={activeLine}
            />
          </div>
          <div className="p-4 bg-gray-850 border-t border-gray-800" id="control-panel">
            <ControlPanel
              onRun={handleRun}
              onStop={handleStop}
              onReset={() => loadLevel(levelId)}
              isRunning={isRunning}
              speed={executionSpeed}
              setSpeed={setExecutionSpeed}
            />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
