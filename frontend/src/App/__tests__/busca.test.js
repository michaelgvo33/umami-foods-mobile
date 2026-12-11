import { buscarPorNome } from "../utils/catalogo";

const produtos = [
  "Arroz para Sushi",
  "Nori para Sushi",
  "Arroz Japones Premium",
  "Molho Tare",
  "Shoyu Tradicional",
  "Shoyu Premium",
  "Molho Ponzu",
  "Oleo de Gergelim",
  "Soba",
  "Yakisoba",
  "Esteira para Sushi",
  "Faca para Sushi",
].map((nome, i) => ({ idProduto: i + 1, nome, descricao: "Ideal para sushi e temaki" }));
const nomes = (texto) => buscarPorNome(produtos, texto).map((p) => p.nome);

describe("busca pelo nome", () => {
  test("duas letras: só nomes que começam com elas", () => {
    expect(nomes("ar")).toEqual(["Arroz Japones Premium", "Arroz para Sushi"]);
    expect(nomes("so")).toEqual(["Soba"]);
    expect(nomes("mo")).toEqual(["Molho Ponzu", "Molho Tare"]);
  });

  test("não procura na descrição nem no meio da palavra", () => {
    expect(nomes("te")).toEqual([]);
    expect(nomes("ba")).toEqual([]);
  });

  test("sem acentos e sem diferenciar maiúsculas", () => {
    expect(nomes("ÓLEO")).toEqual(["Oleo de Gergelim"]);
  });

  test("3 letras ainda exigem o começo do nome; palavras de ligação nunca contam", () => {
    expect(nomes("par")).toEqual([]);
    expect(nomes("para")).toEqual([]);
    expect(nomes("sus")).toEqual([]);
  });

  test("4+ letras acha no meio do nome, depois dos que começam com ela", () => {
    expect(nomes("sushi")).toEqual(["Arroz para Sushi", "Esteira para Sushi", "Faca para Sushi", "Nori para Sushi"]);
    expect(nomes("shoyu")).toEqual(["Shoyu Premium", "Shoyu Tradicional"]);
    expect(nomes("soba")).toEqual(["Soba"]);
  });
});
