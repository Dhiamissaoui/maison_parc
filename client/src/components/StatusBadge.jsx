import { STATUS_ICONS, STATUS_TONE } from '../lib/constants.js';
import Icon from './Icon.jsx';

export default function StatusBadge({ status, showIcon = true, className = '' }) {
  const tone = STATUS_TONE[status] ?? 'retired';

  return (
    <span className={`status status--${tone} ${className}`.trim()}>
      {showIcon ? (
        <Icon name={STATUS_ICONS[status] ?? 'archive'} size={13} strokeWidth={2} />
      ) : (
        <span className="status__dot" aria-hidden="true" />
      )}
      {status}
    </span>
  );
}
