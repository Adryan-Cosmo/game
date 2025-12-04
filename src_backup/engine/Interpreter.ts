import { GridSystem } from './GridSystem';
import { Robot, type RobotState } from './Robot';
import type { Grid } from './types';

export type CommandType = 'MOVE' | 'ROTATE_LEFT' | 'ROTATE_RIGHT' | 'GRAB' | 'DROP';

interface BaseNode {
    line: number;
}

interface CommandNode extends BaseNode {
    type: 'COMMAND';
    command: CommandType;
}

interface LoopNode extends BaseNode {
    type: 'LOOP';
    count: number;
    body: ASTNode[];
}

interface FunctionDefNode extends BaseNode {
    type: 'FUNCTION_DEF';
    name: string;
    body: ASTNode[];
}

interface CallNode extends BaseNode {
    type: 'CALL';
    name: string;
}

interface IfNode extends BaseNode {
    type: 'IF';
    condition: string;
    thenBody: ASTNode[];
    elseBody?: ASTNode[];
}

type ASTNode = CommandNode | LoopNode | IfNode | FunctionDefNode | CallNode;

type Program = ASTNode[];

export interface GameState {
    grid: Grid;
    robot: RobotState;
    currentLine: number;
}

export interface ExecutionResult {
    success: boolean;
    frames: GameState[];
    error?: string;
}

export class Interpreter {
    static parse(code: string): Program {
        const lines = code.split('\n').map((l, i) => ({ text: l, line: i + 1 }));
        let currentIndex = 0;

        const getIndent = (text: string) => {
            const match = text.match(/^(\s*)/);
            return match ? match[1].length : 0;
        };

        const parseBlock = (minIndent: number): ASTNode[] => {
            const nodes: ASTNode[] = [];

            while (currentIndex < lines.length) {
                const { text, line } = lines[currentIndex];
                const trimmed = text.trim();

                if (!trimmed || trimmed.startsWith('#')) {
                    currentIndex++;
                    continue;
                }

                const indent = getIndent(text);
                if (indent < minIndent) break;

                // Check for DEF
                const defMatch = trimmed.match(/^def\s+(\w+)\(\):/);
                if (defMatch) {
                    currentIndex++;
                    const name = defMatch[1];
                    const body = parseBlock(indent + 1);
                    nodes.push({ type: 'FUNCTION_DEF', name, body, line } as FunctionDefNode);
                    continue;
                }

                // Check for IF
                const ifMatch = trimmed.match(/^if\s+(.+):/);
                if (ifMatch) {
                    currentIndex++;
                    const condition = ifMatch[1].trim();
                    const thenBody = parseBlock(indent + 1); // Expect deeper indent

                    let elseBody: ASTNode[] | undefined;
                    // Check for ELSE
                    if (currentIndex < lines.length) {
                        const nextLine = lines[currentIndex];
                        const nextTrimmed = nextLine.text.trim();
                        if (getIndent(nextLine.text) === indent && nextTrimmed.startsWith('else:')) {
                            currentIndex++;
                            elseBody = parseBlock(indent + 1);
                        }
                    }

                    nodes.push({ type: 'IF', condition, thenBody, elseBody, line } as IfNode);
                    continue;
                }

                // Check for LOOP
                const loopMatch = trimmed.match(/^for\s+i\s+in\s+range\((\d+)\):?/);
                if (loopMatch) {
                    currentIndex++;
                    const count = parseInt(loopMatch[1], 10);
                    const body = parseBlock(indent + 1);
                    nodes.push({ type: 'LOOP', count, body, line } as LoopNode);
                    continue;
                }

                // Check for COMMANDS
                let command: CommandType | null = null;
                let repeat = 1;

                const moveMatch = trimmed.match(/^robo\.mover\((\d*)\)/);
                if (moveMatch) {
                    command = 'MOVE';
                    repeat = moveMatch[1] ? parseInt(moveMatch[1], 10) : 1;
                } else if (trimmed.match(/^robo\.virar_esquerda\((\d*)\)/)) {
                    command = 'ROTATE_LEFT';
                    const match = trimmed.match(/^robo\.virar_esquerda\((\d*)\)/);
                    repeat = match && match[1] ? parseInt(match[1], 10) : 1;
                } else if (trimmed.match(/^robo\.virar_direita\((\d*)\)/)) {
                    command = 'ROTATE_RIGHT';
                    const match = trimmed.match(/^robo\.virar_direita\((\d*)\)/);
                    repeat = match && match[1] ? parseInt(match[1], 10) : 1;
                } else if (trimmed.includes('robo.coletar()')) {
                    command = 'GRAB';
                } else if (trimmed.includes('robo.soltar()')) {
                    command = 'DROP';
                }

                if (command) {
                    for (let k = 0; k < repeat; k++) {
                        nodes.push({ type: 'COMMAND', command, line } as CommandNode);
                    }
                    currentIndex++;
                } else {
                    // Check for FUNCTION CALL
                    const callMatch = trimmed.match(/^(\w+)\(\)/);
                    if (callMatch) {
                        nodes.push({ type: 'CALL', name: callMatch[1], line } as CallNode);
                        currentIndex++;
                    } else {
                        // Unknown command or syntax error, skip for now
                        currentIndex++;
                    }
                }
            }
            return nodes;
        };

        return parseBlock(0);
    }

    static validate(program: Program, allowedCommands: string[]): string | null {
        const allowedSet = new Set(allowedCommands);

        const checkNode = (node: ASTNode): string | null => {
            if (node.type === 'COMMAND') {
                if (!allowedSet.has(node.command)) {
                    return `Comando bloqueado: ${node.command}`;
                }
            } else if (node.type === 'LOOP') {
                if (!allowedSet.has('LOOP')) {
                    return 'Comando bloqueado: Loops (for)';
                }
                for (const child of node.body) {
                    const error = checkNode(child);
                    if (error) return error;
                }
            } else if (node.type === 'IF') {
                if (!allowedSet.has('IF')) {
                    return 'Comando bloqueado: Condicionais (if/else)';
                }
                for (const child of node.thenBody) {
                    const error = checkNode(child);
                    if (error) return error;
                }
                if (node.elseBody) {
                    for (const child of node.elseBody) {
                        const error = checkNode(child);
                        if (error) return error;
                    }
                }
            } else if (node.type === 'FUNCTION_DEF') {
                if (!allowedSet.has('FUNCTION_DEF')) {
                    return 'Comando bloqueado: Definição de Funções (def)';
                }
                for (const child of node.body) {
                    const error = checkNode(child);
                    if (error) return error;
                }
            }
            // CALL nodes are implicitly allowed if functions are allowed, or we can check if they call defined functions.
            // But here we are checking *syntax* features.
            return null;
        };

        for (const node of program) {
            const error = checkNode(node);
            if (error) return error;
        }

        return null;
    }

    static execute(code: string, initialGrid: Grid, initialRobot: RobotState, allowedCommands?: string[]): ExecutionResult {
        try {
            const program = this.parse(code);

            if (allowedCommands) {
                const validationError = this.validate(program, allowedCommands);
                if (validationError) {
                    return { success: false, frames: [], error: validationError };
                }
            }

            const frames: GameState[] = [];
            const functions: Record<string, ASTNode[]> = {};

            // Deep copy initial state
            let currentGrid = JSON.parse(JSON.stringify(initialGrid));
            let currentRobot = { ...initialRobot, inventory: [...initialRobot.inventory] };

            // Initial frame
            frames.push({ grid: currentGrid, robot: currentRobot, currentLine: 0 });

            // First pass: register functions
            // Note: In Python, def executes at runtime, but for simplicity we can scan top-level defs or handle them during evaluation.
            // Let's handle them during evaluation to be more correct with scope if we had it, but here everything is global.

            const evaluate = (nodes: ASTNode[]) => {
                for (const node of nodes) {
                    // Limit frames to prevent infinite loops crashing browser
                    if (frames.length > 2000) throw new Error('Loop infinito detectado ou execução muito longa.');

                    if (node.type === 'FUNCTION_DEF') {
                        const defNode = node as FunctionDefNode;
                        functions[defNode.name] = defNode.body;
                    }
                    else if (node.type === 'CALL') {
                        const callNode = node as CallNode;
                        const body = functions[callNode.name];
                        if (body) {
                            evaluate(body);
                        } else {
                            throw new Error(`Função '${callNode.name}' não definida.`);
                        }
                    }
                    else if (node.type === 'COMMAND') {
                        const cmdNode = node as CommandNode;
                        let nextRobot = currentRobot;
                        let nextGrid = currentGrid;

                        switch (cmdNode.command) {
                            case 'MOVE':
                                const nextPos = Robot.getNextPosition(currentRobot.x, currentRobot.y, currentRobot.facing);
                                if (GridSystem.isWalkable(currentGrid, nextPos.x, nextPos.y)) {
                                    nextRobot = { ...currentRobot, x: nextPos.x, y: nextPos.y };
                                }
                                break;
                            case 'ROTATE_LEFT':
                                nextRobot = { ...currentRobot, facing: Robot.rotateLeft(currentRobot.facing) };
                                break;
                            case 'ROTATE_RIGHT':
                                nextRobot = { ...currentRobot, facing: Robot.rotateRight(currentRobot.facing) };
                                break;
                            case 'GRAB':
                                const cell = currentGrid[currentRobot.y][currentRobot.x];
                                if (cell.item) {
                                    nextRobot = { ...currentRobot, inventory: [...currentRobot.inventory, cell.item] };
                                    // Remove item from grid (immutable update)
                                    nextGrid = currentGrid.map((row: any[], y: number) =>
                                        row.map((c, x) => (x === currentRobot.x && y === currentRobot.y) ? { ...c, item: undefined } : c)
                                    );
                                }
                                break;
                            // DROP not fully implemented in logic yet, but parser supports it
                        }

                        currentRobot = nextRobot;
                        currentGrid = nextGrid;
                        frames.push({ grid: currentGrid, robot: currentRobot, currentLine: cmdNode.line });
                    }
                    else if (node.type === 'LOOP') {
                        const loopNode = node as LoopNode;
                        for (let i = 0; i < loopNode.count; i++) {
                            evaluate(loopNode.body);
                        }
                    }
                    else if (node.type === 'IF') {
                        const ifNode = node as IfNode;
                        let conditionMet = false;

                        // Evaluate condition
                        if (ifNode.condition.includes('robo.frente_bloqueada()')) {
                            conditionMet = Robot.isPathBlocked(currentGrid, currentRobot);
                        } else if (ifNode.condition.includes('robo.tem_item()')) {
                            conditionMet = Robot.hasItem(currentGrid, currentRobot);
                        }

                        if (conditionMet) {
                            evaluate(ifNode.thenBody);
                        } else if (ifNode.elseBody) {
                            evaluate(ifNode.elseBody);
                        }
                    }
                }
            };

            evaluate(program);
            return { success: true, frames };

        } catch (e: any) {
            return { success: false, frames: [], error: e.message };
        }
    }
}
