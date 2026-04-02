import './SeverityBadge.css';

export function SeverityBadge({ severity }) {
  return (
    <span className={`severity-badge severity-badge--${severity}`}>
      {severity}
    </span>
  );
}
