import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { useCallback, useState } from "react";
import { View } from "react-native";

import BotaoAdicionarRapido from "../../components/produto/BotaoAdicionarRapido";
import BotaoFavorito from "../../components/produto/BotaoFavorito";
import ProdutoLinha from "../../components/produto/ProdutoLinha";
import { Cabecalho, Carregando, ErroTela, EstadoVazio, Tela } from "../../components/ui";
import { useFavoritos } from "../../context/FavoritosContext";
import { criarEstilos } from "../../theme/estilos";

export default function FavoritosScreen() {
  const navigation = useNavigation();
  const { favoritos, recarregar } = useFavoritos();
  const [estado, setEstado] = useState({ carregando: true, erro: null });

  useFocusEffect(
    useCallback(() => {
      recarregar()
        .then(() => setEstado({ carregando: false, erro: null }))
        .catch((erro) =>
          setEstado({ carregando: false, erro: erro?.message ?? "Não foi possível carregar os favoritos." }),
        );
    }, [recarregar]),
  );

  const vazio = favoritos.length === 0;
  const subtitulo = vazio ? null : `${favoritos.length} ${favoritos.length === 1 ? "produto" : "produtos"}`;

  return (
    <Tela cabecalho={<Cabecalho titulo="Meus favoritos" subtitulo={subtitulo} onVoltar={() => navigation.goBack()} />}>
      {estado.carregando && vazio ? <Carregando /> : null}
      {estado.erro && vazio ? <ErroTela mensagem={estado.erro} onTentarNovamente={recarregar} /> : null}

      {!estado.carregando && !estado.erro && vazio ? (
        <EstadoVazio
          icone="heart"
          titulo="Nenhum favorito ainda"
          descricao="Toque no coração de um produto para guardá-lo aqui."
          textoBotao="Explorar catálogo"
          onPressBotao={() => navigation.navigate("MainTabs", { screen: "Catalogo" })}
        />
      ) : null}

      <View style={styles.lista}>
        {favoritos.map((produto) => (
          <ProdutoLinha
            key={produto.idProduto}
            produto={produto}
            onPress={() => navigation.navigate("Produto", { idProduto: produto.idProduto })}
            acoes={
              <>
                <BotaoFavorito produto={produto} flutuante={false} />
                <BotaoAdicionarRapido produto={produto} />
              </>
            }
          />
        ))}
      </View>
    </Tela>
  );
}

const styles = criarEstilos(() => ({
  lista: { gap: 12 },
}));
