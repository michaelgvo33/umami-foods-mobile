import { useNavigation, useRoute } from "@react-navigation/native";
import { useState } from "react";
import { View } from "react-native";

import {
  Button,
  Cabecalho,
  Cartao,
  Carregando,
  ConfirmarAcao,
  ErroTela,
  FormMessage,
  Icon,
  Imagem,
  LinhaValor,
  Secao,
  StatusBadge,
  Tela,
  Texto,
} from "../../components/ui";
import { useCarrinho } from "../../context/CarrinhoContext";
import { useFotoDoProduto } from "../../context/CatalogoContext";
import { useCarregar } from "../../hooks/useCarregar";
import { useLayout } from "../../hooks/useLayout";
import { buscarPedido, cancelarPedido } from "../../services/pedidoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { formatarDataPedido, formatarMoeda, numeroDoPedido } from "../../utils/format";
import { rotuloPagamento } from "../../utils/pagamento";
import { ETAPAS_DO_PEDIDO, etapaDoPedido } from "../../utils/pedidos";
import { semAcentos } from "../../utils/texto";

const ROTULO_DA_ETAPA = {
  pendente: "Pedido recebido",
  confirmado: "Confirmado",
  "em preparo": "Em preparo",
  enviado: "Saiu para entrega",
  entregue: "Entregue",
};

const doisDigitos = (n) => String(n).padStart(2, "0");
const dataCurta = (valor) => {
  const data = new Date(valor);
  return Number.isNaN(data.getTime())
    ? ""
    : `${doisDigitos(data.getDate())}/${doisDigitos(data.getMonth() + 1)} ${doisDigitos(data.getHours())}:${doisDigitos(data.getMinutes())}`;
};

// Linha do tempo: usa "linhaDoTempo" da API nova e, na antiga, lê "historico" ("<data> - <status>").
function marcosDoPedido(pedido) {
  if (Array.isArray(pedido.linhaDoTempo) && pedido.linhaDoTempo.length > 0) {
    return pedido.linhaDoTempo.map((e) => ({ status: e.status, data: dataCurta(e.data), observacao: e.observacao }));
  }
  return (pedido.historico ?? []).map((registro) => {
    const [dataBruta, ...resto] = String(registro).split(" - ");
    return { status: resto.join(" - ") || registro, data: dataCurta(dataBruta), observacao: null };
  });
}

function Confirmado({ pedido }) {
  const { margem } = useLayout();

  return (
    <View style={[styles.faixa, { marginHorizontal: -margem, paddingHorizontal: margem }]}>
      <View style={styles.selo}>
        <Icon name="check" size={34} color={colors.primary} strokeWidth={3} />
      </View>
      <Texto variante="display" cor={colors.sobrePrimario} alinhamento="center" accessibilityRole="header">
        Pedido confirmado!
      </Texto>
      <Texto variante="corpoMedio" cor={colors.sobrePrimario} alinhamento="center">
        {`${numeroDoPedido(pedido)} · ${formatarDataPedido(pedido.dataPedido)}`}
      </Texto>
    </View>
  );
}

// As 5 etapas sempre aparecem (as que faltam em cinza), como no acompanhamento de apps de entrega.
function Acompanhamento({ pedido }) {
  const atual = etapaDoPedido(pedido);
  const marcos = marcosDoPedido(pedido);
  const dataDa = (etapa) => marcos.find((m) => semAcentos(m.status).trim() === etapa)?.data;

  return (
    <Cartao style={styles.acompanhamento}>
      <Texto variante="corpoForte" style={styles.acompanhamentoTitulo}>
        Acompanhe seu pedido
      </Texto>
      {ETAPAS_DO_PEDIDO.map((etapa, indice) => {
        const feita = indice <= atual;
        const data = feita ? dataDa(etapa) : null;
        return (
          <View key={etapa} style={styles.passo}>
            <View style={styles.marcador}>
              <View style={[styles.bolinha, feita ? styles.bolinhaFeita : styles.bolinhaPendente]}>
                {feita ? <Icon name="check" size={14} color={colors.sobrePrimario} strokeWidth={3.4} /> : null}
              </View>
              {indice < ETAPAS_DO_PEDIDO.length - 1 ? (
                <View style={[styles.trilho, indice < atual && styles.trilhoFeito]} />
              ) : null}
            </View>
            <View style={styles.passoTexto}>
              <Texto variante={feita ? "pequenoForte" : "pequeno"} cor={feita ? colors.textPrimary : colors.textMuted}>
                {ROTULO_DA_ETAPA[etapa]}
              </Texto>
              {data ? (
                <Texto variante="legenda" cor={colors.textMuted}>
                  {indice === 0 && atual === 0 ? `${data} · aguardando confirmação da loja` : data}
                </Texto>
              ) : null}
            </View>
          </View>
        );
      })}
    </Cartao>
  );
}

function HistoricoCancelado({ pedido }) {
  return (
    <Cartao style={styles.acompanhamento}>
      {marcosDoPedido(pedido).map((marco, indice) => (
        <View key={`${marco.status}-${indice}`} style={styles.marcoCancelado}>
          <Texto variante="pequenoForte">{marco.status}</Texto>
          {marco.data ? (
            <Texto variante="legenda" cor={colors.textMuted}>
              {marco.data}
            </Texto>
          ) : null}
          {marco.observacao ? (
            <Texto variante="legenda" cor={colors.textSecondary}>
              {marco.observacao}
            </Texto>
          ) : null}
        </View>
      ))}
    </Cartao>
  );
}

export default function DetalhePedidoScreen() {
  const navigation = useNavigation();
  const { params } = useRoute();
  const pedido = useCarregar(() => buscarPedido(params?.idPedido), [params?.idPedido]);
  const p = pedido.dados;
  const fotoDe = useFotoDoProduto();
  const { adicionar } = useCarrinho();
  const [ocupado, setOcupado] = useState(false);
  const [confirmandoCancelamento, setConfirmandoCancelamento] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function cancelar() {
    if (ocupado) return;
    try {
      setOcupado(true);
      setFeedback(null);
      await cancelarPedido(p.idPedido);
      await pedido.recarregar();
      setFeedback({ type: "sucesso", message: "Pedido cancelado." });
    } catch (erro) {
      setFeedback({ type: "erro", message: erro?.message ?? "Não foi possível cancelar o pedido." });
    } finally {
      setOcupado(false);
      setConfirmandoCancelamento(false);
    }
  }

  async function comprarDeNovo() {
    if (ocupado) return;
    setOcupado(true);
    setFeedback(null);
    let adicionados = 0;
    for (const item of p.itens ?? []) {
      if (!item.idProduto) continue;
      try {
        await adicionar(item.idProduto, item.quantidade);
        adicionados += 1;
      } catch {
        // produto sem estoque ou inativo: segue com os outros
      }
    }
    setOcupado(false);
    if (adicionados > 0) navigation.navigate("MainTabs", { screen: "Carrinho" });
    else setFeedback({ type: "erro", message: "Esses produtos não estão disponíveis agora." });
  }

  // Depois do checkout esta é a única tela da pilha: o voltar leva às abas.
  const voltar = () =>
    navigation.canGoBack() ? navigation.goBack() : navigation.navigate("MainTabs", { screen: "Pedidos" });

  const recemCriado = Boolean(params?.recemCriado);
  const cancelado = p ? etapaDoPedido(p) < 0 : false;

  return (
    <Tela
      cabecalho={
        <Cabecalho
          titulo={p ? numeroDoPedido(p) : "Pedido"}
          subtitulo={p && !recemCriado ? formatarDataPedido(p.dataPedido) : null}
          onVoltar={voltar}
        />
      }
    >
      {pedido.carregando && !p ? <Carregando /> : null}
      {pedido.erro && !p ? <ErroTela mensagem={pedido.erro} onTentarNovamente={pedido.recarregar} /> : null}

      {p ? (
        <>
          {recemCriado ? <Confirmado pedido={p} /> : null}

          <View style={[styles.status, recemCriado && styles.statusSobreFaixa]}>
            <Cartao style={styles.statusCartao}>
              <Texto variante="corpoForte" style={styles.flex}>
                Status
              </Texto>
              <StatusBadge status={p.status} />
            </Cartao>
          </View>

          {cancelado ? <HistoricoCancelado pedido={p} /> : <Acompanhamento pedido={p} />}

          <Secao titulo="Itens" />
          <Cartao style={styles.itens}>
            {(p.itens ?? []).map((item, indice) => (
              <View key={`${item.nomeProduto}-${indice}`} style={styles.item}>
                <Imagem uri={fotoDe(item)} larguraExibida={52} style={styles.foto} />
                <View style={styles.flex}>
                  <Texto variante="pequenoForte" numberOfLines={2}>
                    {`${item.quantidade}× ${item.nomeProduto}`}
                  </Texto>
                  <Texto variante="legenda" cor={colors.textMuted}>
                    {`${formatarMoeda(item.precoUnitario)} cada`}
                  </Texto>
                </View>
                <Texto variante="pequenoForte">{formatarMoeda(item.subtotal)}</Texto>
              </View>
            ))}
          </Cartao>

          <Secao titulo="Pagamento" />
          <Cartao>
            <LinhaValor rotulo="Subtotal" valor={formatarMoeda(p.subtotal)} />
            <LinhaValor rotulo="Frete" valor={formatarMoeda(p.frete)} />
            <LinhaValor rotulo="Forma de pagamento" valor={rotuloPagamento(p.formaPagamento)} />
            <LinhaValor rotulo="Total" valor={formatarMoeda(p.total)} destaque />
          </Cartao>

          <Secao titulo="Entrega" />
          <Cartao style={styles.entrega}>
            <View style={styles.pino}>
              <Icon name="map-pin" size={20} color={colors.primary} />
            </View>
            <View style={styles.flex}>
              <Texto variante="pequeno">{p.endereco}</Texto>
              {p.observacao ? (
                <Texto variante="italico" cor={colors.textSecondary} style={styles.observacao}>
                  {`"${p.observacao}"`}
                </Texto>
              ) : null}
            </View>
          </Cartao>

          <FormMessage type={feedback?.type} message={feedback?.message} style={styles.botao} />
          <View style={styles.acoes}>
            {recemCriado ? (
              <Button
                textButton="Ver meus pedidos"
                onPress={() => navigation.navigate("MainTabs", { screen: "Pedidos" })}
              />
            ) : (
              <Button textButton="Comprar de novo" iconeInicio="cart" onPress={comprarDeNovo} loading={ocupado} />
            )}
            {p.podeCancelar ? (
              <Button
                textButton="Cancelar pedido"
                variant="suave"
                onPress={() => setConfirmandoCancelamento(true)}
                disabled={ocupado}
              />
            ) : null}
            <Button
              textButton={recemCriado ? "Voltar ao início" : "Ver meus pedidos"}
              variant="ghost"
              onPress={() => navigation.navigate("MainTabs", { screen: recemCriado ? "Home" : "Pedidos" })}
            />
          </View>

          <ConfirmarAcao
            visivel={confirmandoCancelamento}
            titulo="Cancelar este pedido?"
            mensagem={`O pedido ${numeroDoPedido(p)}, de ${formatarMoeda(p.total)}, não será mais enviado e os produtos voltam ao estoque. Isso não pode ser desfeito.`}
            textoConfirmar="Sim, cancelar"
            ocupado={ocupado}
            onConfirmar={cancelar}
            onVoltar={() => setConfirmandoCancelamento(false)}
          />
        </>
      ) : null}
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  flex: { flex: 1, minWidth: 0 },
  faixa: {
    marginTop: -16,
    paddingTop: 28,
    paddingBottom: 56,
    gap: 6,
    alignItems: "center",
    backgroundColor: colors.primaryFundo,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  selo: {
    width: 72,
    height: 72,
    borderRadius: 36,
    marginBottom: 6,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cartao,
  },
  status: {},
  statusSobreFaixa: { marginTop: -36 },
  statusCartao: { flexDirection: "row", alignItems: "center", gap: 12 },
  acompanhamento: { marginTop: 12 },
  acompanhamentoTitulo: { marginBottom: 12 },
  passo: { flexDirection: "row", gap: 14 },
  marcador: { alignItems: "center", width: 28 },
  bolinha: { width: 28, height: 28, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  bolinhaFeita: { backgroundColor: colors.primaryFundo },
  bolinhaPendente: { borderWidth: 2, borderColor: colors.opcaoInativa },
  trilho: { width: 2, height: 18, backgroundColor: colors.border },
  trilhoFeito: { backgroundColor: colors.primaryFundo },
  passoTexto: { flex: 1, minWidth: 0, paddingTop: 4, paddingBottom: 6 },
  marcoCancelado: { paddingVertical: 6 },
  itens: { gap: 12 },
  item: { flexDirection: "row", alignItems: "center", gap: 12 },
  foto: { width: 52, height: 52, borderRadius: raio.sm },
  entrega: { flexDirection: "row", gap: 12, alignItems: "center" },
  pino: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  observacao: { marginTop: 6 },
  botao: { marginTop: 20 },
  acoes: { gap: 10, marginTop: 12 },
}));
