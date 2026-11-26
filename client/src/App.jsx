import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import Backdrop3D from './components/Backdrop3D.jsx';
import BrandMark from './components/BrandMark.jsx';
import HealthBadge from './components/HealthBadge.jsx';
import Icon from './components/Icon.jsx';
import { useHealth } from './hooks/useHealth.js';
import { useTheme } from './hooks/useTheme.js';

const DESTINATIONS = [
  { to: '/', label: 'Accueil', icon: 'dashboard', end: true },
  { to: '/equipements', label: 'Équipements', icon: 'laptop', end: false },
];

function CurrentSection() {
  const { pathname } = useLocation();
  return pathname.startsWith('/equipements') ? 'Inventaire' : 'Tableau de bord';
}

export default function App() {
  const { theme, toggleTheme } = useTheme();
  const health = useHealth();
  const section = CurrentSection();

  return (
    <div className="app-shell">
      <Backdrop3D theme={theme} />

      <a className="skip-link" href="#main-content">
        Aller au contenu principal
      </a>

      <aside className="nav-rail" aria-label="Navigation principale">
        <Link to="/" className="nav-rail__brand" aria-label="Maison Parc, accueil">
          <BrandMark size={44} />
        </Link>
        <nav className="nav-rail__items">
          {DESTINATIONS.map((destination) => (
            <NavLink
              key={destination.to}
              to={destination.to}
              end={destination.end}
              className="nav-rail__item"
            >
              <span className="nav-rail__icon">
                <Icon name={destination.icon} size={21} />
              </span>
              {destination.label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="app-main">
        <header className="app-bar">
          <div className="app-bar__lead">
            <Link to="/" className="app-bar__brand">
              <BrandMark size={34} />
              <span className="app-bar__brand-name">Maison Parc</span>
            </Link>
            <div className="app-bar__context">
              <span className="app-bar__context-label">{section}</span>
            </div>
          </div>
          <div className="app-bar__trail">
            <HealthBadge status={health} />
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? 'Activer le thème clair' : 'Activer le thème sombre'
              }
              title={theme === 'dark' ? 'Thème clair' : 'Thème sombre'}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} size={20} />
            </button>
          </div>
        </header>

        <main className="app-content skip-to-content" id="main-content" tabIndex="-1">
          <Outlet />
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Navigation principale">
        {DESTINATIONS.map((destination) => (
          <NavLink
            key={destination.to}
            to={destination.to}
            end={destination.end}
            className="bottom-nav__item"
          >
            <span className="bottom-nav__icon">
              <Icon name={destination.icon} size={21} />
            </span>
            {destination.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
