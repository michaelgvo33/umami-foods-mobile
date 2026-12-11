import { View } from "react-native";

import { useFotoDoProduto } from "../../context/CatalogoContext";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { formatarDataPedido, formatarMoeda, numeroDoPedido, textoItens } from "../../utils/format";
import { rotuloPagamento } from "../../utils/pagamento";
import { ETAPAS_DO_PEDIDO, etapaDoPedido } from "../../utils/pedidos";
import Entrada from "../efeitos/Entrada";
import Cartao from "../ui/Cartao";
import Icon from "../ui/Icon";
import Imagem from "../ui/Imagem";
import StatusBadge from "../ui/StatusBadge";
import Texto from "../ui/Texto";

export default function PedidoCard({ pedido, onPress, mostrarCliente = false }) {
  const itens = pedido.itens ?? [];
  const fotoDe = useFotoDoProduto();
  const etapa = etapaDoPedido(pedido);
  const emAndamento = etapa >= 0 && etapa < ETAPAS_DO_PEDIDO.length - 1;

  return (
    <Entrada distancia={14}>
      <Cartao onPress={onPress} accessibilityLabel={`Pedido ${numeroDoPedido(pedido)}, ${pedido.status}`}>
        <View style={styles.topo}>
          <View style={styles.textos}>
            <Texto variante="subtitulo" numberOfLines={1}>
              {numeroDoPedido(pedido)}
            </Texto>
            <Texto variante="pequeno" cor={colors.textMuted}>
              {formatarDataPedido(pedido.dataPedido)}
            </Texto>
            {mostrarCliente && pedido.nomeCliente ? (
              <Texto variante="pequenoForte" cor={colors.textSecondary} numberOfLines={1}>
                {pedido.nomeCliente}
              </Texto>
            ) : null}
          </View>
          <StatusBadge status={pedido.status} />
        </View>

        <View style={styles.miniaturas}>
          {itens.slice(0, 4).map((item, indice) => (
            <Imagem
              key={`${item.nomeProduto}-${indice}`}
              uri={fotoDe(item)}
              larguraExibida={44}
              style={styles.miniatura}
            />
          ))}
          {itens.length > 4 ? (
            <View style={[styles.miniatura, styles.mais]}>
              <Texto variante="legendaForte" cor={colors.textSecondary}>{`+${itens.length - 4}`}</Texto>
            </View>
          ) : null}
        </View>

        {emAndamento ? (
          <View style={styles.progresso}>
            <View
              style={styles.trilho}
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 1, max: ETAPAS_DO_PEDIDO.length, now: etapa + 1 }}
            >
              <View style={[styles.preenchido, { width: `${((etapa + 1) / ETAPAS_DO_PEDIDO.length) * 100}%` }]} />
            </View>
            <Texto variante="legenda" cor={colors.textMuted}>
              {`Etapa ${etapa + 1} de ${ETAPAS_DO_PEDIDO.length} · ${pedido.status}`}
            </Texto>
          </View>
        ) : null}

        <View style={styles.rodape}>
          <Texto variante="pequeno" cor={colors.textMuted} style={styles.textos} numberOfLines={1}>
            {`${textoItens(itens.length)} · ${rotuloPagamento(pedido.formaPagamento)}`}
          </Texto>
          <Texto variante="preco">{formatarMoeda(pedido.total)}</Texto>
          <Icon name="chevron-right" size={16} color={colors.textMuted} />
        </View>
      </Cartao>
    </Entrada>
  );
}

const styles = criarEstilos(() => ({
  topo: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  textos: { flex: 1, minWidth: 0 },
  miniaturas: { flexDirection: "row", gap: 6, marginTop: 12 },
  miniatura: { width: 44, height: 44, borderRadius: raio.sm },
  mais: { backgroundColor: colors.appBackground, alignItems: "center", justifyContent: "center" },
  progresso: { gap: 6, marginTop: 14 },
  trilho: { height: 8, borderRadius: 4, overflow: "hidden", backgroundColor: colors.cartaoForte },
  preenchido: { height: "100%", borderRadius: 4, backgroundColor: colors.primaryFundo },
  rodape: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
}));
