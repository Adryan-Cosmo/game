export type CellType = 'empty' | 'wall' | 'floor' | 'start' | 'end';

export interface Item {
    id: string;
    type: 'gear' | 'battery';
}

export interface Cell {
    x: number;
    y: number;
    type: CellType;
    item?: Item;
}

export type Grid = Cell[][];

export type ObjectiveType = 'reach_goal' | 'collect_all';

export interface LevelObjective {
    type: ObjectiveType;
    description: string;
    targetId?: string; // Para itens específicos ou zonas
}

export interface StarCriteria {
    threeStars: { maxLines: number; maxSteps: number };
    twoStars: { maxLines: number; maxSteps: number };
}

export interface LevelConfig {
    id: string;
    name: string;
    width: number;
    height: number;
    layout: string[]; // Representação visual em string para facilitar criação
    items?: { x: number; y: number; item: Item }[];
    objectives: LevelObjective[];
    starCriteria?: StarCriteria; // Opcional por enquanto para compatibilidade
    theme?: string;
}

export type SkinId = 'default' | 'blue' | 'green' | 'red' | 'gold';

export interface Skin {
    id: SkinId;
    name: string;
    color: string; // Hex color for now, maybe sprite URL later
    unlockCost: number; // Cost in "gears" or "items" collected
    unlocked: boolean;
}

export interface LevelProgress {
    stars: number; // 0-3
    completed: boolean;
    bestLines?: number;
    bestSteps?: number;
}

export interface PlayerProgress {
    levels: Record<string, LevelProgress>;
    totalItemsCollected: number; // Currency
    unlockedSkins: SkinId[];
    currentSkin: SkinId;
    codeByLevel: Record<string, string>; // Persist code drafts
    tutorialSeen: boolean;
}
