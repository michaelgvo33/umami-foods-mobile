import { View } from "react-native";

import { useCarregar } from "../../hooks/useCarregar";
import { listarMensagens } from "../../services/adminService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { formatarDataPedido } from "../../utils/format";
import { Cartao, Carregando, ErroTela, EstadoVazio, Texto } from "../ui";

export default function MensagensAdmin() {
  const mensagens = useCarregar(listarMensagens, []);

  if (!mensagens.dados) {
    return mensagens.erro ? (
      <ErroTela mensagem={mensagens.erro} onTentarNovamente={mensagens.recarregar} />
    ) : (
      <Carregando />
    );
  }
  if (mensagens.dados.length === 0) {
    return (
      <EstadoVazio icone="message" titulo="Nenhuma mensagem" descricao="As mensagens do Fale Conosco aparecem aqui." />
    );
  }

  return (
    <View style={styles.coluna}>
      {mensagens.dados.map((m) => (
        <Cartao key={m.idContato} style={styles.cartao}>
          <Texto variante="pequenoForte">{m.assunto || "Sem assunto"}</Texto>
          <Texto variante="legenda" cor={colors.textSecondary}>
            {`${m.nome} · ${m.email} · ${formatarDataPedido(m.dataEnvio)}`}
          </Texto>
          <Texto variante="pequeno" style={styles.texto}>
            {m.mensagem}
          </Texto>
        </Cartao>
      ))}
    </View>
  );
}

const styles = criarEstilos(() => ({
  coluna: { gap: 10 },
  cartao: { gap: 4 },
  texto: { marginTop: 4 },
}));
