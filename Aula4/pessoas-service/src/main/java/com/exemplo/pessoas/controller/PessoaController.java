package com.exemplo.pessoas.controller;

import com.exemplo.pessoas.business.PessoaBusiness;
import com.exemplo.pessoas.model.Pessoa;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/pessoas")
public class PessoaController {

    private final PessoaBusiness business;

    public PessoaController(PessoaBusiness business) {
        this.business = business;
    }

    @GetMapping
    public List<Pessoa> listar() {
        return business.listar();
    }

    @GetMapping("/{id}")
    public Pessoa buscarPorId(@PathVariable Long id) {
        return business.buscarPorId(id);
    }

    @PostMapping
    public ResponseEntity<Pessoa> criar(@Valid @RequestBody Pessoa pessoa) {
        Pessoa criada = business.criar(pessoa);
        URI location = ServletUriComponentsBuilder.fromCurrentRequest()
                .path("/{id}")
                .buildAndExpand(criada.getId())
                .toUri();
        return ResponseEntity.created(location).body(criada);
    }

    @PutMapping("/{id}")
    public Pessoa atualizar(@PathVariable Long id, @Valid @RequestBody Pessoa pessoa) {
        return business.atualizar(id, pessoa);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        business.remover(id);
        return ResponseEntity.noContent().build();
    }
}
