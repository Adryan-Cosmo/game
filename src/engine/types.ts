export type CellType = 'empty' | 'wall' | 'floor' | 'start' | 'end' | 'teleporter' | 'door' | 'button';

export interface Item {
    id: string;
    type: 'gear' | 'battery';
}

export interface Cell {
    x: number;
    y: number;
    type: CellType;
    item?: Item;
    // Mechanics properties
    teleporterId?: string; // ID of this teleporter
    targetId?: string;     // ID of the target teleporter or door
    doorId?: string;       // ID of this door
    isOpen?: boolean;      // State for doors
}

export type Grid = Cell[][];

export interface Enemy {
    id: string;
    x: number;
    y: number;
    type: 'patrol' | 'chaser';
    path?: { x: number; y: number }[]; // For patrol
    currentPathIndex?: number;
}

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
    enemies?: Enemy[]; // Initial enemy configuration
    mechanics?: {
        teleporters?: { x: number; y: number; id: string; targetId: string }[];
        doors?: { x: number; y: number; id: string; isOpen: boolean }[];
        buttons?: { x: number; y: number; targetId: string }[];
    };
    objectives: LevelObjective[];
    starCriteria?: StarCriteria; // Opcional por enquanto para compatibilidade
    theme?: string;
    hint?: string;
    solution?: string;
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

export interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: string;
    unlocked: boolean;
}

export interface PlayerProgress {
    levels: Record<string, LevelProgress>;
    totalItemsCollected: number; // Currency
    unlockedSkins: SkinId[];
    currentSkin: SkinId;
    codeByLevel: Record<string, string>; // Persist code drafts
    tutorialSeen: boolean;
    achievements: string[]; // IDs of unlocked achievements
}
