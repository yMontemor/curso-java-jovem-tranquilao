import { useEffect, useState } from 'react';
import { AlertTriangle, Loader2, X } from 'lucide-react';
import type { Pessoa } from '../types/pessoa';
import { formatarCpf } from '../utils/formatters';

interface ConfirmDeleteModalProps {
  pessoa: Pessoa | null;
  onClose: () => void;
  onConfirm: (pessoa: Pessoa) => Promise<void>;
}

export function ConfirmDeleteModal({
  pessoa,
  onClose,
  onConfirm,
}: ConfirmDeleteModalProps) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!pessoa) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !deleting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pessoa, deleting, onClose]);

  if (!pessoa) return null;

  async function handleConfirm() {
    if (!pessoa) return;
    setDeleting(true);
    try {
      await onConfirm(pessoa);
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-delete-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !deleting) onClose();
      }}
    >
      <div className="modal modal-sm">
        <div className="modal-header">
          <h2 id="confirm-delete-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={18} color="#dc2626" />
            Excluir pessoa
          </h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            disabled={deleting}
            aria-label="Fechar modal"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Tem certeza de que deseja remover este cadastro? Esta ação não pode ser desfeita.
          </p>
          <div className="delete-summary">
            <div style={{ fontWeight: 700 }}>{pessoa.nome}</div>
            <div style={{ fontSize: '0.82rem', marginTop: 2 }}>
              CPF: {formatarCpf(pessoa.cpf)} · {pessoa.email}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={deleting}
          >
            Cancelar
          </button>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleConfirm}
            disabled={deleting}
          >
            {deleting && <Loader2 size={16} className="spin" />}
            Excluir
          </button>
        </div>
      </div>
    </div>
  );
}
