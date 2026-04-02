import { SummaryBar } from './SummaryBar.jsx';
import { IssueCard } from './IssueCard.jsx';
import './ResultsPanel.css';

export function ResultsPanel({ hasAnalyzed, parseError, issues }) {
  return (
    <section className="results-panel" aria-label="Analysis results">
      <h2 className="results-panel__heading">Results</h2>

      {!hasAnalyzed && (
        <div className="results-panel__idle">
          <p>Paste a React component above and click <strong>Analyze</strong> to check for accessibility issues.</p>
        </div>
      )}

      {hasAnalyzed && parseError && (
        <div className="results-panel__error">
          <p className="results-panel__error-title">Parse error</p>
          <pre className="results-panel__error-pre">{parseError}</pre>
        </div>
      )}

      {hasAnalyzed && !parseError && issues.length === 0 && (
        <div className="results-panel__success">
          <span className="results-panel__success-icon" aria-hidden="true">✓</span>
          <p>No accessibility issues found.</p>
        </div>
      )}

      {hasAnalyzed && !parseError && issues.length > 0 && (
        <>
          <SummaryBar issues={issues} />
          <ul className="results-panel__list" aria-label="Accessibility issues">
            {issues.map((issue, i) => (
              <li key={i} className="results-panel__list-item">
                <IssueCard issue={issue} />
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
