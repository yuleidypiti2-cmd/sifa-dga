import { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle } from 'lucide-react';

type ToastType = 'success' | 'error';
interface ToastState { message: string; type: ToastType; }

export function useToast() {
  const [state, setState] = useState<ToastState | null>(null);

  useEffect(() => {
    if (!state) return;
    const t = setTimeout(() => setState(null), 3000);
    return () => clearTimeout(t);
  }, [state]);

  const showToast = (message: string, type: ToastType = 'success') => setState({ message, type });

  const toast = state ? (
    <div
      className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] text-white text-sm px-4 py-2.5 rounded-lg shadow-card-lg flex items-center gap-2 animate-slide-up pointer-events-none ${
        state.type === 'error' ? 'bg-red-600 dark:bg-red-700' : 'bg-slate-800 dark:bg-slate-700'
      }`}
    >
      {state.type === 'error'
        ? <AlertTriangle className="w-4 h-4 text-white flex-shrink-0" />
        : <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />}
      {state.message}
    </div>
  ) : null;

  return { showToast, toast };
}
