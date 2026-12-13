package com.youtube.yMontemorCR7.aula3.business;

import org.jspecify.annotations.NonNull;
import org.springframework.stereotype.Service;

@Service
public class CPFBusiness {

    public @NonNull String validarCPF(String cpf) {
        return validaCPF(cpf) ? "CPF Válido" : "CPF Inválido";
    }
    private Boolean validaCPF(String cpf){
        // Limpar a String
        cpf = cpf
                .replace(".", "")
                .replace("-", "");
        ;

        // Verificar se o CPF tem 11 caracteres;
        if(cpf.length()!= 11){
            return false;
        }

        //Transformar em número
        try{
            Double cpfDouble = Double.parseDouble(cpf);
        } catch (NumberFormatException e){
            return false;
        }

        // Validar o CPF
        if (cpf.equals("00000000000") ||
                cpf.equals("11111111111") ||
                cpf.equals("22222222222") || cpf.equals("33333333333") ||
                cpf.equals("44444444444") || cpf.equals("55555555555") ||
                cpf.equals("66666666666") || cpf.equals("77777777777") ||
                cpf.equals("88888888888") || cpf.equals("99999999999")
            ){
            return (false);
            }

        return validarNumerosDoCPF(cpf);
    }

    private boolean validarNumerosDoCPF(String cpf){
        int d1, d2;
        int digito1, digito2, resto;
        int digitoCPF;
        String nDigResult;

        d1 = d2 = 0;
        digito1 = digito2 = resto = 0;

        for (int nCount = 1; nCount < cpf.length() - 1; nCount++) {
            digitoCPF = Integer.valueOf(cpf.substring(nCount - 1, nCount)).intValue();

            // multiplique a ultima casa por 2 a seguinte por 3 a seguinte por 4
            // e assim por diante.
            d1 = d1 + (11 - nCount) * digitoCPF;

            // para o segundo digito repita o procedimento incluindo o primeiro
            // digito calculado no passo anterior.
            d2 = d2 + (12 - nCount) * digitoCPF;
        };

        // Primeiro resto da divisão por 11.
        resto = (d1 % 11);

        // Se o resultado for 0 ou 1 o digito é 0 caso contrário o digito é 11
        // menos o resultado anterior.
        if (resto < 2)
            digito1 = 0;
        else
            digito1 = 11 - resto;

        d2 += 2 * digito1;

        // Segundo resto da divisão por 11.
        resto = (d2 % 11);

        // Se o resultado for 0 ou 1 o digito é 0 caso contrário o digito é 11
        // menos o resultado anterior.
        if (resto < 2)
            digito2 = 0;
        else
            digito2 = 11 - resto;

        // Digito verificador do CPF que está sendo validado.
        String nDigVerific = cpf.substring(cpf.length() - 2, cpf.length());

        // Concatenando o primeiro resto com o segundo.
        nDigResult = String.valueOf(digito1) + String.valueOf(digito2);

        // comparar o digito verificador do cpf com o primeiro resto + o segundo
        // resto.
        return nDigVerific.equals(nDigResult);
    }
}
