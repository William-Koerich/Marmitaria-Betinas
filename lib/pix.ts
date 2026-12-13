/* Gera o "Pix copia e cola" (BR Code) no padrão do Banco Central. */

/** Campo no formato ID + tamanho (2 dígitos) + valor */
const campo = (id: string, valor: string) => id + String(valor.length).padStart(2, "0") + valor;

/** Remove acentos e símbolos e corta no tamanho máximo, como o padrão exige */
const limpar = (texto: string, max: number) =>
  texto
    .normalize("NFD")
    .replace(/[^A-Za-z0-9 ]/g, "")
    .trim()
    .toUpperCase()
    .slice(0, max);

/** CRC16-CCITT (polinômio 0x1021, início 0xFFFF) */
function crc16(texto: string) {
  let crc = 0xffff;
  for (const byte of new TextEncoder().encode(texto)) {
    crc ^= byte << 8;
    for (let i = 0; i < 8; i++) crc = crc & 0x8000 ? ((crc << 1) ^ 0x1021) & 0xffff : (crc << 1) & 0xffff;
  }
  return crc.toString(16).toUpperCase().padStart(4, "0");
}

export function gerarPixCopiaECola({
  chave,
  nome,
  cidade,
  valor,
}: {
  chave: string;
  nome: string;
  cidade: string;
  valor?: number;
}) {
  const payload =
    campo("00", "01") +
    campo("26", campo("00", "br.gov.bcb.pix") + campo("01", chave.trim())) +
    campo("52", "0000") +
    campo("53", "986") +
    (valor && valor > 0 ? campo("54", valor.toFixed(2)) : "") +
    campo("58", "BR") +
    campo("59", limpar(nome, 25) || "RECEBEDOR") +
    campo("60", limpar(cidade, 15) || "BRASIL") +
    campo("62", campo("05", "***")) +
    "6304";
  return payload + crc16(payload);
}
