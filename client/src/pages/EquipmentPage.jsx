import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import DeleteConfirmDialog from '../components/DeleteConfirmDialog.jsx';
import DetailDialog from '../components/DetailDialog.jsx';
import Dropdown from '../components/Dropdown.jsx';
import EquipmentDetail from '../components/EquipmentDetail.jsx';
import EquipmentFormDialog from '../components/EquipmentFormDialog.jsx';
import Icon from '../components/Icon.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useToast } from '../components/ToastProvider.jsx';
import { useDebouncedValue } from '../hooks/useDebouncedValue.js';
import { useEquipments } from '../hooks/useEquipments.js';
import { useMediaQuery } from '../hooks/useMediaQuery.js';
import { api } from '../lib/api.js';
import {
  CATEGORIES,
  CATEGORY_ICONS,
  PAGE_SIZE,
  SORT_OPTIONS,
  STATUSES,
} from '../lib/constants.js';
import { formatPrice } from '../lib/format.js';

function readInitialFilters(searchParams) {
  const category = searchParams.get('category');
  const status = searchParams.get('status');
  const sort = searchParams.get('sort');

  return {
    search: searchParams.get('search') ?? '',
    category: CATEGORIES.includes(category) ? category : '',
    status: STATUSES.includes(status) ? status : '',
    sort: SORT_OPTIONS.some((option) => option.value === sort) ? sort : 'recent',
    focus: searchParams.get('focus') ?? '',
  };
}

function buildSearchParams(filters) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.category) params.set('category', filters.category);
  if (filters.status) params.set('status', filters.status);
  if (filters.sort && filters.sort !== 'recent') params.set('sort', filters.sort);
  return params;
}

function ListSkeleton() {
  return (
    <div className="page-loading" aria-busy="true" aria-label="Chargement des équipements">
      {[0, 1, 2, 3, 4, 5].map((row) => (
        <div
          key={row}
          className="skeleton"
          style={{ height: '3.6rem', borderRadius: '0.75rem', margin: '0.4rem 0.75rem' }}
        />
      ))}
    </div>
  );
}

export default function EquipmentPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = useRef(readInitialFilters(searchParams));
  const { notify } = useToast();
  const isWide = useMediaQuery('(min-width: 1180px)');

  const [searchInput, setSearchInput] = useState(initial.current.search);
  const [filters, setFilters] = useState({
    search: initial.current.search,
    category: initial.current.category,
    status: initial.current.status,
    sort: initial.current.sort,
  });
  const [page, setPage] = useState(1);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selected, setSelected] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const debouncedSearch = useDebouncedValue(searchInput, 320);

  useEffect(() => {
    setFilters((current) =>
      current.search === debouncedSearch ? current : { ...current, search: debouncedSearch }
    );
    setPage(1);
  }, [debouncedSearch]);

  useEffect(() => {
    setSearchParams(buildSearchParams(filters), { replace: true });
  }, [filters, setSearchParams]);

  useEffect(() => {
    const focusId = initial.current.focus;
    if (!focusId) return undefined;

    const controller = new AbortController();
    api
      .getEquipment(focusId, controller.signal)
      .then((payload) => setSelected(payload.data))
      .catch((error) => {
        if (error.name === 'AbortError' || error.status === 404) return;
        notify(error.message, { tone: 'error' });
      });

    return () => controller.abort();
  }, [notify]);

  const queryParams = useMemo(
    () => ({ ...filters, page, limit: PAGE_SIZE }),
    [filters, page]
  );
  const { items, meta, loading, error, reload } = useEquipments(queryParams, refreshKey);

  useEffect(() => {
    if (meta && page > meta.totalPages) setPage(meta.totalPages);
  }, [meta, page]);

  const hasFilters = Boolean(filters.search || filters.category || filters.status);

  const resetFilters = () => {
    setSearchInput('');
    setFilters({ search: '', category: '', status: '', sort: 'recent' });
    setPage(1);
  };

  const selectCategory = (category) => {
    setFilters((current) => ({
      ...current,
      category: current.category === category ? '' : category,
    }));
    setPage(1);
  };

  const setStatus = (status) => {
    setFilters((current) => ({ ...current, status }));
    setPage(1);
  };

  const setSort = (sort) => {
    setFilters((current) => ({ ...current, sort }));
    setPage(1);
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openEdit = (equipment) => {
    setEditing(equipment);
    setFormOpen(true);
  };

  const requestDelete = (equipment) => {
    setDeleting(equipment);
  };

  const handleSaved = (saved, mode) => {
    setFormOpen(false);
    setEditing(null);
    setSelected(saved);
    setRefreshKey((key) => key + 1);
    notify(
      mode === 'edit'
        ? `« ${saved.name} » a été mis à jour.`
        : `« ${saved.name} » a été ajouté au parc.`
    );
  };

  const handleDeleted = (equipment) => {
    setDeleting(null);
    setSelected((current) => (current?.id === equipment.id ? null : current));
    setRefreshKey((key) => key + 1);
    notify(`« ${equipment.name} » a été supprimé de l’inventaire.`);
  };

  const rangeStart = meta ? (meta.page - 1) * meta.limit + 1 : 0;
  const rangeEnd = meta ? Math.min(meta.page * meta.limit, meta.total) : 0;

  return (
    <>
      <div className="equipment-page">
        <header className="page-header">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__rule" aria-hidden="true" />
              Inventaire
            </p>
            <h1 className="page-title">Équipements</h1>
            <p className="page-subtitle">
              Recherchez, filtrez et mettez à jour les équipements de votre parc.
            </p>
          </div>
          <div className="page-header__actions">
            <button type="button" className="btn btn--outlined" onClick={reload} disabled={loading}>
              <Icon name="refresh" size={17} />
              Actualiser
            </button>
            <button
              type="button"
              className="btn btn--filled"
              onClick={openCreate}
              aria-label="Ajouter un équipement"
            >
              <Icon name="plus" size={17} strokeWidth={2} />
              Ajouter<span className="btn__label-extra"> un équipement</span>
            </button>
          </div>
        </header>

        <div className="toolbar">
          <div className="toolbar__row">
            <div className="search-bar toolbar__search">
              <Icon name="search" size={19} />
              <label className="visually-hidden" htmlFor="equipment-search">
                Rechercher un équipement
              </label>
              <input
                id="equipment-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Rechercher : nom, code, lieu…"
                autoComplete="off"
              />
              {searchInput ? (
                <button
                  type="button"
                  className="search-bar__clear"
                  onClick={() => setSearchInput('')}
                  aria-label="Effacer la recherche"
                >
                  <Icon name="close" size={16} strokeWidth={2} />
                </button>
              ) : null}
            </div>

            <div className="toolbar__spacer" />

            <Dropdown
              label="Filtrer par état"
              menuLabel="Filtrer par état"
              trigger={
                <>
                  <Icon name="sliders" size={16} />
                  État
                  <span className="filter-btn__value">{filters.status || 'Tous'}</span>
                </>
              }
            >
              {({ close }) => (
                <>
                  <p className="menu__label">État</p>
                  <button
                    type="button"
                    role="menuitemradio"
                    aria-checked={!filters.status}
                    className="menu__item"
                    onClick={() => {
                      setStatus('');
                      close();
                    }}
                  >
                    Tous les états
                  </button>
                  {STATUSES.map((status) => (
                    <button
                      key={status}
                      type="button"
                      role="menuitemradio"
                      aria-checked={filters.status === status}
                      className="menu__item"
                      onClick={() => {
                        setStatus(status);
                        close();
                      }}
                    >
                      {filters.status === status ? <Icon name="check" size={15} strokeWidth={2} /> : null}
                      {status}
                    </button>
                  ))}
                </>
              )}
            </Dropdown>

            <Dropdown
              label="Trier les équipements"
              menuLabel="Trier les équipements"
              trigger={
                <>
                  <Icon name="sort" size={16} />
                  Tri
                </>
              }
            >
              {({ close }) => (
                <>
                  <p className="menu__label">Trier par</p>
                  {SORT_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="menuitemradio"
                      aria-checked={filters.sort === option.value}
                      className="menu__item"
                      onClick={() => {
                        setSort(option.value);
                        close();
                      }}
                    >
                      {filters.sort === option.value ? (
                        <Icon name="check" size={15} strokeWidth={2} />
                      ) : null}
                      {option.label}
                    </button>
                  ))}
                </>
              )}
            </Dropdown>
          </div>

          <div className="chip-scroller" role="group" aria-label="Filtrer par catégorie">
            <button
              type="button"
              className="chip"
              aria-pressed={!filters.category}
              onClick={() => {
                setFilters((current) => ({ ...current, category: '' }));
                setPage(1);
              }}
            >
              {!filters.category ? (
                <span className="chip__check">
                  <Icon name="check" size={14} strokeWidth={2.2} />
                </span>
              ) : null}
              Toutes
            </button>
            {CATEGORIES.map((category) => {
              const active = filters.category === category;
              return (
                <button
                  key={category}
                  type="button"
                  className="chip"
                  aria-pressed={active}
                  onClick={() => selectCategory(category)}
                >
                  {active ? (
                    <span className="chip__check">
                      <Icon name="check" size={14} strokeWidth={2.2} />
                    </span>
                  ) : (
                    <Icon name={CATEGORY_ICONS[category]} size={14} />
                  )}
                  {category}
                </button>
              );
            })}
          </div>

          <div className="filter-summary" aria-live="polite">
            {meta ? (
              <span>
                <strong>{meta.total}</strong> {meta.total > 1 ? 'équipements' : 'équipement'}
                {filters.category ? <> · {filters.category}</> : null}
                {filters.status ? <> · {filters.status}</> : null}
                {filters.search ? <> · « {filters.search} »</> : null}
              </span>
            ) : (
              <span>Chargement de l’inventaire…</span>
            )}
            {hasFilters ? (
              <button type="button" className="btn btn--text btn--sm" onClick={resetFilters}>
                <Icon name="close" size={14} />
                Réinitialiser
              </button>
            ) : null}
          </div>
        </div>

        <div className={`equipment-layout ${selected && isWide ? 'has-detail' : ''}`.trim()}>
          <section className="list-card" aria-labelledby="list-title" aria-busy={loading}>
            <div className="list-card__head">
              <h2 className="list-card__title" id="list-title">
                Liste du parc
                {meta ? <span className="count-badge">{meta.total}</span> : null}
              </h2>
              <span className="list-card__hint">
                Sélectionnez une ligne pour ouvrir la fiche détaillée
              </span>
            </div>

            {loading && meta ? (
              <div className="refresh-bar" aria-hidden="true">
                <div className="refresh-bar__indicator" />
              </div>
            ) : null}

            {loading && !meta ? (
              <ListSkeleton />
            ) : error ? (
              <div style={{ padding: '1rem' }}>
                <div className="inline-error" role="alert">
                  <Icon name="alertCircle" size={20} />
                  <div className="inline-error__content">
                    <p className="inline-error__title">Impossible de charger l’inventaire</p>
                    <p>{error.message}</p>
                    <button
                      type="button"
                      className="btn btn--outlined btn--sm"
                      onClick={reload}
                      style={{ marginTop: '0.6rem' }}
                    >
                      <Icon name="refresh" size={16} />
                      Réessayer
                    </button>
                  </div>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div style={{ padding: '1rem' }}>
                <div className="empty-state">
                  <span className="empty-state__icon">
                    <Icon name={hasFilters ? 'search' : 'inbox'} size={24} />
                  </span>
                  <h3 className="empty-state__title">
                    {hasFilters ? 'Aucun équipement ne correspond' : 'Le parc est encore vide'}
                  </h3>
                  <p className="empty-state__text">
                    {hasFilters
                      ? 'Ajustez la recherche ou les filtres pour retrouver un équipement de l’inventaire.'
                      : 'Ajoutez votre premier équipement pour commencer à suivre le parc informatique.'}
                  </p>
                  <div className="empty-state__actions">
                    {hasFilters ? (
                      <button type="button" className="btn btn--outlined" onClick={resetFilters}>
                        <Icon name="refresh" size={16} />
                        Réinitialiser les filtres
                      </button>
                    ) : null}
                    <button type="button" className="btn btn--filled" onClick={openCreate}>
                      <Icon name="plus" size={16} />
                      Ajouter un équipement
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="table-wrap">
                  <table className="data-table">
                    <caption className="visually-hidden">
                      Équipements du parc informatique, page {meta.page} sur {meta.totalPages}
                    </caption>
                    <thead>
                      <tr>
                        <th scope="col">Équipement</th>
                        <th scope="col">Catégorie</th>
                        <th scope="col">État</th>
                        <th scope="col">Localisation</th>
                        <th scope="col">Valeur</th>
                        <th scope="col" className="data-table__actions">
                          <span className="visually-hidden">Détail</span>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item) => (
                        <tr
                          key={item.id}
                          className={`is-interactive ${selected?.id === item.id ? 'is-selected' : ''}`.trim()}
                          onClick={() => setSelected(item)}
                        >
                          <td>
                            <div className="cell-primary">
                              <span className="cell-icon">
                                <Icon name={CATEGORY_ICONS[item.category] ?? 'box'} size={18} />
                              </span>
                              <span style={{ minWidth: 0 }}>
                                <button
                                  type="button"
                                  className="cell-name"
                                  onClick={(event) => {
                                    event.stopPropagation();
                                    setSelected(item);
                                  }}
                                >
                                  {item.name}
                                </button>
                                <span className="cell-sub">{item.inventoryCode}</span>
                              </span>
                            </div>
                          </td>
                          <td>{item.category}</td>
                          <td>
                            <StatusBadge status={item.status} />
                          </td>
                          <td>
                            <span className="cell-location">
                              <Icon name="mapPin" size={14} />
                              <span>{item.location}</span>
                            </span>
                          </td>
                          <td className="cell-strong">{formatPrice(item.price)}</td>
                          <td className="data-table__actions" aria-hidden="true">
                            <Icon name="chevronRight" size={16} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="equipment-cards">
                  {items.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className="equipment-card"
                      onClick={() => setSelected(item)}
                    >
                      <span className="cell-icon">
                        <Icon name={CATEGORY_ICONS[item.category] ?? 'box'} size={18} />
                      </span>
                      <span className="equipment-card__body">
                        <span className="equipment-card__top">
                          <span className="equipment-card__name">{item.name}</span>
                          <StatusBadge status={item.status} showIcon={false} />
                        </span>
                        <span className="equipment-card__meta">
                          <span>
                            <Icon name="barcode" size={13} />
                            {item.inventoryCode}
                          </span>
                          <span>
                            <Icon name="mapPin" size={13} />
                            {item.location}
                          </span>
                        </span>
                        <span className="equipment-card__meta">
                          <span>{item.category}</span>
                          <span className="cell-strong">{formatPrice(item.price)}</span>
                        </span>
                      </span>
                    </button>
                  ))}
                </div>

                <nav className="pager" aria-label="Pagination de l’inventaire">
                  <p className="pager__info">
                    <strong>
                      {rangeStart}–{rangeEnd}
                    </strong>{' '}
                    sur {meta.total} équipements
                  </p>
                  <div className="pager__actions">
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm"
                      onClick={() => setPage((current) => Math.max(1, current - 1))}
                      disabled={!meta.hasPrevious}
                      aria-label="Page précédente"
                    >
                      <Icon name="chevronLeft" size={18} />
                    </button>
                    <span className="pager__page">
                      Page {meta.page} / {meta.totalPages}
                    </span>
                    <button
                      type="button"
                      className="icon-btn icon-btn--sm"
                      onClick={() => setPage((current) => Math.min(meta.totalPages, current + 1))}
                      disabled={!meta.hasNext}
                      aria-label="Page suivante"
                    >
                      <Icon name="chevronRight" size={18} />
                    </button>
                  </div>
                </nav>
              </>
            )}
          </section>

          {selected && isWide ? (
            <aside className="detail-pane" aria-label="Détail de l’équipement">
              <EquipmentDetail
                equipment={selected}
                onEdit={openEdit}
                onDelete={requestDelete}
                onClose={() => setSelected(null)}
              />
            </aside>
          ) : null}
        </div>
      </div>

      <EquipmentFormDialog
        open={formOpen}
        mode={editing ? 'edit' : 'create'}
        equipment={editing}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSaved={handleSaved}
      />

      <DeleteConfirmDialog
        open={Boolean(deleting)}
        equipment={deleting}
        onClose={() => setDeleting(null)}
        onDeleted={handleDeleted}
      />

      <DetailDialog
        open={Boolean(selected) && !isWide}
        equipment={selected}
        onClose={() => setSelected(null)}
        onEdit={(equipment) => {
          setSelected(null);
          openEdit(equipment);
        }}
        onDelete={requestDelete}
      />
    </>
  );
}
