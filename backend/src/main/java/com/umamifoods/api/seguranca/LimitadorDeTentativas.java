package com.umamifoods.api.seguranca;

import java.util.ArrayDeque;
import java.util.Deque;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import com.umamifoods.api.exception.MuitasTentativasException;

@Component
public class LimitadorDeTentativas {

    private final Map<String, Deque<Long>> tentativas = new ConcurrentHashMap<>();
    private final int maximo;
    private final long janelaMs;

    public LimitadorDeTentativas(
            @Value("${umami.seguranca.tentativas-maximas:5}") int maximo,
            @Value("${umami.seguranca.janela-minutos:15}") int janelaMinutos) {
        this.maximo = maximo;
        this.janelaMs = janelaMinutos * 60_000L;
    }

    public void registrar(String chave) {
        long agora = System.currentTimeMillis();
        if (tentativas.size() > 5000) {
            purgar(agora); // evita crescer sem limite com e-mails/IPs inventados
        }
        Deque<Long> fila = tentativas.computeIfAbsent(chave, k -> new ArrayDeque<>());
        synchronized (fila) {
            while (!fila.isEmpty() && agora - fila.peekFirst() > janelaMs) {
                fila.pollFirst();
            }
            if (fila.size() >= maximo) {
                throw new MuitasTentativasException(
                        "Muitas tentativas em pouco tempo. Aguarde alguns minutos e tente de novo.");
            }
            fila.addLast(agora);
        }
    }

    private void purgar(long agora) {
        tentativas.entrySet().removeIf(e -> {
            synchronized (e.getValue()) {
                Long ultima = e.getValue().peekLast();
                return ultima == null || agora - ultima > janelaMs;
            }
        });
    }

    public void limpar(String chave) {
        tentativas.remove(chave);
    }
}
