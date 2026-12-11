import { View } from "react-native";

import { useCarregar } from "../../hooks/useCarregar";
import { buscarResumo } from "../../services/adminService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { formatarMoeda } from "../../utils/format";
import PedidoCard from "../pedido/PedidoCard";
import { Cartao, Carregando, ErroTela, Secao, StatusBadge, Texto } from "../ui";
import Indicador from "./Indicador";

export default function PainelAdmin({ onAbrirPedido, onAbrirProduto }) {
  const resumo = useCarregar(buscarResumo, []);
  const r = resumo.dados;

  if (!r) {
    return resumo.erro ? <ErroTela mensagem={resumo.erro} onTentarNovamente={resumo.recarregar} /> : <Carregando />;
  }

  const porStatus = Object.entries(r.pedidosPorStatus ?? {});
  const maior = Math.max(1, ...porStatus.map(([, qtd]) => qtd));

  return (
    <View style={styles.coluna}>
      <View style={styles.grade}>
        <Indicador titulo="Faturamento do mês" valor={formatarMoeda(r.faturamentoMes)} />
        <Indicador titulo="Pedidos em aberto" valor={String(r.pedidosEmAberto)} destaque={r.pedidosEmAberto > 0} />
        <Indicador titulo="Pedidos hoje" valor={String(r.pedidosHoje)} />
        <Indicador titulo="Ticket médio" valor={formatarMoeda(r.ticketMedioMes)} />
        <Indicador titulo="Clientes ativos" valor={String(r.clientesAtivos)} />
        <Indicador titulo="Produtos ativos" valor={String(r.produtosAtivos)} />
      </View>

      <Secao titulo="Pedidos por status" />
      <Cartao style={styles.barras}>
        {porStatus.map(([status, quantidade]) => (
          <View key={status} style={styles.barraLinha}>
            <View style={styles.barraRotulo}>
              <StatusBadge status={status} />
            </View>
            <View style={styles.trilho}>
              <View style={[styles.barra, { width: `${Math.round((quantidade / maior) * 100)}%` }]} />
            </View>
            <Texto variante="pequenoForte" style={styles.qtd}>
              {quantidade}
            </Texto>
          </View>
        ))}
      </Cartao>

      {r.estoqueBaixo?.length > 0 ? (
        <>
          <Secao titulo="Estoque baixo" />
          <Cartao style={styles.lista}>
            {r.estoqueBaixo.map((p) => (
              <Texto
                key={p.idProduto}
                variante="pequeno"
                onPress={() => onAbrirProduto(p)}
                accessibilityRole="button"
                style={styles.estoqueLinha}
              >
                {`${p.nome} · `}
                <Texto variante="pequenoForte" cor={colors.error}>{`${p.estoque} un`}</Texto>
              </Texto>
            ))}
          </Cartao>
        </>
      ) : null}

      {r.ultimosPedidos?.length > 0 ? (
        <>
          <Secao titulo="Últimos pedidos" />
          {r.ultimosPedidos.map((pedido) => (
            <PedidoCard key={pedido.idPedido} pedido={pedido} mostrarCliente onPress={() => onAbrirPedido(pedido)} />
          ))}
        </>
      ) : null}
    </View>
  );
}

const styles = criarEstilos(() => ({
  coluna: { gap: 12 },
  grade: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  barras: { gap: 10 },
  barraLinha: { flexDirection: "row", alignItems: "center", gap: 10 },
  barraRotulo: { width: 108 },
  trilho: { flex: 1, height: 8, borderRadius: raio.pilula, backgroundColor: colors.bordaSuave, overflow: "hidden" },
  barra: { height: 8, borderRadius: raio.pilula, backgroundColor: colors.primaryFundo },
  qtd: { width: 28, textAlign: "right" },
  lista: { gap: 10 },
  estoqueLinha: { paddingVertical: 2 },
}));
