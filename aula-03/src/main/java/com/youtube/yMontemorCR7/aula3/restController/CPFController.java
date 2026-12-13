package com.youtube.yMontemorCR7.aula3.restController;

import com.youtube.yMontemorCR7.aula3.business.CPFBusiness;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CPFController {

    @Autowired
    CPFBusiness cpfBusiness;

    @GetMapping
    public String validaCPF(
            @RequestBody
            String cpf
    ) {
        return cpfBusiness.validarCPF(cpf);
    }
}
