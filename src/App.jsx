import { useState, useCallback } from 'react';
import { Editor } from './components/Editor.jsx';
import { ResultsPanel } from './components/ResultsPanel.jsx';
import { analyze } from './analysis/analyzer.js';
import './App.css';

const DEFAULT_CODE = `function Example() {
  return (
    <div>
      <img src="photo.jpg" />
      <button></button>
      <div onClick={() => doSomething()}>Click me</div>
      <a href="/page"></a>
      <input type="text" />
    </div>
  );
}`;

export default function App() {
  const [code, setCode] = useState(DEFAULT_CODE);
  const [issues, setIssues] = useState([]);
  const [parseError, setParseError] = useState(null);
  const [hasAnalyzed, setHasAnalyzed] = useState(false);

  const handleAnalyze = useCallback(() => {
    const result = analyze(code);
    setIssues(result.issues);
    setParseError(result.parseError);
    setHasAnalyzed(true);
  }, [code]);

  return (
    <div className="app">
      <Editor code={code} onChange={setCode} onAnalyze={handleAnalyze} />
      <ResultsPanel
        hasAnalyzed={hasAnalyzed}
        parseError={parseError}
        issues={issues}
      />
    </div>
  );
}
