import { useNavigation, useRoute } from "@react-navigation/native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import CabecalhoAdmin from "../../components/admin/CabecalhoAdmin";
import {
  Button,
  Cartao,
  Carregando,
  ErroTela,
  FormMessage,
  LabeledInput,
  LinhaValor,
  Secao,
  StatusBadge,
  Tela,
  Texto,
} from "../../components/ui";
import { useCarregar } from "../../hooks/useCarregar";
import { alterarStatusPedido, listarStatus } from "../../services/adminService";
import { buscarPedido } from "../../services/pedidoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { formatarDataPedido, formatarMoeda, numeroDoPedido } from "../../utils/format";
import { rotuloPagamento } from "../../utils/pagamento";
import { pedidoFinalizado } from "../../utils/pedidos";

export default function AdminPedidoScreen() {
  const navigation = useNavigation();
  const { params } = useRoute();
  const pedido = useCarregar(() => buscarPedido(params?.idPedido), [params?.idPedido]);
  const status = useCarregar(listarStatus, []);
  const [novoStatus, setNovoStatus] = useState(null);
  const [observacao, setObservacao] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const p = pedido.dados;
  const finalizado = p ? pedidoFinalizado(p) : false;

  async function salvar() {
    if (salvando || !novoStatus) return;
    try {
      setSalvando(true);
      setFeedback(null);
      await alterarStatusPedido(p.idPedido, { idStatus: novoStatus, observacao });
      await pedido.recarregar();
      setNovoStatus(null);
      setObservacao("");
      setFeedback({ type: "sucesso", message: "Status atualizado. O cliente já vê a mudança." });
    } catch (erro) {
      setFeedback({ type: "erro", message: erro?.message ?? "Não foi possível mudar o status." });
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Tela
      corTopo={colors.nanquim}
      cabecalho={
        <CabecalhoAdmin
          titulo={p ? numeroDoPedido(p) : "Pedido"}
          onVoltar={() => navigation.goBack()}
          rotuloVoltar="Voltar"
        />
      }
    >
      {!p && pedido.erro ? <ErroTela mensagem={pedido.erro} onTentarNovamente={pedido.recarregar} /> : null}
      {!p && !pedido.erro ? <Carregando /> : null}

      {p ? (
        <View style={styles.coluna}>
          <Cartao style={styles.topo}>
            <View style={styles.flex}>
              <Texto variante="corpoForte">{p.nomeCliente ?? "Cliente"}</Texto>
              <Texto variante="legenda" cor={colors.textSecondary}>
                {`${p.emailCliente ?? ""} · ${formatarDataPedido(p.dataPedido)}`}
              </Texto>
            </View>
            <StatusBadge status={p.status} />
          </Cartao>

          <Secao titulo="Mudar status" />
          {finalizado ? (
            <FormMessage type="info" message={`Pedido ${p.status.toLowerCase()}: o status não muda mais.`} />
          ) : (
            <Cartao style={styles.coluna}>
              <View style={styles.chips}>
                {(status.dados ?? []).map((s) => {
                  const atual = s.idStatus === p.idStatus;
                  const escolhido = s.idStatus === novoStatus;
                  return (
                    <Pressable
                      key={s.idStatus}
                      disabled={atual}
                      onPress={() => setNovoStatus(s.idStatus)}
                      style={[styles.chip, escolhido && styles.chipEscolhido, atual && styles.chipAtual]}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: escolhido, disabled: atual }}
                    >
                      <Texto variante="pequenoForte" cor={escolhido ? colors.white : colors.textPrimary}>
                        {atual ? `${s.nome} (atual)` : s.nome}
                      </Texto>
                    </Pressable>
                  );
                })}
              </View>
              <LabeledInput
                label="Observação (opcional)"
                placeholder="Ex.: pagamento aprovado"
                value={observacao}
                onChangeText={setObservacao}
                maxLength={255}
              />
              <Button textButton="Salvar novo status" onPress={salvar} loading={salvando} disabled={!novoStatus} />
            </Cartao>
          )}
          <FormMessage type={feedback?.type} message={feedback?.message} />

          <Secao titulo="Itens" />
          <Cartao style={styles.coluna}>
            {(p.itens ?? []).map((item, i) => (
              <LinhaValor
                key={`${item.idProduto}-${i}`}
                rotulo={`${item.quantidade}× ${item.nomeProduto}`}
                valor={formatarMoeda(item.subtotal)}
              />
            ))}
            <LinhaValor rotulo="Frete" valor={formatarMoeda(p.frete)} />
            <LinhaValor rotulo="Total" valor={formatarMoeda(p.total)} destaque />
          </Cartao>

          <Secao titulo="Entrega e pagamento" />
          <Cartao style={styles.coluna}>
            <Texto variante="pequeno">{p.endereco}</Texto>
            <Texto variante="pequeno" cor={colors.textSecondary}>
              {rotuloPagamento(p.formaPagamento)}
            </Texto>
            {p.observacao ? <Texto variante="italico" cor={colors.textSecondary}>{`"${p.observacao}"`}</Texto> : null}
          </Cartao>
        </View>
      ) : null}
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  coluna: { gap: 12 },
  flex: { flex: 1, minWidth: 0 },
  topo: { flexDirection: "row", alignItems: "center", gap: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 40,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: raio.pilula,
    borderWidth: 1,
    borderColor: colors.campoNoCartao,
    backgroundColor: colors.campoNoCartao,
  },
  chipEscolhido: { backgroundColor: colors.primaryFundo, borderColor: colors.primaryFundo },
  chipAtual: { backgroundColor: colors.bordaSuave, borderColor: colors.bordaSuave },
}));
