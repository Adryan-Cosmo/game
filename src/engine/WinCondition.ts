import type { Grid, LevelConfig, Achievement } from './types';
import type { RobotState } from './Robot';

export const ACHIEVEMENTS: Achievement[] = [
    { id: 'first_win', name: 'Primeira Vitória', description: 'Complete o primeiro nível.', icon: '🏆', unlocked: false },
    { id: 'collector', name: 'Coletor', description: 'Colete 10 engrenagens no total.', icon: '⚙️', unlocked: false },
    { id: 'efficient', name: 'Eficiente', description: 'Complete um nível com 3 estrelas.', icon: '⭐', unlocked: false },
    { id: 'no_loops', name: 'Sem Loops', description: 'Complete um nível sem usar loops.', icon: '🔄', unlocked: false },
];

export class WinCondition {
    static check(grid: Grid, robot: RobotState, config: LevelConfig): boolean {
        // Check if all objectives are met
        for (const objective of config.objectives) {
            if (objective.type === 'reach_goal') {
                const cell = grid[robot.y][robot.x];
                if (cell.type !== 'end') return false;
            } else if (objective.type === 'collect_all') {
                // Check if all items are collected
                let allCollected = true;
                grid.forEach(row => row.forEach(cell => {
                    if (cell.item && cell.item.type === 'gear') allCollected = false;
                }));
                // Also check robot inventory? No, if they are not on grid, they are collected.
                if (!allCollected) return false;
            }
        }
        return true;
    }

    static checkAchievements(progress: any, _levelId: string, stars: number, code: string): string[] {
        const unlocked: string[] = [];
        const currentAchievements = progress.achievements || [];

        // First Win
        if (!currentAchievements.includes('first_win')) {
            unlocked.push('first_win');
        }

        // Efficient
        if (stars === 3 && !currentAchievements.includes('efficient')) {
            unlocked.push('efficient');
        }

        // No Loops
        if (!code.includes('for ') && !currentAchievements.includes('no_loops')) {
            unlocked.push('no_loops');
        }

        // Collector (Total items check needs progress access)
        if (progress.totalItemsCollected >= 10 && !currentAchievements.includes('collector')) {
            unlocked.push('collector');
        }

        return unlocked;
    }
}
