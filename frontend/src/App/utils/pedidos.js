import { formatarMesAno } from "./format";
import { semAcentos } from "./texto";

const FINALIZADOS = ["entregue", "cancelado"];

export const statusNormalizado = (pedido) => semAcentos(pedido?.status).trim();

// Etapas que o cliente acompanha, na ordem; "cancelado" fica fora (o pedido sai da linha do tempo).
export const ETAPAS_DO_PEDIDO = ["pendente", "confirmado", "em preparo", "enviado", "entregue"];

export const etapaDoPedido = (pedido) => ETAPAS_DO_PEDIDO.indexOf(statusNormalizado(pedido));

const momento = (pedido) => {
  const data = new Date(pedido?.dataPedido).getTime();
  return Number.isNaN(data) ? 0 : data;
};

// "Peça de novo": o pedido mais recente que não foi cancelado e ainda tem itens com produto.
export function ultimoPedidoParaRepetir(pedidos) {
  const candidatos = (pedidos ?? []).filter(
    (pedido) => statusNormalizado(pedido) !== "cancelado" && (pedido.itens ?? []).some((item) => item.idProduto),
  );
  candidatos.sort((a, b) => momento(b) - momento(a) || (b.idPedido ?? 0) - (a.idPedido ?? 0));
  return candidatos[0] ?? null;
}

export const pedidoFinalizado = (pedido) => FINALIZADOS.includes(statusNormalizado(pedido));

export const totalGasto = (pedidos) =>
  pedidos
    .filter((pedido) => statusNormalizado(pedido) !== "cancelado")
    .reduce((soma, pedido) => soma + Number(pedido.total ?? 0), 0);

export function filtrarPorStatus(pedidos, status) {
  const filtro = semAcentos(status).trim();
  return filtro ? pedidos.filter((pedido) => statusNormalizado(pedido) === filtro) : pedidos;
}

export function agruparPorMes(pedidos) {
  const grupos = new Map();

  for (const pedido of pedidos) {
    const data = new Date(pedido.dataPedido);
    const valida = !Number.isNaN(data.getTime());
    const chave = valida ? `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}` : "0000-00";

    if (!grupos.has(chave))
      grupos.set(chave, { chave, titulo: valida ? formatarMesAno(data) : "Sem data", pedidos: [] });
    grupos.get(chave).pedidos.push(pedido);
  }

  return [...grupos.values()]
    .map((grupo) => ({ ...grupo, total: totalGasto(grupo.pedidos) }))
    .sort((a, b) => b.chave.localeCompare(a.chave));
}

export function produtoMaisPedido(pedidos) {
  const quantidades = new Map();
  for (const pedido of pedidos) {
    if (statusNormalizado(pedido) === "cancelado") continue;
    for (const item of pedido.itens ?? []) {
      quantidades.set(item.nomeProduto, (quantidades.get(item.nomeProduto) ?? 0) + Number(item.quantidade ?? 0));
    }
  }
  let melhor = null;
  for (const [nome, quantidade] of quantidades) {
    if (!melhor || quantidade > melhor.quantidade) melhor = { nome, quantidade };
  }
  return melhor;
}
