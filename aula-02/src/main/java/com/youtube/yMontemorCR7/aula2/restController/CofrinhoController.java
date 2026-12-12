package com.youtube.yMontemorCR7.aula2.restController;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/cofrinho")
public class CofrinhoController {

    private int saldo = 0;

    @GetMapping
    public int consultaSaldo() {
        return saldo;
    }

    @PostMapping
    public void depositar(@RequestBody int valor) {
        this.saldo += valor;
    }
}