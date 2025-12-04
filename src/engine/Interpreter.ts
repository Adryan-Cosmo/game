import { GridSystem } from './GridSystem';
import { Robot, type RobotState } from './Robot';
import type { Grid, Enemy } from './types';
import { Tokenizer } from './Tokenizer';
import { Parser, type Program, type ASTNode, type CommandNode, type LoopNode, type IfNode, type FunctionDefNode, type CallNode } from './Parser';

export type CommandType = 'MOVE' | 'ROTATE_LEFT' | 'ROTATE_RIGHT' | 'GRAB' | 'DROP';

export interface GameState { grid: Grid; robot: RobotState; enemies?: Enemy[]; currentLine: number; }
export interface ExecutionResult { success: boolean; frames: GameState[]; error?: string; }

export class Interpreter {
    static parse(code: string): Program {
        try {
            const tokenizer = new Tokenizer(code);
            const tokens = tokenizer.tokenize();
            const parser = new Parser(tokens);
            return parser.parse();
        } catch (error: any) {
            throw new Error(`Parse error: ${error.message}`);
        }
    }

    static validate(program: Program, allowedCommands: string[]): string | null {
        const allowedSet = new Set(allowedCommands);
        const checkNode = (node: ASTNode): string | null => {
            if (node.type === 'COMMAND') { if (!allowedSet.has(node.command)) { return `Comando bloqueado: ${node.command}`; } }
            else if (node.type === 'LOOP') { if (!allowedSet.has('LOOP')) { return 'Comando bloqueado: Loops (for)'; } for (const child of node.body) { const error = checkNode(child); if (error) return error; } }
            else if (node.type === 'IF') { if (!allowedSet.has('IF')) { return 'Comando bloqueado: Condicionais (if/else)'; } for (const child of node.thenBody) { const error = checkNode(child); if (error) return error; } if (node.elseBody) { for (const child of node.elseBody) { const error = checkNode(child); if (error) return error; } } }
            else if (node.type === 'FUNCTION_DEF') { if (!allowedSet.has('FUNCTION_DEF')) { return 'Comando bloqueado: Definição de Funções (def)'; } for (const child of node.body) { const error = checkNode(child); if (error) return error; } }
            return null;
        };
        for (const node of program) { const error = checkNode(node); if (error) return error; }
        return null;
    }

    static execute(code: string, initialGrid: Grid, initialRobot: RobotState, allowedCommands?: string[], initialEnemies: Enemy[] = []): ExecutionResult {
        try {
            const program = this.parse(code);
            if (allowedCommands) { const validationError = this.validate(program, allowedCommands); if (validationError) { return { success: false, frames: [], error: validationError }; } }

            const frames: GameState[] = []; const functions: Record<string, ASTNode[]> = {};
            let currentGrid = JSON.parse(JSON.stringify(initialGrid)); let currentRobot = { ...initialRobot, inventory: [...initialRobot.inventory] }; let currentEnemies = JSON.parse(JSON.stringify(initialEnemies));
            frames.push({ grid: currentGrid, robot: currentRobot, enemies: currentEnemies, currentLine: 0 });

            const evaluate = (nodes: ASTNode[]) => {
                for (const node of nodes) {
                    if (frames.length > 2000) throw new Error('Loop infinito detectado ou execução muito longa.');
                    if (node.type === 'FUNCTION_DEF') { const defNode = node as FunctionDefNode; functions[defNode.name] = defNode.body; }
                    else if (node.type === 'CALL') { const callNode = node as CallNode; const body = functions[callNode.name]; if (body) { evaluate(body); } else { throw new Error(`Função '${callNode.name}' não definida.`); } }
                    else if (node.type === 'COMMAND') {
                        const cmdNode = node as CommandNode; let nextRobot = currentRobot; let nextGrid = currentGrid; let gridChanged = false;
                        switch (cmdNode.command) {
                            case 'MOVE': {
                                const steps = cmdNode.args && cmdNode.args.length > 0 ? parseInt(cmdNode.args[0]) : 1;
                                for (let i = 0; i < steps; i++) {
                                    const nextPos = Robot.getNextPosition(nextRobot.x, nextRobot.y, nextRobot.facing);
                                    if (GridSystem.isWalkable(nextGrid, nextPos.x, nextPos.y)) {
                                        const cell = nextGrid[nextPos.y][nextPos.x];
                                        if (cell.type === 'door' && !cell.isOpen) { break; }
                                        else {
                                            nextRobot = { ...nextRobot, x: nextPos.x, y: nextPos.y };
                                            if (cell.type === 'teleporter' && cell.targetId) {
                                                let targetX = -1, targetY = -1;
                                                nextGrid.forEach((r: any[], y: number) => r.forEach((c: any, x: number) => { if (c.type === 'teleporter' && c.teleporterId === cell.targetId) { targetX = x; targetY = y; } }));
                                                if (targetX !== -1) { nextRobot = { ...nextRobot, x: targetX, y: targetY }; }
                                            }
                                            if (cell.type === 'button' && cell.targetId) {
                                                nextGrid = nextGrid.map((row: any[]) => row.map((c: any) => { if (c.type === 'door' && c.doorId === cell.targetId) { return { ...c, isOpen: !c.isOpen }; } return c; }));
                                                gridChanged = true;
                                            }
                                        }
                                    } else { break; }
                                }
                                break;
                            }
                            case 'ROTATE_LEFT': nextRobot = { ...currentRobot, facing: Robot.rotateLeft(currentRobot.facing) }; break;
                            case 'ROTATE_RIGHT': nextRobot = { ...currentRobot, facing: Robot.rotateRight(currentRobot.facing) }; break;
                            case 'GRAB': {
                                const cell = currentGrid[currentRobot.y][currentRobot.x];
                                if (cell.item) { nextRobot = { ...currentRobot, inventory: [...currentRobot.inventory, cell.item] }; nextGrid = currentGrid.map((row: any[], y: number) => row.map((c, x) => (x === currentRobot.x && y === currentRobot.y) ? { ...c, item: undefined } : c)); gridChanged = true; }
                                break;
                            }
                        }
                        let nextEnemies = currentEnemies.map((enemy: any) => { if (enemy.type === 'patrol' && enemy.path && enemy.path.length > 0) { const nextIndex = (enemy.currentPathIndex + 1) % enemy.path.length; const nextPos = enemy.path[nextIndex]; return { ...enemy, x: nextPos.x, y: nextPos.y, currentPathIndex: nextIndex }; } return enemy; });
                        const collision = nextEnemies.some((e: any) => e.x === nextRobot.x && e.y === nextRobot.y); if (collision) { throw new Error('O robô foi capturado por um inimigo!'); }
                        currentRobot = nextRobot; if (gridChanged) currentGrid = nextGrid; currentEnemies = nextEnemies;
                        frames.push({ grid: currentGrid, robot: currentRobot, enemies: currentEnemies, currentLine: cmdNode.line });
                    }
                    else if (node.type === 'LOOP') { const loopNode = node as LoopNode; for (let i = 0; i < loopNode.count; i++) { evaluate(loopNode.body); } }
                    else if (node.type === 'IF') {
                        const ifNode = node as IfNode;
                        let rawCondition = false;

                        // Evaluate based on sensor type
                        switch (ifNode.condition.sensor) {
                            case 'frente_bloqueada':
                                rawCondition = Robot.isPathBlocked(currentGrid, currentRobot);
                                break;
                            case 'tem_item':
                                rawCondition = Robot.hasItem(currentGrid, currentRobot);
                                break;
                            case 'direita_livre':
                                rawCondition = !Robot.isRightBlocked(currentGrid, currentRobot);
                                break;
                            case 'direita_bloqueada':
                                rawCondition = Robot.isRightBlocked(currentGrid, currentRobot);
                                break;
                        }

                        // Apply negation if present
                        const conditionMet = ifNode.condition.negated ? !rawCondition : rawCondition;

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
