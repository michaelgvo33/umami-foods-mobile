import { useNavigation } from "@react-navigation/native";
import { View } from "react-native";

import { Entrada } from "../../components/efeitos";
import LogoMarca from "../../components/marca/LogoMarca";
import { Cabecalho, Cartao, Icon, Imagem, Secao, Tela, Texto } from "../../components/ui";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { fotoDaCategoria, fotoDoProduto } from "../../utils/imagens";

export const TEXTO_SOBRE =
  "A Umami Foods é uma distribuidora de produtos orientais (arroz para sushi, nori, molhos, massas, utensílios e embalagens) voltada para restaurantes, mercados e operações de delivery.";

const LINHAS = [
  { nome: "Arroz para sushi", categoria: "Arroz" },
  { nome: "Nori", produto: "Nori para Sushi" },
  { nome: "Molhos", categoria: "Molhos" },
  { nome: "Massas", categoria: "Massas" },
  { nome: "Utensílios", categoria: "Utensílios" },
  { nome: "Embalagens", categoria: "Embalagens" },
];

const CLIENTES = [
  { icone: "home", titulo: "Restaurantes", texto: "Insumos para a cozinha e o salão" },
  { icone: "grid", titulo: "Mercados", texto: "Produtos para a prateleira" },
  { icone: "truck", titulo: "Delivery", texto: "Embalagens e itens para a entrega" },
];

export default function SobreScreen() {
  const navigation = useNavigation();

  return (
    <Tela cabecalho={<Cabecalho titulo="Sobre nós" onVoltar={() => navigation.goBack()} />}>
      <Entrada distancia={12}>
        <Cartao style={styles.destaque}>
          <LogoMarca size={56} />
          <Texto variante="subtitulo" accessibilityRole="header" style={styles.titulo}>
            Umami{" "}
            <Texto variante="subtitulo" cor={colors.primary}>
              Foods
            </Texto>
          </Texto>
          <Texto variante="corpo" cor={colors.textSecondary} style={styles.texto}>
            {TEXTO_SOBRE}
          </Texto>
        </Cartao>
      </Entrada>

      <Entrada atraso={80}>
        <Secao titulo="O que distribuímos" />
        <View style={styles.linhas}>
          {LINHAS.map((linha) => (
            <View key={linha.nome} style={styles.linha}>
              <Imagem
                uri={linha.produto ? fotoDoProduto({ nome: linha.produto }) : fotoDaCategoria(linha.categoria)}
                larguraExibida={36}
                style={styles.foto}
              />
              <Texto variante="pequenoMedio" numberOfLines={1}>
                {linha.nome}
              </Texto>
            </View>
          ))}
        </View>
      </Entrada>

      <Entrada atraso={140}>
        <Secao titulo="Para quem" />
        <View style={styles.clientes}>
          {CLIENTES.map((cliente) => (
            <Cartao key={cliente.titulo} style={styles.cliente}>
              <View style={styles.icone}>
                <Icon name={cliente.icone} size={20} color={colors.primary} strokeWidth={2.2} />
              </View>
              <View style={styles.flex}>
                <Texto variante="pequenoForte">{cliente.titulo}</Texto>
                <Texto variante="legenda" cor={colors.textMuted}>
                  {cliente.texto}
                </Texto>
              </View>
            </Cartao>
          ))}
        </View>
      </Entrada>
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  destaque: { alignItems: "center", paddingVertical: 24, gap: 10 },
  titulo: { marginTop: 4 },
  texto: { textAlign: "center", lineHeight: 23 },
  linhas: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  linha: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingVertical: 6,
    paddingLeft: 6,
    paddingRight: 14,
    borderRadius: raio.pilula,
    backgroundColor: colors.superficie,
    borderWidth: 1,
    borderColor: colors.border,
  },
  foto: { width: 30, height: 30, borderRadius: 15 },
  clientes: { gap: 10 },
  cliente: { flexDirection: "row", alignItems: "center", gap: 14 },
  icone: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  flex: { flex: 1, minWidth: 0 },
}));
