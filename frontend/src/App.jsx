import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { configurarPlataforma } from "./App/config/plataforma";
import { AuthProvider } from "./App/context/AuthContext";
import { FontesProvider } from "./App/context/FontesContext";
import ProvedoresDoUsuario from "./App/context/ProvedoresDoUsuario";
import { TemaProvider, useTema } from "./App/context/TemaContext";
import AppNavigator from "./App/routes/AppNavigator";

configurarPlataforma();

function BarraDeStatus() {
  const { escuro } = useTema();
  return <StatusBar style={escuro ? "light" : "dark"} />;
}

// Ordem: área segura → tema → fontes → sessão → carrinho e favoritos (dependem de quem está logado) → navegação.
export default function App() {
  return (
    <SafeAreaProvider>
      <TemaProvider>
        <FontesProvider>
          <AuthProvider>
            <ProvedoresDoUsuario>
              <BarraDeStatus />
              <AppNavigator />
            </ProvedoresDoUsuario>
          </AuthProvider>
        </FontesProvider>
      </TemaProvider>
    </SafeAreaProvider>
  );
}
