import type { Item } from './types';

export type Direction = 'N' | 'E' | 'S' | 'W';

export interface RobotState {
    x: number;
    y: number;
    facing: Direction;
    inventory: Item[];
}

export class Robot {
    state: RobotState;

    constructor(initialState: RobotState) {
        this.state = { ...initialState };
    }

    // Métodos de simulação que retornam um novo estado (imutabilidade ajuda no React)
    static rotateLeft(facing: Direction): Direction {
        const dirs: Direction[] = ['N', 'W', 'S', 'E'];
        const idx = dirs.indexOf(facing);
        return dirs[(idx + 1) % 4];
    }

    static rotateRight(facing: Direction): Direction {
        const dirs: Direction[] = ['N', 'E', 'S', 'W'];
        const idx = dirs.indexOf(facing);
        return dirs[(idx + 1) % 4];
    }

    static getNextPosition(
        x: number,
        y: number,
        facing: Direction
    ): { x: number; y: number } {
        switch (facing) {
            case 'N':
                return { x, y: y - 1 };
            case 'E':
                return { x: x + 1, y };
            case 'S':
                return { x, y: y + 1 };
            case 'W':
                return { x: x - 1, y };
        }
    }

    // Sensores
    static isPathBlocked(grid: any[][], state: RobotState): boolean {
        const next = this.getNextPosition(state.x, state.y, state.facing);
        // Verifica limites do grid
        if (
            next.y < 0 ||
            next.y >= grid.length ||
            next.x < 0 ||
            next.x >= grid[0].length
        ) {
            return true;
        }
        // Verifica se é parede (assumindo que 'wall' é o tipo de bloqueio)
        // Precisamos garantir que o tipo da célula seja acessível.
        // Como estamos usando any[][] para evitar dependência circular com GridSystem/types aqui se necessário,
        // mas o ideal é importar Grid se possível.
        // Vamos assumir que grid[y][x] tem a propriedade type.
        return grid[next.y][next.x].type === 'wall';
    }

    static hasItem(grid: any[][], state: RobotState): boolean {
        if (
            state.y < 0 ||
            state.y >= grid.length ||
            state.x < 0 ||
            state.x >= grid[0].length
        )
            return false;
        return !!grid[state.y][state.x].item;
    }

    static isRightBlocked(grid: any[][], state: RobotState): boolean {
        // Determina a direção à direita do robô
        const rightFacing = this.rotateRight(state.facing);
        const next = this.getNextPosition(state.x, state.y, rightFacing);
        if (
            next.y < 0 ||
            next.y >= grid.length ||
            next.x < 0 ||
            next.x >= grid[0].length
        ) {
            return true;
        }
        return grid[next.y][next.x].type === 'wall';
    }
}
