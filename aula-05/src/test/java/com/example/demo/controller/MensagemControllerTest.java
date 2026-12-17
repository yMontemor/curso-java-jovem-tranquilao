package com.example.demo.controller;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MensagemController.class)
class MensagemControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void deveRetornarMensagemComTextoEnviado() throws Exception {
        mockMvc.perform(get("/api/mensagem").param("texto", "Gabriel"))
                .andExpect(status().isOk())
                .andExpect(content().string("Você enviou: Gabriel"));
    }
}
