import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api.js';
import Icon from './Icon.jsx';

export default function DeleteConfirmDialog({ open, equipment, onClose, onDeleted }) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setDeleting(false);
      setError(null);
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      window.setTimeout(() => cancelRef.current?.focus(), 60);
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  const requestClose = () => {
    if (deleting) return;
    onClose();
  };

  const handleDelete = async () => {
    if (!equipment) return;
    setDeleting(true);
    setError(null);
    try {
      await api.deleteEquipment(equipment.id);
      onDeleted(equipment);
    } catch (requestError) {
      setError(requestError.message);
      setDeleting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="dialog dialog--confirm"
      aria-labelledby="delete-title"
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
            <span className="dialog__icon dialog__icon--danger">
              <Icon name="trash" size={22} strokeWidth={1.8} />
            </span>
            <div>
              <h2 className="dialog__title" id="delete-title">
                Supprimer cet équipement ?
              </h2>
              <p className="dialog__subtitle">Cette action est définitive.</p>
            </div>
          </div>
          <button
            type="button"
            className="icon-btn icon-btn--sm"
            onClick={requestClose}
            aria-label="Fermer la fenêtre"
            disabled={deleting}
          >
            <Icon name="close" size={18} strokeWidth={2} />
          </button>
        </header>

        <div className="dialog__body">
          <p className="text-muted" style={{ marginBottom: '1rem' }}>
            L’équipement <strong>{equipment?.name}</strong>
            {equipment?.inventoryCode ? ` (${equipment.inventoryCode})` : ''} sera retiré de
            l’inventaire. Les informations associées ne pourront pas être récupérées.
          </p>
          {error ? (
            <div className="dialog-alert dialog-alert--error" role="alert">
              <Icon name="alertCircle" size={18} strokeWidth={2} />
              <span>{error}</span>
            </div>
          ) : null}
        </div>

        <footer className="dialog__footer">
          <button
            ref={cancelRef}
            type="button"
            className="btn btn--outlined"
            onClick={requestClose}
            disabled={deleting}
          >
            Annuler
          </button>
          <button type="button" className="btn btn--danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? <span className="btn__spinner" aria-hidden="true" /> : <Icon name="trash" size={16} />}
            {deleting ? 'Suppression…' : 'Supprimer'}
          </button>
        </footer>
      </div>
    </dialog>
  );
}
