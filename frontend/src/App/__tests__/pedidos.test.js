import { agruparPorMes, pedidoFinalizado, produtoMaisPedido, totalGasto } from "../utils/pedidos";

const pedidos = [
  {
    idPedido: 1,
    status: "Entregue",
    total: 100,
    dataPedido: "2026-10-05T10:00:00",
    itens: [{ nomeProduto: "Shoyu", quantidade: 4 }],
  },
  {
    idPedido: 2,
    status: "Cancelado",
    total: 999,
    dataPedido: "2026-11-02T10:00:00",
    itens: [{ nomeProduto: "Faca", quantidade: 9 }],
  },
  {
    idPedido: 3,
    status: "Pendente",
    total: 50.5,
    dataPedido: "2026-11-18T10:00:00",
    itens: [{ nomeProduto: "Arroz", quantidade: 2 }],
  },
];

test("cancelados não contam no total gasto nem no mais pedido", () => {
  expect(totalGasto(pedidos)).toBeCloseTo(150.5);
  expect(produtoMaisPedido(pedidos)).toEqual({ nome: "Shoyu", quantidade: 4 });
});

test("agrupa do mês mais recente para o mais antigo", () => {
  const meses = agruparPorMes(pedidos);
  expect(meses.map((m) => m.chave)).toEqual(["2026-11", "2026-10"]);
  expect(meses[0].titulo).toBe("novembro de 2026");
  expect(meses[0].total).toBeCloseTo(50.5);
});

test("entregue e cancelado são finalizados; pendente não", () => {
  expect(pedidos.map(pedidoFinalizado)).toEqual([true, true, false]);
});
