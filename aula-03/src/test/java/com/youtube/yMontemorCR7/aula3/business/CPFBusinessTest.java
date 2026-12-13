package com.youtube.yMontemorCR7.aula3.business;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

import static org.junit.jupiter.api.Assertions.assertEquals;

class CPFBusinessTest {

    private final CPFBusiness cpfBusiness = new CPFBusiness();

    @ParameterizedTest
    @ValueSource(strings = {"100.000.000-19", "10000003700"})
    void aceitaCpfComDigitosVerificadoresCorretos(String cpf) {
        assertEquals("CPF Válido", cpfBusiness.validarCPF(cpf));
    }

    @Test
    void rejeitaCpfComMenosDeOnzeCaracteres() {
        assertEquals("CPF Inválido", cpfBusiness.validarCPF("123"));
    }

    @Test
    void rejeitaCpfComLetraMesmoComOnzeCaracteres() {
        assertEquals("CPF Inválido", cpfBusiness.validarCPF("100.000.000-1a"));
    }

    @ParameterizedTest
    @ValueSource(strings = {
            "00000000000", "11111111111", "22222222222", "33333333333", "44444444444",
            "55555555555", "66666666666", "77777777777", "88888888888", "99999999999"
    })
    void rejeitaCpfComTodosOsDigitosIguais(String cpf) {
        assertEquals("CPF Inválido", cpfBusiness.validarCPF(cpf));
    }

    @Test
    void rejeitaCpfComDigitoVerificadorIncorreto() {
        assertEquals("CPF Inválido", cpfBusiness.validarCPF("10000003701"));
    }
}
