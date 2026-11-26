import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import { CATEGORIES, EMPTY_FORM, STATUSES } from '../lib/constants.js';
import { toDateInputValue } from '../lib/format.js';
import Icon from './Icon.jsx';

function toFormState(equipment) {
  if (!equipment) return EMPTY_FORM;
  return {
    ...EMPTY_FORM,
    name: equipment.name ?? '',
    inventoryCode: equipment.inventoryCode ?? '',
    category: equipment.category ?? EMPTY_FORM.category,
    brand: equipment.brand ?? '',
    model: equipment.model ?? '',
    serialNumber: equipment.serialNumber ?? '',
    status: equipment.status ?? EMPTY_FORM.status,
    location: equipment.location ?? '',
    assignedTo: equipment.assignedTo ?? '',
    purchaseDate: toDateInputValue(equipment.purchaseDate),
    price: equipment.price === 0 || equipment.price ? String(equipment.price) : '',
    notes: equipment.notes ?? '',
  };
}

function describedByFor(id, hint, error) {
  return [hint ? `${id}-hint` : null, error ? `${id}-error` : null].filter(Boolean).join(' ') || undefined;
}

function TextField({ id, label, required, error, hint, className = '', ...props }) {
  return (
    <div className={`field ${error ? 'field--invalid' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={id}>
        {label}
        {required ? (
          <span className="field__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <div className="field__control">
        <input
          id={id}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedByFor(id, hint, error)}
          required={required}
          {...props}
        />
      </div>
      {hint && !error ? (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={`${id}-error`}>
          <Icon name="alertCircle" size={14} strokeWidth={2} />
          {error}
        </p>
      ) : null}
    </div>
  );
}

function SelectField({ id, label, required, error, hint, options, className = '', ...props }) {
  return (
    <div className={`field ${error ? 'field--invalid' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={id}>
        {label}
        {required ? (
          <span className="field__required" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      <div className="field__control select-wrap">
        <select id={id} aria-invalid={error ? 'true' : undefined} required={required} {...props}>
          {options.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <Icon name="chevronDown" size={16} className="select-wrap__chevron" />
      </div>
      {hint && !error ? (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={`${id}-error`}>
          <Icon name="alertCircle" size={14} strokeWidth={2} />
          {error}
        </p>
      ) : null}
    </div>
  );
}

function TextAreaField({ id, label, error, hint, className = '', ...props }) {
  return (
    <div className={`field ${error ? 'field--invalid' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__control">
        <textarea id={id} aria-describedby={describedByFor(id, hint, error)} {...props} />
      </div>
      {hint && !error ? (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {error ? (
        <p className="field__error" id={`${id}-error`}>
          <Icon name="alertCircle" size={14} strokeWidth={2} />
          {error}
        </p>
      ) : null}
    </div>
  );
}

function validate(form) {
  const errors = {};

  if (!form.name.trim()) errors.name = 'Le nom de l’équipement est requis.';
  else if (form.name.trim().length < 2) errors.name = 'Le nom doit contenir au moins 2 caractères.';

  if (!form.category) errors.category = 'Choisissez une catégorie.';
  if (!form.location.trim()) errors.location = 'La localisation est requise.';

  if (form.inventoryCode.trim() && !/^[A-Za-z0-9-]{2,24}$/.test(form.inventoryCode.trim())) {
    errors.inventoryCode = 'Lettres, chiffres et tirets uniquement (2 à 24 caractères).';
  }

  if (form.price !== '') {
    const price = Number(form.price);
    if (Number.isNaN(price)) errors.price = 'Saisissez un montant valide.';
    else if (price < 0) errors.price = 'Le montant ne peut pas être négatif.';
  }

  if (form.purchaseDate) {
    const date = new Date(form.purchaseDate);
    if (Number.isNaN(date.getTime())) errors.purchaseDate = 'Date invalide.';
    else if (date.getTime() > Date.now()) errors.purchaseDate = 'La date ne peut pas être dans le futur.';
  }

  return errors;
}

export default function EquipmentFormDialog({ open, mode, equipment, onClose, onSaved }) {
  const dialogRef = useRef(null);
  const nameRef = useRef(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const isEdit = mode === 'edit';

  useEffect(() => {
    if (open) {
      setForm(toFormState(equipment));
      setErrors({});
      setServerError(null);
      setSubmitting(false);
    }
  }, [open, equipment, mode]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      nameRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const requestClose = () => {
    if (submitting) return;
    onClose();
  };

  const updateField = (field) => (event) => {
    const { value } = event.target;
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => {
      if (!current[field]) return current;
      const next = { ...current };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const nextErrors = validate(form);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setServerError(null);
      const first = document.getElementById(`fe-${Object.keys(nextErrors)[0]}`);
      first?.focus();
      return;
    }

    const payload = {
      name: form.name.trim(),
      inventoryCode: form.inventoryCode.trim().toUpperCase(),
      category: form.category,
      brand: form.brand.trim(),
      model: form.model.trim(),
      serialNumber: form.serialNumber.trim().toUpperCase(),
      status: form.status,
      location: form.location.trim(),
      assignedTo: form.assignedTo.trim(),
      purchaseDate: form.purchaseDate || null,
      price: form.price === '' ? 0 : Number(form.price),
      notes: form.notes.trim(),
    };

    setSubmitting(true);
    setServerError(null);

    try {
      const response = isEdit
        ? await api.updateEquipment(equipment.id, payload)
        : await api.createEquipment(payload);
      onSaved(response.data, mode);
    } catch (error) {
      if (error.details && typeof error.details === 'object') {
        setErrors((current) => ({ ...current, ...error.details }));
        const first = document.getElementById(`fe-${Object.keys(error.details)[0]}`);
        first?.focus();
        setServerError(error.message);
      } else {
        setServerError(error.message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="dialog dialog--form"
      aria-labelledby="equipment-form-title"
      onCancel={(event) => {
        event.preventDefault();
        requestClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) requestClose();
      }}
    >
      <div className="dialog__surface">
        <header className="dialog__header">
          <div className="dialog__heading">
            <span className="dialog__icon">
              <Icon name={isEdit ? 'edit' : 'plus'} size={22} strokeWidth={1.8} />
            </span>
            <div>
              <h2 className="dialog__title" id="equipment-form-title">
                {isEdit ? 'Modifier l’équipement' : 'Nouvel équipement'}
              </h2>
              <p className="dialog__subtitle">
                {isEdit
                  ? `Mise à jour de la fiche ${equipment?.inventoryCode ?? ''}`
                  : 'Renseignez la fiche du matériel à intégrer au parc.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            onClick={requestClose}
            aria-label="Fermer la fenêtre"
            disabled={submitting}
          >
            <Icon name="close" size={18} strokeWidth={2} />
          </button>
        </header>

        <form className="dialog__form" onSubmit={handleSubmit} noValidate>
          <div className="dialog__body">
            {serverError ? (
              <div className="dialog-alert dialog-alert--error" role="alert" style={{ marginBottom: '1rem' }}>
                <Icon name="alertCircle" size={18} strokeWidth={2} />
                <span>{serverError}</span>
              </div>
            ) : null}

            <section className="form-section">
              <h3 className="form-section__title">
                <Icon name="barcode" size={15} strokeWidth={2} />
                Identification
              </h3>
              <div className="form-grid">
                <TextField
                  id="fe-name"
                  label="Nom de l’équipement"
                  required
                  error={errors.name}
                  ref={nameRef}
                  value={form.name}
                  onChange={updateField('name')}
                  placeholder="Ex. MacBook Pro 14″"
                  autoComplete="off"
                  maxLength={80}
                />
                <TextField
                  id="fe-inventoryCode"
                  label="Code d’inventaire"
                  error={errors.inventoryCode}
                  hint="Laissez vide pour générer un code automatiquement."
                  value={form.inventoryCode}
                  onChange={updateField('inventoryCode')}
                  placeholder="INV-2026-014"
                  autoComplete="off"
                  maxLength={24}
                />
                <SelectField
                  id="fe-category"
                  label="Catégorie"
                  required
                  error={errors.category}
                  options={CATEGORIES}
                  value={form.category}
                  onChange={updateField('category')}
                />
                <SelectField
                  id="fe-status"
                  label="État"
                  required
                  options={STATUSES}
                  value={form.status}
                  onChange={updateField('status')}
                />
                <TextField
                  id="fe-brand"
                  label="Marque"
                  value={form.brand}
                  onChange={updateField('brand')}
                  placeholder="Dell, Apple, HP…"
                  autoComplete="off"
                  maxLength={60}
                />
                <TextField
                  id="fe-model"
                  label="Modèle"
                  value={form.model}
                  onChange={updateField('model')}
                  placeholder="Latitude 7440"
                  autoComplete="off"
                  maxLength={60}
                />
                <TextField
                  id="fe-serialNumber"
                  label="Numéro de série"
                  value={form.serialNumber}
                  onChange={updateField('serialNumber')}
                  placeholder="SN-XXXX-XXXX"
                  autoComplete="off"
                  maxLength={60}
                />
              </div>
            </section>

            <section className="form-section">
              <h3 className="form-section__title">
                <Icon name="mapPin" size={15} strokeWidth={2} />
                Suivi &amp; localisation
              </h3>
              <div className="form-grid">
                <TextField
                  id="fe-location"
                  label="Localisation"
                  required
                  error={errors.location}
                  value={form.location}
                  onChange={updateField('location')}
                  placeholder="Direction des SI · Bureau 3.2"
                  autoComplete="off"
                  maxLength={80}
                />
                <TextField
                  id="fe-assignedTo"
                  label="Affecté à"
                  value={form.assignedTo}
                  onChange={updateField('assignedTo')}
                  placeholder="Nom ou service"
                  autoComplete="off"
                  maxLength={80}
                />
                <TextField
                  id="fe-purchaseDate"
                  label="Date d’acquisition"
                  type="date"
                  error={errors.purchaseDate}
                  value={form.purchaseDate}
                  onChange={updateField('purchaseDate')}
                  max={new Date().toISOString().slice(0, 10)}
                />
                <TextField
                  id="fe-price"
                  label="Valeur d’acquisition (DT)"
                  type="number"
                  min="0"
                  step="1"
                  inputMode="numeric"
                  error={errors.price}
                  value={form.price}
                  onChange={updateField('price')}
                  placeholder="0"
                />
                <TextAreaField
                  id="fe-notes"
                  label="Notes"
                  className="form-grid__full"
                  hint="Informations de maintenance, garantie, particularités…"
                  value={form.notes}
                  onChange={updateField('notes')}
                  placeholder="Ajouter une note interne…"
                  maxLength={500}
                  rows={3}
                />
              </div>
            </section>
          </div>

          <footer className="dialog__footer">
            <p className="dialog__footer-lead">Les champs marqués * sont obligatoires.</p>
            <button type="button" className="btn btn--text" onClick={requestClose} disabled={submitting}>
              Annuler
            </button>
            <button type="submit" className="btn btn--filled" disabled={submitting}>
              {submitting ? <span className="btn__spinner" aria-hidden="true" /> : null}
              {submitting ? 'Enregistrement…' : isEdit ? 'Enregistrer' : 'Ajouter au parc'}
            </button>
          </footer>
        </form>
      </div>
    </dialog>
  );
}
