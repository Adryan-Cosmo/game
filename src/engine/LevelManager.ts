import { levels } from './levels';
import type { LevelConfig } from './types';

export class LevelManager {
    static getLevel(id: string): LevelConfig | undefined {
        return levels.find(l => l.id === id);
    }

    static getLevels(): LevelConfig[] {
        return levels;
    }

    static getFirstLevel(): LevelConfig {
        return levels[0];
    }

    static getNextLevel(currentId: string): LevelConfig | undefined {
        const index = levels.findIndex(l => l.id === currentId);
        if (index !== -1 && index < levels.length - 1) {
            return levels[index + 1];
        }
        return undefined;
    }
}
