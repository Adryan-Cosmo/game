import { GridSystem } from './GridSystem';
import { Robot, type RobotState } from './Robot';
import type { Grid, Enemy } from './types';

                // Check for COMMANDS
                const commandMatch = trimmed.match(/^robo\.(\w+)\((.*)\)/);
                if (commandMatch) {
                    const cmdName = commandMatch[1];
                    const argsStr = commandMatch[2];
                    const args = argsStr ? argsStr.split(',').map(a => a.trim()) : [];

                    let commandType: CommandType | undefined;
                    switch (cmdName) {
                        case 'mover': commandType = 'MOVE'; break;
                        case 'virar_esquerda': commandType = 'ROTATE_LEFT'; break;
                        case 'virar_direita': commandType = 'ROTATE_RIGHT'; break;
                        case 'coletar': commandType = 'GRAB'; break;
                        case 'soltar': commandType = 'DROP'; break;
                        case 'frente_bloqueada': break; // Sensor, handled in IF
                        case 'tem_item': break; // Sensor, handled in IF
                        case 'direita_livre': break; // Sensor, handled in IF
                        case 'direita_bloqueada': break; // Sensor, handled in IF
                    }

                    import { GridSystem } from './GridSystem';
                    import { Robot, type RobotState } from './Robot';
                    import type { Grid, Enemy } from './types';

                    export type CommandType = 'MOVE' | 'ROTATE_LEFT' | 'ROTATE_RIGHT' | 'GRAB' | 'DROP';

                    interface BaseNode { line: number; }
                    interface CommandNode extends BaseNode { type: 'COMMAND'; command: CommandType; args?: string[]; }
                    interface LoopNode extends BaseNode { type: 'LOOP'; count: number; body: ASTNode[]; }
                    interface FunctionDefNode extends BaseNode { type: 'FUNCTION_DEF'; name: string; body: ASTNode[]; }
                    interface CallNode extends BaseNode { type: 'CALL'; name: string; }
                    interface IfNode extends BaseNode { type: 'IF'; condition: string; thenBody: ASTNode[]; elseBody?: ASTNode[]; }

                    type ASTNode = CommandNode | LoopNode | IfNode | FunctionDefNode | CallNode;
                    type Program = ASTNode[];

                    export interface GameState { grid: Grid; robot: RobotState; enemies?: Enemy[]; currentLine: number; }
                    export interface ExecutionResult { success: boolean; frames: GameState[]; error?: string; }

                    export class Interpreter {
                        static parse(code: string): Program {
                            const lines = code.split('\n').map((l, i) => ({ text: l, line: i + 1 }));
                            let currentIndex = 0;

                            const getIndent = (text: string) => { const match = text.match(/^(\s*)/); return match ? match[1].length : 0; };

                            const parseBlock = (minIndent: number): ASTNode[] => {
                                const nodes: ASTNode[] = [];
                                while (currentIndex < lines.length) {
                                    const { text, line } = lines[currentIndex];
                                    const trimmed = text.trim();
                                    if (!trimmed || trimmed.startsWith('#')) { currentIndex++; continue; }
                                    const indent = getIndent(text);
                                    if (indent < minIndent) break;

                                    const defMatch = trimmed.match(/^def\s+(\w+)\(\):/);
                                    if (defMatch) { currentIndex++; const name = defMatch[1]; const body = parseBlock(indent + 1); nodes.push({ type: 'FUNCTION_DEF', name, body, line } as FunctionDefNode); continue; }

                                    const ifMatch = trimmed.match(/^if\s+(.+):/);
                                    if (ifMatch) {
                                        currentIndex++; const condition = ifMatch[1].trim(); const thenBody = parseBlock(indent + 1);
                                        let elseBody: ASTNode[] | undefined;
                                        // support elif chain
                                        while (currentIndex < lines.length) {
                                            const nextLine = lines[currentIndex]; const nextTrimmed = nextLine.text.trim(); const nextIndent = getIndent(nextLine.text);
                                            if (nextIndent === indent && /^elif\s+(.+):/.test(nextTrimmed)) {
                                                const elifCondition = nextTrimmed.match(/^elif\s+(.+):/)![1].trim(); currentIndex++; const elifBody = parseBlock(indent + 1);
                                                const elifNode: IfNode = { type: 'IF', condition: elifCondition, thenBody: elifBody, line: nextLine.line } as IfNode;
                                                if (!elseBody) elseBody = []; elseBody.push(elifNode); continue;
                                            }
                                            break;
                                        }
                                        if (currentIndex < lines.length) {
                                            const nextLine = lines[currentIndex]; const nextTrimmed = nextLine.text.trim();
                                            if (getIndent(nextLine.text) === indent && nextTrimmed.startsWith('else:')) { currentIndex++; const elseBlock = parseBlock(indent + 1); if (!elseBody) elseBody = elseBlock; else elseBody.push(...elseBlock); }
                                        }
                                        nodes.push({ type: 'IF', condition, thenBody, elseBody, line } as IfNode); continue;
                                    }

                                    const loopMatch = trimmed.match(/^for\s+i\s+in\s+range\((\d+)\):?/);
                                    if (loopMatch) { currentIndex++; const count = parseInt(loopMatch[1], 10); const body = parseBlock(indent + 1); nodes.push({ type: 'LOOP', count, body, line } as LoopNode); continue; }

                                    const commandMatch = trimmed.match(/^robo\.(\w+)\((.*)\)/);
                                    if (commandMatch) {
                                        const cmdName = commandMatch[1]; const argsStr = commandMatch[2]; const args = argsStr ? argsStr.split(',').map(a => a.trim()) : [];
                                        let commandType: CommandType | undefined;
                                        switch (cmdName) {
                                            case 'mover': commandType = 'MOVE'; break;
                                            case 'virar_esquerda': commandType = 'ROTATE_LEFT'; break;
                                            case 'virar_direita': commandType = 'ROTATE_RIGHT'; break;
                                            case 'coletar': commandType = 'GRAB'; break;
                                            case 'soltar': commandType = 'DROP'; break;
                                            case 'frente_bloqueada': break;
                                            case 'tem_item': break;
                                            case 'direita_livre': break;
                                            case 'direita_bloqueada': break;
                                        }
                                        if (commandType) { nodes.push({ type: 'COMMAND', command: commandType, args, line } as CommandNode); currentIndex++; continue; }
                                    }

                                    const callMatch = trimmed.match(/^(\w+)\(\)/);
                                    if (callMatch) { nodes.push({ type: 'CALL', name: callMatch[1], line } as CallNode); currentIndex++; }
                                    else { currentIndex++; }
                                }
                                return nodes;
                            };

                            return parseBlock(0);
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
                                            const ifNode = node as IfNode; let conditionMet = false;
                                            if (ifNode.condition.includes('robo.frente_bloqueada()')) { conditionMet = Robot.isPathBlocked(currentGrid, currentRobot); }
                                            else if (ifNode.condition.includes('robo.tem_item()')) { conditionMet = Robot.hasItem(currentGrid, currentRobot); }
                                            else if (ifNode.condition.includes('robo.direita_livre()')) { conditionMet = !Robot.isRightBlocked(currentGrid, currentRobot); }
                                            else if (ifNode.condition.includes('robo.direita_bloqueada()')) { conditionMet = Robot.isRightBlocked(currentGrid, currentRobot); }
                                            if (conditionMet) { evaluate(ifNode.thenBody); } else if (ifNode.elseBody) { evaluate(ifNode.elseBody); }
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
                                break;
                        }

                        // Enemy Logic (Turn-based: Enemies move after robot)
                        let nextEnemies = currentEnemies.map((enemy: any) => {
                            // Simple patrol logic
                            if (
                                enemy.type === 'patrol' &&
                                enemy.path &&
                                enemy.path.length > 0
                            ) {
                                const nextIndex =
                                    (enemy.currentPathIndex + 1) %
                                    enemy.path.length;
                                const nextPos = enemy.path[nextIndex];
                                return {
                                    ...enemy,
                                    x: nextPos.x,
                                    y: nextPos.y,
                                    currentPathIndex: nextIndex,
                                };
                            }
                            return enemy;
                        });

                        // Check Collisions
                        const collision = nextEnemies.some(
                            (e: any) =>
                                e.x === nextRobot.x && e.y === nextRobot.y
                        );
                        if (collision) {
                            throw new Error(
                                'O robô foi capturado por um inimigo!'
                            );
                        }

                        currentRobot = nextRobot;
                        if (gridChanged) currentGrid = nextGrid;
                        currentEnemies = nextEnemies;

                        frames.push({
                            grid: currentGrid,
                            robot: currentRobot,
                            enemies: currentEnemies,
                            currentLine: cmdNode.line,
                        });
                    } else if (node.type === 'LOOP') {
                        const loopNode = node as LoopNode;
                        for (let i = 0; i < loopNode.count; i++) {
                            evaluate(loopNode.body);
                        }
                    } else if (node.type === 'IF') {
                        const ifNode = node as IfNode;
                        let conditionMet = false;

                        if (
                            ifNode.condition.includes('robo.frente_bloqueada()')
                        ) {
                            conditionMet = Robot.isPathBlocked(
                                currentGrid,
                                currentRobot
                            );
                        } else if (
                            ifNode.condition.includes('robo.tem_item()')
                        ) {
                            conditionMet = Robot.hasItem(
                                currentGrid,
                                currentRobot
                            );
                        } else if (
                            ifNode.condition.includes('robo.direita_livre()')
                        ) {
                            // direita_livre é verdadeiro quando a direita NÃO está bloqueada
                            conditionMet = !Robot.isRightBlocked(
                                currentGrid,
                                currentRobot
                            );
                        } else if (
                            ifNode.condition.includes(
                                'robo.direita_bloqueada()'
                            )
                        ) {
                            conditionMet = Robot.isRightBlocked(
                                currentGrid,
                                currentRobot
                            );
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
