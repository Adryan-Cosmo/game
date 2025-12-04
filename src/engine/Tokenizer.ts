export enum TokenType {
    // Literals and Identifiers
    NUMBER = 'NUMBER',
    IDENTIFIER = 'IDENTIFIER',

    // Keywords
    DEF = 'DEF',
    IF = 'IF',
    ELIF = 'ELIF',
    ELSE = 'ELSE',
    FOR = 'FOR',
    IN = 'IN',
    RANGE = 'RANGE',
    NOT = 'NOT',

    // Operators and Punctuation
    DOT = 'DOT',
    COLON = 'COLON',
    COMMA = 'COMMA',
    LPAREN = 'LPAREN',
    RPAREN = 'RPAREN',

    // Special
    NEWLINE = 'NEWLINE',
    INDENT = 'INDENT',
    DEDENT = 'DEDENT',
    EOF = 'EOF',
}

export interface Token {
    type: TokenType;
    value: string;
    line: number;
    column: number;
}

export class Tokenizer {
    private source: string;
    private line: number = 1;
    private column: number = 1;
    private indentStack: number[] = [0];

    constructor(source: string) {
        this.source = source;
    }

    tokenize(): Token[] {
        const tokens: Token[] = [];

        // Process line by line for indentation
        const lines = this.source.split('\n');

        for (let lineNum = 0; lineNum < lines.length; lineNum++) {
            const line = lines[lineNum];
            this.line = lineNum + 1;
            this.column = 1;

            // Skip empty lines and comments
            const trimmed = line.trim();
            if (trimmed === '' || trimmed.startsWith('#')) {
                continue;
            }

            // Calculate indentation
            const indent = this.getIndentLevel(line);
            const currentIndent = this.indentStack[this.indentStack.length - 1];

            if (indent > currentIndent) {
                this.indentStack.push(indent);
                tokens.push({ type: TokenType.INDENT, value: '', line: this.line, column: 1 });
            } else if (indent < currentIndent) {
                while (this.indentStack.length > 1 && this.indentStack[this.indentStack.length - 1] > indent) {
                    this.indentStack.pop();
                    tokens.push({ type: TokenType.DEDENT, value: '', line: this.line, column: 1 });
                }
            }

            // Tokenize the line content
            const lineTokens = this.tokenizeLine(line.trim());
            tokens.push(...lineTokens);

            // Add newline token
            if (lineNum < lines.length - 1) {
                tokens.push({ type: TokenType.NEWLINE, value: '\n', line: this.line, column: this.column });
            }
        }

        // Add remaining dedents
        while (this.indentStack.length > 1) {
            this.indentStack.pop();
            tokens.push({ type: TokenType.DEDENT, value: '', line: this.line, column: 1 });
        }

        // Add EOF
        tokens.push({ type: TokenType.EOF, value: '', line: this.line, column: this.column });

        return tokens;
    }

    private getIndentLevel(line: string): number {
        let indent = 0;
        for (const char of line) {
            if (char === ' ') indent++;
            else if (char === '\t') indent += 4; // Treat tab as 4 spaces
            else break;
        }
        return indent;
    }

    private tokenizeLine(line: string): Token[] {
        const tokens: Token[] = [];
        let i = 0;

        while (i < line.length) {
            const char = line[i];

            // Skip whitespace
            if (char === ' ' || char === '\t') {
                i++;
                this.column++;
                continue;
            }

            // Skip comments
            if (char === '#') {
                break;
            }

            // Numbers
            if (this.isDigit(char)) {
                const start = i;
                const startCol = this.column;
                while (i < line.length && this.isDigit(line[i])) {
                    i++;
                    this.column++;
                }
                tokens.push({
                    type: TokenType.NUMBER,
                    value: line.substring(start, i),
                    line: this.line,
                    column: startCol
                });
                continue;
            }

            // Identifiers and Keywords
            if (this.isAlpha(char)) {
                const start = i;
                const startCol = this.column;
                while (i < line.length && (this.isAlpha(line[i]) || this.isDigit(line[i]) || line[i] === '_')) {
                    i++;
                    this.column++;
                }
                const value = line.substring(start, i);
                const type = this.getKeywordType(value);
                tokens.push({
                    type,
                    value,
                    line: this.line,
                    column: startCol
                });
                continue;
            }

            // Single character tokens
            const startCol = this.column;
            switch (char) {
                case '.':
                    tokens.push({ type: TokenType.DOT, value: '.', line: this.line, column: startCol });
                    break;
                case ':':
                    tokens.push({ type: TokenType.COLON, value: ':', line: this.line, column: startCol });
                    break;
                case ',':
                    tokens.push({ type: TokenType.COMMA, value: ',', line: this.line, column: startCol });
                    break;
                case '(':
                    tokens.push({ type: TokenType.LPAREN, value: '(', line: this.line, column: startCol });
                    break;
                case ')':
                    tokens.push({ type: TokenType.RPAREN, value: ')', line: this.line, column: startCol });
                    break;
                default:
                    throw new Error(`Unexpected character '${char}' at line ${this.line}, column ${this.column}`);
            }
            i++;
            this.column++;
        }

        return tokens;
    }

    private isDigit(char: string): boolean {
        return char >= '0' && char <= '9';
    }

    private isAlpha(char: string): boolean {
        return (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z') || char === '_';
    }

    private getKeywordType(value: string): TokenType {
        switch (value) {
            case 'def': return TokenType.DEF;
            case 'if': return TokenType.IF;
            case 'elif': return TokenType.ELIF;
            case 'else': return TokenType.ELSE;
            case 'for': return TokenType.FOR;
            case 'in': return TokenType.IN;
            case 'range': return TokenType.RANGE;
            case 'not': return TokenType.NOT;
            default: return TokenType.IDENTIFIER;
        }
    }
}
