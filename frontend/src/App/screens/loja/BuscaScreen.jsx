import { useNavigation } from "@react-navigation/native";
import { useEffect, useState } from "react";
import { TextInput, View } from "react-native";

import GradeProdutos from "../../components/produto/GradeProdutos";
import { BotaoIcone, Carregando, ErroTela, EstadoVazio, Icon, Tela, Texto } from "../../components/ui";
import { useFontesCarregadas } from "../../context/FontesContext";
import { useCarregar } from "../../hooks/useCarregar";
import { useLayout } from "../../hooks/useLayout";
import { buscarProdutosPorTexto } from "../../services/produtoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { estiloDeFonte, VARIANTES } from "../../theme/typography";

const MINIMO_LETRAS = 2;
const ESPERA_DIGITACAO_MS = 350;

export default function BuscaScreen() {
  const navigation = useNavigation();
  const { margem } = useLayout();
  const fontesCarregadas = useFontesCarregadas();

  const [texto, setTexto] = useState("");
  const [termo, setTermo] = useState("");

  useEffect(() => {
    const espera = setTimeout(() => setTermo(texto.trim()), ESPERA_DIGITACAO_MS);
    return () => clearTimeout(espera);
  }, [texto]);

  const buscando = termo.length >= MINIMO_LETRAS;
  const resultados = useCarregar(() => (buscando ? buscarProdutosPorTexto(termo) : Promise.resolve(null)), [termo]);

  const cabecalho = (
    <View style={[styles.topo, { paddingHorizontal: margem }]}>
      <BotaoIcone icone="chevron-left" label="Voltar" onPress={() => navigation.goBack()} />
      <View style={styles.campo}>
        <Icon name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={[styles.entrada, estiloDeFonte(VARIANTES.corpo, fontesCarregadas)]}
          value={texto}
          onChangeText={setTexto}
          placeholder="Buscar arroz, shoyu, hashi…"
          placeholderTextColor={colors.placeholder}
          autoFocus
          autoCorrect={false}
          returnKeyType="search"
          accessibilityLabel="Buscar produtos"
        />
        {texto ? (
          <BotaoIcone icone="x" label="Limpar busca" onPress={() => setTexto("")} style={styles.limpar} />
        ) : null}
      </View>
    </View>
  );

  return (
    <Tela cabecalho={cabecalho}>
      {!buscando ? (
        <EstadoVazio
          icone="search"
          titulo="O que você procura?"
          descricao="Digite o nome do produto, como shoyu, nori ou soba."
        />
      ) : null}
      {buscando && resultados.carregando && !resultados.dados ? <Carregando texto="Buscando..." /> : null}
      {buscando && resultados.erro && !resultados.dados ? (
        <ErroTela mensagem={resultados.erro} onTentarNovamente={resultados.recarregar} />
      ) : null}

      {buscando && resultados.dados ? (
        resultados.dados.length === 0 ? (
          <EstadoVazio
            icone="search"
            titulo="Nada encontrado"
            descricao={`Não achamos produtos para "${termo}". Tente outra palavra.`}
          />
        ) : (
          <>
            <Texto variante="pequeno" cor={colors.textMuted} style={styles.contagem}>
              {`${resultados.dados.length} ${resultados.dados.length === 1 ? "resultado" : "resultados"} para "${termo}"`}
            </Texto>
            <GradeProdutos
              produtos={resultados.dados}
              onAbrir={(p) => navigation.navigate("Produto", { idProduto: p.idProduto })}
            />
          </>
        )
      ) : null}
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  topo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingTop: 10,
    paddingBottom: 8,
    backgroundColor: colors.appBackground,
  },
  campo: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    height: 52,
    paddingLeft: 16,
    borderRadius: raio.md,
    backgroundColor: colors.cartao,
  },
  entrada: { flex: 1, minWidth: 0, height: 52, color: colors.textPrimary, fontSize: 15 },
  limpar: { width: 36, height: 36, backgroundColor: "transparent" },
  contagem: { marginBottom: 12 },
}));
