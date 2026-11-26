import { Link } from 'react-router-dom';
import Icon from '../components/Icon.jsx';

export default function NotFound() {
  return (
    <div className="empty-state" style={{ marginTop: '2rem' }}>
      <span className="empty-state__icon">
        <Icon name="search" size={24} />
      </span>
      <p className="eyebrow">Erreur 404</p>
      <h1 className="empty-state__title">Cette page n’existe pas</h1>
      <p className="empty-state__text">
        Le lien que vous avez suivi ne correspond à aucune section de Maison Parc.
      </p>
      <div className="empty-state__actions">
        <Link to="/" className="btn btn--filled">
          <Icon name="dashboard" size={16} />
          Retour au tableau de bord
        </Link>
      </div>
    </div>
  );
}
