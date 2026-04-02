import CodeMirror from '@uiw/react-codemirror';
import { javascript } from '@codemirror/lang-javascript';
import './Editor.css';

// Module-level constant — avoids re-mounting on every render
const extensions = [javascript({ jsx: true })];

export function Editor({ code, onChange, onAnalyze }) {
  return (
    <section className="editor-pane" aria-label="Code editor">
      <header className="editor-pane__header">
        <h1 className="editor-pane__title">Accessibility Auditor</h1>
        <p className="editor-pane__subtitle">
          Paste a React component and detect WCAG 2.2 issues via static AST analysis.
        </p>
      </header>

      <div className="editor-pane__editor-wrapper">
        <CodeMirror
          value={code}
          height="100%"
          extensions={extensions}
          onChange={onChange}
          theme="light"
          aria-label="JSX code editor"
        />
      </div>

      <div className="editor-pane__footer">
        <button
          className="editor-pane__analyze-btn"
          onClick={onAnalyze}
          type="button"
        >
          Analyze
        </button>
      </div>
    </section>
  );
}
