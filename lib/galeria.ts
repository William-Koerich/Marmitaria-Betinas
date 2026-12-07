import fs from "node:fs";
import path from "node:path";

export type Midia = { src: string; tipo: "foto" | "video"; legenda: string };

const FOTOS = [".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"];
const VIDEOS = [".mp4", ".webm", ".mov"];

/** "01-Casamento na praia.jpg" → "Casamento na praia". Nomes de câmera/WhatsApp ficam sem legenda. */
function legendaDoArquivo(nome: string) {
  if (/^(img|dsc|vid|pxl|mvi|whatsapp|screenshot|captura)([-_ \d]|$)/i.test(nome)) return "";
  const texto = nome
    .normalize("NFC")
    .replace(/^\d{1,3}[-_ ]+/, "")
    .replace(/[-_]+/g, " ")
    .trim();
  return /\p{L}/u.test(texto) ? texto.charAt(0).toUpperCase() + texto.slice(1) : "";
}

/** Lê as fotos e vídeos da pasta public/eventos, em ordem de nome (roda só no servidor). */
export function listarGaleria(): Midia[] {
  const pasta = path.join(process.cwd(), "public", "eventos");
  if (!fs.existsSync(pasta)) return [];

  return fs
    .readdirSync(pasta)
    .filter((a) => !a.startsWith("."))
    .sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }))
    .flatMap((arquivo): Midia[] => {
      const { name, ext } = path.parse(arquivo);
      const e = ext.toLowerCase();
      const tipo = FOTOS.includes(e) ? "foto" : VIDEOS.includes(e) ? "video" : null;
      if (!tipo) {
        console.warn(`[galeria] Arquivo ignorado (formato não suportado): ${arquivo}`);
        return [];
      }
      return [{ src: `/eventos/${encodeURIComponent(arquivo)}`, tipo, legenda: legendaDoArquivo(name) }];
    });
}
