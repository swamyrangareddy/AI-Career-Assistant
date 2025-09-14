import React, { useState, useCallback, useMemo, createContext, useContext } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';

const ToastCtx = createContext(null);

export function useToasts() {
  return useContext(ToastCtx);
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((type, message) => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, { id, type, message }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  }, []);

  const value = useMemo(() => ({ addToast }), [addToast]);

  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="fixed top-4 right-4 z-50 space-y-2">
        {toasts.map(t => (
          <div key={t.id} className={`flex items-center gap-2 px-4 py-2 rounded-lg shadow ${t.type==='error' ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'}`}>
            {t.type==='error' ? <AlertCircle size={16}/> : <CheckCircle2 size={16}/>}
            <span className="text-sm">{t.message}</span>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
