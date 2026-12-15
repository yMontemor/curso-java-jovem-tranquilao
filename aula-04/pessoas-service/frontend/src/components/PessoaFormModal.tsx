import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import {
  GENERO_OPTIONS,
  type Genero,
  type Pessoa,
  type PessoaPayload,
} from '../types/pessoa';
import { ApiError } from '../services/pessoasApi';
import { dataMaximaOntem, formatarCpf, limparCpf } from '../utils/formatters';

interface PessoaFormModalProps {
  isOpen: boolean;
  pessoa: Pessoa | null;
  onClose: () => void;
  onSubmit: (payload: PessoaPayload, id?: number) => Promise<void>;
}

interface FormValues {
  nome: string;
  cpf: string;
  email: string;
  dataNascimento: string;
  genero: Genero | '';
}

const INITIAL_VALUES: FormValues = {
  nome: '',
  cpf: '',
  email: '',
  dataNascimento: '',
  genero: '',
};

export function PessoaFormModal({
  isOpen,
  pessoa,
  onClose,
  onSubmit,
}: PessoaFormModalProps) {
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const isEditing = pessoa !== null;

  useEffect(() => {
    if (!isOpen) return;
    if (pessoa) {
      setValues({
        nome: pessoa.nome,
        cpf: formatarCpf(pessoa.cpf),
        email: pessoa.email,
        dataNascimento: pessoa.dataNascimento,
        genero: pessoa.genero,
      });
    } else {
      setValues(INITIAL_VALUES);
    }
    setFieldErrors({});
    setFormError(null);
  }, [isOpen, pessoa]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, submitting, onClose]);

  if (!isOpen) return null;

  function validate(): Record<string, string> {
    const errors: Record<string, string> = {};
    const nome = values.nome.trim();
    const cpfLimpo = limparCpf(values.cpf);
    const email = values.email.trim();

    if (!nome) {
      errors.nome = 'O nome é obrigatório';
    } else if (nome.length > 120) {
      errors.nome = 'O nome deve ter no máximo 120 caracteres';
    }

    if (!cpfLimpo) {
      errors.cpf = 'O CPF é obrigatório';
    } else if (!/^\d{11}$/.test(cpfLimpo)) {
      errors.cpf = 'O CPF deve ter 11 dígitos numéricos';
    }

    if (!email) {
      errors.email = 'O e-mail é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'E-mail inválido';
    }

    if (!values.dataNascimento) {
      errors.dataNascimento = 'A data de nascimento é obrigatória';
    } else if (values.dataNascimento > dataMaximaOntem()) {
      errors.dataNascimento = 'A data de nascimento deve estar no passado';
    }

    if (!values.genero) {
      errors.genero = 'O gênero é obrigatório';
    }

    return errors;
  }

  function handleChange(field: keyof FormValues, rawValue: string) {
    const nextValue = field === 'cpf' ? formatarCpf(rawValue) : rawValue;
    setValues((prev) => ({ ...prev, [field]: nextValue }));
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const updated = { ...prev };
      delete updated[field];
      return updated;
    });
    if (formError) setFormError(null);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setFieldErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setFieldErrors({});

    try {
      const payload: PessoaPayload = {
        nome: values.nome.trim(),
        cpf: limparCpf(values.cpf),
        email: values.email.trim().toLowerCase(),
        dataNascimento: values.dataNascimento,
        genero: values.genero as Genero,
      };
      await onSubmit(payload, pessoa?.id);
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        if (Object.keys(error.fieldErrors).length > 0) {
          setFieldErrors(error.fieldErrors);
        }
        setFormError(error.message);
      } else {
        setFormError('Não foi possível salvar os dados. Tente novamente.');
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pessoa-form-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="pessoa-form-title">{isEditing ? 'Editar Pessoa' : 'Nova Pessoa'}</h2>
          <button
            type="button"
            className="btn-icon"
            onClick={onClose}
            disabled={submitting}
            aria-label="Fechar modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            {formError && (
              <div className="alert alert-error" style={{ marginBottom: 16 }}>
                <div className="alert-body">
                  <AlertCircle size={18} />
                  <span>{formError}</span>
                </div>
              </div>
            )}

            <div className="form-grid">
              <div className="form-field full">
                <label className="form-label" htmlFor="nome">
                  Nome completo
                </label>
                <input
                  id="nome"
                  type="text"
                  maxLength={120}
                  className={`form-control${fieldErrors.nome ? ' error' : ''}`}
                  placeholder="Ex.: Maria Silva"
                  value={values.nome}
                  onChange={(e) => handleChange('nome', e.target.value)}
                  autoFocus
                />
                {fieldErrors.nome && <span className="field-error">{fieldErrors.nome}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="cpf">
                  CPF
                </label>
                <input
                  id="cpf"
                  type="text"
                  inputMode="numeric"
                  className={`form-control mono${fieldErrors.cpf ? ' error' : ''}`}
                  placeholder="000.000.000-00"
                  value={values.cpf}
                  onChange={(e) => handleChange('cpf', e.target.value)}
                />
                {fieldErrors.cpf && <span className="field-error">{fieldErrors.cpf}</span>}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="dataNascimento">
                  Data de nascimento
                </label>
                <input
                  id="dataNascimento"
                  type="date"
                  max={dataMaximaOntem()}
                  className={`form-control${fieldErrors.dataNascimento ? ' error' : ''}`}
                  value={values.dataNascimento}
                  onChange={(e) => handleChange('dataNascimento', e.target.value)}
                />
                {fieldErrors.dataNascimento && (
                  <span className="field-error">{fieldErrors.dataNascimento}</span>
                )}
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="email">
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  className={`form-control${fieldErrors.email ? ' error' : ''}`}
                  placeholder="maria@exemplo.com"
                  value={values.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                />
                {fieldErrors.email && <span className="field-error">{fieldErrors.email}</span>}
              </div>

              <div className="form-field full">
                <label className="form-label" htmlFor="genero">
                  Gênero
                </label>
                <select
                  id="genero"
                  className={`form-control${fieldErrors.genero ? ' error' : ''}`}
                  value={values.genero}
                  onChange={(e) => handleChange('genero', e.target.value)}
                >
                  <option value="">Selecione um gênero...</option>
                  {GENERO_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
                {fieldErrors.genero && <span className="field-error">{fieldErrors.genero}</span>}
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting && <Loader2 size={16} className="spin" />}
              {isEditing ? 'Salvar alterações' : 'Cadastrar pessoa'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
