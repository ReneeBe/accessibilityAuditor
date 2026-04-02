import './SummaryBar.css';

export function SummaryBar({ issues }) {
  const errors = issues.filter((i) => i.severity === 'error').length;
  const warnings = issues.filter((i) => i.severity === 'warning').length;

  return (
    <div className="summary-bar" role="status" aria-live="polite">
      <span className="summary-bar__count summary-bar__count--error">
        {errors} {errors === 1 ? 'error' : 'errors'}
      </span>
      <span className="summary-bar__sep">·</span>
      <span className="summary-bar__count summary-bar__count--warning">
        {warnings} {warnings === 1 ? 'warning' : 'warnings'}
      </span>
    </div>
  );
}
