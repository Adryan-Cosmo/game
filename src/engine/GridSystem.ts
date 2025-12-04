import type { Grid, LevelConfig, Cell, CellType } from './types';

export class GridSystem {
    static createGrid(config: LevelConfig): Grid {
        const grid: Grid = [];

        for (let y = 0; y < config.height; y++) {
            const row: Cell[] = [];
            const layoutRow = config.layout[y] || '';

            for (let x = 0; x < config.width; x++) {
                const char = layoutRow[x] || ' ';
                let type: CellType = 'empty';

                switch (char) {
                    case '#': type = 'wall'; break;
                    case '.': type = 'floor'; break;
                    case 'S': type = 'start'; break;
                    case 'E': type = 'end'; break;
                    case 'I': type = 'floor'; break; // Treat 'I' as floor
                    default: type = 'empty';
                }

                row.push({ x, y, type });
            }
            grid.push(row);
        }

        // Place items
        if (config.items) {
            config.items.forEach(({ x, y, item }) => {
                if (y < grid.length && x < grid[0].length) {
                    grid[y][x].item = item;
                }
            });
        }

        return grid;
    }

    static isValidPosition(grid: Grid, x: number, y: number): boolean {
        return y >= 0 && y < grid.length && x >= 0 && x < grid[0].length;
    }

    static isWalkable(grid: Grid, x: number, y: number): boolean {
        if (!this.isValidPosition(grid, x, y)) return false;
        const cell = grid[y][x];
        return cell.type !== 'wall' && cell.type !== 'empty';
    }
}
