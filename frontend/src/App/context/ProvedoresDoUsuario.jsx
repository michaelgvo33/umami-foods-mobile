import { useAuth } from "./AuthContext";
import { CarrinhoProvider } from "./CarrinhoContext";
import { CatalogoProvider } from "./CatalogoContext";
import { FavoritosProvider } from "./FavoritosContext";

// Carrinho e favoritos pertencem a um usuário: a `key` recria os dois a cada login/logout,
// então ninguém vê o carrinho de quem usou o aparelho antes. O catálogo (fotos) é recarregado junto.
export default function ProvedoresDoUsuario({ children }) {
  const { userId } = useAuth();
  const chave = userId ?? "visitante";

  return (
    <CatalogoProvider key={`catalogo-${chave}`}>
      <CarrinhoProvider key={`carrinho-${chave}`}>
        <FavoritosProvider key={`favoritos-${chave}`}>{children}</FavoritosProvider>
      </CarrinhoProvider>
    </CatalogoProvider>
  );
}
