package com.umamifoods;

import java.util.TimeZone;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication(scanBasePackages = "com.umamifoods.api")
public class UmamiFoodsApiApplication {

    // Horário do Brasil em tudo o que a API grava (pedidos, cadastros, mensagens), em qualquer computador.
    public static final String FUSO = "America/Sao_Paulo";

    public static void main(String[] args) {
        TimeZone.setDefault(TimeZone.getTimeZone(FUSO));
        SpringApplication.run(UmamiFoodsApiApplication.class, args);
    }
}
