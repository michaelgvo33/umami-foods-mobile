package com.umamifoods.api.exception;

public class CredenciaisInvalidasException extends RegraNegocioException {

    public CredenciaisInvalidasException() {
        super("E-mail ou senha inválidos.");
    }
}
