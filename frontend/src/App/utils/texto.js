export function semAcentos(valor) {
  if (valor === null || valor === undefined) return "";

  return String(valor)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}
