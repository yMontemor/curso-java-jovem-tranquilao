import { useEffect, useState } from 'react';
import { Loader2, Pencil, X } from 'lucide-react';
import { GENERO_LABELS, type Pessoa } from '../types/pessoa';
import { pessoasApi } from '../services/pessoasApi';
import {
  calcularIdade,
  formatarCpf,
  formatarData,
  obterIniciais,
} from '../utils/formatters';

interface PessoaDetailsModalProps {
  pessoaId: number | null;
  onClose: () => void;
  onEdit: (pessoa: Pessoa) => void;
}

export function PessoaDetailsModal({
  pessoaId,
  onClose,
  onEdit,
}: PessoaDetailsModalProps) {
  const [pessoa, setPessoa] = useState<Pessoa | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (pessoaId === null) {
      setPessoa(null);
      setError(null);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    pessoasApi
      .buscarPorId(pessoaId)
      .then((data) => {
        if (!cancelled) setPessoa(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Erro ao carregar detalhes.');
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [pessoaId]);

  useEffect(() => {
    if (pessoaId === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [pessoaId, onClose]);

  if (pessoaId === null) return null;

  const idade = pessoa ? calcularIdade(pessoa.dataNascimento) : null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pessoa-details-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="pessoa-details-title">Detalhes do Cadastro</h2>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Fechar modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {loading && (
            <div className="state-box" style={{ padding: '32px 0' }}>
              <Loader2 size={28} className="spin" />
              <p style={{ marginTop: 10 }}>Buscando dados da pessoa...</p>
            </div>
          )}

          {!loading && error && (
            <div className="alert alert-error" style={{ marginBottom: 0 }}>
              <span>{error}</span>
            </div>
          )}

          {!loading && pessoa && (
            <>
              <div className="details-header">
                <div className="details-avatar">{obterIniciais(pessoa.nome)}</div>
                <div>
                  <div style={{ fontSize: '1.08rem', fontWeight: 700 }}>{pessoa.nome}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    ID #{pessoa.id}
                  </div>
                </div>
              </div>

              <div className="details-grid">
                <div className="detail-item">
                  <div className="detail-label">CPF</div>
                  <div className="detail-value mono">{formatarCpf(pessoa.cpf)}</div>
                </div>

                <div className="detail-item">
                  <div className="detail-label">Gênero</div>
                  <div className="detail-value">
                    <span className={`badge badge-${pessoa.genero}`}>
                      {GENERO_LABELS[pessoa.genero]}
                    </span>
                  </div>
                </div>

                <div className="detail-item full">
                  <div className="detail-label">E-mail</div>
                  <div className="detail-value">{pessoa.email}</div>
                </div>

                <div className="detail-item full">
                  <div className="detail-label">Data de nascimento</div>
                  <div className="detail-value">
                    {formatarData(pessoa.dataNascimento)}
                    {idade !== null && (
                      <span className="age-muted">({idade} anos)</span>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Fechar
          </button>
          {pessoa && (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                onClose();
                onEdit(pessoa);
              }}
            >
              <Pencil size={15} />
              Editar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
