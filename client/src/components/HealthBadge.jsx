const COPY = {
  pending: 'Connexion…',
  online: 'API connectée',
  offline: 'API hors ligne',
};

export default function HealthBadge({ status }) {
  return (
    <span
      className={`health-badge ${status === 'offline' ? 'health-badge--offline' : ''} ${
        status === 'pending' ? 'health-badge--pending' : ''
      }`.trim()}
      title={status === 'online' ? 'Backend Express · MongoDB Atlas opérationnels' : undefined}
    >
      <span className="health-badge__dot" aria-hidden="true" />
      <span className="health-badge__label">{COPY[status] ?? COPY.pending}</span>
    </span>
  );
}
