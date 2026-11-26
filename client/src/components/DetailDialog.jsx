import { useEffect, useRef } from 'react';
import EquipmentDetail from './EquipmentDetail.jsx';

export default function DetailDialog({ open, equipment, onClose, onEdit, onDelete }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="dialog dialog--detail"
      aria-labelledby="detail-name"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      {equipment ? (
        <div className="dialog__surface dialog__surface--flush">
          <EquipmentDetail
            equipment={equipment}
            onEdit={onEdit}
            onDelete={onDelete}
            onClose={onClose}
          />
        </div>
      ) : null}
    </dialog>
  );
}
