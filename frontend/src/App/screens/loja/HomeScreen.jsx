import { useNavigation } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { ScrollView, View } from "react-native";

import { AlternadorTema, Entrada, Pressionavel } from "../../components/efeitos";
import BannerOfertas from "../../components/produto/BannerOfertas";
import GradeCategorias from "../../components/produto/GradeCategorias";
import ProdutoCard from "../../components/produto/ProdutoCard";
import { BotaoIcone, Carregando, ErroTela, Icon, Imagem, Secao, Tela, Texto } from "../../components/ui";
import { QUANTIDADE_PRODUTOS_DO_MES } from "../../config/loja";
import { useAuth } from "../../context/AuthContext";
import { useCarrinho } from "../../context/CarrinhoContext";
import { useFotoDoProduto } from "../../context/CatalogoContext";
import { useFavoritos } from "../../context/FavoritosContext";
import { useCarregar } from "../../hooks/useCarregar";
import { useLayout } from "../../hooks/useLayout";
import { listarCategorias } from "../../services/categoriaService";
import { listarEnderecos } from "../../services/enderecoService";
import { listarPedidos } from "../../services/pedidoService";
import { buscarPerfil } from "../../services/perfilService";
import { listarDestaques, listarProdutos } from "../../services/produtoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio, superficie } from "../../theme/layout";
import { selecionarVitrine } from "../../utils/catalogo";
import { formatarMoeda, primeiroNome } from "../../utils/format";
import { ultimoPedidoParaRepetir } from "../../utils/pedidos";

const LARGURA_FAVORITO = 164;
const QUANTIDADE_DESTAQUES = 4;

// O mesmo endereço que o checkout escolhe sozinho: o principal, ou o primeiro cadastrado.
const enderecoPrincipal = (lista) => (lista ?? []).find((e) => e.principal) ?? (lista ?? [])[0];

function Endereco({ endereco, onPress }) {
  const texto = endereco ? `${endereco.logradouro}, ${endereco.numero}` : "Cadastrar endereço";

  return (
    <Pressionavel
      onPress={onPress}
      escala={0.97}
      style={styles.endereco}
      accessibilityRole="button"
      accessibilityLabel={endereco ? `Entregar em ${texto}. Trocar endereço` : "Cadastrar endereço de entrega"}
    >
      <Texto variante="legenda" cor={colors.textMuted}>
        Entregar em
      </Texto>
      <View style={styles.enderecoLinha}>
        <Texto variante="corpoForte" numberOfLines={1} style={styles.enderecoTexto}>
          {texto}
        </Texto>
        <Icon name="chevron-down" size={16} color={colors.primary} strokeWidth={2.6} />
      </View>
    </Pressionavel>
  );
}

// Campo de busca "de mentira": abre a tela de busca.
function Busca({ onBuscar, onFiltrar }) {
  return (
    <View style={styles.buscaLinha}>
      <Pressionavel
        onPress={onBuscar}
        escala={0.98}
        escalaHover={1.01}
        style={styles.busca}
        accessibilityRole="search"
        accessibilityLabel="Buscar produtos"
      >
        <Icon name="search" size={19} color={colors.textMuted} strokeWidth={2.2} />
        <Texto variante="corpoMedio" cor={colors.placeholder} numberOfLines={1} style={styles.flex}>
          Buscar arroz, shoyu, hashi…
        </Texto>
      </Pressionavel>
      <BotaoIcone icone="sliders" label="Filtrar pelo catálogo" tamanho={52} onPress={onFiltrar} />
    </View>
  );
}

function PecaDeNovo({ pedido, onRepetir, repetindo }) {
  const fotoDe = useFotoDoProduto();
  const itens = pedido.itens ?? [];
  const unidades = itens.reduce((soma, item) => soma + Number(item.quantidade ?? 0), 0);

  return (
    <Pressionavel
      onPress={onRepetir}
      disabled={repetindo}
      escala={0.98}
      style={styles.pecaDeNovo}
      accessibilityRole="button"
      accessibilityLabel={`Peça de novo: ${unidades} itens, ${formatarMoeda(pedido.total)}. Coloca no carrinho`}
    >
      <View style={styles.miniaturas}>
        {itens.slice(0, 2).map((item, indice) => (
          <Imagem
            key={item.idProduto ?? indice}
            uri={fotoDe({ idProduto: item.idProduto, nome: item.nomeProduto })}
            larguraExibida={44}
            style={[styles.miniatura, indice > 0 && styles.miniaturaSobreposta]}
          />
        ))}
      </View>
      <View style={styles.flex}>
        <Texto variante="corpoForte">Peça de novo</Texto>
        <Texto variante="legenda" cor={colors.textMuted} numberOfLines={1}>
          {`${unidades} ${unidades === 1 ? "item" : "itens"} · ${formatarMoeda(pedido.total)}`}
        </Texto>
      </View>
      <View style={styles.repetir}>
        <Texto variante="pequenoForte" cor={colors.textoSobreSoft}>
          {repetindo ? "Adicionando…" : "Repetir"}
        </Texto>
      </View>
    </Pressionavel>
  );
}

export default function HomeScreen() {
  const navigation = useNavigation();
  const { user, userId } = useAuth();
  const { quantidadeTotal, adicionar } = useCarrinho();
  const { favoritos } = useFavoritos();
  const { largura, margem } = useLayout();
  const [repetindo, setRepetindo] = useState(false);

  const categorias = useCarregar(listarCategorias, []);
  const produtos = useCarregar(() => listarProdutos(), []);
  // API antiga (sem /produtos/destaques) devolve erro: aí a vitrine gira sozinha pelo mês.
  const destaques = useCarregar(() => listarDestaques().catch(() => []), []);
  const perfil = useCarregar(() => (userId ? buscarPerfil(userId).catch(() => null) : Promise.resolve(null)), [userId]);
  const enderecos = useCarregar(
    () => (userId ? listarEnderecos(userId).catch(() => []) : Promise.resolve([])),
    [userId],
  );
  const pedidos = useCarregar(() => (userId ? listarPedidos(userId).catch(() => []) : Promise.resolve([])), [userId]);

  const vitrine = useMemo(() => {
    const promocoes = destaques.dados ?? [];
    const idsEmPromocao = new Set(promocoes.map((p) => p.idProduto));
    const restantes = (produtos.dados ?? []).filter((p) => !idsEmPromocao.has(p.idProduto));
    const automatica = selecionarVitrine(restantes, {
      quantidadeDoMes: promocoes.length > 0 ? 0 : QUANTIDADE_PRODUTOS_DO_MES,
      quantidadeDestaque: QUANTIDADE_DESTAQUES,
    });
    return { doMes: promocoes.length > 0 ? promocoes : automatica.doMes, destaques: automatica.destaques };
  }, [produtos.dados, destaques.dados]);

  const ultimoPedido = useMemo(() => ultimoPedidoParaRepetir(pedidos.dados ?? []), [pedidos.dados]);

  const abrirProduto = (produto) => navigation.navigate("Produto", { idProduto: produto.idProduto });
  const abrirCatalogo = (idCategoria) => navigation.navigate("Catalogo", idCategoria ? { idCategoria } : undefined);
  const recarregar = () => {
    categorias.recarregar();
    produtos.recarregar();
    destaques.recarregar();
  };

  async function repetirPedido() {
    if (!ultimoPedido || repetindo) return;
    setRepetindo(true);
    try {
      // Um item por vez: o carrinho do servidor soma as quantidades e devolve o estado novo a cada chamada.
      for (const item of ultimoPedido.itens ?? []) {
        await adicionar(item.idProduto, Number(item.quantidade ?? 1));
      }
      navigation.navigate("Carrinho");
    } catch {
      // O CarrinhoContext já mostra o aviso de erro; aqui só liberamos o botão.
    } finally {
      setRepetindo(false);
    }
  }

  const erro = (categorias.erro && !categorias.dados) || (produtos.erro && !produtos.dados);
  const carregando = !erro && (!categorias.dados || !produtos.dados || !destaques.dados);
  const nome = perfil.dados?.nome ?? user?.nome;
  const larguraCard = Math.floor((Math.min(largura, 640) - margem * 2 - 12) / 2);

  return (
    <Tela dentroDasAbas>
      <Entrada distancia={12}>
        <View style={styles.topo}>
          <Endereco
            endereco={enderecoPrincipal(enderecos.dados)}
            onPress={() => navigation.navigate("Perfil", { secao: "enderecos", pedidoEm: Date.now() })}
          />
          <AlternadorTema />
          <BotaoIcone
            icone="cart"
            tamanho={46}
            label={quantidadeTotal > 0 ? `Carrinho, ${quantidadeTotal} itens` : "Carrinho"}
            badge={quantidadeTotal}
            onPress={() => navigation.navigate("Carrinho")}
          />
        </View>

        <Texto variante="display" accessibilityRole="header" style={styles.saudacao}>
          {`Olá, ${primeiroNome(nome) || "cliente"}!\n`}
          <Texto variante="display" cor={colors.primary}>
            O que vamos pedir hoje?
          </Texto>
        </Texto>
      </Entrada>

      <Entrada atraso={70} distancia={12}>
        <Busca onBuscar={() => navigation.navigate("Busca")} onFiltrar={() => abrirCatalogo()} />
      </Entrada>

      {erro ? <ErroTela mensagem={categorias.erro ?? produtos.erro} onTentarNovamente={recarregar} /> : null}
      {carregando ? <Carregando /> : null}

      {!erro && !carregando ? (
        <>
          <Entrada atraso={140} style={styles.banner}>
            <BannerOfertas produtos={vitrine.doMes} onAbrir={abrirProduto} />
          </Entrada>

          <Entrada atraso={210}>
            <Secao titulo="Categorias" acao="Ver todas" onAcao={() => abrirCatalogo()} />
            <GradeCategorias categorias={categorias.dados ?? []} onEscolher={abrirCatalogo} />
          </Entrada>

          {ultimoPedido ? (
            <Entrada atraso={240} style={styles.blocoPecaDeNovo}>
              <PecaDeNovo pedido={ultimoPedido} onRepetir={repetirPedido} repetindo={repetindo} />
            </Entrada>
          ) : null}

          {vitrine.destaques.length > 0 ? (
            <Entrada atraso={260}>
              <Secao titulo="Novidades" acao="Ver catálogo" onAcao={() => abrirCatalogo()} />
              <View style={styles.grade}>
                {vitrine.destaques.map((produto) => (
                  <ProdutoCard
                    key={produto.idProduto}
                    produto={produto}
                    largura={larguraCard}
                    onPress={() => abrirProduto(produto)}
                  />
                ))}
              </View>
            </Entrada>
          ) : null}

          {favoritos.length > 0 ? (
            <Entrada atraso={300}>
              <Secao titulo="Seus favoritos" acao="Ver todos" onAcao={() => navigation.navigate("Favoritos")} />
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginHorizontal: -margem }}
                contentContainerStyle={[styles.faixa, { paddingHorizontal: margem }]}
              >
                {favoritos.map((produto) => (
                  <ProdutoCard
                    key={produto.idProduto}
                    produto={produto}
                    largura={LARGURA_FAVORITO}
                    onPress={() => abrirProduto(produto)}
                  />
                ))}
              </ScrollView>
            </Entrada>
          ) : null}
        </>
      ) : null}
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  flex: { flex: 1, minWidth: 0 },
  topo: { flexDirection: "row", alignItems: "center", gap: 10, paddingTop: 2 },
  endereco: { flex: 1, minWidth: 0, paddingVertical: 4 },
  enderecoLinha: { flexDirection: "row", alignItems: "center", gap: 4 },
  enderecoTexto: { flexShrink: 1 },
  saudacao: { marginTop: 18 },
  buscaLinha: { flexDirection: "row", gap: 10, marginTop: 18 },
  busca: {
    flex: 1,
    height: 52,
    borderRadius: raio.md,
    ...superficie(colors, colors.cartao),
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 16,
  },
  banner: { marginTop: 18 },
  faixa: { gap: 12, paddingBottom: 4 },
  blocoPecaDeNovo: { marginTop: 22 },
  pecaDeNovo: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: raio.lg,
    ...superficie(colors),
  },
  miniaturas: { flexDirection: "row" },
  miniatura: { width: 44, height: 44, borderRadius: 12, borderWidth: 2, borderColor: colors.cartao },
  miniaturaSobreposta: { marginLeft: -14 },
  repetir: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: raio.sm,
    backgroundColor: colors.primarySoft,
  },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
}));
