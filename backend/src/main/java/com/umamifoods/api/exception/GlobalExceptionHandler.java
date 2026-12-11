package com.umamifoods.api.exception;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpMediaTypeNotAcceptableException;
import org.springframework.web.HttpMediaTypeNotSupportedException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;

// A causa técnica de um erro (SQL, nomes de tabelas, stack trace) vai só para o log da API, nunca para a resposta.
@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger LOG = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(CredenciaisInvalidasException.class)
    public ResponseEntity<Map<String, String>> tratarCredenciais(CredenciaisInvalidasException erro) {
        return resposta(HttpStatus.UNAUTHORIZED, erro.getMessage());
    }

    @ExceptionHandler(RegraNegocioException.class)
    public ResponseEntity<Map<String, String>> tratarRegra(RegraNegocioException erro) {
        return resposta(HttpStatus.BAD_REQUEST, erro.getMessage());
    }

    // IllegalArgumentException que não é RegraNegocioException vem de bibliotecas, com texto técnico.
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> tratarArgumentoInvalido(IllegalArgumentException erro) {
        LOG.warn("Requisição recusada: {}", erro.getMessage());
        return resposta(HttpStatus.BAD_REQUEST, "Requisição inválida. Confira os dados enviados.");
    }

    @ExceptionHandler(RecursoNaoEncontradoException.class)
    public ResponseEntity<Map<String, String>> tratarNaoEncontrado(RecursoNaoEncontradoException erro) {
        return resposta(HttpStatus.NOT_FOUND, erro.getMessage());
    }

    @ExceptionHandler(NaoAutenticadoException.class)
    public ResponseEntity<Map<String, String>> tratarNaoAutenticado(NaoAutenticadoException erro) {
        return resposta(HttpStatus.UNAUTHORIZED, erro.getMessage());
    }

    @ExceptionHandler(AcessoNegadoException.class)
    public ResponseEntity<Map<String, String>> tratarAcessoNegado(AcessoNegadoException erro) {
        return resposta(HttpStatus.FORBIDDEN, erro.getMessage());
    }

    @ExceptionHandler(MuitasTentativasException.class)
    public ResponseEntity<Map<String, String>> tratarMuitasTentativas(MuitasTentativasException erro) {
        return resposta(HttpStatus.TOO_MANY_REQUESTS, erro.getMessage());
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, String>> tratarJsonInvalido(HttpMessageNotReadableException erro) {
        return resposta(HttpStatus.BAD_REQUEST, "Os dados enviados não estão em um formato válido.");
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<Map<String, String>> tratarParametro(MethodArgumentTypeMismatchException erro) {
        return resposta(HttpStatus.BAD_REQUEST, "Parâmetro inválido: " + erro.getName() + ".");
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<Map<String, String>> tratarParametroAusente(MissingServletRequestParameterException erro) {
        return resposta(HttpStatus.BAD_REQUEST, "Falta o parâmetro: " + erro.getParameterName() + ".");
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<Map<String, String>> tratarMetodo(HttpRequestMethodNotSupportedException erro) {
        return resposta(HttpStatus.METHOD_NOT_ALLOWED, "Método " + erro.getMethod() + " não é aceito nesta rota.");
    }

    @ExceptionHandler(HttpMediaTypeNotSupportedException.class)
    public ResponseEntity<Map<String, String>> tratarTipoNaoSuportado(HttpMediaTypeNotSupportedException erro) {
        return resposta(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "Envie os dados em JSON (Content-Type: application/json).");
    }

    @ExceptionHandler(HttpMediaTypeNotAcceptableException.class)
    public ResponseEntity<Map<String, String>> tratarTipoNaoAceito(HttpMediaTypeNotAcceptableException erro) {
        return resposta(HttpStatus.NOT_ACCEPTABLE, "Esta rota responde apenas em JSON.");
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<Map<String, String>> tratarIntegridade(DataIntegrityViolationException erro) {
        LOG.warn("Dados recusados pelo banco: {}", causaRaiz(erro));
        return resposta(HttpStatus.CONFLICT, "O banco de dados recusou os dados enviados.");
    }

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, String>> tratarBanco(DataAccessException erro) {
        LOG.error("Erro de banco de dados", erro);
        return resposta(HttpStatus.INTERNAL_SERVER_ERROR, "Erro no banco de dados. Veja o terminal da API.");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> tratarInesperado(Exception erro) {
        LOG.error("Erro inesperado", erro);
        return resposta(HttpStatus.INTERNAL_SERVER_ERROR, "Erro inesperado no servidor. Tente novamente em instantes.");
    }

    static String causaRaiz(Throwable erro) {
        Throwable atual = erro;
        while (atual.getCause() != null && atual.getCause() != atual) {
            atual = atual.getCause();
        }
        String mensagem = atual.getMessage();
        return mensagem == null ? atual.getClass().getSimpleName() : mensagem;
    }

    private static ResponseEntity<Map<String, String>> resposta(HttpStatus status, String mensagem) {
        return ResponseEntity.status(status).body(Map.of("erro", mensagem == null ? "Erro." : mensagem));
    }
}
