import { useNavigation, useRoute } from "@react-navigation/native";
import { useState } from "react";
import { View } from "react-native";

import { Entrada } from "../../components/efeitos";
import GradeCategorias from "../../components/produto/GradeCategorias";
import GradeProdutos from "../../components/produto/GradeProdutos";
import { BotaoIcone, Carregando, ErroTela, EstadoVazio, Tela, Texto } from "../../components/ui";
import { useCatalogo } from "../../context/CatalogoContext";
import { useCarregar } from "../../hooks/useCarregar";
import { listarCategorias } from "../../services/categoriaService";
import { listarProdutos } from "../../services/produtoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";

export default function CatalogoScreen() {
  const navigation = useNavigation();
  const { params } = useRoute();

  const categorias = useCarregar(listarCategorias, []);
  const { produtos: catalogo } = useCatalogo();
  const [escolha, setEscolha] = useState({ origem: params?.idCategoria, id: params?.idCategoria ?? null });

  // A Home abre o catálogo já numa categoria: navigate("Catalogo", { idCategoria }).
  // Quando esse parâmetro muda, ele passa a valer (ajuste durante a renderização, sem efeito extra).
  if (escolha.origem !== params?.idCategoria) {
    setEscolha({ origem: params?.idCategoria, id: params?.idCategoria ?? escolha.id });
  }
  const selecionada = escolha.id;
  const setSelecionada = (id) => setEscolha((atual) => ({ ...atual, id }));

  const lista = categorias.dados ?? [];
  const idAtual = selecionada ?? lista[0]?.idCategoria ?? null;
  const atual = lista.find((categoria) => categoria.idCategoria === idAtual);

  // A resposta guarda de qual categoria ela é: ao trocar de categoria, a lista antiga não pode
  // aparecer (antes os produtos da categoria anterior ficavam na tela até a API responder).
  const produtos = useCarregar(
    () =>
      idAtual == null
        ? Promise.resolve({ idCategoria: null, itens: [] })
        : listarProdutos({ idCategoria: idAtual }).then((itens) => ({ idCategoria: idAtual, itens })),
    [idAtual],
  );
  const doServidor = produtos.dados?.idCategoria === idAtual ? produtos.dados.itens : null;
  const daMemoria = catalogo.length > 0 ? catalogo.filter((p) => p.idCategoria === idAtual) : null;
  const exibidos = doServidor ?? daMemoria;

  const erro = (categorias.erro && !categorias.dados) || (produtos.erro && !exibidos);
  const recarregar = () => {
    categorias.recarregar();
    produtos.recarregar();
  };

  const quantidade = exibidos?.length ?? 0;
  const resumo = exibidos
    ? `${quantidade} ${quantidade === 1 ? "produto" : "produtos"} em ${atual?.nome ?? "categoria"}`
    : "Ingredientes, utensílios e embalagens orientais";

  return (
    <Tela dentroDasAbas>
      <Entrada distancia={12}>
        <View style={styles.topo}>
          <View style={styles.titulos}>
            <Texto variante="rotulo" cor={colors.textMuted}>
              Catálogo
            </Texto>
            <Texto variante="display" accessibilityRole="header">
              Nossos produtos
            </Texto>
          </View>
          <BotaoIcone icone="search" label="Buscar produtos" onPress={() => navigation.navigate("Busca")} />
        </View>
        <Texto variante="pequeno" cor={colors.textMuted} numberOfLines={1}>
          {resumo}
        </Texto>
      </Entrada>

      {lista.length > 0 ? (
        <Entrada atraso={60} distancia={12}>
          <GradeCategorias
            categorias={lista}
            selecionada={idAtual}
            onEscolher={setSelecionada}
            style={styles.categorias}
          />
        </Entrada>
      ) : null}

      <View style={styles.conteudo}>
        {erro ? <ErroTela mensagem={categorias.erro ?? produtos.erro} onTentarNovamente={recarregar} /> : null}
        {!erro && (!categorias.dados || !exibidos) ? <Carregando /> : null}

        {!erro && categorias.dados && exibidos ? (
          exibidos.length === 0 ? (
            <EstadoVazio
              icone="grid"
              titulo="Nenhum produto por aqui"
              descricao="Esta categoria ainda não tem produtos disponíveis."
            />
          ) : (
            // key: ao trocar de categoria, a grade entra de novo com a animação.
            <Entrada key={idAtual} distancia={18}>
              <GradeProdutos
                produtos={exibidos}
                onAbrir={(p) => navigation.navigate("Produto", { idProduto: p.idProduto })}
              />
            </Entrada>
          )
        ) : null}
      </View>
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  topo: { flexDirection: "row", alignItems: "center", gap: 12, marginBottom: 4 },
  titulos: { flex: 1, minWidth: 0, gap: 2 },
  categorias: { paddingTop: 18 },
  conteudo: { paddingTop: 20 },
}));
