import { View } from "react-native";

import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { superficie } from "../../theme/layout";
import { nomeCurtoDaCategoria } from "../../utils/catalogo";
import { fotoDaCategoria } from "../../utils/imagens";
import Pressionavel from "../efeitos/Pressionavel";
import Imagem from "../ui/Imagem";
import Texto from "../ui/Texto";

export default function CategoriaCard({ categoria, ativa = false, onPress, largura, bloco = false }) {
  const larguraItem = largura ?? 68;
  if (bloco) {
    const fotoBloco = Math.round(Math.min(84, Math.max(56, larguraItem * 0.62)));
    return (
      <Pressionavel
        onPress={onPress}
        escala={0.93}
        escalaHover={1.04}
        style={[styles.bloco, { width: larguraItem }, ativa && styles.blocoAtivo]}
        accessibilityRole="button"
        accessibilityState={{ selected: ativa }}
        accessibilityLabel={`Categoria ${categoria.nome}`}
      >
        <View style={[styles.blocoFoto, { width: fotoBloco, height: fotoBloco, borderRadius: fotoBloco / 2 }]}>
          <Imagem
            uri={fotoDaCategoria(categoria.nome)}
            larguraExibida={fotoBloco}
            style={[styles.foto, { borderRadius: fotoBloco / 2 }]}
          />
        </View>
        <Texto
          variante="pequenoForte"
          cor={ativa ? colors.primary : colors.textPrimary}
          alinhamento="center"
          numberOfLines={1}
          style={styles.blocoNome}
        >
          {nomeCurtoDaCategoria(categoria.nome)}
        </Texto>
      </Pressionavel>
    );
  }
  const foto = Math.min(64, Math.max(48, larguraItem - 14));

  return (
    <Pressionavel
      onPress={onPress}
      escala={0.9}
      escalaHover={1.05}
      style={[styles.item, { width: larguraItem }]}
      accessibilityRole="button"
      accessibilityState={{ selected: ativa }}
      accessibilityLabel={`Categoria ${categoria.nome}`}
    >
      <View style={[styles.anel, { width: foto, height: foto, borderRadius: foto / 2 }, ativa && styles.anelAtivo]}>
        <Imagem
          uri={fotoDaCategoria(categoria.nome)}
          larguraExibida={foto}
          style={[styles.foto, { borderRadius: foto / 2 }]}
        />
      </View>
      <Texto
        variante={ativa ? "legendaForte" : "legenda"}
        cor={ativa ? colors.primary : colors.textPrimary}
        alinhamento="center"
        numberOfLines={1}
        style={styles.nome}
      >
        {nomeCurtoDaCategoria(categoria.nome)}
      </Texto>
    </Pressionavel>
  );
}

const styles = criarEstilos(() => ({
  item: { alignItems: "center", gap: 6 },
  anel: {
    padding: 2,
    borderWidth: 2,
    borderColor: "transparent",
  },
  anelAtivo: { borderColor: colors.primary },
  foto: { flex: 1 },
  nome: { fontSize: 11.5, width: "100%" },
  bloco: {
    alignItems: "center",
    gap: 10,
    paddingTop: 14,
    paddingBottom: 12,
    paddingHorizontal: 6,
    borderRadius: 22,
    ...superficie(colors),
  },
  blocoAtivo: { borderColor: colors.primary, backgroundColor: colors.primarySoft },
  blocoFoto: { overflow: "hidden", backgroundColor: colors.placeholderImagem },
  blocoNome: { width: "100%" },
}));
