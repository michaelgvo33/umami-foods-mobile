import { DarkTheme, DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect, useRef, useState } from "react";
import { Animated, Platform, View } from "react-native";

import { useAuth } from "../context/AuthContext";
import { useTema } from "../context/TemaContext";
import AdminPedidoScreen from "../screens/admin/AdminPedidoScreen";
import AdminProdutoScreen from "../screens/admin/AdminProdutoScreen";
import AdminScreen from "../screens/admin/AdminScreen";
import CadastroScreen from "../screens/auth/CadastroScreen";
import LoginScreen from "../screens/auth/LoginScreen";
import RecuperarSenhaScreen from "../screens/auth/RecuperarSenhaScreen";
import SplashScreen from "../screens/auth/SplashScreen";
import CheckoutScreen from "../screens/compra/CheckoutScreen";
import ContatoScreen from "../screens/conta/ContatoScreen";
import FavoritosScreen from "../screens/conta/FavoritosScreen";
import SobreScreen from "../screens/conta/SobreScreen";
import BuscaScreen from "../screens/loja/BuscaScreen";
import ProdutoScreen from "../screens/loja/ProdutoScreen";
import DetalhePedidoScreen from "../screens/pedidos/DetalhePedidoScreen";
import { emColuna } from "../components/ui/Coluna";
import colors from "../theme/colors";
import { criarEstilos } from "../theme/estilos";
import { LARGURA_MAXIMA } from "../theme/layout";
import MainTabs from "./MainTabs";

const Stack = createNativeStackNavigator();

// Última tela aberta ({ sessao, estado }): devolvida à navegação quando o tema muda (as telas são redesenhadas).
// Vale só para a mesma sessão: quem entra (ou sai) começa do zero, no Início (ou no login).
let estadoDaNavegacao;
const TEMPO_MINIMO_SPLASH_MS = 1500;

// Atalhos como navigate("MainTabs", { screen: "Pedidos" }) deixam { screen: "Pedidos" } guardado na rota.
// Ao devolver a navegação (troca de tema) esse pedido antigo seria repetido e a pessoa cairia em
// "Meus pedidos". Por isso ele é apagado de toda rota que já tem a própria navegação guardada.
const PARAMS_DE_ATALHO = ["screen", "params", "initial", "path", "state", "merge", "pop"];
export function semAtalhosAntigos(estado) {
  if (!estado?.routes) return estado;
  return {
    ...estado,
    routes: estado.routes.map((rota) => {
      if (!rota.state) return rota;
      let params = rota.params;
      if (params && "screen" in params) {
        params = Object.fromEntries(Object.entries(params).filter(([chave]) => !PARAMS_DE_ATALHO.includes(chave)));
        if (Object.keys(params).length === 0) params = undefined;
      }
      return { ...rota, params, state: semAtalhosAntigos(rota.state) };
    }),
  };
}

const temaNavegacao = (escuro) => ({
  ...(escuro ? DarkTheme : DefaultTheme),
  colors: {
    ...(escuro ? DarkTheme : DefaultTheme).colors,
    primary: colors.primary,
    background: colors.appBackground,
    card: colors.superficieSolida,
    text: colors.textPrimary,
    border: colors.border,
  },
});

const TELAS_DO_APP = {
  Produto: emColuna(ProdutoScreen),
  Busca: BuscaScreen,
  Favoritos: FavoritosScreen,
  Checkout: emColuna(CheckoutScreen),
  DetalhePedido: emColuna(DetalhePedidoScreen),
  Contato: emColuna(ContatoScreen),
  Sobre: emColuna(SobreScreen),
};
const Login = emColuna(LoginScreen);
const Cadastro = emColuna(CadastroScreen);
const RecuperarSenha = emColuna(RecuperarSenhaScreen);

// Só para quem tem papel ADMIN (a API também confere em cada rota /admin).
const TELAS_DO_ADMIN = {
  Admin: AdminScreen,
  AdminPedido: emColuna(AdminPedidoScreen),
  AdminProduto: emColuna(AdminProdutoScreen),
};

function Moldura({ children }) {
  if (Platform.OS !== "web") return children;

  return (
    <View style={styles.moldura}>
      <View style={styles.coluna}>{children}</View>
    </View>
  );
}

export default function AppNavigator() {
  const { isSignedIn, isAdmin, restoring, userId } = useAuth();
  const { nome: tema, escuro } = useTema();
  const [splashConcluida, setSplashConcluida] = useState(false);

  // Troca de tema: as telas são desenhadas de novo com a paleta nova (key muda com o tema).
  // A navegação é guardada e devolvida, então a pessoa continua na mesma tela.
  // Troca de sessão (entrar/sair): navegação nova, que surge com o mesmo esmaecer suave.
  const sessao = isSignedIn ? `cliente-${userId ?? ""}` : "visitante";
  const chave = `${tema}-${sessao}`;
  const [surgir] = useState(() => new Animated.Value(1));
  const chaveAnterior = useRef(chave);
  useEffect(() => {
    if (chaveAnterior.current === chave) return;
    chaveAnterior.current = chave;
    surgir.setValue(0.25);
    Animated.timing(surgir, { toValue: 1, duration: 420, useNativeDriver: Platform.OS !== "web" }).start();
  }, [chave, surgir]);

  useEffect(() => {
    const timer = setTimeout(() => setSplashConcluida(true), TEMPO_MINIMO_SPLASH_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Moldura>
      {restoring || !splashConcluida ? (
        <SplashScreen />
      ) : (
        <Animated.View style={[styles.flex, { opacity: surgir }]}>
          <NavigationContainer
            key={chave}
            theme={temaNavegacao(escuro)}
            initialState={estadoDaNavegacao?.sessao === sessao ? estadoDaNavegacao.estado : undefined}
            onStateChange={(estado) => {
              estadoDaNavegacao = { sessao, estado: semAtalhosAntigos(estado) };
            }}
          >
            <Stack.Navigator
              screenOptions={{ headerShown: false, animation: "slide_from_right", contentStyle: styles.fundo }}
            >
              {isSignedIn ? (
                <>
                  <Stack.Screen name="MainTabs" component={MainTabs} />
                  {Object.entries({ ...TELAS_DO_APP, ...(isAdmin ? TELAS_DO_ADMIN : {}) }).map(([nome, componente]) => (
                    <Stack.Screen key={nome} name={nome} component={componente} />
                  ))}
                </>
              ) : (
                <>
                  <Stack.Screen name="Login" component={Login} />
                  <Stack.Screen name="Cadastro" component={Cadastro} />
                  <Stack.Screen name="RecuperarSenha" component={RecuperarSenha} />
                </>
              )}
            </Stack.Navigator>
          </NavigationContainer>
        </Animated.View>
      )}
    </Moldura>
  );
}

const styles = criarEstilos(() => ({
  moldura: { flex: 1, alignItems: "center", backgroundColor: colors.moldura },
  coluna: {
    flex: 1,
    width: "100%",
    maxWidth: LARGURA_MAXIMA,
    backgroundColor: colors.appBackground,
    overflow: "hidden",
  },
  fundo: { backgroundColor: colors.appBackground },
  flex: { flex: 1 },
}));
