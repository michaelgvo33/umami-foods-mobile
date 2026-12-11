import Constants from "expo-constants";
import { Platform } from "react-native";

// Onde fica a API Spring Boot.
//   1) EXPO_PUBLIC_API_URL (arquivo .env.local) vence sempre — use em produção/túnel.
//   2) Sem ela, em desenvolvimento descobrimos o host automaticamente:
//        navegador        -> mesmo host da página (localhost)
//        Expo Go (celular)-> IP do PC que roda o Metro (hostUri)
//        emulador Android -> 10.0.2.2 (apelido do PC dentro do emulador)
const API_PORT = 8080;
const API_PREFIX = "/api";

function descobrirHost() {
  if (Platform.OS === "web") {
    return globalThis.location?.hostname || "localhost";
  }

  const hostUri = Constants.expoConfig?.hostUri ?? "";
  const host = hostUri.split(":")[0];

  // Em `expo start --tunnel` o host é um domínio exp.direct, que não leva até o seu PC.
  if (host && !host.endsWith(".exp.direct")) return host;

  return Platform.OS === "android" ? "10.0.2.2" : "localhost";
}

const urlConfigurada = process.env.EXPO_PUBLIC_API_URL;

export const API_URL = (urlConfigurada || `http://${descobrirHost()}:${API_PORT}${API_PREFIX}`).replace(/\/+$/, "");

if (!__DEV__ && !urlConfigurada) {
  console.warn("[API] Defina EXPO_PUBLIC_API_URL: em produção o endereço automático de desenvolvimento não funciona.");
}
