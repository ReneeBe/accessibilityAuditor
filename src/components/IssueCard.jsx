import { SeverityBadge } from './SeverityBadge.jsx';
import './IssueCard.css';

export function IssueCard({ issue }) {
  const { rule, severity, wcag, message, line, impact } = issue;

  return (
    <article className={`issue-card issue-card--${severity}`}>
      <header className="issue-card__header">
        <SeverityBadge severity={severity} />
        <code className="issue-card__rule">{rule}</code>
        <span className="issue-card__wcag">WCAG {wcag}</span>
        {line != null && (
          <span className="issue-card__line">Line {line}</span>
        )}
      </header>
      <p className="issue-card__message">{message}</p>
      <p className="issue-card__impact">{impact}</p>
    </article>
  );
}
