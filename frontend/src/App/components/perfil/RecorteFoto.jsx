import { useState } from "react";
import { Image, Modal, PanResponder, Platform, StyleSheet, View } from "react-native";
import Svg, { Circle, Path } from "react-native-svg";

import { useLayout } from "../../hooks/useLayout";
import colors from "../../theme/colors";
import { criarEstilos } from "../../theme/estilos";
import { raio } from "../../theme/layout";
import Pressionavel from "../efeitos/Pressionavel";
import Button from "../ui/Button";
import Icon from "../ui/Icon";
import Texto from "../ui/Texto";

const ZOOM_MAXIMO = 4;
const limitar = (valor, minimo, maximo) => Math.min(Math.max(valor, minimo), maximo);
const distancia = (toques) =>
  toques?.length >= 2 ? Math.hypot(toques[0].pageX - toques[1].pageX, toques[0].pageY - toques[1].pageY) : 0;

class ControleRecorte {
  constructor(atualizar) {
    this.atualizar = atualizar;
    this.medidas = { lado: 1, largura: 1, altura: 1 };
    this.atual = { x: 0, y: 0, zoom: 1 };
    this.inicio = null;
  }

  configurar(lado, largura, altura) {
    this.medidas = { lado, largura, altura };
    this.aplicar({ x: 0, y: 0, zoom: 1 });
  }

  escalaBase() {
    const { lado, largura, altura } = this.medidas;
    return lado / Math.min(largura, altura);
  }

  aplicar({ x, y, zoom }) {
    const { lado, largura, altura } = this.medidas;
    const z = limitar(zoom, 1, ZOOM_MAXIMO);
    const escala = this.escalaBase() * z;
    const folgaX = (largura * escala - lado) / 2;
    const folgaY = (altura * escala - lado) / 2;
    this.atual = { x: limitar(x, -folgaX, folgaX), y: limitar(y, -folgaY, folgaY), zoom: z };
    this.atualizar(this.atual);
  }

  zoomEm = (passo) => this.aplicar({ ...this.atual, zoom: this.atual.zoom + passo });

  area() {
    const { lado, largura, altura } = this.medidas;
    const escala = this.escalaBase() * this.atual.zoom;
    const ladoNaFoto = Math.min(lado / escala, largura, altura);
    const centroX = largura / 2 - this.atual.x / escala;
    const centroY = altura / 2 - this.atual.y / escala;
    return {
      originX: limitar(centroX - ladoNaFoto / 2, 0, largura - ladoNaFoto),
      originY: limitar(centroY - ladoNaFoto / 2, 0, altura - ladoNaFoto),
      lado: ladoNaFoto,
    };
  }

  gestos = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderTerminationRequest: () => false,
    onPanResponderGrant: (e) => {
      this.inicio = { ...this.atual, dist: distancia(e.nativeEvent.touches) };
    },
    onPanResponderMove: (e, g) => {
      if (!this.inicio) return;
      const toques = e.nativeEvent.touches;
      if (toques?.length >= 2) {
        if (!this.inicio.dist) this.inicio = { ...this.atual, dist: distancia(toques) };
        this.aplicar({ ...this.atual, zoom: (this.inicio.zoom * distancia(toques)) / this.inicio.dist });
      } else {
        this.aplicar({ ...this.atual, x: this.inicio.x + g.dx, y: this.inicio.y + g.dy });
      }
    },
    onPanResponderRelease: () => {
      this.inicio = null;
    },
  });

  aoRolarRodinha = (e) => {
    e.preventDefault?.();
    this.zoomEm(e.nativeEvent.deltaY > 0 ? -0.15 : 0.15);
  };
}

function Mascara({ lado }) {
  const r = lado / 2 - 6;
  const c = lado / 2;
  return (
    <Svg width={lado} height={lado} style={StyleSheet.absoluteFill} pointerEvents="none">
      <Path
        d={`M0 0 H${lado} V${lado} H0 Z M${c - r} ${c} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`}
        fill="rgba(10, 3, 6, 0.62)"
        fillRule="evenodd"
      />
      <Circle cx={c} cy={c} r={r} fill="none" stroke={colors.ouro} strokeWidth={2.5} strokeDasharray="6 5" />
    </Svg>
  );
}

export default function RecorteFoto({ imagem, aoConfirmar, aoCancelar, salvando = false }) {
  const { largura } = useLayout();
  const lado = Math.min(largura - 48, 320);
  const [estado, setEstado] = useState({ x: 0, y: 0, zoom: 1 });
  const [controle] = useState(() => new ControleRecorte(setEstado));
  const [configurado, setConfigurado] = useState(null);

  // Mede uma vez por foto/tamanho de quadro (ajuste de estado durante o render, sem efeito).
  const chave = imagem ? `${imagem.uri}|${imagem.width}|${imagem.height}|${lado}` : null;
  if (imagem && configurado !== chave) {
    setConfigurado(chave);
    controle.configurar(lado, imagem.width, imagem.height);
  }

  if (!imagem) return null;

  const escala = (lado / Math.min(imagem.width, imagem.height)) * estado.zoom;
  const larguraExibida = imagem.width * escala;
  const alturaExibida = imagem.height * escala;

  return (
    <Modal visible transparent animationType="fade" onRequestClose={aoCancelar}>
      <View style={styles.fundo}>
        <View style={styles.janela}>
          <Texto variante="subtitulo" alinhamento="center">
            Enquadre seu rosto
          </Texto>
          <Texto variante="pequeno" cor={colors.textMuted} alinhamento="center" style={styles.dica}>
            {Platform.OS === "web"
              ? "Arraste a foto e use a rodinha do mouse ou os botões para aproximar."
              : "Arraste a foto e faça pinça com dois dedos para aproximar."}
          </Texto>

          <View
            style={[styles.quadro, { width: lado, height: lado }]}
            {...controle.gestos.panHandlers}
            onWheel={Platform.OS === "web" ? controle.aoRolarRodinha : undefined}
            accessibilityLabel="Área de recorte da foto"
          >
            <Image
              source={{ uri: imagem.uri }}
              style={{
                position: "absolute",
                width: larguraExibida,
                height: alturaExibida,
                left: (lado - larguraExibida) / 2 + estado.x,
                top: (lado - alturaExibida) / 2 + estado.y,
              }}
            />
            <Mascara lado={lado} />
          </View>

          <View style={styles.zoom}>
            <Pressionavel
              onPress={() => controle.zoomEm(-0.25)}
              style={styles.zoomBotao}
              accessibilityRole="button"
              accessibilityLabel="Afastar"
            >
              <Icon name="minus" size={18} color={colors.textPrimary} />
            </Pressionavel>
            <View style={styles.trilho}>
              <View style={[styles.trilhoCheio, { width: `${((estado.zoom - 1) / (ZOOM_MAXIMO - 1)) * 100}%` }]} />
            </View>
            <Pressionavel
              onPress={() => controle.zoomEm(0.25)}
              style={styles.zoomBotao}
              accessibilityRole="button"
              accessibilityLabel="Aproximar"
            >
              <Icon name="plus" size={18} color={colors.textPrimary} />
            </Pressionavel>
          </View>

          <View style={styles.acoes}>
            <Button
              textButton="Cancelar"
              variant="outline"
              onPress={aoCancelar}
              disabled={salvando}
              style={styles.acao}
            />
            <Button
              textButton="Usar foto"
              onPress={() => aoConfirmar(controle.area())}
              loading={salvando}
              style={styles.acao}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = criarEstilos(() => ({
  fundo: {
    flex: 1,
    backgroundColor: "rgba(10, 3, 6, 0.7)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  janela: {
    width: "100%",
    maxWidth: 380,
    backgroundColor: colors.superficieSolida,
    borderRadius: raio.xl,
    padding: 20,
    alignItems: "center",
    gap: 14,
  },
  dica: { maxWidth: 300 },
  quadro: {
    overflow: "hidden",
    borderRadius: raio.lg,
    backgroundColor: colors.moldura,
    ...Platform.select({ web: { cursor: "grab" }, default: {} }),
  },
  zoom: { flexDirection: "row", alignItems: "center", gap: 12, alignSelf: "stretch" },
  zoomBotao: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.superficie,
    alignItems: "center",
    justifyContent: "center",
  },
  trilho: { flex: 1, height: 6, borderRadius: 3, backgroundColor: colors.bordaSuave, overflow: "hidden" },
  trilhoCheio: { height: "100%", backgroundColor: colors.primaryFundo },
  acoes: { flexDirection: "row", gap: 12, alignSelf: "stretch" },
  acao: { flex: 1 },
}));
