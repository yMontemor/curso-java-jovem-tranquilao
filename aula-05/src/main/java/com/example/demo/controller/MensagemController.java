package com.example.demo.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@Tag(name = "Mensagem", description = "Endpoints de exemplo que recebem e devolvem texto")
public class MensagemController {

    @GetMapping("/mensagem")
    @Operation(
            summary = "Devolve uma mensagem personalizada",
            description = "Recebe uma string como parâmetro e retorna outra string contendo o texto recebido."
    )
    @ApiResponse(responseCode = "200", description = "Mensagem gerada com sucesso")
    public String mensagem(
            @Parameter(description = "Texto que será enviado ao servidor", example = "Olá")
            @RequestParam String texto) {
        return "Você enviou: " + texto;
    }
}
