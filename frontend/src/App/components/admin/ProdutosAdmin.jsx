import { useMemo, useState } from "react";
import { View } from "react-native";

import { useFotoDoProduto } from "../../context/CatalogoContext";
import { useCarregar } from "../../hooks/useCarregar";
import { listarTodosProdutos } from "../../services/adminService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { semAcentos } from "../../utils/texto";
import { PrecoDoProduto } from "../produto/Preco";
import { Button, Cartao, Carregando, ErroTela, Imagem, LabeledInput, Texto } from "../ui";

function Etiqueta({ texto, fundo, cor }) {
  return (
    <View style={[styles.etiqueta, { backgroundColor: fundo }]}>
      <Texto variante="legendaForte" cor={cor}>
        {texto}
      </Texto>
    </View>
  );
}

export default function ProdutosAdmin({ onAbrirProduto, onNovoProduto }) {
  const produtos = useCarregar(listarTodosProdutos, []);
  const fotoDe = useFotoDoProduto();
  const [busca, setBusca] = useState("");

  const lista = useMemo(() => {
    const termo = semAcentos(busca).trim();
    const todos = produtos.dados ?? [];
    return termo ? todos.filter((p) => semAcentos(`${p.nome} ${p.nomeCategoria}`).includes(termo)) : todos;
  }, [produtos.dados, busca]);

  return (
    <View style={styles.coluna}>
      <LabeledInput label="Buscar produto" placeholder="Nome ou categoria" value={busca} onChangeText={setBusca} />
      <Button textButton="Novo produto" icone="plus" variant="outline" onPress={onNovoProduto} />

      {produtos.carregando && !produtos.dados ? <Carregando /> : null}
      {produtos.erro && !produtos.dados ? (
        <ErroTela mensagem={produtos.erro} onTentarNovamente={produtos.recarregar} />
      ) : null}

      {lista.map((p) => (
        <Cartao
          key={p.idProduto}
          onPress={() => onAbrirProduto(p)}
          style={styles.linha}
          accessibilityLabel={`Editar ${p.nome}`}
        >
          <Imagem uri={fotoDe(p)} larguraExibida={64} style={styles.foto} />
          <View style={styles.textos}>
            <Texto variante="pequenoForte" numberOfLines={2}>
              {p.nome}
            </Texto>
            <PrecoDoProduto produto={p} />
            <View style={styles.etiquetas}>
              <Etiqueta
                texto={`${p.estoque ?? 0} em estoque`}
                fundo={(p.estoque ?? 0) <= 10 ? colors.errorBackground : colors.bordaSuave}
                cor={(p.estoque ?? 0) <= 10 ? colors.errorText : colors.textSecondary}
              />
              {p.destaque ? <Etiqueta texto="Destaque" fundo={colors.douradoFundo} cor={colors.douradoTexto} /> : null}
              {!p.ativo ? <Etiqueta texto="Inativo" fundo={colors.bordaSuave} cor={colors.textMuted} /> : null}
            </View>
          </View>
        </Cartao>
      ))}
    </View>
  );
}

const styles = criarEstilos(() => ({
  coluna: { gap: 12 },
  linha: { flexDirection: "row", alignItems: "center", gap: 12, padding: 10 },
  foto: { width: 64, height: 64, borderRadius: raio.sm },
  textos: { flex: 1, minWidth: 0, gap: 4 },
  etiquetas: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  etiqueta: { borderRadius: raio.pilula, paddingHorizontal: 8, paddingVertical: 2 },
}));
