# Umami Foods — app mobile

Aplicativo de pedidos da **Umami Foods** (distribuidora de produtos japoneses) para restaurantes, mercados e delivery.
React Native + Expo SDK 57 + React Navigation 7, em JavaScript, ligado à API Spring Boot do time.

## Rodar

```powershell
npm install
npx expo start      # w = navegador · a = emulador Android · QR code = Expo Go no celular
```

A API do time precisa estar no ar na porta 8080. O mais simples é rodar `npm start` na pasta principal, que liga a API e o app juntos (passo a passo em `docs/COMO-RODAR.md`).
O app descobre o endereço da API sozinho; para fixar, copie `.env.example` para `.env.local` e defina `EXPO_PUBLIC_API_URL`.

| Comando | O que faz |
|---|---|
| `npm run lint` | confere o código (ESLint, regras do Expo) |
| `npm run format` | formata o código (Prettier) |
| `npm test` | testes unitários (Jest): fotos, pagamento, formatos, histórico e erros da API |

## Telas

| Tela | Arquivo | O que faz |
|---|---|---|
| Splash | `screens/auth/SplashScreen` | fundo vermelho com o kanji 旨 e a marca, enquanto a sessão salva é recuperada |
| Login | `screens/auth/LoginScreen` | bloco vermelho com fotos do catálogo; entrar; mostra o erro da API; "Esqueceu a senha?" |
| Recuperar senha | `screens/auth/RecuperarSenhaScreen` | 3 etapas: e-mail → código de 6 dígitos + nova senha → pronto |
| Cadastro | `screens/auth/CadastroScreen` | criar conta; **CEP preenche o endereço** (ViaCEP, com BrasilAPI de reserva) |
| Início | `screens/loja/HomeScreen` | avatar, "Olá, Nome 👋" + chamada grande, busca de vidro, **cartão "Oferta do mês"** (selo % OFF), as 6 categorias em **ladrilhos grandes** com o único "Ver catálogo" e **seus favoritos**. Os produtos ficam só no Catálogo |
| Catálogo | `screens/loja/CatalogoScreen` | categorias em grade com foto (a escolhida ganha anel vermelho) e grade de produtos (2, 3 ou 4 colunas conforme a tela) |
| Produto | `screens/loja/ProdutoScreen` | bloco vermelho com a foto redonda (parallax), categoria, preço, estoque, quantidade e "Adicionar · total" |
| Busca | `screens/loja/BuscaScreen` | busca pelas **iniciais do nome** ("ar" → Arroz…); com 4+ letras acha também outra palavra do nome; sem diferenciar acentos |
| Favoritos | `screens/conta/FavoritosScreen` | lista dos favoritos (atalho no topo da Início e no Perfil) |
| Carrinho | `screens/compra/CarrinhoScreen` | quantidades, lixeira, total com frete estimado |
| Checkout | `screens/compra/CheckoutScreen` | endereço, **PIX** (chave + QR Code e copia-e-cola de demonstração) ou **cartão de crédito/débito** (prévia do cartão, validação e parcelas), observação |
| Meus pedidos | `screens/pedidos/PedidosScreen` | abas **Em andamento** (filtro por status) e **Histórico** (resumo + pedidos por mês + **Limpar histórico**, com confirmação) |
| Detalhe do pedido | `screens/pedidos/DetalhePedidoScreen` | linha do tempo, itens com foto, pagamento, entrega, ajuda com o pedido, **cancelar** e **comprar de novo** |
| Perfil | `screens/conta/PerfilScreen` | **foto** (câmera/galeria), tema, favoritos, histórico, **Dúvidas e suporte** e **Sobre nós** (`screens/conta/SobreScreen`), dados, endereços (adicionar/excluir), trocar senha, sair, desativar |
| Admin | `screens/admin/AdminScreen` | Painel · Pedidos · Produtos · Clientes · Mensagens (só papel ADMIN) |
| Admin: pedido | `screens/admin/AdminPedidoScreen` | muda o status com observação |
| Admin: produto | `screens/admin/AdminProdutoScreen` | cria/edita preço, promoção, destaque, estoque, foto e ativo |
| Fale conosco | `screens/conta/ContatoScreen` | mensagem para a equipe |

## Estrutura

```
src/
├── App.jsx                     providers (área segura, fontes, sessão, carrinho/favoritos) + navegação
└── App/
    ├── components/
    │   ├── ui/                 peças básicas: Texto, Tela, Cabecalho, Button, LabeledInput, Imagem, Cartao...
    │   ├── produto/            ProdutoCard, GradeProdutos, BannerOfertas, CategoriaCard (bolinha), Preco...
    │   ├── pedido/             PedidoCard
    │   ├── pagamento/          PagamentoPix, PagamentoCartao, CartaoVisual, QrCodeDemonstracao
    │   ├── endereco/           FormEndereco (CEP automático)
    │   ├── efeitos/            Pressionavel (mola), Entrada (cascata), AlternadorTema (sol ↔ lua)
    │   ├── oriental/           SeloHanko (desconto, no admin)
    │   ├── perfil/             CabecalhoPerfil (foto do cliente)
    │   ├── admin/              CabecalhoAdmin, Painel/Pedidos/Produtos/Clientes/MensagensAdmin
    │   └── marca/              Logo, LogoMarca
    ├── screens/                auth · loja · compra · pedidos · conta · admin
    ├── routes/                 AppNavigator (pilha) · MainTabs (barra flutuante em pílula)
    ├── context/                Auth (token, papel) · Catalogo (foto única por produto) · Carrinho · Favoritos · Fontes
    ├── hooks/                  useLayout (medidas responsivas) · useCarregar · useBuscaCep · useAnimacao · useBarraDeStatus
    ├── services/               http (base) · api (nossa API) · cepService · um arquivo por recurso da API
    ├── theme/                  paletas (claro/escuro) · colors · estilos · typography (Plus Jakarta Sans) · layout · fontes
    ├── utils/                  format · imagens · japones · catalogo · pedidos · pagamento · cartao · pix · validators · masks · texto
    ├── __tests__/              testes Jest das regras de utils/ e services/http
    ├── config/                 env (endereço da API) · loja (frete, parcelas, abas) · plataforma (tela cheia)
    └── data/                   imagens.json (foto de cada produto e categoria, com crédito do autor)
                                fotosLocais.js (gerado por `npm run fotos`: id da foto -> arquivo em assets/fotos)
assets/fotos/                   as 76 fotos do catálogo (560×560, webp) que vão dentro do app
scripts/fotos.mjs               baixa fotos novas do imagens.json e refaz o mapa (`npm run fotos`)
```

## Convenções

- **Texto:** sempre `<Texto variante="...">` (nunca `<Text>` direto). As variantes estão em `theme/typography.js`; o tamanho acompanha a largura da tela.
- **Tela:** toda tela usa `<Tela>`, que ocupa a tela inteira (pinta atrás da barra de status), respeita notch e barra de gestos e mantém cabeçalho e rodapé fixos.
- **Medidas:** larguras de cartões e colunas vêm de `useLayout()`; nada de valores fixos que estourem em telas pequenas.
- **API:** as telas não chamam `fetch`. Usam as funções de `services/`, que passam pelo `api.js` (erros padronizados em `ApiError.message`).
- **Mensagens:** `FormMessage` dentro da tela, porque `Alert.alert` não funciona no navegador.

## Tipografia, cores e tema (claro/escuro) — direção "Mercado Umami" (v4)

- **Plus Jakarta Sans** em tudo (títulos e preços em ExtraBold 800), carregada com `expo-font` e `@expo-google-fonts/plus-jakarta-sans`.
  Kanji e kana (しょうゆ, 人気) usam a fonte do próprio aparelho.
- Paleta em `theme/paletas.js`, com as mesmas chaves no tema `claro` e no `escuro`:

  | Papel | Claro | Escuro |
  |---|---|---|
  | Fundo | `#FFFFFF` | `#121010` |
  | Cartões, campos e chips (`cartao`) | `#F5F3F1` | `#211C1B` |
  | Vermelho da marca (texto, `primary`) | `#DA0530` | `#FF4D6A` |
  | Vermelho dos botões (`primaryFundo`) | `#DA0530` | `#D6062B` |
  | Botão de compra e barra de abas (`tinta` / `nav`) | `#16110F` | `#F7F3F1` / `#2B2422` |
  | Texto secundário | `#736964` | `#A89F9B` |

  Contraste conferido (WCAG AA, 4,5:1) para texto comum: vermelho sobre branco e sobre os cartões, e branco sobre os botões.
- Campos e opções dentro de um `Cartao` ficam brancos sozinhos (`useDentroDoCartao`), para não sumirem no cinza.
- Toques japoneses com conteúdo de verdade (`utils/japones.js`): o kanji de cada categoria (米 arroz, 醤 molhos, 麺 massas,
  具 utensílios, 器 louças, 包 embalagens) e a escrita do ingrediente (Shoyu → しょうゆ, Nori → のり, Udon → うどん...).
- Como o tema funciona (para explicar na apresentação):
  1. `context/TemaContext.jsx` guarda a escolha (sistema, claro ou escuro) e chama `definirTema`;
  2. `theme/colors.js` continua sendo `colors.primary`, como na aula, mas devolve a cor do tema ativo;
  3. `theme/estilos.js › criarEstilos(() => ({...}))` substitui o `StyleSheet.create` e refaz os estilos quando o tema muda;
  4. `routes/AppNavigator.jsx` redesenha as telas (a `key` muda com o tema) devolvendo a navegação, então a pessoa fica na mesma tela.
     Ao entrar ou sair da conta, a navegação recomeça (sempre no Início ou no Login).

## Movimento

| Peça | O que faz | Onde |
|---|---|---|
| `efeitos/Pressionavel` | Pressable com mola (encolhe ao tocar, cresce com o mouse por cima) | Todos os botões e cartões |
| `efeitos/Entrada` | Conteúdo surge subindo; com atraso crescente vira cascata | Início, Catálogo, Produto, listas |
| `efeitos/AlternadorTema` | Botão sol ↔ lua que gira ao aparecer | Início, Login, Perfil |
| `produto/BannerOfertas` | Ao arrastar, a foto anda mais devagar que o cartão e o carimbo 旨 gira (parallax); passa sozinho | Início |
| `ProdutoScreen` | Kanji e foto redonda em camadas: ao rolar, a foto gira como um prato; ao puxar, cresce | Produto |
| `perfil/CabecalhoPerfil` | Kanji 客 anda devagar e a foto encolhe ao rolar | Perfil |
| `routes/MainTabs` | Pílula vermelha desliza para a aba escolhida (LayoutAnimation) e o ícone dá um pulinho | Barra de abas |
| `ui/Aviso` | Aviso flutuante que sobe e some ("Adicionado ao carrinho · Ver carrinho") | Produto |

Tudo usa só a `Animated` do React Native e respeita "Reduzir movimento" (o banner para de passar sozinho).

## Fotos

`CatalogoContext` carrega o catálogo uma vez e `utils/imagens.js › atribuirFotos` dá **uma foto diferente para cada produto**:
1. `produto.imagem` do banco, quando é uma URL que nenhum outro produto usa;
2. `data/imagens.json`, pelo termo no início de uma palavra do nome ("koshihikari", "wasabi"...);
3. uma foto livre da reserva da categoria; 4. qualquer foto livre.

Carrinho, pedidos e favoritos pedem a foto pelo id do produto (`useFotoDoProduto`), então é sempre a mesma da vitrine.

**As fotos ficam dentro do app** (`assets/fotos/<id>.webp`, 560×560, 3,7 MB no total): `ui/Imagem` olha o id da foto no link do
Unsplash e, se o arquivo está no app (`fotoLocal`), usa o arquivo, sem internet. Só um link que não está no app (por exemplo, uma
foto nova cadastrada pelo administrador) é baixado, já no tamanho e no formato da caixa. Fotos antigas que o banco ainda possa ter
e que foram trocadas no app (como a do Furikake) são substituídas automaticamente. Os créditos dos fotógrafos estão em "Sobre o app".

Para trocar ou acrescentar uma foto: mude o link em `data/imagens.json` e rode `npm run fotos`.

## Pagamento (demonstração)

PIX e cartão são **simulados**:
- o QR Code e o código copia-e-cola não geram cobrança;
- os dados do cartão são validados no aparelho (número, validade e código de segurança) e **nunca são enviados à API**;
- o pedido grava só um texto curto ("PIX", "Crédito 3x", "Débito"); a tela mostra "Cartão de crédito · 3x" (`utils/pagamento.js`).

## Como foi verificado

- `npm run lint` sem erros, Prettier, `npm test` e build web de produção sem erros.
- Ponta a ponta **contra a API real e o MySQL** (`testes/e2e-navegador.cjs`, 28 verificações), em 360 e 390 px: cadastro,
  ofertas, 29 fotos diferentes vindas do app (nenhuma da internet), carrinho com foto, PIX/crédito/débito, cancelar, histórico,
  foto de perfil com recorte, recuperar senha e admin. Capturas das telas nos dois temas: `testes/capturas/v4/`.
- Relatório completo: `docs/RELATORIO-DE-TESTES.md`. Ainda falta testar num celular de verdade (câmera e galeria).
