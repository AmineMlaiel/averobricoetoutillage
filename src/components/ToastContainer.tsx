import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';

export type ToastVariant = 'success' | 'info' | 'error';

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
}

interface ToastContainerProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({
  toasts,
  onDismiss,
}) => {
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      data-testid="toast-container"
      className="fixed top-20 right-4 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      <AnimatePresence initial={false}>
        {toasts.map((toast) => {
          const variant = toast.variant ?? 'success';
          const Icon =
            variant === 'error'
              ? AlertCircle
              : variant === 'info'
                ? Info
                : CheckCircle2;

          const accentStyles =
            variant === 'error'
              ? 'bg-red-50 text-red-700 border-red-200'
              : variant === 'info'
                ? 'bg-sky-50 text-[#0c4a6e] border-sky-200'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200';

          return (
            <motion.div
              key={toast.id}
              role="status"
              data-testid="toast-item"
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 24, scale: 0.96 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-auto bg-white/98 backdrop-blur-md border border-slate-200/90 rounded-xl shadow-lg px-3.5 py-3 flex items-start gap-3"
            >
              <div
                className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${accentStyles}`}
              >
                <Icon className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0 pt-0.5">
                <p className="text-xs font-extrabold text-slate-900 leading-snug">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                    {toast.description}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => onDismiss(toast.id)}
                aria-label="Fermer la notification"
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
