import { TokenType, type Token } from './Tokenizer';

// AST Node Types (reusing from Interpreter.ts)
export interface BaseNode { line: number; }

export interface CommandNode extends BaseNode {
    type: 'COMMAND';
    command: 'MOVE' | 'ROTATE_LEFT' | 'ROTATE_RIGHT' | 'GRAB' | 'DROP';
    args?: string[];
}

export interface LoopNode extends BaseNode {
    type: 'LOOP';
    count: number;
    body: ASTNode[];
}

export interface FunctionDefNode extends BaseNode {
    type: 'FUNCTION_DEF';
    name: string;
    body: ASTNode[];
}

export interface CallNode extends BaseNode {
    type: 'CALL';
    name: string;
}

export interface ConditionInfo {
    sensor: 'frente_bloqueada' | 'tem_item' | 'direita_livre' | 'direita_bloqueada';
    negated: boolean;
}

export interface IfNode extends BaseNode {
    type: 'IF';
    condition: ConditionInfo;
    thenBody: ASTNode[];
    elseBody?: ASTNode[];
}

export type ASTNode = CommandNode | LoopNode | IfNode | FunctionDefNode | CallNode;
export type Program = ASTNode[];

export class Parser {
    private tokens: Token[];
    private current: number = 0;

    constructor(tokens: Token[]) {
        this.tokens = tokens;
    }

    parse(): Program {
        const statements: ASTNode[] = [];

        while (!this.isAtEnd()) {
            if (this.match(TokenType.NEWLINE)) {
                continue; // Skip empty lines
            }
            const stmt = this.parseStatement();
            if (stmt) statements.push(stmt);
        }

        return statements;
    }

    private parseStatement(): ASTNode | null {
        // Function definition
        if (this.match(TokenType.DEF)) {
            return this.parseFunctionDef();
        }

        // If statement
        if (this.match(TokenType.IF)) {
            return this.parseIf();
        }

        // For loop
        if (this.match(TokenType.FOR)) {
            return this.parseFor();
        }

        // Function call or command
        if (this.check(TokenType.IDENTIFIER)) {
            return this.parseCallOrCommand();
        }

        return null;
    }

    private parseFunctionDef(): FunctionDefNode {
        const line = this.previous().line;
        const name = this.consume(TokenType.IDENTIFIER, 'Expected function name').value;
        this.consume(TokenType.LPAREN, 'Expected "(" after function name');
        this.consume(TokenType.RPAREN, 'Expected ")" after parameters');
        this.consume(TokenType.COLON, 'Expected ":" after function signature');
        this.consumeNewlines();

        this.consume(TokenType.INDENT, 'Expected indented block');
        const body = this.parseBlock();

        return { type: 'FUNCTION_DEF', name, body, line };
    }

    private parseIf(): IfNode {
        const line = this.previous().line;
        const condition = this.parseCondition();

        this.consume(TokenType.COLON, 'Expected ":" after condition');
        this.consumeNewlines();
        this.consume(TokenType.INDENT, 'Expected indented block');
        const thenBody = this.parseBlock();

        let elseBody: ASTNode[] | undefined;

        // Handle elif chain
        while (this.match(TokenType.ELIF)) {
            const elifLine = this.previous().line;
            const elifCondition = this.parseCondition();
            this.consume(TokenType.COLON, 'Expected ":" after elif condition');
            this.consumeNewlines();
            this.consume(TokenType.INDENT, 'Expected indented block');
            const elifThenBody = this.parseBlock();

            // Convert elif to nested if in else block
            const elifNode: IfNode = {
                type: 'IF',
                condition: elifCondition,
                thenBody: elifThenBody,
                line: elifLine
            };

            if (!elseBody) elseBody = [];
            elseBody.push(elifNode);
        }

        // Handle else
        if (this.match(TokenType.ELSE)) {
            this.consume(TokenType.COLON, 'Expected ":" after else');
            this.consumeNewlines();
            this.consume(TokenType.INDENT, 'Expected indented block');
            const elseBlock = this.parseBlock();

            if (!elseBody) {
                elseBody = elseBlock;
            } else {
                elseBody.push(...elseBlock);
            }
        }

        return { type: 'IF', condition, thenBody, elseBody, line };
    }

    private parseCondition(): ConditionInfo {
        let negated = false;

        // Check for 'not'
        if (this.match(TokenType.NOT)) {
            negated = true;
        }

        // Expect robo.sensor()
        this.consume(TokenType.IDENTIFIER, 'Expected "robo"');
        if (this.previous().value !== 'robo') {
            throw new Error(`Expected "robo", got "${this.previous().value}"`);
        }

        this.consume(TokenType.DOT, 'Expected "."');

        const sensorToken = this.consume(TokenType.IDENTIFIER, 'Expected sensor name');
        const sensorName = sensorToken.value;

        this.consume(TokenType.LPAREN, 'Expected "("');
        this.consume(TokenType.RPAREN, 'Expected ")"');

        // Map sensor name to type
        let sensor: ConditionInfo['sensor'];
        switch (sensorName) {
            case 'frente_bloqueada':
                sensor = 'frente_bloqueada';
                break;
            case 'tem_item':
                sensor = 'tem_item';
                break;
            case 'direita_livre':
                sensor = 'direita_livre';
                break;
            case 'direita_bloqueada':
                sensor = 'direita_bloqueada';
                break;
            default:
                throw new Error(`Unknown sensor: ${sensorName}`);
        }

        return { sensor, negated };
    }

    private parseFor(): LoopNode {
        const line = this.previous().line;

        // for i in range(n):
        this.consume(TokenType.IDENTIFIER, 'Expected loop variable');
        this.consume(TokenType.IN, 'Expected "in"');
        this.consume(TokenType.RANGE, 'Expected "range"');
        this.consume(TokenType.LPAREN, 'Expected "("');

        const countToken = this.consume(TokenType.NUMBER, 'Expected loop count');
        const count = parseInt(countToken.value, 10);

        this.consume(TokenType.RPAREN, 'Expected ")"');
        this.consume(TokenType.COLON, 'Expected ":"');
        this.consumeNewlines();
        this.consume(TokenType.INDENT, 'Expected indented block');

        const body = this.parseBlock();

        return { type: 'LOOP', count, body, line };
    }

    private parseCallOrCommand(): ASTNode {
        const line = this.peek().line;
        const name = this.advance().value;

        // Check if it's a robo command
        if (name === 'robo' && this.match(TokenType.DOT)) {
            const commandName = this.consume(TokenType.IDENTIFIER, 'Expected command name').value;
            this.consume(TokenType.LPAREN, 'Expected "("');

            // Parse arguments
            const args: string[] = [];
            if (!this.check(TokenType.RPAREN)) {
                do {
                    const arg = this.consume(TokenType.NUMBER, 'Expected argument');
                    args.push(arg.value);
                } while (this.match(TokenType.COMMA));
            }

            this.consume(TokenType.RPAREN, 'Expected ")"');

            // Map command name to type
            let command: CommandNode['command'];
            switch (commandName) {
                case 'mover':
                    command = 'MOVE';
                    break;
                case 'virar_esquerda':
                    command = 'ROTATE_LEFT';
                    break;
                case 'virar_direita':
                    command = 'ROTATE_RIGHT';
                    break;
                case 'coletar':
                    command = 'GRAB';
                    break;
                case 'soltar':
                    command = 'DROP';
                    break;
                default:
                    throw new Error(`Unknown command: ${commandName}`);
            }

            this.consumeNewlines();
            return { type: 'COMMAND', command, args, line };
        }

        // Otherwise it's a function call
        this.consume(TokenType.LPAREN, 'Expected "("');
        this.consume(TokenType.RPAREN, 'Expected ")"');
        this.consumeNewlines();

        return { type: 'CALL', name, line };
    }

    private parseBlock(): ASTNode[] {
        const statements: ASTNode[] = [];

        while (!this.check(TokenType.DEDENT) && !this.isAtEnd()) {
            if (this.match(TokenType.NEWLINE)) {
                continue;
            }
            const stmt = this.parseStatement();
            if (stmt) statements.push(stmt);
        }

        this.consume(TokenType.DEDENT, 'Expected dedent');
        return statements;
    }

    // Helper methods
    private match(...types: TokenType[]): boolean {
        for (const type of types) {
            if (this.check(type)) {
                this.advance();
                return true;
            }
        }
        return false;
    }

    private check(type: TokenType): boolean {
        if (this.isAtEnd()) return false;
        return this.peek().type === type;
    }

    private advance(): Token {
        if (!this.isAtEnd()) this.current++;
        return this.previous();
    }

    private consume(type: TokenType, message: string): Token {
        if (this.check(type)) return this.advance();

        const token = this.peek();
        throw new Error(`${message} at line ${token.line}, column ${token.column}`);
    }

    private consumeNewlines(): void {
        while (this.match(TokenType.NEWLINE)) {
            // Skip newlines
        }
    }

    private isAtEnd(): boolean {
        return this.peek().type === TokenType.EOF;
    }

    private peek(): Token {
        return this.tokens[this.current];
    }

    private previous(): Token {
        return this.tokens[this.current - 1];
    }
}
