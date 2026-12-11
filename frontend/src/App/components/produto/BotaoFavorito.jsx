import { useFavoritos } from "../../context/FavoritosContext";
import BotaoIcone from "../ui/BotaoIcone";

export default function BotaoFavorito({ produto, flutuante = true, variante, tamanho, style }) {
  const { ehFavorito, alternar } = useFavoritos();
  const favorito = ehFavorito(produto.idProduto);

  return (
    <BotaoIcone
      icone="heart"
      ativo={favorito}
      flutuante={flutuante}
      variante={variante}
      tamanho={tamanho}
      onPress={() => alternar(produto).catch(() => {})}
      label={favorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      style={style}
    />
  );
}
