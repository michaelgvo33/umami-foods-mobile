/*
 * Sobe a aplicação inteira (Spring + banco). Precisa de um MySQL acessível, então só roda quando
 * a variável UMAMI_TESTE_BANCO=1 estiver definida:  UMAMI_TESTE_BANCO=1 ./mvnw test
 * (Antes ficava no pacote "umami_foods_api" e o Spring nem achava a aplicação: o teste sempre falhava.)
 */

package com.umamifoods;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.condition.EnabledIfEnvironmentVariable;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
@EnabledIfEnvironmentVariable(named = "UMAMI_TESTE_BANCO", matches = "1")
class UmamiFoodsApiApplicationTests {

    @Test
    void contextLoads() {
    }
}
