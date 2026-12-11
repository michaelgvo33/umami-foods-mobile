import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { Image } from "react-native";

// Foto de perfil em 2 passos:
//   1. escolherImagem: galeria ou câmera, foto inteira (o recorte é feito na tela RecorteFoto, que funciona
//      igual no celular e no navegador — o recorte do próprio sistema não existe no navegador);
//   2. recortarFoto: corta o quadrado escolhido e devolve um data URI JPEG de 512 px,
//      pronto para PUT /perfil/{u}/foto.
const LADO = 512;
const QUALIDADE = 0.8;

const medir = (uri) =>
  new Promise((resolve, reject) => {
    Image.getSize(uri, (width, height) => resolve({ width, height }), reject);
  });

async function abrir(origem) {
  if (origem === "camera") {
    const permissao = await ImagePicker.requestCameraPermissionsAsync();
    if (!permissao.granted) throw new Error("Permita o uso da câmera nas configurações para tirar a foto.");
    return ImagePicker.launchCameraAsync({ mediaTypes: ["images"], quality: 1 });
  }
  return ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"], quality: 1 });
}

export async function escolherImagem(origem = "galeria") {
  const resultado = await abrir(origem);
  if (resultado.canceled || !resultado.assets?.length) return null;

  const { uri, width, height } = resultado.assets[0];
  if (width > 0 && height > 0) return { uri, width, height };
  return { uri, ...(await medir(uri)) };
}

export async function recortarFoto(imagem, area) {
  const lado = Math.max(1, Math.floor(area.lado));
  const contexto = ImageManipulator.manipulate(imagem.uri);
  contexto.crop({
    originX: Math.max(0, Math.floor(area.originX)),
    originY: Math.max(0, Math.floor(area.originY)),
    width: lado,
    height: lado,
  });
  if (lado > LADO) contexto.resize({ width: LADO, height: LADO });
  const pronta = await contexto.renderAsync();
  const salva = await pronta.saveAsync({ format: SaveFormat.JPEG, compress: QUALIDADE, base64: true });

  if (!salva.base64) throw new Error("Não foi possível preparar a foto. Tente outra imagem.");
  return `data:image/jpeg;base64,${salva.base64}`;
}
