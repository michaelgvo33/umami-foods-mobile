import * as SystemUI from "expo-system-ui";
import { Platform } from "react-native";

import colors from "../theme/colors";

let estiloDaPagina = null;

export function configurarPlataforma() {
  aplicarCoresDaPlataforma();
  ativarDicasDoMouse();
}

const CLICAVEIS =
  '[role="button"],[role="tab"],[role="switch"],[role="link"],[role="checkbox"],[role="radio"],[role="search"],[role="menuitem"],button,a';

export function textoDaDica(elemento) {
  const rotulo = elemento.getAttribute("aria-label");
  const texto = (rotulo || elemento.innerText || "").replace(/\s+/g, " ").trim();
  return texto.length > 80 ? `${texto.slice(0, 77)}…` : texto;
}

function ativarDicasDoMouse() {
  if (Platform.OS !== "web" || typeof document === "undefined" || typeof MutationObserver === "undefined") return;

  const aplicar = (raiz) => {
    const lista = raiz.matches?.(CLICAVEIS) ? [raiz] : [];
    raiz.querySelectorAll?.(CLICAVEIS).forEach((el) => lista.push(el));
    for (const el of lista) {
      const dica = textoDaDica(el);
      if (dica && el.getAttribute("title") !== dica) el.setAttribute("title", dica);
    }
  };

  let agendado = false;
  const observador = new MutationObserver(() => {
    if (agendado) return;
    agendado = true;
    requestAnimationFrame(() => {
      agendado = false;
      aplicar(document.body);
    });
  });
  const iniciar = () => {
    aplicar(document.body);
    observador.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-label"],
    });
  };
  if (document.body) iniciar();
  else document.addEventListener("DOMContentLoaded", iniciar);
}

// Cores fora do React (fundo da janela, barra do navegador). Chamado de novo a cada troca de tema.
//   - celular: fundo da janela na cor do app (sem flash atrás da barra de status e ao trocar de tela);
//   - navegador: fundo da página e cor da barra de endereço.
export function aplicarCoresDaPlataforma() {
  SystemUI.setBackgroundColorAsync(colors.appBackground).catch(() => {});

  if (Platform.OS !== "web" || typeof document === "undefined") return;

  if (!estiloDaPagina) {
    estiloDaPagina = document.createElement("style");
    document.head.appendChild(estiloDaPagina);
  }
  estiloDaPagina.textContent = `
    html, body, #root { height: 100%; margin: 0; background-color: ${colors.moldura}; }
    body { overscroll-behavior: none; -webkit-font-smoothing: antialiased; }
    input, textarea { caret-color: ${colors.primary}; }
    /* Os campos do app já mostram o foco (borda vermelha); tira o contorno azul do navegador. */
    input:focus, textarea:focus { outline: none; }
  `;

  let tema = document.querySelector('meta[name="theme-color"]');
  if (!tema) {
    tema = document.createElement("meta");
    tema.name = "theme-color";
    document.head.appendChild(tema);
  }
  tema.content = colors.appBackground;
}
