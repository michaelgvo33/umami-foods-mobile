# Pedido de design para o Figma Make

Direção nova e inovadora para o app Umami Foods, mantendo a identidade japonesa e o coral da marca.
Copie o bloco "Prompt" inteiro e cole em figma.com/make. Se quiser, anexe as capturas de
`testes/capturas/v4.4/` como referência de onde o app está hoje.

## A ideia: "Umami Bento"

| Elemento | De onde vem | Como aparece no app |
|---|---|---|
| **Bento** (marmita japonesa com compartimentos) | A organização em caixinhas da comida japonesa | A tela Início é uma grade "bento": blocos de tamanhos diferentes, cada um com uma função (oferta, repetir pedido, pedido a caminho, categorias) |
| **Kaiten-zushi** (esteira de sushi) | Restaurantes de sushi | As ofertas do mês passam numa esteira; a linha do tempo do pedido é uma esteira com pratinhos por etapa |
| **Noren** (cortina de entrada de restaurante) | Entrada das lojas japonesas | Transição entre login e app, e cabeçalhos das categorias |
| **Hanko** (carimbo vermelho) | Assinatura japonesa | Confirmação de pedido "carimbada", selos de desconto e de status |
| **Kintsugi** (conserto com fio dourado) | Arte de consertar com ouro | Telas de erro e de vazio: algo "quebrado" com fio dourado, com uma ação para resolver |
| **Washi e urushi** (papel e laca) | Materiais tradicionais | Tema claro "Washi" (papel de arroz) e tema escuro "Urushi" (laca preta) |

## Prompt

```
Crie o design de UI/UX de um aplicativo mobile chamado "Umami Foods", com uma direção visual nova e inovadora
chamada "Umami Bento". Idioma de todas as telas: português do Brasil.

SOBRE O NEGÓCIO
- Umami Foods é uma distribuidora de produtos japoneses que vende para restaurantes, mercados e deliveries
  (cliente B2B, que compra com frequência e em quantidade). O app é uma loja: catálogo, carrinho, pedido e
  acompanhamento da entrega, mais uma área do administrador.
- Categorias: Arroz e Nori, Molhos e Temperos, Massas e Bases, Utensílios, Louças e Serviço, Embalagens.
- Exemplos de produtos: Arroz para Sushi (R$ 24,90/kg), Nori para Sushi (R$ 19,90/un), Shoyu, Missô, Panko,
  Hashi reutilizável, Bandeja para sushi, Embalagem para delivery.

CONCEITO VISUAL "UMAMI BENTO" (o centro da ideia)
- Bento: a tela Início é uma grade em blocos de tamanhos diferentes, como os compartimentos de uma marmita
  japonesa. Cada bloco tem uma função: oferta do mês (bloco grande com foto), "Repetir último pedido"
  (essencial para restaurantes), "Seu pedido está a caminho" (quando houver), categorias, favoritos.
- Kaiten-zushi: as ofertas do mês passam numa esteira horizontal, cada produto num pratinho; a linha do
  tempo do pedido (Pendente → Confirmado → Em preparo → Enviado → Entregue) é uma esteira com um pratinho
  por etapa, e o pratinho atual brilha.
- Noren: cortina de tecido com o kanji 旨 (umami) que abre na transição do login para o app e que aparece
  como cabeçalho de cada categoria.
- Hanko: carimbo vermelho redondo. O pedido confirmado é "carimbado" na tela; selos de desconto (-13%) e de
  status usam o mesmo carimbo.
- Kintsugi: telas de erro, sem internet e listas vazias mostram uma tigela "quebrada" consertada com fio
  dourado, com um texto curto e um botão para resolver.
- Texturas sutis: papel washi no tema claro e laca urushi no tema escuro. Nada pesado; o destaque continua
  sendo a foto dos produtos.

IDENTIDADE (manter)
- Cor da marca: coral #FF5A6E (botões principais e destaques). No tema claro, textos coral em #D42A45 para
  ter contraste. Dourado #FFB703 só em detalhes (kintsugi, selos especiais).
- Tema claro "Washi": fundo papel creme, textos quase pretos. Tema escuro "Urushi": fundo laca preta, textos
  creme. As duas paletas com as mesmas funções de cor.
- Tipografia: Plus Jakarta Sans para todo o texto (títulos e preços em ExtraBold). Kanji decorativos em
  Noto Serif JP, sempre pequenos e como enfeite, nunca como informação.
- Cantos bem arredondados, ícones de linha simples (estilo Feather).

TELAS (desenhe todas, celular de 390 px de largura, tema claro e escuro)
1. Abertura (splash) com a noren e o logo.
2. Login: e-mail, senha, "Esqueceu a senha?", "Criar conta gratuita".
3. Cadastro: nome, e-mail, celular, senha e confirmação; endereço com CEP que preenche rua, bairro, cidade e
   UF sozinho.
4. Esqueci a senha em 3 etapas: e-mail → código de 6 dígitos + nova senha → "Senha alterada!".
5. Início em grade bento (descrita acima), com saudação "Olá, Nome", busca e esteira de ofertas.
6. Catálogo: abas das 6 categorias, grade de produtos com foto, preço, unidade, coração de favorito e botão
   "+" para adicionar rápido.
7. Busca com resultados enquanto digita.
8. Produto: foto grande, nome, categoria, unidade, estoque, preço (com preço antigo riscado quando em
   promoção), seletor de quantidade (máximo 99) e botão "Adicionar · R$ total".
9. Carrinho: itens com foto, seletor de quantidade e remover; subtotal, frete fixo R$ 10,00 e total.
10. Checkout: endereço de entrega, pagamento em PIX, crédito (até 6x sem juros, parcela mínima R$ 30) ou
    débito, observação e "Confirmar pedido · R$ total". Mostrar que é pagamento de demonstração.
11. Pedido confirmado: carimbo hanko, número do pedido (ex.: PED-2026-0007), itens, total e a esteira da
    linha do tempo.
12. Meus pedidos: abas "Em andamento" e "Histórico" (agrupado por mês, com total gasto e produto mais
    pedido), botões "Comprar de novo" e "Cancelar pedido" (só Pendente ou Confirmado), "Limpar histórico".
13. Perfil: foto (com tela de recorte circular), dados pessoais, endereços, trocar senha, tema claro/escuro,
    "Dúvidas e suporte", "Sobre nós", "Sair da conta".
14. Favoritos, Fale conosco (formulário) e Sobre nós.
15. Área do administrador: painel (pedidos hoje, em aberto, faturamento do mês, ticket médio, estoque
    baixo), pedidos (mudar status com observação), produtos (preço, promoção, destaque, estoque, foto,
    ativo), clientes e mensagens.
16. Estados: carregando (esqueleto), erro e vazio no estilo kintsugi; avisos flutuantes de sucesso e erro.

NAVEGAÇÃO
- Barra inferior com 5 abas: Início, Catálogo, Carrinho (com contador), Pedidos, Perfil.
- No computador (navegador), o mesmo app se adapta: grade bento e catálogo usam a largura toda (3 ou 4
  colunas, até 1200 px); formulários ficam numa coluna central de até 640 px.

REGRAS PARA SER CONSTRUÍVEL
- O app é feito em React Native com Expo: use só componentes possíveis lá (listas, cartões, abas, modais,
  gradientes lineares); nada que dependa de recursos exclusivos de navegador.
- Contraste mínimo WCAG AA, áreas de toque de pelo menos 44 px, textos que aguentam fonte aumentada.
- Animações curtas e com propósito (esteira, noren, carimbo) e uma versão sem movimento para quem ativa
  "reduzir movimento".
- Entregue também um mini guia de estilo: paleta dos dois temas, tipografia, espaçamentos, raios, botões,
  campos, cartões, selos e ícones.
```

## Em 3 mensagens (o Figma Make aceita até 2.000 caracteres por mensagem)

Envie a Mensagem 1 para criar o app e, depois que ele terminar, mande a 2 e a 3 no chat do próprio Figma Make.

### Mensagem 1 (criar o app)

```
Crie o app mobile "Umami Foods" (React Native/Expo), em português do Brasil. É uma distribuidora de produtos japoneses que vende para restaurantes, mercados e deliveries.

Direção visual inovadora "Umami Bento":
- Início em grade bento: blocos de tamanhos diferentes (oferta do mês com foto grande, "Repetir último pedido", "Seu pedido está a caminho", categorias, favoritos).
- Kaiten-zushi: ofertas passam numa esteira, cada produto num pratinho.
- Noren: cortina com o kanji 旨 que abre ao entrar no app e no topo das categorias.
- Hanko: carimbo vermelho redondo para pedido confirmado e selos de desconto.
- Kintsugi: erro, sem internet e lista vazia com tigela consertada com fio dourado e botão para resolver.
- Tema claro "Washi" (papel creme) e escuro "Urushi" (laca preta), texturas sutis; o destaque são as fotos dos produtos.

Identidade: coral #FF5A6E nos botões e destaques (no claro, texto coral #D42A45); dourado #FFB703 só em detalhes. Fonte Plus Jakarta Sans (títulos e preços em ExtraBold); kanji decorativo em Noto Serif JP, pequeno. Cantos bem arredondados, ícones de linha.

Categorias: Arroz e Nori, Molhos e Temperos, Massas e Bases, Utensílios, Louças e Serviço, Embalagens. Ex.: Arroz para Sushi R$ 24,90/kg, Nori para Sushi R$ 19,90/un.

Barra inferior: Início, Catálogo, Carrinho (com contador), Pedidos, Perfil. Celular de 390 px.

Comece por: abertura, login, Início bento, catálogo, produto (quantidade até 99, preço antigo riscado em promoção) e carrinho (frete fixo R$ 10,00).
```

### Mensagem 2 (compra, pedidos e conta)

```
Agora adicione estas telas no mesmo estilo Umami Bento:
1. Cadastro: nome, e-mail, celular, senha e confirmação; endereço com CEP que preenche rua, bairro, cidade e UF.
2. Esqueci a senha em 3 etapas: e-mail, código de 6 dígitos com nova senha, "Senha alterada!".
3. Busca com resultados enquanto digita.
4. Checkout: endereço, pagamento PIX, crédito (até 6x sem juros, parcela mínima R$ 30) ou débito, observação e botão "Confirmar pedido · R$ total". Indique que é pagamento de demonstração.
5. Pedido confirmado: carimbo hanko, número PED-2026-0007, itens, total e a linha do tempo como esteira kaiten-zushi (Pendente, Confirmado, Em preparo, Enviado, Entregue), com o pratinho atual brilhando.
6. Meus pedidos: abas "Em andamento" e "Histórico" (agrupado por mês, total gasto e produto mais pedido), "Comprar de novo", "Cancelar pedido" (só Pendente ou Confirmado) e "Limpar histórico".
7. Perfil: foto com recorte circular, dados, endereços, trocar senha, tema claro/escuro, "Dúvidas e suporte", "Sobre nós", "Sair da conta".
8. Favoritos, Fale conosco (formulário) e Sobre nós.
```

### Mensagem 3 (admin, estados e regras)

```
Por fim:
1. Área do administrador: painel (pedidos hoje, em aberto, faturamento do mês, ticket médio, estoque baixo), pedidos (mudar status com observação), produtos (preço, promoção, destaque, estoque, foto, ativo), clientes e mensagens.
2. Estados: carregando com esqueleto, erro e vazio no estilo kintsugi, avisos flutuantes de sucesso e erro.
3. Mostre todas as telas também no tema escuro Urushi.
4. No computador, a grade bento e o catálogo usam até 1200 px (3 ou 4 colunas) e formulários ficam numa coluna de 640 px.
5. Regras: só componentes possíveis em React Native (listas, cartões, abas, modais, gradientes lineares); contraste WCAG AA; áreas de toque de 44 px; animações curtas com versão sem movimento para "reduzir movimento".
6. Entregue um mini guia de estilo: paletas dos dois temas, tipografia, espaçamentos, raios, botões, campos, cartões, selos e ícones.
```

## Depois que o Figma Make gerar

1. Escolha as telas de que mais gostou e traga o link ou prints.
2. Em uma etapa separada, com plano próprio para aprovar, o design é aplicado no código do app tela por
   tela, rodando os testes a cada parte.
