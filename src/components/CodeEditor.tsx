import React, { useState, useRef } from 'react';

interface CodeEditorProps {
    code: string;
    onChange: (code: string) => void;
    highlightLine?: number;
}

const KEYWORDS = ['def', 'if', 'else:', 'for', 'in', 'range', 'return'];
const COMMANDS = ['robo', 'mover', 'virar_esquerda', 'virar_direita', 'coletar', 'soltar', 'frente_bloqueada', 'tem_item'];

// Better highlighter using regex replace for rendering
const SyntaxHighlighter: React.FC<{ code: string }> = ({ code }) => {
    const lines = code.split('\n');
    return (
        <>
            {lines.map((line, i) => {
                let content = line;
                // Comments
                const commentMatch = line.match(/(#.*)/);
                let comment = '';
                if (commentMatch) {
                    comment = commentMatch[1];
                    content = line.substring(0, commentMatch.index);
                }

                // Highlight parts
                const parts = content.split(/(\b(?:def|if|else|for|in|range|return|robo|mover|virar_esquerda|virar_direita|coletar|soltar|frente_bloqueada|tem_item)\b|\d+|[(),:.])/g);

                return (
                    <div key={i} className="min-h-[24px] whitespace-pre">
                        {parts.map((part, j) => {
                            if (KEYWORDS.includes(part)) return <span key={j} className="text-purple-400 font-bold">{part}</span>;
                            if (COMMANDS.includes(part)) return <span key={j} className="text-blue-400">{part}</span>;
                            if (/^\d+$/.test(part)) return <span key={j} className="text-green-400">{part}</span>;
                            return <span key={j} className="text-gray-100">{part}</span>;
                        })}
                        {comment && <span className="text-gray-500 italic">{comment}</span>}
                    </div>
                );
            })}
        </>
    );
};

export const CodeEditor: React.FC<CodeEditorProps> = ({ code, onChange, highlightLine }) => {
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const preRef = useRef<HTMLPreElement>(null);
    const [showSuggestions, setShowSuggestions] = useState(false);

    const handleScroll = () => {
        if (textareaRef.current && preRef.current) {
            preRef.current.scrollTop = textareaRef.current.scrollTop;
            preRef.current.scrollLeft = textareaRef.current.scrollLeft;
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const val = e.target.value;
        onChange(val);

        // Simple Auto-complete trigger
        const { selectionStart } = e.target;
        const lastWord = val.substring(0, selectionStart).split(/[\s\n]/).pop();

        if (lastWord === 'robo.') {
            // Calculate position (approximate)
            // Ideally use a hidden span to measure, but for now fixed near cursor line?
            // Let's just show it fixed at bottom left of editor or use a simple heuristic
            setShowSuggestions(true);
        } else {
            setShowSuggestions(false);
        }
    };

    const insertSuggestion = (suggestion: string) => {
        if (!textareaRef.current) return;
        const val = code;
        const start = textareaRef.current.selectionStart;
        // Find 'robo.' before cursor
        const lastDot = val.lastIndexOf('robo.', start);
        if (lastDot !== -1) {
            const newVal = val.substring(0, lastDot + 5) + suggestion + '()' + val.substring(start);
            onChange(newVal);
            setShowSuggestions(false);
            // Focus back and move cursor?
        }
    };

    const lines = code.split('\n');

    return (
        <div className="flex h-full font-mono text-sm bg-gray-900 rounded-lg overflow-hidden border border-gray-700 relative">
            {/* Line Numbers */}
            <div className="bg-gray-800 p-4 pt-4 text-right text-gray-500 select-none border-r border-gray-700 z-10 overflow-hidden"
                style={{ width: '3rem', paddingTop: '1rem' }}>
                {lines.map((_, i) => (
                    <div key={i} className={`h-[24px] leading-[24px] ${highlightLine === i + 1 ? 'text-yellow-400 font-bold' : ''}`}>
                        {i + 1}
                    </div>
                ))}
            </div>

            {/* Editor Container */}
            <div className="flex-1 relative overflow-hidden">
                {/* Active Line Highlight Background */}
                {highlightLine !== undefined && (
                    <div
                        className="absolute w-full bg-yellow-500/20 pointer-events-none z-0"
                        style={{
                            top: `${(highlightLine - 1) * 24 + 16}px`, // 1rem padding = 16px
                            height: '24px'
                        }}
                    />
                )}

                {/* Syntax Highlighter Layer */}
                <pre
                    ref={preRef}
                    className="absolute inset-0 p-4 m-0 pointer-events-none font-mono text-sm leading-[24px] overflow-hidden whitespace-pre"
                    aria-hidden="true"
                >
                    <SyntaxHighlighter code={code} />
                </pre>

                {/* Input Layer */}
                <textarea
                    ref={textareaRef}
                    value={code}
                    onChange={handleChange}
                    onScroll={handleScroll}
                    onKeyDown={(e) => {
                        if (e.key === 'Tab') {
                            e.preventDefault();
                            const start = e.currentTarget.selectionStart;
                            const end = e.currentTarget.selectionEnd;
                            const newVal = code.substring(0, start) + '  ' + code.substring(end);
                            onChange(newVal);
                            setTimeout(() => {
                                if (textareaRef.current) textareaRef.current.selectionStart = textareaRef.current.selectionEnd = start + 2;
                            }, 0);
                        }
                        if (e.key === 'Enter') {
                            // Keep existing auto-indent logic if possible, or simplified
                        }
                    }}
                    className="absolute inset-0 w-full h-full p-4 font-mono text-sm leading-[24px] bg-transparent text-transparent caret-white outline-none resize-none whitespace-pre"
                    spellCheck={false}
                    autoCapitalize="off"
                    autoComplete="off"
                />

                {/* Auto-complete Popup */}
                {showSuggestions && (
                    <div className="absolute left-10 top-20 bg-gray-800 border border-gray-600 rounded shadow-xl z-50 p-1">
                        {['mover', 'virar_esquerda', 'virar_direita', 'coletar', 'soltar', 'frente_bloqueada', 'tem_item'].map(cmd => (
                            <div
                                key={cmd}
                                className="px-2 py-1 hover:bg-blue-600 cursor-pointer text-gray-200"
                                onClick={() => insertSuggestion(cmd)}
                            >
                                {cmd}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
