import { useNavigation } from "@react-navigation/native";
import { useCallback, useEffect, useRef, useState } from "react";

import FormEndereco from "../../components/endereco/FormEndereco";
import { Button, Cabecalho, Cartao, FormMessage, LabeledInput, Secao, Tela, Texto } from "../../components/ui";
import { cadastrarUsuario } from "../../services/authService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { onlyDigits } from "../../utils/masks";
import { ENDERECO_VAZIO, montarPayloadCadastro, validarCadastro } from "../../utils/validators";

const FORM_INICIAL = { nome: "", email: "", telefone: "", senha: "", confirmarSenha: "", ...ENDERECO_VAZIO };

export default function CadastroScreen() {
  const navigation = useNavigation();
  const [form, setForm] = useState(FORM_INICIAL);
  const [carregando, setCarregando] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  const alterar = useCallback((campo, valor) => setForm((atual) => ({ ...atual, [campo]: valor })), []);

  async function cadastrar() {
    if (carregando) return;

    const problema = validarCadastro(form);
    if (problema) {
      setFeedback({ type: "erro", message: problema });
      return;
    }

    try {
      setCarregando(true);
      setFeedback(null);
      const resposta = await cadastrarUsuario(montarPayloadCadastro(form));
      setFeedback({ type: "sucesso", message: `${resposta.mensagem} Faça login para continuar.` });

      // Mantém o botão travado até sair da tela (evita cadastro duplicado). popTo volta ao Login existente.
      timer.current = setTimeout(() => navigation.popTo("Login"), 1800);
    } catch (erro) {
      setFeedback({ type: "erro", message: erro?.message ?? "Não foi possível criar a conta." });
      setCarregando(false);
    }
  }

  return (
    <Tela
      cabecalho={
        <Cabecalho titulo="Criar conta" subtitulo="Leva menos de um minuto" onVoltar={() => navigation.goBack()} />
      }
      rodape={
        <>
          <FormMessage type={feedback?.type} message={feedback?.message} style={styles.mensagem} />
          <Button textButton="Criar conta" onPress={cadastrar} loading={carregando} />
        </>
      }
    >
      <Secao titulo="Dados pessoais" style={styles.primeiraSecao} />
      <Cartao>
        <LabeledInput
          label="Nome completo *"
          placeholder="Seu nome"
          value={form.nome}
          onChangeText={(t) => alterar("nome", t.replace(/[^\p{L}\p{M} '’-]/gu, ""))}
          autoCapitalize="words"
          autoComplete="name"
        />
        <LabeledInput
          label="E-mail *"
          placeholder="seu@email.com"
          value={form.email}
          onChangeText={(t) => alterar("email", t)}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
        />
        <LabeledInput
          label="Celular"
          placeholder="DDD + número"
          value={form.telefone}
          onChangeText={(t) => alterar("telefone", onlyDigits(t).slice(0, 11))}
          keyboardType="phone-pad"
          containerStyle={styles.ultimo}
        />
      </Cartao>

      <Secao titulo="Segurança" />
      <Cartao>
        <LabeledInput
          label="Senha *"
          placeholder="Mínimo de 8 caracteres"
          ajuda="Use letras e números."
          value={form.senha}
          onChangeText={(t) => alterar("senha", t)}
          secureTextEntry
          alternarSenha
          autoCapitalize="none"
        />
        <LabeledInput
          label="Confirmar senha *"
          placeholder="Repita a senha"
          value={form.confirmarSenha}
          onChangeText={(t) => alterar("confirmarSenha", t)}
          secureTextEntry
          alternarSenha
          autoCapitalize="none"
          containerStyle={styles.ultimo}
        />
      </Cartao>

      <Secao titulo="Endereço de entrega" />
      <Cartao>
        <FormEndereco valor={form} onChange={alterar} desabilitado={carregando} />
      </Cartao>

      <Texto variante="legenda" cor={colors.textMuted} style={styles.obrigatorios}>
        * Campos obrigatórios
      </Texto>
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  primeiraSecao: { marginTop: 4 },
  ultimo: { marginBottom: 0 },
  obrigatorios: { marginTop: 12 },
  mensagem: { marginBottom: 10 },
}));
