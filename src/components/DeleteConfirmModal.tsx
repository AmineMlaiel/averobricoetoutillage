import React, { useEffect } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export interface DeleteConfirmTarget {
  entityLabel: string;
  itemName: string;
  description?: string;
  onConfirm: () => void;
}

interface DeleteConfirmModalProps {
  target: DeleteConfirmTarget | null;
  onCancel: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  target,
  onCancel,
}) => {
  useEffect(() => {
    if (!target) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [target, onCancel]);

  if (!target) return null;

  const handleConfirm = () => {
    target.onConfirm();
    onCancel();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-confirm-title"
      aria-describedby="delete-confirm-desc"
      data-testid="delete-confirm-modal"
    >
      <div className="fixed inset-0" onClick={onCancel} />

      <div className="relative z-10 w-full max-w-md bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-red-50 border border-red-200 text-red-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2
                id="delete-confirm-title"
                className="text-sm font-extrabold text-slate-900"
              >
                Confirmer la suppression
              </h2>
              <p className="text-[11px] text-slate-500 font-medium">
                {target.entityLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            aria-label="Fermer la fenêtre de confirmation"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-3">
          <p
            id="delete-confirm-desc"
            className="text-sm font-semibold text-slate-800 leading-relaxed"
          >
            Êtes-vous sûr de vouloir supprimer cet élément ?
          </p>

          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
            <span className="text-[11px] font-semibold text-slate-500 block">
              Élément sélectionné
            </span>
            <span className="font-bold text-slate-900 mt-0.5 block break-words">
              {target.itemName}
            </span>
            {target.description && (
              <span className="text-[11px] text-slate-500 mt-1 block">
                {target.description}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500">
            Cette action est définitive et sera immédiatement synchronisée.
          </p>
        </div>

        <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
          <button
            type="button"
            data-testid="confirm-delete-cancel"
            onClick={onCancel}
            className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            Annuler
          </button>

          <button
            type="button"
            data-testid="confirm-delete-submit"
            onClick={handleConfirm}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Supprimer</span>
          </button>
        </div>
      </div>
    </div>
  );
};
