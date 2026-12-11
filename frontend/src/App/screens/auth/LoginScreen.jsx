import { useNavigation, useRoute } from "@react-navigation/native";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { AlternadorTema, Entrada } from "../../components/efeitos";
import Logo from "../../components/marca/Logo";
import { Button, FormMessage, Imagem, LabeledInput, Tela, Texto } from "../../components/ui";
import { useAuth } from "../../context/AuthContext";
import { useLayout } from "../../hooks/useLayout";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, sombraFlutuante, TOQUE_MINIMO } from "../../theme/layout";
import { fotoDoProduto } from "../../utils/imagens";

// Produtos do catálogo que mostram, logo na abertura, que a loja é uma distribuidora oriental.
const PRODUTOS_DO_TOPO = ["Shoyu Kikkoman 500ml", "Nori Yaki Premium 100g", "Hashi Bambu 100 pares"];

export default function LoginScreen() {
  const navigation = useNavigation();
  const { params } = useRoute();
  const { signIn } = useAuth();
  const { largura, margem } = useLayout();

  const [email, setEmail] = useState(params?.email ?? "");
  const [emailRecebido, setEmailRecebido] = useState(params?.email);
  if (params?.email !== emailRecebido) {
    setEmailRecebido(params?.email);
    if (params?.email) setEmail(params.email);
  }
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function entrar() {
    if (carregando) return;

    if (!email.trim() || !senha) {
      setFeedback({ type: "erro", message: "Preencha o e-mail e a senha." });
      return;
    }

    try {
      setCarregando(true);
      setFeedback(null);
      await signIn(email.trim().toLowerCase(), senha);
      // Sem navigate: com a sessão criada, o AppNavigator troca sozinho para as abas do app.
    } catch (erro) {
      setFeedback({ type: "erro", message: erro?.message ?? "Não foi possível entrar." });
    } finally {
      setCarregando(false);
    }
  }

  const alturaTopo = Math.round(Math.min(Math.max(largura * 0.78, 280), 330));

  return (
    <Tela semMargem topoColado fundo={colors.cartao}>
      <View style={[styles.topo, { height: alturaTopo }]}>
        <Text style={styles.kanji} allowFontScaling={false} accessibilityElementsHidden importantForAccessibility="no">
          旨
        </Text>
        <View style={[styles.tema, { right: margem }]}>
          <AlternadorTema />
        </View>

        <Entrada distancia={12} style={styles.centroTopo}>
          <View style={styles.marca}>
            <Logo tamanho={44} />
          </View>
          <View style={styles.produtos} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {PRODUTOS_DO_TOPO.map((nome, indice) => (
              <View key={nome} style={[styles.produto, indice === 1 && styles.produtoMeio]}>
                <Imagem uri={fotoDoProduto({ nome })} larguraExibida={72} style={styles.produtoFoto} />
              </View>
            ))}
          </View>
        </Entrada>
      </View>

      <Entrada distancia={16} style={[styles.formulario, { paddingHorizontal: margem }]}>
        <Texto variante="display" accessibilityRole="header">
          Bem-vindo de volta
        </Texto>
        <Texto variante="corpo" cor={colors.textMuted} style={styles.subtitulo}>
          Distribuidora de produtos orientais para o seu restaurante, mercado ou delivery.
        </Texto>

        <LabeledInput
          label="E-mail"
          placeholder="seu@email.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          editable={!carregando}
        />
        <LabeledInput
          label="Senha"
          placeholder="Digite sua senha"
          value={senha}
          onChangeText={setSenha}
          secureTextEntry
          alternarSenha
          autoCapitalize="none"
          autoComplete="password"
          editable={!carregando}
          returnKeyType="go"
          onSubmitEditing={entrar}
          containerStyle={styles.semMargem}
        />
        <Pressable
          style={styles.esqueceu}
          onPress={() => navigation.navigate("RecuperarSenha", { email: email.trim() })}
          accessibilityRole="button"
        >
          <Texto variante="pequenoForte" cor={colors.primary}>
            Esqueci minha senha
          </Texto>
        </Pressable>

        <FormMessage type={feedback?.type} message={feedback?.message} />
        <Button textButton="Entrar" onPress={entrar} loading={carregando} />

        <View style={styles.cadastro}>
          <Texto variante="corpo" cor={colors.textMuted}>
            Ainda não tem conta?
          </Texto>
          <Pressable
            onPress={() => navigation.navigate("Cadastro")}
            disabled={carregando}
            style={styles.cadastroLink}
            accessibilityRole="button"
          >
            <Texto variante="corpoForte" cor={colors.primary}>
              Cadastre seu negócio
            </Texto>
          </Pressable>
        </View>
      </Entrada>
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  topo: {
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    overflow: "hidden",
    backgroundColor: colors.primaryFundo,
    alignItems: "center",
    justifyContent: "center",
  },
  kanji: {
    position: "absolute",
    right: -14,
    bottom: -28,
    fontSize: 200,
    lineHeight: 230,
    fontWeight: "800",
    color: "rgba(255, 255, 255, 0.14)",
  },
  tema: { position: "absolute", top: 16 },
  centroTopo: { alignItems: "center", gap: 22, paddingTop: 20 },
  marca: {
    paddingVertical: 10,
    paddingLeft: 10,
    paddingRight: 20,
    borderRadius: raio.pilula,
    backgroundColor: colors.cartao,
    ...sombraFlutuante("rgba(0, 0, 0, 0.18)", 8, 24),
  },
  produtos: { flexDirection: "row", alignItems: "center" },
  produto: {
    width: 76,
    height: 76,
    borderRadius: 38,
    marginHorizontal: -6,
    borderWidth: 3,
    borderColor: colors.cartao,
    overflow: "hidden",
    backgroundColor: colors.placeholderImagem,
  },
  produtoMeio: { width: 92, height: 92, borderRadius: 46, zIndex: 1 },
  produtoFoto: { flex: 1 },
  formulario: { paddingTop: 26 },
  subtitulo: { marginTop: 6, marginBottom: 22 },
  semMargem: { marginBottom: 0 },
  esqueceu: {
    alignSelf: "flex-end",
    minHeight: TOQUE_MINIMO,
    justifyContent: "center",
    marginBottom: 8,
  },
  cadastro: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 6,
    marginTop: 26,
  },
  cadastroLink: { minHeight: TOQUE_MINIMO, justifyContent: "center" },
}));
