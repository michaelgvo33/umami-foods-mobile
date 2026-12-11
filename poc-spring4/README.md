# POC: Spring Boot 4.1.3 + MySQL 5.7 da faculdade

Projeto separado da API (nada em `backend/` ou `frontend/` muda). Só **lê** 5 produtos:
`ddl-auto=none` e conexão em modo somente leitura, então o MySQL recusa qualquer gravação.

Versões: Spring Boot 4.1.3, código para Java 17, Hibernate 7.4 com `MySQLLegacyDialect`
(`hibernate-community-dialects`), driver `mysql-connector-j` 26.10.

## Rodar

Precisa do `.env` na pasta principal do projeto (o mesmo da API) e da rede do SENAC (ou VPN).

```
cd poc-spring4
.\mvnw.cmd -B spring-boot:run
```

Saída esperada: versão do Spring Boot e do Java, versão do MySQL, `conexão só leitura: true`,
o dialeto `MySQLLegacyDialect` e os 5 primeiros produtos.
