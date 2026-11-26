import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import EquipmentFormDialog from '../components/EquipmentFormDialog.jsx';
import Icon from '../components/Icon.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useToast } from '../components/ToastProvider.jsx';
import { useStats } from '../hooks/useEquipments.js';
import { CATEGORY_ICONS } from '../lib/constants.js';
import { formatDate, formatNumber, formatPrice } from '../lib/format.js';

const STATUS_COLORS = {
  'En service': 'var(--color-status-service)',
  'En maintenance': 'var(--color-status-maintenance)',
  'En panne': 'var(--color-status-down)',
  Retiré: 'var(--color-status-retired)',
};

const STATUS_TONES = {
  'En service': 'tone-service',
  'En maintenance': 'tone-maintenance',
  'En panne': 'tone-down',
  Retiré: 'tone-retired',
};

function DashboardSkeleton() {
  return (
    <div className="dashboard" aria-busy="true" aria-label="Chargement du tableau de bord">
      <div className="skeleton" style={{ height: '7rem', borderRadius: '1.75rem' }} />
      <div className="kpi-row">
        {[0, 1, 2, 3].map((index) => (
          <div className="kpi" key={index}>
            <div className="skeleton" style={{ height: '0.8rem', width: '45%' }} />
            <div className="skeleton" style={{ height: '2rem', width: '60%' }} />
            <div className="skeleton" style={{ height: '0.7rem', width: '70%' }} />
          </div>
        ))}
      </div>
      <div className="dash-columns">
        {[0, 1].map((column) => (
          <div className="surface-card section-card dashboard__skeleton" key={column}>
            <div className="skeleton" style={{ height: '1rem', width: '40%' }} />
            {[0, 1, 2, 3, 4].map((row) => (
              <div className="skeleton" key={row} style={{ height: '2.2rem' }} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { notify } = useToast();
  const [refreshKey, setRefreshKey] = useState(0);
  const { data, loading, error, reload } = useStats(refreshKey);
  const [formOpen, setFormOpen] = useState(false);

  const derived = useMemo(() => {
    if (!data) return null;

    const alertStatuses = ['En panne', 'En maintenance'];
    const attentionCount = data.byStatus
      .filter((row) => alertStatuses.includes(row.status))
      .reduce((sum, row) => sum + row.count, 0);
    const availability = data.total ? Math.round((data.healthy / data.total) * 100) : 0;
    const maxCategory = Math.max(1, ...data.byCategory.map((row) => row.count));

    let cursor = 0;
    const stops = data.byStatus
      .filter((row) => row.count > 0)
      .map((row) => {
        const start = cursor;
        const span = data.total ? (row.count / data.total) * 100 : 0;
        cursor += span;
        return `${STATUS_COLORS[row.status]} ${start.toFixed(2)}% ${cursor.toFixed(2)}%`;
      });
    const donutStops = stops.length
      ? `${stops.join(', ')}, var(--color-surface-highest) ${cursor.toFixed(2)}% 100%`
      : 'var(--color-surface-highest) 0% 100%';

    return {
      attentionCount,
      availability,
      maxCategory,
      donutStops,
      activeCategories: data.byCategory.filter((row) => row.count > 0).length,
    };
  }, [data]);

  const handleSaved = (saved) => {
    setFormOpen(false);
    setRefreshKey((key) => key + 1);
    notify(`« ${saved.name} » a été ajouté au parc.`);
  };

  if (loading && !data) return <DashboardSkeleton />;

  if (error && !data) {
    return (
      <div className="dashboard">
        <div className="inline-error" role="alert">
          <Icon name="alertCircle" size={22} />
          <div className="inline-error__content">
            <p className="inline-error__title">Le tableau de bord est indisponible</p>
            <p>{error.message}</p>
            <button type="button" className="btn btn--outlined btn--sm" onClick={reload} style={{ marginTop: '0.75rem' }}>
              <Icon name="refresh" size={16} />
              Réessayer
            </button>
          </div>
        </div>
      </div>
    );
  }

  const stats = data;
  if (!stats || !derived) return null;

  return (
    <>
      <div className="dashboard">
        <header className="page-header">
          <div>
            <p className="eyebrow">Tableau de bord</p>
            <h1 className="page-title">Votre parc, en un coup d’œil</h1>
            <p className="page-subtitle">
              L’état, la valeur et les alertes de votre matériel informatique, réunis sur une seule
              page.
            </p>
          </div>
          <div className="page-header__actions">
            <Link to="/equipements" className="btn btn--outlined">
              Voir l’inventaire
              <Icon name="arrowRight" size={17} />
            </Link>
            <button
              type="button"
              className="btn btn--filled"
              onClick={() => setFormOpen(true)}
              aria-label="Ajouter un équipement"
            >
              <Icon name="plus" size={17} strokeWidth={2} />
              Ajouter<span className="btn__label-extra"> un équipement</span>
            </button>
          </div>
        </header>

        <div className="kpi-row">
          <article className="kpi">
            <div className="kpi__top">
              <span className="kpi__label">Équipements suivis</span>
              <span className="kpi__icon kpi__icon--primary">
                <Icon name="database" size={18} />
              </span>
            </div>
            <p className="kpi__value">{formatNumber(stats.total)}</p>
            <p className="kpi__foot">
              Répartis sur <strong>{derived.activeCategories} catégories</strong>
            </p>
          </article>

          <article className="kpi">
            <div className="kpi__top">
              <span className="kpi__label">En service</span>
              <span className="kpi__icon kpi__icon--success">
                <Icon name="checkCircle" size={18} />
              </span>
            </div>
            <p className="kpi__value">{formatNumber(stats.healthy)}</p>
            <p className="kpi__foot">
              <strong>{derived.availability}%</strong> du parc disponible
            </p>
          </article>

          <article className="kpi">
            <div className="kpi__top">
              <span className="kpi__label">À surveiller</span>
              <span className={`kpi__icon ${derived.attentionCount > 0 ? 'kpi__icon--warning' : 'kpi__icon--success'}`}>
                <Icon name={derived.attentionCount > 0 ? 'alertTriangle' : 'checkCircle'} size={18} />
              </span>
            </div>
            <p className="kpi__value">{formatNumber(derived.attentionCount)}</p>
            <p className="kpi__foot">
              {derived.attentionCount > 0 ? 'Pannes et maintenance' : 'Tout est opérationnel'}
            </p>
          </article>

          <article className="kpi">
            <div className="kpi__top">
              <span className="kpi__label">Valeur du parc</span>
              <span className="kpi__icon">
                <Icon name="wallet" size={18} />
              </span>
            </div>
            <p className="kpi__value">{formatPrice(stats.totalValue)}</p>
            <p className="kpi__foot">Valeur d’acquisition cumulée</p>
          </article>
        </div>

        {error ? (
          <div className="inline-error" role="alert">
            <Icon name="alertCircle" size={20} />
            <div className="inline-error__content">
              <p className="inline-error__title">Synchronisation interrompue</p>
              <p>{error.message}</p>
            </div>
            <button type="button" className="btn btn--text btn--sm" onClick={reload}>
              Réessayer
            </button>
          </div>
        ) : null}

        <div className="dash-columns">
          <div className="dash-column">
            <section className="surface-card section-card" aria-labelledby="categories-title">
              <div className="card-head">
                <div>
                  <h2 className="card-head__title" id="categories-title">
                    Répartition par catégorie
                  </h2>
                  <p className="card-head__sub">Volume d’équipements et valeur par famille</p>
                </div>
                <Link to="/equipements" className="text-link">
                  Tout voir
                  <Icon name="arrowUpRight" size={15} strokeWidth={2} />
                </Link>
              </div>

              <div className="cat-list">
                {stats.byCategory.map((row) => (
                  <div className="cat-row" key={row.category}>
                    <span className="cell-icon">
                      <Icon name={CATEGORY_ICONS[row.category] ?? 'box'} size={18} />
                    </span>
                    <div className="cat-row__body">
                      <div className="cat-row__head">
                        <span className="cat-row__name">{row.category}</span>
                        <span className="cat-row__value">{formatPrice(row.value)}</span>
                      </div>
                      <div className="meter" aria-hidden="true">
                        <div
                          className="meter__fill"
                          style={{ width: `${Math.max(3, (row.count / derived.maxCategory) * 100)}%` }}
                        />
                      </div>
                    </div>
                    <span className="cat-row__count" aria-label={`${row.count} équipements`}>
                      {row.count}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="surface-card section-card" aria-labelledby="recent-title">
              <div className="card-head">
                <div>
                  <h2 className="card-head__title" id="recent-title">
                    Ajouts récents
                  </h2>
                  <p className="card-head__sub">Les dernières fiches intégrées au parc</p>
                </div>
              </div>

              {stats.recent.length === 0 ? (
                <div className="attention-empty">
                  <Icon name="inbox" size={18} />
                  <span>Aucun équipement enregistré pour le moment.</span>
                </div>
              ) : (
                <div className="recent-list">
                  {stats.recent.map((item) => (
                    <Link className="recent-row" key={item.id} to={`/equipements?focus=${item.id}`}>
                      <span className="cell-icon">
                        <Icon name={CATEGORY_ICONS[item.category] ?? 'box'} size={18} />
                      </span>
                      <span style={{ minWidth: 0 }}>
                        <span className="recent-row__name">{item.name}</span>
                        <span className="recent-row__meta">
                          {item.inventoryCode} · {item.location}
                        </span>
                      </span>
                      <span className="recent-row__side">
                        <StatusBadge status={item.status} showIcon={false} />
                        <span className="recent-row__date">{formatDate(item.createdAt)}</span>
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </section>
          </div>

          <div className="dash-column">
            <section className="surface-card section-card" aria-labelledby="status-title">
              <div className="card-head">
                <div>
                  <h2 className="card-head__title" id="status-title">
                    État du parc
                  </h2>
                  <p className="card-head__sub">Répartition par état opérationnel</p>
                </div>
              </div>

              <div className="status-overview">
                <div
                  className="donut"
                  style={{ '--donut-stops': derived.donutStops }}
                  role="img"
                  aria-label={stats.byStatus
                    .map((row) => `${row.status} : ${row.count}`)
                    .join(', ')}
                >
                  <span className="donut__center">
                    <span className="donut__value">{stats.total}</span>
                    <span className="donut__label">Total</span>
                  </span>
                </div>

                <ul className="legend" role="list">
                  {stats.byStatus.map((row) => (
                    <li className={`legend__row ${STATUS_TONES[row.status]}`} key={row.status}>
                      <span className="legend__swatch" aria-hidden="true" />
                      <span className="legend__label">{row.status}</span>
                      <span className="legend__value">{row.count}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section className="surface-card section-card" aria-labelledby="attention-title">
              <div className="card-head">
                <div>
                  <h2 className="card-head__title" id="attention-title">
                    À traiter
                  </h2>
                  <p className="card-head__sub">Pannes et maintenances en cours</p>
                </div>
                {derived.attentionCount > 0 ? (
                  <span className="count-badge">{derived.attentionCount}</span>
                ) : null}
              </div>

              {stats.attention.length === 0 ? (
                <div className="attention-empty">
                  <Icon name="checkCircle" size={20} strokeWidth={2} />
                  <span>Aucun équipement en alerte. Le parc est sain.</span>
                </div>
              ) : (
                <>
                  <div className="attention-list">
                    {stats.attention.map((item) => (
                      <Link className="attention-item" key={item.id} to={`/equipements?focus=${item.id}`}>
                        <span className="cell-icon">
                          <Icon name={CATEGORY_ICONS[item.category] ?? 'box'} size={18} />
                        </span>
                        <span className="attention-item__body">
                          <span className="attention-item__name">{item.name}</span>
                          <span className="attention-item__meta">{item.location}</span>
                        </span>
                        <StatusBadge status={item.status} showIcon={false} />
                        <Icon name="chevronRight" size={16} className="attention-item__chevron" />
                      </Link>
                    ))}
                  </div>
                  <Link
                    to="/equipements?status=En%20panne"
                    className="btn btn--outlined btn--sm btn--block"
                    style={{ marginTop: '0.9rem' }}
                  >
                    Voir les équipements en panne
                    <Icon name="arrowRight" size={16} />
                  </Link>
                </>
              )}
            </section>
          </div>
        </div>
      </div>

      <EquipmentFormDialog
        open={formOpen}
        mode="create"
        equipment={null}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
      />
    </>
  );
}
