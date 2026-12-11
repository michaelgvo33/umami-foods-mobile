import { readFileSync } from "fs";
import { join } from "path";

import dados from "../data/imagens.json";
import { atribuirFotos, fotoDoProduto, fotoLocal, idDaFoto, urlNoTamanho } from "../utils/imagens";

// Os 29 produtos do banco de demonstração (database/02-dados-iniciais.sql), SEM a coluna imagem.
const NOMES = [
  ["Arroz Koshihikari 5kg", "Arroz e Nori"],
  ["Arroz Cateto Integral 5kg", "Arroz e Nori"],
  ["Nori Yaki Premium 100g", "Arroz e Nori"],
  ["Nori Temaki 50 folhas", "Arroz e Nori"],
  ["Furikake Mix 100g", "Arroz e Nori"],
  ["Shoyu Kikkoman 500ml", "Molhos e Temperos"],
  ["Shoyu Light 500ml", "Molhos e Temperos"],
  ["Missô Branco Shinshu 500g", "Molhos e Temperos"],
  ["Wasabi em Pó 30g", "Molhos e Temperos"],
  ["Vinagre de Arroz 500ml", "Molhos e Temperos"],
  ["Macarrão Soba 300g", "Massas e Bases"],
  ["Macarrão Udon 300g", "Massas e Bases"],
  ["Macarrão Somen 300g", "Massas e Bases"],
  ["Ramen Shoyu 5 unidades", "Massas e Bases"],
  ["Macarrão Yakisoba 500g", "Massas e Bases"],
  ["Hashi Bambu 100 pares", "Utensílios"],
  ["Espátula para Sushi", "Utensílios"],
  ["Tapete de Bambu Makisu", "Utensílios"],
  ["Faca Santoku 18cm", "Utensílios"],
  ["Colher Missoshiru", "Utensílios"],
  ["Tigela de Cerâmica Preta 500ml", "Louças e Serviço"],
  ["Jogo de Pratos Rasos Brancos 6 un", "Louças e Serviço"],
  ["Bandeja de Madeira para Sushi", "Louças e Serviço"],
  ["Jogo de Chá em Cerâmica", "Louças e Serviço"],
  ["Kit Tigelinhas para Molho 4 un", "Louças e Serviço"],
  ["Embalagem para Sushi com Tampa 50 un", "Embalagens"],
  ["Caixa Kraft para Delivery 50 un", "Embalagens"],
  ["Sacola Kraft com Alça 100 un", "Embalagens"],
  ["Pote Plástico Redondo 250ml 50 un", "Embalagens"],
];
const produtos = NOMES.map(([nome, nomeCategoria], i) => ({ idProduto: i + 1, nome, nomeCategoria, imagem: null }));

describe("atribuirFotos", () => {
  test("cada um dos 29 produtos recebe uma foto e nenhuma se repete", () => {
    const fotos = atribuirFotos(produtos);
    const urls = produtos.map((p) => fotos.get(p.idProduto));
    expect(urls.every(Boolean)).toBe(true);
    expect(new Set(urls).size).toBe(produtos.length);
  });

  test("foto repetida vinda do banco é trocada (era o bug das imagens iguais)", () => {
    const repetida = "https://via.placeholder.com/300";
    const comPlaceholder = produtos.map((p) => ({ ...p, imagem: repetida }));
    const fotos = atribuirFotos(comPlaceholder);
    const urls = comPlaceholder.map((p) => fotos.get(p.idProduto));
    expect(urls).not.toContain(repetida);
    expect(new Set(urls).size).toBe(produtos.length);
  });

  test("foto única do banco (cadastrada pelo admin) é respeitada", () => {
    const propria = "https://images.unsplash.com/photo-propria-do-admin";
    const lista = produtos.map((p) => (p.idProduto === 3 ? { ...p, imagem: propria } : p));
    expect(atribuirFotos(lista).get(3)).toBe(propria);
  });

  test("produtos desconhecidos também não repetem foto", () => {
    const novos = Array.from({ length: 12 }, (_, i) => ({
      idProduto: 100 + i,
      nome: `Produto Novo ${i}`,
      nomeCategoria: "Embalagens",
    }));
    const fotos = atribuirFotos([...produtos, ...novos]);
    const urls = [...produtos, ...novos].map((p) => fotos.get(p.idProduto));
    expect(new Set(urls).size).toBe(urls.length);
  });
});

// Os 30 produtos do banco da ESCOLA (nomes sem acento e todas as imagens vazias), como estão em 19/11/2026.
const ESCOLA = [
  "Arroz para Sushi",
  "Nori para Sushi",
  "Arroz Japones Premium",
  "Nori Temaki",
  "Arroz para Onigiri",
  "Molho Tare",
  "Shoyu Tradicional",
  "Shoyu Premium",
  "Molho Ponzu",
  "Oleo de Gergelim",
  "Udon",
  "Yakisoba",
  "Soba",
  "Farinha Panko",
  "Tempura",
  "Hashi Descartavel",
  "Esteira para Sushi",
  "Pinca Culinaria",
  "Faca para Sushi",
  "Tigela para Preparo",
  "Prato Japones",
  "Tigela Japonesa",
  "Molheira",
  "Bandeja para Sushi",
  "Hashi Reutilizavel",
  "Embalagem para Sushi",
  "Embalagem para Temaki",
  "Pote para Molho",
  "Embalagem para Delivery",
  "Pote para Comida Japonesa",
];
const CATEGORIAS_ESCOLA = [
  "Arroz e Nori",
  "Molhos e Temperos",
  "Massas e Bases",
  "Utensilios",
  "Loucas e Servico",
  "Embalagens",
];

describe("catálogo do banco da escola", () => {
  const produtos = ESCOLA.map((nome, i) => ({
    idProduto: i + 1,
    nome,
    nomeCategoria: CATEGORIAS_ESCOLA[Math.floor(i / 5)],
    imagem: null,
  }));

  test("os 30 produtos recebem 30 fotos diferentes", () => {
    const fotos = atribuirFotos(produtos);
    expect(fotos.size).toBe(30);
    expect(new Set(fotos.values()).size).toBe(30);
  });

  test("nomes da escola acham a foto certa (esteira = makisu, molheira = tigelinha)", () => {
    const fotos = atribuirFotos(produtos);
    expect(fotos.get(17)).toBe(fotoDoProduto({ nome: "Tapete de Bambu Makisu" }));
    expect(fotos.get(23)).toBe(fotoDoProduto({ nome: "Kit Tigelinhas para Molho" }));
    expect(fotos.get(8)).toBe(fotoDoProduto({ nome: "Shoyu Kikkoman 500ml" }));
  });

  test("produtos que estavam com foto errada agora mostram o produto (v3.2/v4)", () => {
    const fotos = atribuirFotos(produtos);
    const id = (trecho) => fotos.get(ESCOLA.indexOf(trecho) + 1);
    expect(id("Tempura")).toContain("photo-1759823338930");
    expect(id("Hashi Reutilizavel")).toContain("photo-1615398439756");
    expect(id("Pinca Culinaria")).toContain("photo-1507010519132");
    expect(id("Farinha Panko")).toContain("photo-1776669236271");
    expect(id("Arroz para Sushi")).toContain("photo-1705147289789");
    expect(id("Molho Tare")).toContain("photo-1711915528610");
    expect(id("Arroz para Onigiri")).toContain("photo-1730595807087");
    expect(id("Nori para Sushi")).toContain("photo-1548907368");
    expect(id("Pote para Comida Japonesa")).toContain("photo-1594955332421");
  });
});

describe("fotoDoProduto (pelo nome)", () => {
  const foto = (nome) => fotoDoProduto({ nome });

  test("termo no começo da palavra: Yakisoba não pega a foto de Soba", () => {
    expect(foto("Macarrão Yakisoba 500g")).not.toBe(foto("Macarrão Soba 300g"));
  });

  test("termo mais longo vence e, no empate, o que vem primeiro", () => {
    expect(foto("Shoyu Light 500ml")).not.toBe(foto("Shoyu Kikkoman 500ml"));
    expect(foto("Ramen Shoyu 5 unidades")).toBe(foto("Ramen Tonkotsu"));
  });

  test("item do carrinho/pedido (nomeProduto) acha a foto do arroz", () => {
    expect(fotoDoProduto({ nomeProduto: "Arroz Koshihikari 5kg" })).toContain("photo-1686820740687");
  });
});

test("urlNoTamanho pede o tamanho certo ao Unsplash e protege contra largura inválida", () => {
  expect(urlNoTamanho("https://images.unsplash.com/photo-1?x=1", 300)).toBe(
    "https://images.unsplash.com/photo-1?auto=format&fit=crop&q=75&w=300",
  );
  expect(urlNoTamanho("https://images.unsplash.com/photo-1", -5)).toContain("w=600");
  expect(urlNoTamanho("https://outro.site/foto.jpg", 300)).toBe("https://outro.site/foto.jpg");
});

test("urlNoTamanho com altura recorta no formato da caixa, focando a parte com mais detalhe", () => {
  expect(urlNoTamanho("https://images.unsplash.com/photo-1", 400, 320)).toBe(
    "https://images.unsplash.com/photo-1?auto=format&fit=crop&crop=entropy&q=82&w=400&h=320",
  );
  expect(urlNoTamanho("https://images.unsplash.com/photo-1", 400, 0)).toContain("q=75&w=400");
});

describe("fotos dentro do app (abrem sem internet)", () => {
  test("toda foto do catálogo (produtos, categorias e reserva) está em assets/fotos", () => {
    const todas = [...dados.produtos, ...dados.categorias, ...dados.categorias.flatMap((c) => c.reserva)];
    const semArquivo = todas.filter((item) => !fotoLocal(item.foto)).map((item) => item.termo);
    expect(semArquivo).toEqual([]);
  });

  test("os 29 produtos do banco de demonstração, com a coluna imagem do script 02, abrem com foto local", () => {
    const sql = readFileSync(join(process.cwd(), "../database/02-dados-iniciais.sql"), "utf8");
    const inicio = sql.indexOf("INSERT INTO produtos");
    const linhas = sql
      .slice(inicio, sql.indexOf(";", inicio))
      .split("\n")
      .filter((linha) => linha.trim().startsWith("("));
    const doBanco = linhas.map((linha, i) => ({
      idProduto: i + 1,
      nome: /'([^']*)'/.exec(linha)[1],
      imagem: /'(https:[^']*)'/.exec(linha)?.[1] ?? null,
    }));
    expect(doBanco).toHaveLength(29);
    const fotos = atribuirFotos(doBanco);
    expect(doBanco.filter((p) => !fotoLocal(fotos.get(p.idProduto))).map((p) => p.nome)).toEqual([]);
  });

  test("idDaFoto lê o id do link do Unsplash e ignora outros sites", () => {
    expect(idDaFoto("https://images.unsplash.com/photo-1622947344865-a7fcf40e88e7?w=600")).toBe(
      "1622947344865-a7fcf40e88e7",
    );
    expect(idDaFoto("https://outro.site/photo-1622947344865-a7fcf40e88e7")).toBeNull();
    expect(fotoLocal("https://images.unsplash.com/photo-1-2")).toBeNull();
    expect(fotoLocal(null)).toBeNull();
  });

  test("foto antiga do banco que foi trocada no app (Furikake) mostra a nova", () => {
    const antiga = "https://images.unsplash.com/photo-1778048840964-d221d23b86ee";
    expect(fotoDoProduto({ nome: "Furikake Mix 100g", imagem: antiga })).toContain("photo-1644131447497");
    const lista = produtos.map((p) => (p.nome.startsWith("Furikake") ? { ...p, imagem: antiga } : p));
    expect(atribuirFotos(lista).get(5)).toContain("photo-1644131447497");
  });
});
