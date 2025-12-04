import type { PlayerProgress, SkinId } from './types';

const STORAGE_KEY = 'robot_game_progress_v2';

const INITIAL_PROGRESS: PlayerProgress = {
    levels: {},
    totalItemsCollected: 0,
    unlockedSkins: ['default'],
    currentSkin: 'default',
    codeByLevel: {},
    tutorialSeen: false,
    achievements: [],
};

export class ProgressManager {
    static load(): PlayerProgress {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                return {
                    ...INITIAL_PROGRESS,
                    ...parsed,
                    // Ensure arrays are arrays (fix for potential migration issues)
                    unlockedSkins: Array.isArray(parsed.unlockedSkins) ? parsed.unlockedSkins : INITIAL_PROGRESS.unlockedSkins,
                    codeByLevel: parsed.codeByLevel || {}
                };
            }
        } catch (e) {
            console.error('Failed to load progress', e);
        }
        return INITIAL_PROGRESS;
    }

    static save(progress: PlayerProgress) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
        } catch (e) {
            console.error('Failed to save progress', e);
        }
    }

    static saveCode(currentProgress: PlayerProgress, levelId: string, code: string): PlayerProgress {
        const newProgress = {
            ...currentProgress,
            codeByLevel: {
                ...currentProgress.codeByLevel,
                [levelId]: code
            }
        };
        this.save(newProgress);
        return newProgress;
    }

    static updateLevelProgress(
        currentProgress: PlayerProgress,
        levelId: string,
        stars: number,
        lines: number,
        steps: number
    ): PlayerProgress {
        const levelStats = currentProgress.levels[levelId] || { stars: 0, completed: false };

        // Only update if better or new
        const newStars = Math.max(levelStats.stars, stars);
        const bestLines = levelStats.bestLines ? Math.min(levelStats.bestLines, lines) : lines;
        const bestSteps = levelStats.bestSteps ? Math.min(levelStats.bestSteps, steps) : steps;

        const newProgress = {
            ...currentProgress,
            levels: {
                ...currentProgress.levels,
                [levelId]: {
                    stars: newStars,
                    completed: true,
                    bestLines,
                    bestSteps
                }
            }
        };

        this.save(newProgress);
        return newProgress;
    }

    static addItems(currentProgress: PlayerProgress, count: number): PlayerProgress {
        const newProgress = {
            ...currentProgress,
            totalItemsCollected: currentProgress.totalItemsCollected + count
        };
        this.save(newProgress);
        return newProgress;
    }

    static unlockSkin(currentProgress: PlayerProgress, skinId: SkinId, cost: number): PlayerProgress {
        if (currentProgress.totalItemsCollected >= cost && !currentProgress.unlockedSkins.includes(skinId)) {
            const newProgress = {
                ...currentProgress,
                totalItemsCollected: currentProgress.totalItemsCollected - cost,
                unlockedSkins: [...currentProgress.unlockedSkins, skinId]
            };
            this.save(newProgress);
            return newProgress;
        }
        return currentProgress;
    }

    static equipSkin(currentProgress: PlayerProgress, skinId: SkinId): PlayerProgress {
        if (currentProgress.unlockedSkins.includes(skinId)) {
            const newProgress = {
                ...currentProgress,
                currentSkin: skinId
            };
            this.save(newProgress);
            return newProgress;
        }
        return currentProgress;
    }

    static completeTutorial(currentProgress: PlayerProgress): PlayerProgress {
        const newProgress = {
            ...currentProgress,
            tutorialSeen: true
        };
        this.save(newProgress);
        return newProgress;
    }
}
