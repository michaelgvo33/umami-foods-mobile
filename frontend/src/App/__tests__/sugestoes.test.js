import { produtosRelacionados, sugestoesParaCarrinho } from "../utils/catalogo";
import { etapaDoPedido, ultimoPedidoParaRepetir } from "../utils/pedidos";

const produtos = [
  { idProduto: 1, idCategoria: 1, nome: "Arroz para Sushi", estoque: 10 },
  { idProduto: 2, idCategoria: 1, nome: "Nori para Sushi", estoque: 5 },
  { idProduto: 3, idCategoria: 1, nome: "Nori Temaki", estoque: 0 },
  { idProduto: 4, idCategoria: 2, nome: "Shoyu", estoque: 8 },
  { idProduto: 5, idCategoria: 3, nome: "Lámen", estoque: 3 },
];

describe("produtosRelacionados (Combina com)", () => {
  test("traz outros da mesma categoria, sem o próprio produto e sem os esgotados", () => {
    expect(produtosRelacionados(produtos, produtos[0]).map((p) => p.idProduto)).toEqual([2]);
  });

  test("sem produto, não sugere nada", () => {
    expect(produtosRelacionados(produtos, null)).toEqual([]);
  });
});

describe("sugestoesParaCarrinho (Aproveite e leve também)", () => {
  test("tira o que já está no carrinho e põe primeiro a mesma categoria", () => {
    const itens = [{ idProduto: 1, quantidade: 2 }];
    expect(sugestoesParaCarrinho(produtos, itens).map((p) => p.idProduto)).toEqual([2, 4, 5]);
  });

  test("respeita a quantidade pedida", () => {
    expect(sugestoesParaCarrinho(produtos, [], 2)).toHaveLength(2);
  });
});

describe("ultimoPedidoParaRepetir (Peça de novo)", () => {
  const pedidos = [
    { idPedido: 7, status: "Pendente", dataPedido: "2026-11-26T15:13:00", itens: [{ idProduto: 1, quantidade: 2 }] },
    { idPedido: 8, status: "Cancelado", dataPedido: "2026-11-27T10:00:00", itens: [{ idProduto: 4, quantidade: 1 }] },
    { idPedido: 5, status: "Entregue", dataPedido: "2026-10-01T09:00:00", itens: [{ idProduto: 2, quantidade: 1 }] },
  ];

  test("pega o mais recente que não foi cancelado", () => {
    expect(ultimoPedidoParaRepetir(pedidos).idPedido).toBe(7);
  });

  test("sem pedidos, não mostra o atalho", () => {
    expect(ultimoPedidoParaRepetir([])).toBeNull();
  });
});

test("etapaDoPedido segue a ordem do acompanhamento", () => {
  expect(etapaDoPedido({ status: "Pendente" })).toBe(0);
  expect(etapaDoPedido({ status: "Em preparo" })).toBe(2);
  expect(etapaDoPedido({ status: "Entregue" })).toBe(4);
  expect(etapaDoPedido({ status: "Cancelado" })).toBe(-1);
});
