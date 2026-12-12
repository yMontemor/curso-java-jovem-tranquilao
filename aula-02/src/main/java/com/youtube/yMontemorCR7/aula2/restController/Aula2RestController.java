package com.youtube.yMontemorCR7.aula2.restController;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class Aula2RestController {

    String mensagem = "Mensagem padrão";

    @GetMapping // metodo http get - forma de chamar o endpoint
    public String estaNoAr(){
        return mensagem;
    }

    @PostMapping // metodo http post -
    public String colocarMensagem(
        @RequestBody String mensagem
        ){
        this.mensagem = mensagem;
        return mensagem;
    }

}