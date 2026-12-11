package com.umamifoods.poc;

import java.sql.Connection;

import javax.sql.DataSource;

import org.hibernate.engine.spi.SessionFactoryImplementor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.SpringBootVersion;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.jdbc.core.JdbcTemplate;

import jakarta.persistence.EntityManagerFactory;

@SpringBootApplication
public class PocApplication {

    public static void main(String[] args) {
        System.exit(SpringApplication.exit(SpringApplication.run(PocApplication.class, args)));
    }

    @Bean
    CommandLineRunner lerProdutos(DataSource dataSource, JdbcTemplate jdbc, EntityManagerFactory emf,
            ProdutoRepository produtos) {
        return new CommandLineRunner() {
            @Override
            public void run(String... args) throws Exception {
                String driver;
                boolean somenteLeitura;
                try (Connection conexao = dataSource.getConnection()) {
                    driver = conexao.getMetaData().getDriverVersion();
                    somenteLeitura = conexao.isReadOnly();
                }
                System.out.println("Spring Boot " + SpringBootVersion.getVersion()
                        + " | rodando no Java " + System.getProperty("java.version"));
                System.out.println("MySQL: " + jdbc.queryForObject("SELECT VERSION()", String.class)
                        + " | driver " + driver + " | conexão só leitura: " + somenteLeitura);
                String dialeto = emf.unwrap(SessionFactoryImplementor.class).getJdbcServices().getDialect()
                        .getClass().getSimpleName();
                System.out.println("Dialeto do Hibernate: " + dialeto);
                System.out.println("5 produtos:");
                produtos.findAll(PageRequest.of(0, 5, Sort.by("idProduto"))).forEach(p ->
                        System.out.printf("  #%d  %s  R$ %.2f%n", p.getIdProduto(), p.getNome(), p.getPreco()));
            }
        };
    }
}
