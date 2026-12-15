import { useEffect } from 'react';
import { AlertIcon, CheckCircleIcon, CloseIcon } from './Icons';

export default function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(onClose, 4200);
    return () => clearTimeout(timer);
  }, [toast, onClose]);

  if (!toast) return null;

  const isError = toast.type === 'error';

  return (
    <div className={`toast ${isError ? 'toast-error' : 'toast-success'}`} role="status" aria-live="polite">
      <span className="toast-icon">
        {isError ? <AlertIcon className="icon-sm" /> : <CheckCircleIcon className="icon-sm" />}
      </span>
      <span className="toast-message">{toast.message}</span>
      <button type="button" className="toast-close" onClick={onClose} aria-label="Cerrar notificación">
        <CloseIcon className="icon-xs" />
      </button>
    </div>
  );
}
