package com.umamifoods.api.config;

import java.util.Arrays;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import com.umamifoods.api.seguranca.AutenticacaoInterceptor;

@Configuration
public class CorsConfig implements WebMvcConfigurer {

    private final AutenticacaoInterceptor autenticacaoInterceptor;
    private final String[] origens;

    // O app no celular não passa por CORS; a lista vale só para o app aberto no navegador.
    public CorsConfig(AutenticacaoInterceptor autenticacaoInterceptor,
            @Value("${umami.cors.origens:http://localhost:8081}") String[] origens) {
        this.autenticacaoInterceptor = autenticacaoInterceptor;
        this.origens = Arrays.stream(origens).map(String::trim).filter(o -> !o.isEmpty()).toArray(String[]::new);
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(origens)
                .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
                .allowedHeaders("Authorization", "Content-Type", "Accept");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(autenticacaoInterceptor).addPathPatterns("/api/**");
    }
}
