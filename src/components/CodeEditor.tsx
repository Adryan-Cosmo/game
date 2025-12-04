import React from 'react';
import Editor from '@monaco-editor/react';

interface CodeEditorProps {
    code: string;
    onChange: (code: string) => void;
    highlightLine?: number;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({ code, onChange, highlightLine }) => {
    const handleEditorChange = (value: string | undefined) => {
        onChange(value || '');
    };

    return (
        <div className="h-full w-full">
            <Editor
                height="100%"
                defaultLanguage="python"
                value={code}
                onChange={handleEditorChange}
                theme="vs-dark"
                options={{
                    minimap: { enabled: true },
                    fontSize: 14,
                    lineNumbers: 'on',
                    roundedSelection: false,
                    scrollBeyondLastLine: false,
                    readOnly: false,
                    automaticLayout: true,
                    tabSize: 2,
                    insertSpaces: true,
                    wordWrap: 'on',
                    renderLineHighlight: highlightLine ? 'line' : 'none',
                    renderWhitespace: 'selection',
                    scrollbar: {
                        verticalScrollbarSize: 10,
                        horizontalScrollbarSize: 10,
                    },
                    suggestOnTriggerCharacters: true,
                    quickSuggestions: {
                        other: true,
                        comments: false,
                        strings: false
                    },
                    acceptSuggestionOnEnter: 'on',
                    padding: { top: 10, bottom: 10 },
                }}
                onMount={(editor) => {
                    // Highlight active line when executing
                    if (highlightLine !== undefined) {
                        editor.revealLineInCenter(highlightLine);
                        editor.setPosition({ lineNumber: highlightLine, column: 1 });
                    }
                }}
            />
        </div>
    );
};
