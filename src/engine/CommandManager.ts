

export interface CommandMetadata {
    id: string;
    label: string;
    description: string;
    example: string;
    type: 'basic' | 'control' | 'function';
}

export const COMMANDS: Record<string, CommandMetadata> = {
    'MOVE': {
        id: 'MOVE',
        label: 'robo.mover(n)',
        description: 'Move o robô n casas para frente.',
        example: 'robo.mover(3)',
        type: 'basic'
    },
    'ROTATE_LEFT': {
        id: 'ROTATE_LEFT',
        label: 'robo.virar_esquerda()',
        description: 'Gira o robô 90 graus para a esquerda.',
        example: 'robo.virar_esquerda()',
        type: 'basic'
    },
    'ROTATE_RIGHT': {
        id: 'ROTATE_RIGHT',
        label: 'robo.virar_direita()',
        description: 'Gira o robô 90 graus para a direita.',
        example: 'robo.virar_direita()',
        type: 'basic'
    },
    'GRAB': {
        id: 'GRAB',
        label: 'robo.coletar()',
        description: 'Coleta o item na posição atual.',
        example: 'robo.coletar()',
        type: 'basic'
    },
    'DROP': {
        id: 'DROP',
        label: 'robo.soltar()',
        description: 'Solta o item do inventário.',
        example: 'robo.soltar()',
        type: 'basic'
    },
    'SENSORS': {
        id: 'SENSORS',
        label: 'Sensores',
        description: 'Funções para verificar o ambiente.',
        example: 'if robo.frente_bloqueada():\n    robo.virar_esquerda()',
        type: 'control'
    },
    'FRENTE_BLOQUEADA': {
        id: 'FRENTE_BLOQUEADA',
        label: 'robo.frente_bloqueada()',
        description: 'Retorna verdadeiro se houver obstáculo à frente.',
        example: 'if robo.frente_bloqueada():',
        type: 'basic'
    },
    'TEM_ITEM': {
        id: 'TEM_ITEM',
        label: 'robo.tem_item()',
        description: 'Retorna verdadeiro se houver um item na posição atual.',
        example: 'if robo.tem_item():',
        type: 'basic'
    },
    'LOOP': {
        id: 'LOOP',
        label: 'for i in range(n):',
        description: 'Repete o bloco de código n vezes.',
        example: 'for i in range(3):\n    robo.mover(1)',
        type: 'control'
    },
    'IF': {
        id: 'IF',
        label: 'if condicao:',
        description: 'Executa o bloco se a condição for verdadeira.',
        example: 'if robo.frente_bloqueada():\n    robo.virar_esquerda()',
        type: 'control'
    },
    'FUNCTION_DEF': {
        id: 'FUNCTION_DEF',
        label: 'def nome():',
        description: 'Define uma nova função.',
        example: 'def pular():\n    robo.mover(1)\n    robo.mover(1)',
        type: 'function'
    }
};

// Define which commands are unlocked at which level (cumulative)
// If a level is not listed, it inherits from the previous one.
const LEVEL_UNLOCKS: Record<string, string[]> = {
    'level-1': ['MOVE', 'ROTATE_LEFT', 'ROTATE_RIGHT', 'GRAB', 'DROP'],
    'level-4': ['LOOP'],
    'level-7': ['IF', 'FRENTE_BLOQUEADA'],
    'level-9': ['TEM_ITEM'],
    'level-11': ['FUNCTION_DEF']
};

export class CommandManager {
    static getAvailableCommands(levelId: string): string[] {
        // Simple logic: iterate through levels up to current and accumulate commands
        // Assuming level IDs are ordered or we can map them.
        // Since IDs are 'level-N', we can parse N.

        const currentLevelNum = parseInt(levelId.split('-')[1], 10);
        let commands: Set<string> = new Set();

        for (const [lvlId, cmds] of Object.entries(LEVEL_UNLOCKS)) {
            const lvlNum = parseInt(lvlId.split('-')[1], 10);
            if (lvlNum <= currentLevelNum) {
                cmds.forEach(c => commands.add(c));
            }
        }

        return Array.from(commands);
    }

    static getCommandMetadata(commandId: string): CommandMetadata | undefined {
        return COMMANDS[commandId];
    }
}
