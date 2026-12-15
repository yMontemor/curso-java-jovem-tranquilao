import type { Pessoa, PessoaPayload, ProblemDetail } from '../types/pessoa';

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');
const ENDPOINT = `${API_BASE}/pessoas`;

export class ApiError extends Error {
  status: number;
  fieldErrors: Record<string, string>;

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function parseError(response: Response): Promise<ApiError> {
  const fallbackMessage =
    response.status === 404
      ? 'Registro não encontrado.'
      : response.status === 409
        ? 'Conflito de dados: CPF ou e-mail já cadastrado.'
        : response.status === 400
          ? 'Dados inválidos. Verifique os campos informados.'
          : `Erro inesperado na API (HTTP ${response.status}).`;

  try {
    const text = await response.text();
    if (!text) {
      return new ApiError(fallbackMessage, response.status);
    }
    const problem = JSON.parse(text) as ProblemDetail;
    return new ApiError(
      problem.detail || problem.title || fallbackMessage,
      response.status,
      problem.erros ?? {}
    );
  } catch {
    return new ApiError(fallbackMessage, response.status);
  }
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        Accept: 'application/json, application/problem+json',
        ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
        ...init?.headers,
      },
    });
  } catch {
    throw new ApiError(
      'Não foi possível conectar ao servidor. Verifique se o backend Spring Boot está rodando na porta 8080.',
      0
    );
  }

  if (!response.ok) {
    throw await parseError(response);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const pessoasApi = {
  listar(): Promise<Pessoa[]> {
    return request<Pessoa[]>(ENDPOINT);
  },

  buscarPorId(id: number): Promise<Pessoa> {
    return request<Pessoa>(`${ENDPOINT}/${id}`);
  },

  criar(payload: PessoaPayload): Promise<Pessoa> {
    return request<Pessoa>(ENDPOINT, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  atualizar(id: number, payload: PessoaPayload): Promise<Pessoa> {
    return request<Pessoa>(`${ENDPOINT}/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  remover(id: number): Promise<void> {
    return request<void>(`${ENDPOINT}/${id}`, {
      method: 'DELETE',
    });
  },
};
