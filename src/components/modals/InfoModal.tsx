import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

export const InfoModal: React.FC = () => {
  const { infoModal, closeInfoModal } = useApp();

  if (!infoModal) return null;

  return (
    <Modal
      open={Boolean(infoModal)}
      onClose={closeInfoModal}
      title={infoModal.title}
      description={infoModal.subtitle}
      maxWidth="md"
    >
      <div className="space-y-4">
        {infoModal.badge && <Badge tone="indigo">{infoModal.badge}</Badge>}
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          {infoModal.content}
        </p>

        {infoModal.highlights && infoModal.highlights.length > 0 && (
          <ul className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            {infoModal.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" strokeWidth={1.75} />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="outline" onClick={closeInfoModal}>
            Cerrar
          </Button>
          {infoModal.actionLabel && infoModal.onAction && (
            <Button
              variant="indigo"
              onClick={() => {
                const fn = infoModal.onAction;
                closeInfoModal();
                fn?.();
              }}
            >
              {infoModal.actionLabel}
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};
