import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { View } from "react-native";

import PagamentoCartao from "../../components/pagamento/PagamentoCartao";
import PagamentoPix from "../../components/pagamento/PagamentoPix";
import {
  Button,
  Cabecalho,
  Cartao,
  Carregando,
  ErroTela,
  FormMessage,
  LabeledInput,
  LinhaValor,
  Opcao,
  Secao,
  Tela,
  Texto,
} from "../../components/ui";
import { FRETE_ESTIMADO, METODOS_PAGAMENTO } from "../../config/loja";
import { useAuth } from "../../context/AuthContext";
import { useCarrinho } from "../../context/CarrinhoContext";
import { useCarregar } from "../../hooks/useCarregar";
import { listarEnderecos } from "../../services/enderecoService";
import { criarPedido, itensDoCarrinho } from "../../services/pedidoService";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { validarCartao } from "../../utils/cartao";
import { formatarMoeda, textoItens } from "../../utils/format";
import { formaDePagamento } from "../../utils/pagamento";
import { validarChavePix } from "../../utils/pix";

const CARTAO_VAZIO = { numero: "", nome: "", validade: "", cvv: "", parcelas: 1 };

const DICA_DO_METODO = { PIX: "Aprovação na hora", CREDITO: "À vista ou parcelado", DEBITO: "À vista" };

const descricaoEndereco = (e) =>
  `${e.bairro} · ${e.cidade}/${e.estado} · CEP ${e.cep}${e.principal ? " · Principal" : ""}`;

export default function CheckoutScreen() {
  const navigation = useNavigation();
  const { userId } = useAuth();
  const { itens, total, recarregar } = useCarrinho();
  const enderecos = useCarregar(() => listarEnderecos(userId), [userId]);

  const [idEndereco, setIdEndereco] = useState(null);
  const [metodo, setMetodo] = useState(METODOS_PAGAMENTO[0]);
  const [chavePix, setChavePix] = useState("");
  const [cartao, setCartao] = useState(CARTAO_VAZIO);
  const [observacao, setObservacao] = useState("");
  const [erroPagamento, setErroPagamento] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [enviando, setEnviando] = useState(false);

  useFocusEffect(
    useCallback(() => {
      recarregar().catch(() => {});
    }, [recarregar]),
  );

  const lista = enderecos.dados ?? [];
  const enderecoAtual = idEndereco ?? (lista.find((e) => e.principal) ?? lista[0])?.idEndereco ?? null;
  const totalPedido = total + FRETE_ESTIMADO;
  const alterarCartao = useCallback((campo, valor) => {
    setCartao((atual) => ({ ...atual, [campo]: valor }));
    setErroPagamento(null);
  }, []);

  function validarPagamento() {
    if (metodo.chave === "PIX") return validarChavePix(chavePix);
    return validarCartao(cartao);
  }

  async function confirmar() {
    if (enviando) return;
    setFeedback(null);

    if (itens.length === 0) return setFeedback({ type: "erro", message: "Seu carrinho está vazio." });
    if (enderecoAtual == null)
      return setFeedback({ type: "erro", message: "Cadastre um endereço de entrega no Perfil antes de finalizar." });

    const problema = validarPagamento();
    setErroPagamento(problema);
    if (problema) return setFeedback({ type: "erro", message: "Confira os dados do pagamento." });

    try {
      setEnviando(true);
      const pedido = await criarPedido({
        idUsuario: userId,
        idEndereco: enderecoAtual,
        formaPagamento: formaDePagamento(metodo.chave, cartao.parcelas),
        observacao: observacao.trim() || null,
        itens: itensDoCarrinho(itens),
      });

      // A API já remove os itens comprados do carrinho. Apenas atualizamos a tela.
      await recarregar().catch(() => {});
      navigation.replace("DetalhePedido", { idPedido: pedido.idPedido, recemCriado: true });
    } catch (erro) {
      setFeedback({ type: "erro", message: erro?.message ?? "Não foi possível criar o pedido." });
      setEnviando(false);
    }
  }

  return (
    <Tela
      cabecalho={
        <Cabecalho titulo="Pagamento" subtitulo={textoItens(itens.length)} onVoltar={() => navigation.goBack()} />
      }
      rodape={
        <>
          <FormMessage type={feedback?.type} message={feedback?.message} style={styles.mensagem} />
          <Button
            textButton={`Confirmar pedido · ${formatarMoeda(totalPedido)}`}
            onPress={confirmar}
            loading={enviando}
            disabled={itens.length === 0}
          />
        </>
      }
    >
      <Secao titulo="Entregar em" style={styles.primeiraSecao} />
      {enderecos.carregando && !enderecos.dados ? <Carregando texto="Carregando endereços..." /> : null}
      {enderecos.erro && !enderecos.dados ? (
        <ErroTela mensagem={enderecos.erro} onTentarNovamente={enderecos.recarregar} />
      ) : null}
      <View style={styles.opcoes}>
        {lista.map((e) => (
          <Opcao
            key={e.idEndereco}
            icone="map-pin"
            selecionada={e.idEndereco === enderecoAtual}
            titulo={`${e.logradouro}, ${e.numero}${e.complemento ? ` – ${e.complemento}` : ""}`}
            descricao={descricaoEndereco(e)}
            onPress={() => setIdEndereco(e.idEndereco)}
          />
        ))}
      </View>
      {enderecos.dados && lista.length === 0 ? (
        <Texto variante="pequeno" cor={colors.textMuted}>
          Você ainda não tem endereço cadastrado. Cadastre um na aba Perfil.
        </Texto>
      ) : null}

      <Secao titulo="Forma de pagamento" />
      <View style={styles.opcoes} accessibilityRole="radiogroup">
        {METODOS_PAGAMENTO.map((m) => (
          <Opcao
            key={m.chave}
            icone={m.icone}
            titulo={m.chave === "PIX" ? "PIX" : `Cartão de ${m.titulo.toLowerCase()}`}
            descricao={DICA_DO_METODO[m.chave]}
            selecionada={m.chave === metodo.chave}
            onPress={() => {
              setMetodo(m);
              setErroPagamento(null);
            }}
          />
        ))}
      </View>
      <Cartao style={styles.areaPagamento}>
        {metodo.chave === "PIX" ? (
          <PagamentoPix
            chave={chavePix}
            onChangeChave={(texto) => {
              setChavePix(texto);
              setErroPagamento(null);
            }}
            erro={erroPagamento}
            valor={totalPedido}
          />
        ) : (
          <PagamentoCartao
            tipo={metodo.chave}
            cartao={cartao}
            onChange={alterarCartao}
            erro={erroPagamento}
            total={totalPedido}
          />
        )}
      </Cartao>

      <Secao titulo="Observação" />
      <LabeledInput
        placeholder="Ex.: deixar na portaria"
        value={observacao}
        onChangeText={setObservacao}
        multiline
        maxLength={255}
        accessibilityLabel="Observação do pedido"
      />

      <Secao titulo="Resumo" style={styles.secaoResumo} />
      <Cartao>
        {itens.map((item) => (
          <LinhaValor
            key={item.idProduto}
            rotulo={`${item.quantidade}× ${item.nome}`}
            valor={formatarMoeda(item.subtotal)}
          />
        ))}
        <LinhaValor rotulo="Frete (estimado)" valor={formatarMoeda(FRETE_ESTIMADO)} />
        <LinhaValor rotulo="Total" valor={formatarMoeda(totalPedido)} destaque />
      </Cartao>
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  primeiraSecao: { marginTop: 4 },
  opcoes: { gap: 10 },
  areaPagamento: { marginTop: 12 },
  secaoResumo: { marginTop: 8 },
  mensagem: { marginBottom: 10 },
}));
