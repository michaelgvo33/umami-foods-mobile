// O servidor decide o frete (hoje fixo em R$ 10,00 no PedidoService do back-end).
// Este valor é só uma ESTIMATIVA no carrinho e no checkout; o valor final vem na resposta do pedido.
export const FRETE_ESTIMADO = 10;

// Mesmo limite da API (PedidoService.MAXIMO_POR_PRODUTO): acima disso o servidor recusa o carrinho e o pedido.
export const MAXIMO_POR_PRODUTO = 99;

export const QUANTIDADE_PRODUTOS_DO_MES = 5;
export const QUANTIDADE_DESTAQUES = 6;
export const INTERVALO_CARROSSEL_MS = 4500;

export const METODOS_PAGAMENTO = [
  { chave: "PIX", titulo: "PIX", icone: "zap" },
  { chave: "CREDITO", titulo: "Crédito", icone: "credit-card" },
  { chave: "DEBITO", titulo: "Débito", icone: "credit-card" },
];

export const PARCELA_MINIMA = 30;
export const MAXIMO_PARCELAS = 6;

export const ABAS_STATUS = [
  { chave: "", titulo: "Todos" },
  { chave: "Pendente", titulo: "Pendente" },
  { chave: "Confirmado", titulo: "Confirmado" },
  { chave: "Em Preparo", titulo: "Em Preparo" },
  { chave: "Enviado", titulo: "Enviado" },
  { chave: "Entregue", titulo: "Entregue" },
];
