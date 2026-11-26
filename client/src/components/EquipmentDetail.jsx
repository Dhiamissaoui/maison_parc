import { CATEGORY_ICONS } from '../lib/constants.js';
import { formatDate, formatPrice } from '../lib/format.js';
import Icon from './Icon.jsx';
import StatusBadge from './StatusBadge.jsx';

function DetailField({ label, value, full = false }) {
  return (
    <div className={`detail-field ${full ? 'detail-field--full' : ''}`.trim()}>
      <dt className="detail-field__label">{label}</dt>
      <dd className="detail-field__value">{value}</dd>
    </div>
  );
}

export default function EquipmentDetail({ equipment, onEdit, onDelete, onClose }) {
  if (!equipment) return null;

  return (
    <article className="detail-card" aria-labelledby="detail-name">
      <header className="detail-cover">
        <div className="detail-cover__top">
          <span className="detail-cover__icon">
            <Icon name={CATEGORY_ICONS[equipment.category] ?? 'box'} size={24} strokeWidth={1.6} />
          </span>
          {onClose ? (
            <button
              type="button"
              className="icon-btn icon-btn--sm"
              onClick={onClose}
              aria-label="Fermer le détail de l’équipement"
            >
              <Icon name="close" size={18} strokeWidth={2} />
            </button>
          ) : null}
        </div>
        <h2 className="detail-cover__name" id="detail-name">
          {equipment.name}
        </h2>
        <p className="detail-cover__code">
          <Icon name="barcode" size={14} />
          {equipment.inventoryCode}
          {equipment.brand || equipment.model ? (
            <span>
              · {[equipment.brand, equipment.model].filter(Boolean).join(' ')}
            </span>
          ) : null}
        </p>
        <div className="detail-cover__status">
          <StatusBadge status={equipment.status} />
        </div>
      </header>

      <div className="detail-body">
        <dl className="detail-grid">
          <DetailField label="Catégorie" value={equipment.category} />
          <DetailField label="Affecté à" value={equipment.assignedTo || 'Non affecté'} />
          <DetailField label="Numéro de série" value={equipment.serialNumber || '—'} />
          <DetailField label="Valeur" value={formatPrice(equipment.price)} />
          <DetailField label="Localisation" value={equipment.location} full />
          <DetailField label="Acquisition" value={formatDate(equipment.purchaseDate)} />
          <DetailField label="Dernière mise à jour" value={formatDate(equipment.updatedAt)} />
        </dl>

        {equipment.notes ? <p className="detail-notes">{equipment.notes}</p> : null}
      </div>

      <div className="detail-actions">
        <button type="button" className="btn btn--filled btn--sm" onClick={() => onEdit(equipment)}>
          <Icon name="edit" size={16} />
          Modifier
        </button>
        <button
          type="button"
          className="btn btn--text btn--sm btn--danger-text"
          onClick={() => onDelete(equipment)}
        >
          <Icon name="trash" size={16} />
          Supprimer
        </button>
      </div>
    </article>
  );
}
