import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

// Armazenamento simples chave/valor. No celular usa o cofre seguro do sistema (SecureStore);
// no navegador o SecureStore não existe, então usa localStorage.
// Chaves aceitas pelo SecureStore: letras, números, ".", "-" e "_".
const isWeb = Platform.OS === "web";

export async function getItem(key) {
  try {
    if (isWeb) return globalThis.localStorage?.getItem(key) ?? null;
    return await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

export async function setItem(key, value) {
  try {
    if (isWeb) globalThis.localStorage?.setItem(key, value);
    else await SecureStore.setItemAsync(key, value);
  } catch {
    // Sem armazenamento disponível: a sessão vale apenas até fechar o app.
  }
}

export async function removeItem(key) {
  try {
    if (isWeb) globalThis.localStorage?.removeItem(key);
    else await SecureStore.deleteItemAsync(key);
  } catch {
    // Nada a remover.
  }
}
