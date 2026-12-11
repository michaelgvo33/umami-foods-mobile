import { useState } from "react";
import { View } from "react-native";

import { useCarregar } from "../../hooks/useCarregar";
import { listarStatus, listarTodosPedidos } from "../../services/adminService";
import PedidoCard from "../pedido/PedidoCard";
import { AbasHorizontais, Carregando, ErroTela, EstadoVazio } from "../ui";
import { criarEstilos } from "../../theme/estilos";

export default function PedidosAdmin({ onAbrirPedido }) {
  const [status, setStatus] = useState("");
  const pedidos = useCarregar(() => listarTodosPedidos(status), [status]);
  const statusDisponiveis = useCarregar(listarStatus, []);

  const abas = [
    { chave: "", titulo: "Todos" },
    ...(statusDisponiveis.dados ?? []).map((s) => ({ chave: s.nome, titulo: s.nome })),
  ];

  return (
    <View style={styles.coluna}>
      <AbasHorizontais abas={abas} selecionada={status} onSelecionar={setStatus} semMargem />
      {pedidos.carregando && !pedidos.dados ? <Carregando /> : null}
      {pedidos.erro && !pedidos.dados ? (
        <ErroTela mensagem={pedidos.erro} onTentarNovamente={pedidos.recarregar} />
      ) : null}
      {pedidos.dados?.length === 0 ? (
        <EstadoVazio icone="clipboard" titulo="Nenhum pedido" descricao="Nenhum pedido com esse status." />
      ) : null}
      {(pedidos.dados ?? []).map((pedido) => (
        <PedidoCard key={pedido.idPedido} pedido={pedido} mostrarCliente onPress={() => onAbrirPedido(pedido)} />
      ))}
    </View>
  );
}

const styles = criarEstilos(() => ({
  coluna: { gap: 12 },
}));
