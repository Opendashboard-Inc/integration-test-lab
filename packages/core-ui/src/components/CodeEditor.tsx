import React from 'react';
import CodeMirror from '@uiw/react-codemirror';
import {javascript} from '@codemirror/lang-javascript';
// import {} from "@codemirror/theme-one-light"
// import { oneDark } from '@codemirror/theme-one-dark'; // use a bright theme if you prefer

interface Props {
    value: string;
    onChange: (value: string) => void;
}

const CodeEditor: React.FC<Props> = ({value, onChange}) => {
    return (
        <div style={{border: '1px solid #ddd', borderRadius: 4}}>
            <CodeMirror
                value={value}
                height="auto"
                minHeight="100px"
                extensions={[javascript()]}
                // theme={oneDark}
                indentWithTab
                onChange={(val) => onChange(val)}
                basicSetup={{lineNumbers: true,
                    // highlightActiveLineGutter: true, foldGutter: true, dropCursor: true,
                    // indentOnInput: true, bracketMatching: true, closeBrackets: true, autocompletion: true, rectangularSelection: true,
                    // crosshairCursor: true, highlightActiveLine: true, highlightSelectionMatches: true
                }}
            />
        </div>
    );
};

export default CodeEditor;
