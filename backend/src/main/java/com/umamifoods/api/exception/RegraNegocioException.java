package com.umamifoods.api.exception;

// Só a mensagem desta exceção vai para o cliente. Ela estende IllegalArgumentException para que
// os testes e o noRollbackFor que já existem continuem valendo.
public class RegraNegocioException extends IllegalArgumentException {

    public RegraNegocioException(String mensagem) {
        super(mensagem);
    }
}
