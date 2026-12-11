import { useNavigation, useRoute } from "@react-navigation/native";
import { useMemo, useState } from "react";
import { RefreshControl, View } from "react-native";

import PedidoCard from "../../components/pedido/PedidoCard";
import {
  AbasHorizontais,
  Alternador,
  Button,
  Cabecalho,
  Cartao,
  Carregando,
  ErroTela,
  EstadoVazio,
  FormMessage,
  Tela,
  Texto,
} from "../../components/ui";
import { ABAS_STATUS } from "../../config/loja";
import { useAuth } from "../../context/AuthContext";
import { useCarregar } from "../../hooks/useCarregar";
import { useLayout } from "../../hooks/useLayout";
import { limparHistorico, listarPedidos } from "../../services/pedidoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { formatarMoeda } from "../../utils/format";
import { agruparPorMes, filtrarPorStatus, pedidoFinalizado, produtoMaisPedido, totalGasto } from "../../utils/pedidos";

const ANDAMENTO = "andamento";
const HISTORICO = "historico";
const ABAS_EM_ANDAMENTO = ABAS_STATUS.filter((a) => !["entregue", "cancelado"].includes(a.chave.toLowerCase()));

function Indicador({ titulo, valor }) {
  return (
    <Cartao style={styles.indicador}>
      <Texto variante="legenda" cor={colors.textSecondary}>
        {titulo}
      </Texto>
      <Texto variante="subtitulo" numberOfLines={2}>
        {valor}
      </Texto>
    </Cartao>
  );
}

export default function PedidosScreen() {
  const navigation = useNavigation();
  const { params } = useRoute();
  const { userId } = useAuth();
  const { margem } = useLayout();
  const [abaEscolhida, setAbaEscolhida] = useState(null);
  const [status, setStatus] = useState("");

  // Abrir pelo atalho "Histórico" do Perfil troca a aba mesmo que a pessoa tenha escolhido outra antes.
  const [abaDoAtalho, setAbaDoAtalho] = useState(params?.aba);
  if (params?.aba !== abaDoAtalho) {
    setAbaDoAtalho(params?.aba);
    setAbaEscolhida(params?.aba ?? null);
  }

  const pedidos = useCarregar(() => listarPedidos(userId), [userId]);
  const todos = useMemo(() => pedidos.dados ?? [], [pedidos.dados]);
  const emAndamento = useMemo(() => todos.filter((p) => !pedidoFinalizado(p)), [todos]);
  const meses = useMemo(() => agruparPorMes(todos), [todos]);
  const maisPedido = useMemo(() => produtoMaisPedido(todos), [todos]);

  const abaInicial = params?.aba === HISTORICO || (pedidos.dados && emAndamento.length === 0) ? HISTORICO : ANDAMENTO;
  const aba = abaEscolhida ?? abaInicial;
  const lista = filtrarPorStatus(emAndamento, status);
  const abrir = (pedido) => navigation.navigate("DetalhePedido", { idPedido: pedido.idPedido });

  const finalizados = todos.length - emAndamento.length;
  const [confirmando, setConfirmando] = useState(false);
  const [limpando, setLimpando] = useState(false);
  const [aviso, setAviso] = useState(null);
  async function ocultarHistorico() {
    try {
      setLimpando(true);
      const resposta = await limparHistorico(userId);
      setAviso({ type: "sucesso", message: resposta?.mensagem ?? "Histórico limpo." });
      setConfirmando(false);
      pedidos.recarregar();
    } catch (erro) {
      setAviso({ type: "erro", message: erro?.message ?? "Não foi possível limpar o histórico." });
    } finally {
      setLimpando(false);
    }
  }

  return (
    <Tela
      dentroDasAbas
      cabecalho={
        <>
          <Cabecalho titulo="Meus pedidos" subtitulo="Acompanhe entregas e consulte compras antigas" semBorda />
          <View style={[styles.seletor, { paddingHorizontal: margem }]}>
            <Alternador
              rotulo="Tipo de pedido"
              selecionada={aba}
              onSelecionar={setAbaEscolhida}
              opcoes={[
                { chave: ANDAMENTO, titulo: `Em andamento${pedidos.dados ? ` · ${emAndamento.length}` : ""}` },
                { chave: HISTORICO, titulo: `Histórico${pedidos.dados ? ` · ${todos.length}` : ""}` },
              ]}
            />
          </View>
          {aba === ANDAMENTO && emAndamento.length > 0 ? (
            <AbasHorizontais
              abas={ABAS_EM_ANDAMENTO.map((a) => ({ ...a, contador: filtrarPorStatus(emAndamento, a.chave).length }))}
              selecionada={status}
              onSelecionar={setStatus}
            />
          ) : null}
        </>
      }
      refreshControl={
        <RefreshControl refreshing={pedidos.carregando && Boolean(pedidos.dados)} onRefresh={pedidos.recarregar} />
      }
    >
      {pedidos.carregando && !pedidos.dados ? <Carregando /> : null}
      {pedidos.erro && !pedidos.dados ? (
        <ErroTela mensagem={pedidos.erro} onTentarNovamente={pedidos.recarregar} />
      ) : null}

      {pedidos.dados && todos.length === 0 ? (
        <EstadoVazio
          icone="clipboard"
          titulo="Nenhum pedido ainda"
          descricao="Quando você finalizar uma compra, ela aparece aqui e fica guardada no histórico."
          textoBotao="Explorar catálogo"
          onPressBotao={() => navigation.navigate("Catalogo")}
        />
      ) : null}

      {aba === ANDAMENTO && pedidos.dados && todos.length > 0 ? (
        lista.length === 0 ? (
          <EstadoVazio
            icone="check"
            titulo={status ? `Nenhum pedido "${status}"` : "Nada em andamento"}
            descricao="Seus pedidos entregues e cancelados ficam na aba Histórico."
            textoBotao="Ver histórico"
            onPressBotao={() => setAbaEscolhida(HISTORICO)}
          />
        ) : (
          <View style={styles.lista}>
            {lista.map((pedido) => (
              <PedidoCard key={pedido.idPedido} pedido={pedido} onPress={() => abrir(pedido)} />
            ))}
          </View>
        )
      ) : null}

      {aba === HISTORICO && todos.length > 0 ? (
        <View style={styles.lista}>
          <Texto variante="corpoForte">Histórico de pedidos</Texto>
          <Texto variante="pequeno" cor={colors.textSecondary}>
            Todas as suas compras, da mais recente para a mais antiga.
          </Texto>
          {finalizados > 0 && !confirmando ? (
            <Button
              textButton="Limpar histórico"
              icone="trash"
              variant="outline"
              onPress={() => {
                setAviso(null);
                setConfirmando(true);
              }}
            />
          ) : null}
          {confirmando ? (
            <Cartao style={styles.confirmar}>
              <Texto variante="pequenoForte">
                {`Ocultar ${finalizados} ${finalizados === 1 ? "pedido finalizado" : "pedidos finalizados"}?`}
              </Texto>
              <Texto variante="legenda" cor={colors.textSecondary}>
                Pedidos entregues e cancelados saem da sua lista, mas continuam guardados pela loja. Os pedidos em
                andamento continuam aqui.
              </Texto>
              <View style={styles.confirmarBotoes}>
                <View style={styles.flex}>
                  <Button
                    textButton="Manter"
                    variant="ghost"
                    onPress={() => setConfirmando(false)}
                    disabled={limpando}
                  />
                </View>
                <View style={styles.flex}>
                  <Button textButton="Ocultar" icone="eye-off" onPress={ocultarHistorico} loading={limpando} />
                </View>
              </View>
            </Cartao>
          ) : null}
          <FormMessage type={aviso?.type} message={aviso?.message} />
          <View style={styles.resumo}>
            <Indicador titulo="Pedidos" valor={String(todos.length)} />
            <Indicador titulo="Total gasto" valor={formatarMoeda(totalGasto(todos))} />
            <Indicador titulo="Mais pedido" valor={maisPedido?.nome ?? "—"} />
          </View>

          {meses.map((mes) => (
            <View key={mes.chave} style={styles.mes}>
              <View style={styles.mesTopo}>
                <Texto variante="rotulo" cor={colors.textMuted} style={styles.mesTitulo}>
                  {mes.titulo.toUpperCase()}
                </Texto>
                <Texto variante="pequenoForte" cor={colors.textSecondary}>
                  {formatarMoeda(mes.total)}
                </Texto>
              </View>
              {mes.pedidos.map((pedido) => (
                <PedidoCard key={pedido.idPedido} pedido={pedido} onPress={() => abrir(pedido)} />
              ))}
            </View>
          ))}
        </View>
      ) : null}
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  seletor: { paddingBottom: 12 },
  lista: { gap: 12 },
  resumo: { flexDirection: "row", gap: 8, marginTop: 4 },
  indicador: { flex: 1, minWidth: 0, gap: 4, padding: 12 },
  mes: { gap: 12, marginTop: 12 },
  mesTopo: { flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", gap: 12 },
  mesTitulo: { flex: 1 },
  flex: { flex: 1 },
  confirmar: { gap: 8, borderWidth: 1, borderColor: colors.errorBorder },
  confirmarBotoes: { flexDirection: "row", gap: 10, marginTop: 6 },
}));
