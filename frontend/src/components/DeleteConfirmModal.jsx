import { CloseIcon, TrashIcon } from './Icons';

export default function DeleteConfirmModal({ student, deleting, onCancel, onConfirm }) {
  if (!student) return null;

  return (
    <div className="modal-backdrop" onClick={() => !deleting && onCancel()} role="presentation">
      <div
        className="modal-card modal-card-sm"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="danger-badge">
            <TrashIcon className="icon-sm" />
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Cerrar confirmación"
          >
            <CloseIcon className="icon-sm" />
          </button>
        </div>

        <h3 id="delete-modal-title" className="delete-title">
          Eliminar estudiante
        </h3>
        <p className="delete-copy">
          ¿Confirma que desea eliminar del registro a{' '}
          <strong>
            {student.nombres} {student.apellidos}
          </strong>{' '}
          (código <span className="mono">{student.codigo}</span>, DNI{' '}
          <span className="mono">{student.dni}</span>)? Esta acción no se puede deshacer.
        </p>

        <div className="modal-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={deleting}>
            Cancelar
          </button>
          <button type="button" className="btn btn-danger" onClick={onConfirm} disabled={deleting}>
            {deleting ? 'Eliminando...' : 'Sí, eliminar'}
          </button>
        </div>
      </div>
    </div>
  );
}
