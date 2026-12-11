import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { useEffect, useState } from "react";
import { Animated, Keyboard, LayoutAnimation, Platform, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Pressionavel from "../components/efeitos/Pressionavel";
import { emColuna } from "../components/ui/Coluna";
import Icon from "../components/ui/Icon";
import Texto from "../components/ui/Texto";
import { useCarrinho } from "../context/CarrinhoContext";
import { NATIVO, useValor } from "../hooks/useAnimacao";
import CarrinhoScreen from "../screens/compra/CarrinhoScreen";
import CatalogoScreen from "../screens/loja/CatalogoScreen";
import HomeScreen from "../screens/loja/HomeScreen";
import PerfilScreen from "../screens/conta/PerfilScreen";
import PedidosScreen from "../screens/pedidos/PedidosScreen";
import colors from "../theme/colors";
import { criarEstilos } from "../theme/estilos";
import { BARRA } from "../theme/layout";

const Tab = createBottomTabNavigator();
const LARGURA_BARRA = 560;

const ABAS = [
  { name: "Home", titulo: "Início", icone: "home", component: HomeScreen },
  { name: "Catalogo", titulo: "Catálogo", icone: "grid", component: CatalogoScreen },
  { name: "Carrinho", titulo: "Carrinho", icone: "cart", component: emColuna(CarrinhoScreen) },
  { name: "Pedidos", titulo: "Pedidos", icone: "clipboard", component: emColuna(PedidosScreen) },
  { name: "Perfil", titulo: "Perfil", icone: "user", component: emColuna(PerfilScreen) },
];

const transicao = () => LayoutAnimation.configureNext(LayoutAnimation.create(240, "easeInEaseOut", "opacity"));

// Some a barra enquanto o teclado está aberto (senão ela subiria junto e cobriria o campo).
function useTecladoAberto() {
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    const mostrar = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow", () =>
      setAberto(true),
    );
    const esconder = Keyboard.addListener(Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide", () =>
      setAberto(false),
    );
    return () => {
      mostrar.remove();
      esconder.remove();
    };
  }, []);

  return aberto;
}

function ItemDaAba({ aba, ativa, badge, onPress, onLongPress }) {
  const pulo = useValor(ativa ? 1 : 0);

  useEffect(() => {
    Animated.spring(pulo, { toValue: ativa ? 1 : 0, useNativeDriver: NATIVO, bounciness: 8, speed: 14 }).start();
  }, [ativa, pulo]);

  const largura = pulo.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1] });
  const cor = ativa ? colors.primary : colors.navInativo;

  return (
    <Pressionavel
      onPress={onPress}
      onLongPress={onLongPress}
      escala={0.9}
      escalaHover={1.04}
      style={styles.item}
      accessibilityRole="tab"
      accessibilityState={{ selected: ativa }}
      accessibilityLabel={badge > 0 ? `${aba.titulo}, ${badge} itens` : aba.titulo}
    >
      <View style={styles.iconeAba}>
        <Animated.View
          style={[styles.pilula, { opacity: pulo, transform: [{ scaleX: largura }] }]}
          pointerEvents="none"
        />
        {/* Numa View própria: no navegador a pílula animada (com transform) seria pintada por cima do ícone. */}
        <View>
          <Icon name={aba.icone} size={22} color={cor} strokeWidth={ativa ? 2.2 : 2} />
        </View>
        {badge > 0 ? (
          <View style={styles.badge}>
            <Texto variante="legendaForte" cor={colors.sobrePrimario} style={styles.badgeTexto}>
              {badge > 99 ? "99+" : badge}
            </Texto>
          </View>
        ) : null}
      </View>
      <Texto variante="legendaForte" cor={cor} numberOfLines={1} style={styles.rotulo}>
        {aba.titulo}
      </Texto>
    </Pressionavel>
  );
}

function BarraDeAbas({ state, navigation }) {
  const insets = useSafeAreaInsets();
  const { quantidadeTotal } = useCarrinho();
  const tecladoAberto = useTecladoAberto();

  if (tecladoAberto) return null;

  return (
    <View style={[styles.barra, { height: BARRA.altura + insets.bottom, paddingBottom: insets.bottom }]}>
      <View style={styles.itens} accessibilityRole="tablist">
        {state.routes.map((route, indice) => {
          const aba = ABAS.find((item) => item.name === route.name);
          const ativa = state.index === indice;

          const aoTocar = () => {
            const evento = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
            if (!ativa && !evento.defaultPrevented) {
              transicao();
              navigation.navigate(route.name, route.params);
            }
          };

          return (
            <ItemDaAba
              key={route.key}
              aba={aba}
              ativa={ativa}
              badge={route.name === "Carrinho" ? quantidadeTotal : 0}
              onPress={aoTocar}
              onLongPress={() => navigation.emit({ type: "tabLongPress", target: route.key })}
            />
          );
        })}
      </View>
    </View>
  );
}

export default function MainTabs() {
  return (
    <Tab.Navigator
      initialRouteName="Home"
      tabBar={(props) => <BarraDeAbas {...props} />}
      screenOptions={{ headerShown: false }}
    >
      {ABAS.map((aba) => (
        <Tab.Screen key={aba.name} name={aba.name} component={aba.component} options={{ title: aba.titulo }} />
      ))}
    </Tab.Navigator>
  );
}

const styles = criarEstilos(() => ({
  barra: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.nav,
    borderTopWidth: colors.escuro ? 1 : 0,
    borderTopColor: colors.border,
    boxShadow: colors.escuro ? "none" : "0 -6px 20px rgba(24, 24, 27, 0.06)",
  },
  itens: {
    flex: 1,
    width: "100%",
    maxWidth: LARGURA_BARRA,
    alignSelf: "center",
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 6,
  },
  item: { flex: 1, height: BARRA.altura, alignItems: "center", justifyContent: "center", gap: 3, minWidth: 0 },
  iconeAba: { width: 52, height: 30, alignItems: "center", justifyContent: "center" },
  pilula: {
    position: "absolute",
    top: 0,
    left: 2,
    right: 2,
    bottom: 0,
    borderRadius: 15,
    backgroundColor: colors.primarySoft,
  },
  rotulo: { fontSize: 11, lineHeight: 14, maxWidth: "100%" },
  badge: {
    position: "absolute",
    top: -5,
    right: 4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.primaryFundo,
    borderWidth: 2,
    borderColor: colors.nav,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeTexto: { fontSize: 9.5, lineHeight: 12 },
}));
