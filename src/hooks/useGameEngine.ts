import { useState, useEffect } from 'react';
import { LevelManager } from '../engine/LevelManager';
import { GridSystem } from '../engine/GridSystem';
import { Interpreter } from '../engine/Interpreter';
import { WinCondition } from '../engine/WinCondition';
import { CommandManager } from '../engine/CommandManager';
import { ProgressManager } from '../engine/ProgressManager';
import { AudioManager } from '../engine/AudioManager';
import type { Grid, PlayerProgress, SkinId, Enemy } from '../engine/types';
import type { RobotState } from '../engine/Robot';

const INITIAL_CODE = `# Digite seu código aqui
robo.mover(3)
`;

export const useGameEngine = () => {
    // Game Configuration State
    const [levelId, setLevelId] = useState('level-1');
    const [isHelpOpen, setIsHelpOpen] = useState(false);
    const [isSkinSelectorOpen, setIsSkinSelectorOpen] = useState(false);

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

    const [enemies, setEnemies] = useState<Enemy[]>([]);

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
    const [failedAttempts, setFailedAttempts] = useState(0);
    const [hintUsed, setHintUsed] = useState(false);
    const [solutionUsed, setSolutionUsed] = useState(false);

    // Derived State
    const levelConfig = LevelManager.getLevel(levelId) || LevelManager.getFirstLevel();
    const currentSkin = progress.unlockedSkins.includes(progress.currentSkin) ? progress.currentSkin : 'default';

    useEffect(() => {
        if (!progress.tutorialSeen && levelId === 'level-1') {
            setTimeout(() => setShowTutorial(true), 1000);
        }
    }, [progress.tutorialSeen, levelId]);

    const handleTutorialComplete = () => {
        setShowTutorial(false);
        const newProgress = ProgressManager.completeTutorial(progress);
        setProgress(newProgress);
    };

    const loadLevel = (id: string) => {
        const config = LevelManager.getLevel(id);
        if (config) {
            const newGrid = GridSystem.createGrid(config);
            setGrid(newGrid);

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
            setEnemies(config.enemies || []);
            setIsRunning(false);
            setError(undefined);
            setShowWinModal(false);
            setActiveLine(undefined);
            setFailedAttempts(0);
            setHintUsed(false);
            setSolutionUsed(false);

            const savedCode = progress.codeByLevel[id];
            setCode(savedCode || INITIAL_CODE);
        }
    };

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
                const initialEnemies = levelConfig.enemies || [];
                const allowedCommands = CommandManager.getAvailableCommands(levelId);

                const result = Interpreter.execute(code, initialGrid, initialRobotState, allowedCommands, initialEnemies);

                if (result.success && result.frames.length > 0) {
                    const path = result.frames.map(f => ({ x: f.robot.x, y: f.robot.y }));
                    setGhostPath(path);
                } else {
                    setGhostPath([]);
                }
            } catch (e) {
                setGhostPath([]);
            }
        }, 500);

        return () => clearTimeout(timer);
    }, [code, levelId, levelConfig]);

    // Save code on change
    useEffect(() => {
        const timer = setTimeout(() => {
            if (code !== INITIAL_CODE && code !== (progress.codeByLevel[levelId] || INITIAL_CODE)) {
                const newProgress = ProgressManager.saveCode(progress, levelId, code);
                setProgress(newProgress);
            }
        }, 1000);
        return () => clearTimeout(timer);
    }, [code, levelId, progress]);

    const calculateStars = (lines: number, steps: number): number => {
        if (solutionUsed) return 0;

        let stars = 1;
        if (levelConfig.starCriteria) {
            const { threeStars, twoStars } = levelConfig.starCriteria;
            if (lines <= threeStars.maxLines && steps <= threeStars.maxSteps) stars = 3;
            else if (lines <= twoStars.maxLines && steps <= twoStars.maxSteps) stars = 2;
        } else {
            stars = 3;
        }

        if (hintUsed) {
            stars = Math.max(0, stars - 1);
        }

        return stars;
    };

    const handleRun = async () => {
        if (isRunning) return;
        setIsRunning(true);
        setError(undefined);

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
        const initialEnemies = config.enemies || [];
        setGrid(initialGrid);
        setRobot(initialRobotState);
        setEnemies(initialEnemies);

        const allowedCommands = CommandManager.getAvailableCommands(levelId);
        const result = Interpreter.execute(code, initialGrid, initialRobotState, allowedCommands, initialEnemies);

        if (!result.success) {
            setError(result.error);
            setIsRunning(false);
            setFailedAttempts(prev => prev + 1);
            return;
        }

        for (let i = 0; i < result.frames.length; i++) {
            const frame = result.frames[i];
            const prevFrame = i > 0 ? result.frames[i - 1] : result.frames[0];

            if (i > 0) {
                const moved = frame.robot.x !== prevFrame.robot.x || frame.robot.y !== prevFrame.robot.y;
                const rotated = frame.robot.facing !== prevFrame.robot.facing;
                const collected = frame.robot.inventory.length > prevFrame.robot.inventory.length;

                if (moved) AudioManager.playMove();
                if (rotated) AudioManager.playRotate();
                if (collected) {
                    AudioManager.playCollect();
                    setParticleEvent({ x: frame.robot.x, y: frame.robot.y });
                    setTimeout(() => setParticleEvent(null), 500);
                }
            }

            setGrid(frame.grid);
            setRobot(frame.robot);
            if (frame.enemies) setEnemies(frame.enemies);
            setActiveLine(frame.currentLine);

            await new Promise(resolve => setTimeout(resolve, executionSpeed));
        }

        setIsRunning(false);
        setActiveLine(undefined);

        const finalState = result.frames[result.frames.length - 1];
        if (WinCondition.check(finalState.grid, finalState.robot, levelConfig)) {
            AudioManager.playWin();
            const linesCount = code.trim().split('\n').filter(l => l.trim() && !l.trim().startsWith('#')).length;
            const stepsCount = result.frames.length;
            const stars = calculateStars(linesCount, stepsCount);

            setLevelStars(stars);
            const newProgress = ProgressManager.updateLevelProgress(progress, levelId, stars, linesCount, stepsCount);

            const gearsCollected = finalState.robot.inventory.filter(item => item.type === 'gear').length;
            const baseReward = 5;
            const gearBonus = gearsCollected * 10;
            const currencyEarned = baseReward + gearBonus;

            const updatedProgress = ProgressManager.addItems(newProgress, currencyEarned);

            // Check Achievements
            const newAchievements = WinCondition.checkAchievements(updatedProgress, levelId, stars, code);
            let finalProgress = updatedProgress;

            if (newAchievements.length > 0) {
                finalProgress = {
                    ...updatedProgress,
                    achievements: [...(updatedProgress.achievements || []), ...newAchievements]
                };
                ProgressManager.save(finalProgress);
            }

            setProgress(finalProgress);
            setShowWinModal(true);
        } else {
            AudioManager.playError();
            setError("Objetivos não alcançados. Tente novamente!");
            setFailedAttempts(prev => prev + 1);
        }
    };

    const handleStop = () => {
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
    };

    const handleUnlockSkin = (skinId: SkinId) => {
        const costs: Record<string, number> = { 'red': 50, 'green': 100, 'gold': 200, 'blue': 150 };
        const cost = costs[skinId] || 0;
        const newProgress = ProgressManager.unlockSkin(progress, skinId, cost);
        setProgress(newProgress);
    };

    const handleEquipSkin = (skinId: SkinId) => {
        const newProgress = ProgressManager.equipSkin(progress, skinId);
        setProgress(newProgress);
    };

    const handleUseHint = () => {
        setHintUsed(true);
    };

    const handleUseSolution = () => {
        setSolutionUsed(true);
        if (levelConfig.solution) {
            setCode(levelConfig.solution);
        }
    };

    return {
        grid,
        robot,
        enemies,
        code,
        setCode,
        isRunning,
        error,
        activeLine,
        levelId,
        setLevelId,
        handleRun,
        handleStop,
        handleNextLevel,
        handleRestartGame,
        isHelpOpen,
        setIsHelpOpen,
        isSkinSelectorOpen,
        setIsSkinSelectorOpen,
        progress,
        levelStars,
        showWinModal,
        handleUnlockSkin,
        handleEquipSkin,
        currentSkin,
        showTutorial,
        handleTutorialComplete,
        particleEvent,
        ghostPath,
        failedAttempts,
        levelConfig,
        loadLevel,
        executionSpeed,
        setExecutionSpeed,
        setShowWinModal,
        handleUseHint,
        handleUseSolution
    };
};
