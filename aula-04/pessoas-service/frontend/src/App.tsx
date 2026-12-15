import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Eye,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  GENERO_LABELS,
  GENERO_OPTIONS,
  type Genero,
  type Pessoa,
  type PessoaPayload,
} from './types/pessoa';
import { pessoasApi } from './services/pessoasApi';
import {
  calcularIdade,
  formatarCpf,
  formatarData,
  limparCpf,
  obterIniciais,
} from './utils/formatters';
import { PessoaFormModal } from './components/PessoaFormModal';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { PessoaDetailsModal } from './components/PessoaDetailsModal';
import { ToastContainer, type ToastMessage } from './components/ToastContainer';

export function App() {
  const [pessoas, setPessoas] = useState<Pessoa[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [busca, setBusca] = useState('');
  const [filtroGenero, setFiltroGenero] = useState<Genero | 'TODOS'>('TODOS');

  const [formOpen, setFormOpen] = useState(false);
  const [editingPessoa, setEditingPessoa] = useState<Pessoa | null>(null);
  const [detailsId, setDetailsId] = useState<number | null>(null);
  const [deletingPessoa, setDeletingPessoa] = useState<Pessoa | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: 'success' | 'error', text: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, type, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const carregarPessoas = useCallback(async (isManualRefresh = false) => {
    if (isManualRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }
    setError(null);

    try {
      const lista = await pessoasApi.listar();
      setPessoas(lista);
    } catch (err) {
      const mensagem =
        err instanceof Error ? err.message : 'Erro ao carregar a lista de pessoas.';
      setError(mensagem);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void carregarPessoas();
  }, [carregarPessoas]);

  const pessoasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    const termoCpf = limparCpf(busca);

    return pessoas.filter((pessoa) => {
      if (filtroGenero !== 'TODOS' && pessoa.genero !== filtroGenero) {
        return false;
      }
      if (!termo) return true;

      const bateNome = pessoa.nome.toLowerCase().includes(termo);
      const bateEmail = pessoa.email.toLowerCase().includes(termo);
      const bateCpf = termoCpf.length > 0 && pessoa.cpf.includes(termoCpf);
      return bateNome || bateEmail || bateCpf;
    });
  }, [pessoas, busca, filtroGenero]);

  const estatisticas = useMemo(() => {
    let masculino = 0;
    let feminino = 0;
    let outros = 0;

    for (const p of pessoas) {
      if (p.genero === 'MASCULINO') masculino += 1;
      else if (p.genero === 'FEMININO') feminino += 1;
      else outros += 1;
    }

    return {
      total: pessoas.length,
      masculino,
      feminino,
      outros,
    };
  }, [pessoas]);

  function abrirCadastro() {
    setEditingPessoa(null);
    setFormOpen(true);
  }

  function abrirEdicao(pessoa: Pessoa) {
    setEditingPessoa(pessoa);
    setFormOpen(true);
  }

  async function handleSalvarPessoa(payload: PessoaPayload, id?: number) {
    if (id !== undefined) {
      const atualizada = await pessoasApi.atualizar(id, payload);
      setPessoas((prev) => prev.map((p) => (p.id === id ? atualizada : p)));
      addToast('success', `Cadastro de "${atualizada.nome}" atualizado com sucesso.`);
    } else {
      const criada = await pessoasApi.criar(payload);
      setPessoas((prev) => [...prev, criada]);
      addToast('success', `"${criada.nome}" cadastrada com sucesso.`);
    }
  }

  async function handleRemoverPessoa(pessoa: Pessoa) {
    try {
      await pessoasApi.remover(pessoa.id);
      setPessoas((prev) => prev.filter((p) => p.id !== pessoa.id));
      addToast('success', `"${pessoa.nome}" removida com sucesso.`);
    } catch (err) {
      const mensagem = err instanceof Error ? err.message : 'Erro ao remover pessoa.';
      addToast('error', mensagem);
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand">
            <div className="brand-icon">
              <Users size={22} />
            </div>
            <div>
              <h1>Pessoas Service</h1>
              <p>Gestão de cadastros integrada à API Spring Boot</p>
            </div>
          </div>

          <div className="topbar-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void carregarPessoas(true)}
              disabled={loading || refreshing}
            >
              <RefreshCw size={16} className={refreshing ? 'spin' : undefined} />
              Atualizar
            </button>
            <button type="button" className="btn btn-primary" onClick={abrirCadastro}>
              <Plus size={16} />
              Nova Pessoa
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="stats-grid" aria-label="Resumo de cadastros">
          <div className="stat-card">
            <div>
              <div className="stat-label">Total de pessoas</div>
              <div className="stat-value">{estatisticas.total}</div>
            </div>
            <div className="stat-icon blue">
              <Users size={20} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">Feminino</div>
              <div className="stat-value">{estatisticas.feminino}</div>
            </div>
            <div className="stat-icon purple">
              <UserCheck size={20} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">Masculino</div>
              <div className="stat-value">{estatisticas.masculino}</div>
            </div>
            <div className="stat-icon teal">
              <UserCheck size={20} />
            </div>
          </div>

          <div className="stat-card">
            <div>
              <div className="stat-label">Outro / Não inf.</div>
              <div className="stat-value">{estatisticas.outros}</div>
            </div>
            <div className="stat-icon amber">
              <UserPlus size={20} />
            </div>
          </div>
        </section>

        {error && (
          <div className="alert alert-error" role="alert">
            <div className="alert-body">
              <AlertCircle size={18} />
              <div>
                <strong>Falha de comunicação com o backend</strong>
                <div>{error}</div>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => void carregarPessoas(true)}
            >
              Tentar novamente
            </button>
          </div>
        )}

        <section className="panel">
          <div className="toolbar">
            <div className="search-box">
              <Search size={16} />
              <input
                type="search"
                className="search-input"
                placeholder="Buscar por nome, CPF ou e-mail..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                aria-label="Buscar pessoas"
              />
            </div>

            <div className="toolbar-filters">
              <select
                className="filter-select"
                value={filtroGenero}
                onChange={(e) => setFiltroGenero(e.target.value as Genero | 'TODOS')}
                aria-label="Filtrar por gênero"
              >
                <option value="TODOS">Todos os gêneros</option>
                {GENERO_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <span className="result-count">
                {pessoasFiltradas.length}{' '}
                {pessoasFiltradas.length === 1 ? 'registro' : 'registros'}
              </span>
            </div>
          </div>

          {loading ? (
            <div className="state-box">
              <div className="state-icon">
                <Loader2 size={24} className="spin" />
              </div>
              <h3>Carregando pessoas...</h3>
              <p>Buscando cadastros em /pessoas.</p>
            </div>
          ) : pessoas.length === 0 ? (
            <div className="state-box">
              <div className="state-icon">
                <Users size={24} />
              </div>
              <h3>Nenhuma pessoa cadastrada</h3>
              <p>
                Comece adicionando o primeiro registro para visualizar, editar ou remover dados
                pela interface.
              </p>
              <button type="button" className="btn btn-primary" onClick={abrirCadastro}>
                <Plus size={16} />
                Cadastrar primeira pessoa
              </button>
            </div>
          ) : pessoasFiltradas.length === 0 ? (
            <div className="state-box">
              <div className="state-icon">
                <Search size={24} />
              </div>
              <h3>Nenhum resultado encontrado</h3>
              <p>Tente ajustar o termo de busca ou remover o filtro de gênero.</p>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setBusca('');
                  setFiltroGenero('TODOS');
                }}
              >
                Limpar filtros
              </button>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Pessoa</th>
                    <th>CPF</th>
                    <th>Nascimento</th>
                    <th>Gênero</th>
                    <th style={{ textAlign: 'right' }}>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {pessoasFiltradas.map((pessoa) => {
                    const idade = calcularIdade(pessoa.dataNascimento);
                    return (
                      <tr key={pessoa.id}>
                        <td>
                          <div className="person-cell">
                            <div className="avatar">{obterIniciais(pessoa.nome)}</div>
                            <div>
                              <div className="person-name">{pessoa.nome}</div>
                              <div className="person-email">{pessoa.email}</div>
                            </div>
                          </div>
                        </td>
                        <td className="mono">{formatarCpf(pessoa.cpf)}</td>
                        <td>
                          {formatarData(pessoa.dataNascimento)}
                          {idade !== null && <span className="age-muted">({idade}a)</span>}
                        </td>
                        <td>
                          <span className={`badge badge-${pessoa.genero}`}>
                            {GENERO_LABELS[pessoa.genero]}
                          </span>
                        </td>
                        <td>
                          <div className="actions-cell">
                            <button
                              type="button"
                              className="btn-icon"
                              title="Ver detalhes"
                              aria-label={`Ver detalhes de ${pessoa.nome}`}
                              onClick={() => setDetailsId(pessoa.id)}
                            >
                              <Eye size={16} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon"
                              title="Editar"
                              aria-label={`Editar ${pessoa.nome}`}
                              onClick={() => abrirEdicao(pessoa)}
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon danger"
                              title="Excluir"
                              aria-label={`Excluir ${pessoa.nome}`}
                              onClick={() => setDeletingPessoa(pessoa)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer className="footer">
        <span>pessoas-service · Frontend React + TypeScript</span>
        <span>Backend esperado em http://localhost:8080/pessoas</span>
      </footer>

      <PessoaFormModal
        isOpen={formOpen}
        pessoa={editingPessoa}
        onClose={() => setFormOpen(false)}
        onSubmit={handleSalvarPessoa}
      />

      <PessoaDetailsModal
        pessoaId={detailsId}
        onClose={() => setDetailsId(null)}
        onEdit={abrirEdicao}
      />

      <ConfirmDeleteModal
        pessoa={deletingPessoa}
        onClose={() => setDeletingPessoa(null)}
        onConfirm={handleRemoverPessoa}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
