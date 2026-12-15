package com.exemplo.pessoas.business;

import com.exemplo.pessoas.exception.RecursoNaoEncontradoException;
import com.exemplo.pessoas.exception.RegraDeNegocioException;
import com.exemplo.pessoas.model.Pessoa;
import com.exemplo.pessoas.repository.PessoaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Camada de negócio: aqui ficam as regras. O controller só recebe/responde HTTP
 * e o repository só fala com o banco.
 */
@Service
public class PessoaBusiness {

    private final PessoaRepository repository;

    public PessoaBusiness(PessoaRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<Pessoa> listar() {
        return repository.findAll();
    }

    @Transactional(readOnly = true)
    public Pessoa buscarPorId(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RecursoNaoEncontradoException(
                        "Pessoa não encontrada com id " + id));
    }

    @Transactional
    public Pessoa criar(Pessoa pessoa) {
        normalizar(pessoa);

        if (repository.existsByCpf(pessoa.getCpf())) {
            throw new RegraDeNegocioException("Já existe uma pessoa com este CPF");
        }
        if (repository.existsByEmail(pessoa.getEmail())) {
            throw new RegraDeNegocioException("Já existe uma pessoa com este e-mail");
        }

        pessoa.setId(null); // garante que será um INSERT
        return repository.save(pessoa);
    }

    @Transactional
    public Pessoa atualizar(Long id, Pessoa dados) {
        Pessoa existente = buscarPorId(id);
        normalizar(dados);

        if (repository.existsByCpfAndIdNot(dados.getCpf(), id)) {
            throw new RegraDeNegocioException("Já existe outra pessoa com este CPF");
        }
        if (repository.existsByEmailAndIdNot(dados.getEmail(), id)) {
            throw new RegraDeNegocioException("Já existe outra pessoa com este e-mail");
        }

        existente.setNome(dados.getNome());
        existente.setCpf(dados.getCpf());
        existente.setEmail(dados.getEmail());
        existente.setDataNascimento(dados.getDataNascimento());
        existente.setGenero(dados.getGenero());
        return repository.save(existente);
    }

    @Transactional
    public void remover(Long id) {
        Pessoa existente = buscarPorId(id);
        repository.delete(existente);
    }

    // Limpa espaços e padroniza o e-mail em minúsculas.
    private void normalizar(Pessoa pessoa) {
        if (pessoa.getNome() != null) {
            pessoa.setNome(pessoa.getNome().trim());
        }
        if (pessoa.getEmail() != null) {
            pessoa.setEmail(pessoa.getEmail().trim().toLowerCase());
        }
        if (pessoa.getCpf() != null) {
            pessoa.setCpf(pessoa.getCpf().trim());
        }
    }
}
