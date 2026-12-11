import { useNavigation, useRoute } from "@react-navigation/native";
import { useState } from "react";
import { View } from "react-native";

import { Button, Cabecalho, FormMessage, Icon, LabeledInput, Tela, Texto } from "../../components/ui";
import { redefinirSenha, solicitarCodigoDeSenha } from "../../services/authService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { isValidEmail } from "../../utils/masks";
import { validarNovaSenha } from "../../utils/validators";

const ETAPAS = 3;

const emailMascarado = (email) => {
  const [usuario, dominio] = email.split("@");
  return dominio ? `${usuario.charAt(0)}•••@${dominio}` : email;
};

function Progresso({ etapa }) {
  return (
    <View style={styles.progresso} accessibilityLabel={`Etapa ${etapa} de ${ETAPAS}`}>
      {Array.from({ length: ETAPAS }, (_, i) => (
        <View key={i} style={[styles.passo, i < etapa && styles.passoFeito]} />
      ))}
    </View>
  );
}

export default function RecuperarSenhaScreen() {
  const navigation = useNavigation();
  const { params } = useRoute();

  const [etapa, setEtapa] = useState(1);
  const [email, setEmail] = useState(params?.email ?? "");
  const [codigo, setCodigo] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [modoDemonstracao, setModoDemonstracao] = useState(false);
  const [minutos, setMinutos] = useState(15);
  const [carregando, setCarregando] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function enviarCodigo() {
    if (carregando) return;
    if (!isValidEmail(email)) {
      setFeedback({ type: "erro", message: "Digite o e-mail da sua conta. Exemplo: nome@email.com." });
      return;
    }
    try {
      setCarregando(true);
      setFeedback(null);
      const resposta = await solicitarCodigoDeSenha(email);
      setModoDemonstracao(resposta?.modoDemonstracao === true);
      setMinutos(resposta?.minutosValidade ?? 15);
      setCodigo("");
      setEtapa(2);
    } catch (erro) {
      setFeedback({ type: "erro", message: erro?.message ?? "Não foi possível enviar o código." });
    } finally {
      setCarregando(false);
    }
  }

  async function salvarSenha() {
    if (carregando) return;
    if (codigo.replace(/\D/g, "").length !== 6) {
      setFeedback({ type: "erro", message: "O código tem 6 dígitos." });
      return;
    }
    const problema = validarNovaSenha(novaSenha, confirmarSenha);
    if (problema) {
      setFeedback({ type: "erro", message: problema });
      return;
    }
    try {
      setCarregando(true);
      setFeedback(null);
      await redefinirSenha({ email, codigo, novaSenha, confirmarSenha });
      setEtapa(3);
    } catch (erro) {
      setFeedback({ type: "erro", message: erro?.message ?? "Não foi possível alterar a senha." });
    } finally {
      setCarregando(false);
    }
  }

  const irParaLogin = () => navigation.popTo("Login", { email: email.trim().toLowerCase() });

  return (
    <Tela
      fundo={colors.background}
      cabecalho={<Cabecalho titulo="Recuperar senha" onVoltar={() => navigation.goBack()} semBorda />}
    >
      <Progresso etapa={etapa} />

      {etapa === 1 ? (
        <View style={styles.bloco}>
          <Texto variante="rotulo" cor={colors.primary}>
            ETAPA 1 DE 3
          </Texto>
          <Texto variante="display">Esqueceu a senha?</Texto>
          <Texto variante="corpo" cor={colors.textSecondary}>
            Informe o e-mail da sua conta. Vamos gerar um código de 6 dígitos para você criar uma senha nova.
          </Texto>
          <LabeledInput
            label="E-mail"
            placeholder="seu@email.com"
            value={email}
            onChangeText={(texto) => {
              setEmail(texto);
              setFeedback(null);
            }}
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
            returnKeyType="send"
            onSubmitEditing={enviarCodigo}
            editable={!carregando}
          />
          <FormMessage type={feedback?.type} message={feedback?.message} />
          <Button textButton="Enviar código" onPress={enviarCodigo} loading={carregando} />
        </View>
      ) : null}

      {etapa === 2 ? (
        <View style={styles.bloco}>
          <Texto variante="rotulo" cor={colors.primary}>
            ETAPA 2 DE 3
          </Texto>
          <Texto variante="display">Digite o código</Texto>
          <Texto variante="corpo" cor={colors.textSecondary}>
            {`Se ${emailMascarado(email.trim())} tiver conta, o código vale por ${minutos} minutos.`}
          </Texto>

          {modoDemonstracao ? (
            <View style={styles.demonstracao} accessibilityLiveRegion="polite">
              <Texto variante="pequeno" cor={colors.douradoTexto}>
                Modo demonstração (sem servidor de e-mail): o código aparece no terminal da API, onde o npm start está
                rodando.
              </Texto>
            </View>
          ) : null}

          <LabeledInput
            label="Código de 6 dígitos"
            placeholder="000000"
            value={codigo}
            onChangeText={(texto) => {
              setCodigo(texto.replace(/\D/g, "").slice(0, 6));
              setFeedback(null);
            }}
            keyboardType="number-pad"
            autoComplete="one-time-code"
            textContentType="oneTimeCode"
            maxLength={6}
            editable={!carregando}
          />
          <LabeledInput
            label="Nova senha"
            placeholder="Mínimo de 8 caracteres"
            ajuda="Use letras e números."
            value={novaSenha}
            onChangeText={setNovaSenha}
            secureTextEntry
            alternarSenha
            autoCapitalize="none"
            autoComplete="new-password"
            editable={!carregando}
          />
          <LabeledInput
            label="Confirmar nova senha"
            placeholder="Repita a nova senha"
            value={confirmarSenha}
            onChangeText={setConfirmarSenha}
            secureTextEntry
            alternarSenha
            autoCapitalize="none"
            autoComplete="new-password"
            returnKeyType="done"
            onSubmitEditing={salvarSenha}
            editable={!carregando}
          />
          <FormMessage type={feedback?.type} message={feedback?.message} />
          <Button textButton="Salvar nova senha" onPress={salvarSenha} loading={carregando} />
          <Button textButton="Reenviar código" variant="ghost" onPress={enviarCodigo} disabled={carregando} />
        </View>
      ) : null}

      {etapa === 3 ? (
        <View style={[styles.bloco, styles.centro]}>
          <View style={styles.ok}>
            <Icon name="check" size={32} color={colors.successText} strokeWidth={3} />
          </View>
          <Texto variante="display" alinhamento="center">
            Senha alterada!
          </Texto>
          <Texto variante="corpo" cor={colors.textSecondary} alinhamento="center">
            Por segurança, saímos da sua conta em todos os aparelhos. Entre com a nova senha.
          </Texto>
          <Button textButton="Entrar com a nova senha" onPress={irParaLogin} style={styles.largo} />
        </View>
      ) : null}
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  progresso: { flexDirection: "row", gap: 6, marginTop: 4, marginBottom: 20 },
  passo: { flex: 1, height: 4, borderRadius: 2, backgroundColor: colors.primarySoft },
  passoFeito: { backgroundColor: colors.primary },
  bloco: { gap: 14 },
  centro: { alignItems: "center" },
  demonstracao: { padding: 12, borderRadius: 12, backgroundColor: colors.douradoFundo },
  ok: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.successBackground,
  },
  largo: { alignSelf: "stretch" },
}));
