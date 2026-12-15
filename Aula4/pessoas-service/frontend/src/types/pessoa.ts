export type Genero = 'MASCULINO' | 'FEMININO' | 'OUTRO' | 'NAO_INFORMADO';

export interface Pessoa {
  id: number;
  nome: string;
  cpf: string;
  email: string;
  dataNascimento: string; // YYYY-MM-DD
  genero: Genero;
}

export type PessoaPayload = Omit<Pessoa, 'id'>;

export interface ProblemDetail {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  erros?: Record<string, string>;
}

export const GENERO_LABELS: Record<Genero, string> = {
  MASCULINO: 'Masculino',
  FEMININO: 'Feminino',
  OUTRO: 'Outro',
  NAO_INFORMADO: 'Não informado',
};

export const GENERO_OPTIONS: { value: Genero; label: string }[] = [
  { value: 'MASCULINO', label: 'Masculino' },
  { value: 'FEMININO', label: 'Feminino' },
  { value: 'OUTRO', label: 'Outro' },
  { value: 'NAO_INFORMADO', label: 'Não informado' },
];
