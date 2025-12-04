import type { Grid, LevelConfig, LevelObjective } from './types';
import type { RobotState } from './Robot';

export class WinCondition {
    static check(grid: Grid, robot: RobotState, config: LevelConfig): boolean {
        return config.objectives.every(objective => this.checkObjective(grid, robot, objective));
    }

    private static checkObjective(grid: Grid, robot: RobotState, objective: LevelObjective): boolean {
        switch (objective.type) {
            case 'reach_goal':
                // Verifica se o robô está em uma célula do tipo 'end'
                const currentCell = grid[robot.y][robot.x];
                return currentCell.type === 'end';

            case 'collect_all':
                // Verifica se não há mais itens do tipo 'gear' ou 'battery' no grid
                // Ou se o inventário do robô contém todos os itens necessários (simplificação: grid vazio)
                // Vamos verificar se ainda existem itens no grid que deveriam ser coletados
                for (let y = 0; y < grid.length; y++) {
                    for (let x = 0; x < grid[0].length; x++) {
                        if (grid[y][x].item) {
                            return false;
                        }
                    }
                }
                return true;

            default:
                return false;
        }
    }
}
