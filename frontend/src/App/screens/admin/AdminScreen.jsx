import { useNavigation } from "@react-navigation/native";
import { useState } from "react";

import CabecalhoAdmin from "../../components/admin/CabecalhoAdmin";
import ClientesAdmin from "../../components/admin/ClientesAdmin";
import MensagensAdmin from "../../components/admin/MensagensAdmin";
import PainelAdmin from "../../components/admin/PainelAdmin";
import PedidosAdmin from "../../components/admin/PedidosAdmin";
import ProdutosAdmin from "../../components/admin/ProdutosAdmin";
import { Tela } from "../../components/ui";
import colors from "../../theme/colors";

const SECOES = [
  { chave: "painel", titulo: "Painel" },
  { chave: "pedidos", titulo: "Pedidos" },
  { chave: "produtos", titulo: "Produtos" },
  { chave: "clientes", titulo: "Clientes" },
  { chave: "mensagens", titulo: "Mensagens" },
];

export default function AdminScreen() {
  const navigation = useNavigation();
  const [secao, setSecao] = useState("painel");

  const abrirPedido = (pedido) => navigation.navigate("AdminPedido", { idPedido: pedido.idPedido });
  const abrirProduto = (produto) => navigation.navigate("AdminProduto", { idProduto: produto.idProduto });
  const novoProduto = () => navigation.navigate("AdminProduto", {});

  return (
    <Tela
      corTopo={colors.nanquim}
      cabecalho={
        <CabecalhoAdmin
          titulo="Painel Umami"
          abas={SECOES}
          selecionada={secao}
          onSelecionar={setSecao}
          onVoltar={() => navigation.goBack()}
        />
      }
    >
      {secao === "painel" ? <PainelAdmin onAbrirPedido={abrirPedido} onAbrirProduto={abrirProduto} /> : null}
      {secao === "pedidos" ? <PedidosAdmin onAbrirPedido={abrirPedido} /> : null}
      {secao === "produtos" ? <ProdutosAdmin onAbrirProduto={abrirProduto} onNovoProduto={novoProduto} /> : null}
      {secao === "clientes" ? <ClientesAdmin /> : null}
      {secao === "mensagens" ? <MensagensAdmin /> : null}
    </Tela>
  );
}
