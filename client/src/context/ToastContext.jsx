import { createContext, useCallback, useContext, useState } from 'react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-5 right-5 z-[90] flex flex-col gap-2.5" aria-live="polite">
        {toasts.map((toast) => {
          const badgeStyle =
            toast.type === 'error'
              ? 'bg-error text-on-error border-red-300/40'
              : toast.type === 'success'
              ? 'bg-gradient-to-r from-cobalt-ribbon to-azure-rich text-frost-white-pure border-frost-white-pure/40'
              : 'bg-frost-white-pure/95 dark:bg-polar-night/95 text-azure-deep dark:text-dark-on-surface border-frost-white-pure/90 dark:border-dark-outline-variant';
          return (
            <div
              key={toast.id}
              className={`skeuo-card min-w-[240px] px-4 py-3 rounded-md border font-body text-body-md flex items-center gap-2.5 ${badgeStyle}`}
            >
              <span>{toast.message}</span>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
