import { View } from "react-native";

import { useCarregar } from "../../hooks/useCarregar";
import { listarClientes } from "../../services/adminService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import { formatarMoeda, iniciais } from "../../utils/format";
import { Cartao, Carregando, ErroTela, Texto } from "../ui";

export default function ClientesAdmin() {
  const clientes = useCarregar(listarClientes, []);

  if (!clientes.dados) {
    return clientes.erro ? (
      <ErroTela mensagem={clientes.erro} onTentarNovamente={clientes.recarregar} />
    ) : (
      <Carregando />
    );
  }

  return (
    <View style={styles.coluna}>
      <Texto variante="pequeno" cor={colors.textSecondary}>{`${clientes.dados.length} contas`}</Texto>
      {clientes.dados.map((c) => (
        <Cartao key={c.idUsuario} style={styles.linha}>
          <View style={styles.avatar}>
            <Texto variante="pequenoForte" cor={colors.primary}>
              {iniciais(c.nome)}
            </Texto>
          </View>
          <View style={styles.textos}>
            <Texto variante="pequenoForte" numberOfLines={1}>
              {`${c.nome}${c.papel === "ADMIN" ? " · admin" : ""}${c.ativo ? "" : " · inativo"}`}
            </Texto>
            <Texto variante="legenda" cor={colors.textSecondary} numberOfLines={1}>
              {c.email}
            </Texto>
            <Texto variante="legenda" cor={colors.textMuted}>
              {`${c.quantidadePedidos} pedido(s) · ${formatarMoeda(c.totalGasto)}`}
            </Texto>
          </View>
        </Cartao>
      ))}
    </View>
  );
}

const styles = criarEstilos(() => ({
  coluna: { gap: 10 },
  linha: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primarySoft,
  },
  textos: { flex: 1, minWidth: 0, gap: 2 },
  raio: { borderRadius: raio.md },
}));
