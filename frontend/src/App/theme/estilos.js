import { StyleSheet } from "react-native";

import { nomeDoTema } from "./colors";

/*
 * StyleSheet que acompanha o tema (claro/escuro).
 *
 *   const styles = criarEstilos(() => ({ caixa: { backgroundColor: colors.superficie } }));
 *   <View style={styles.caixa} />
 *
 * É igual ao StyleSheet.create da aula, só que a função roda de novo quando o tema muda
 * (uma vez por tema; o resultado fica guardado). Sem isso, as cores ficariam presas no tema
 * em que o arquivo foi carregado.
 */
export function criarEstilos(fabrica) {
  const porTema = {};
  const atual = () => {
    const nome = nomeDoTema();
    if (!porTema[nome]) porTema[nome] = StyleSheet.create(fabrica());
    return porTema[nome];
  };

  return new Proxy(
    {},
    {
      get: (_alvo, chave) => atual()[chave],
      has: (_alvo, chave) => chave in atual(),
      ownKeys: () => Reflect.ownKeys(atual()),
      getOwnPropertyDescriptor: (_alvo, chave) =>
        chave in atual() ? { enumerable: true, configurable: true, value: atual()[chave] } : undefined,
    },
  );
}
