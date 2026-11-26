import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import Icon from './Icon.jsx';

const ToastContext = createContext({ notify: () => {} });

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const dismiss = useCallback(() => {
    clearTimeout(timerRef.current);
    setToast(null);
  }, []);

  const notify = useCallback(
    (message, { tone = 'success' } = {}) => {
      clearTimeout(timerRef.current);
      setToast({ message, tone });
      timerRef.current = setTimeout(() => setToast(null), 4200);
    },
    []
  );

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div className="snackbar-host" aria-live="polite" aria-atomic="false">
        {toast ? (
          <div className="snackbar" role="status">
            <span className="snackbar__icon">
              <Icon
                name={toast.tone === 'error' ? 'alertCircle' : 'checkCircle'}
                size={20}
                strokeWidth={2}
              />
            </span>
            <p className="snackbar__message">{toast.message}</p>
            <button
              type="button"
              className="snackbar__close"
              onClick={dismiss}
              aria-label="Fermer la notification"
            >
              <Icon name="close" size={16} strokeWidth={2} />
            </button>
          </div>
        ) : null}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
