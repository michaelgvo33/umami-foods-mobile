# Umami Foods | Versão Mobile

Aplicativo de uma loja de produtos orientais, desenvolvido como Projeto Integrador do curso de Análise e Desenvolvimento de Sistemas no SENAC. Nesta versão, construí o sistema completo: o app para celular e navegador, a API que guarda e protege os dados, e o banco de dados.

> A versão desktop, feita em Angular, está em [umami-foods](https://github.com/michaelgvo33/umami-foods).

![Telas do app Umami Foods](testes/capturas/v4.4/telas-vidro-claro.jpg)

## O que o app faz

**Para o cliente**
- Cadastro, login e recuperação de senha por código
- Catálogo com busca, categorias, promoções e página de detalhe de cada produto
- Carrinho, checkout com Pix ou cartão e acompanhamento dos pedidos
- Perfil com foto, endereços, favoritos e histórico
- Tema claro e escuro

**Para o administrador**
- Painel com resumo de vendas
- Gestão de produtos e atualização do status dos pedidos

## Tecnologias

| Camada | Tecnologias |
| --- | --- |
| App | React Native, Expo, JavaScript |
| API | Java 17, Spring Boot, Spring Data JPA |
| Banco | MySQL |
| Testes | JUnit e Mockito (API), Jest (app), testes de integração, desempenho e ponta a ponta no navegador |

## Destaques técnicos

- **Autenticação por token**: o token é aleatório, e o banco guarda só o hash SHA-256 dele, com uma sessão por aparelho.
- **Senhas com BCrypt** e limite de tentativas no login e na recuperação de senha, contra força bruta.
- **Controle de acesso**: cada cliente só enxerga os próprios dados, e as rotas de administração exigem o papel ADMIN.
- **Erros padronizados**: a API responde sempre no mesmo formato e com o status HTTP correto.
- **Testes automatizados**: 77 testes unitários no app e testes JUnit na API, além de testes de ponta a ponta em telas de 360 px a 1280 px.

## Estrutura

| Pasta | Conteúdo |
| --- | --- |
| `frontend/` | App Expo (celular e navegador) |
| `backend/` | API Spring Boot (porta 8080) |
| `database/` | Scripts SQL de estrutura, dados iniciais e consultas |
| `docs/` | Como rodar, documentação da API, testes e histórico de versões |
| `testes/` | Testes de integração, desempenho e navegador |

## Como rodar

Você precisa de Node.js, Java 17 e um MySQL.

```bash
npm install
```

Copie `.env.example` para `.env` e preencha os dados do banco. Depois:

```bash
npm start
```

Esse comando liga a API e o app juntos e abre o navegador. O passo a passo completo está em [docs/COMO-RODAR.md](docs/COMO-RODAR.md), e as rotas da API em [docs/API.md](docs/API.md).

Para rodar os testes unitários:

```bash
npm test
```

---

Desenvolvido por **Michael Gouveia** · [LinkedIn](https://www.linkedin.com/in/michael-gouveiia/) · [Portfólio](https://michaelgvo33.github.io)
