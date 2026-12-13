"use client";

import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { config } from "@/data/cardapio";
import { formatarPreco } from "@/lib/utils";
import { gerarPixCopiaECola } from "@/lib/pix";

async function copiarTexto(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
  } catch {
    // Navegadores antigos ou sem permissão
    const area = document.createElement("textarea");
    area.value = texto;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

function BotaoCopiar({ texto, rotulo }: { texto: string; rotulo: string }) {
  const [copiado, setCopiado] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await copiarTexto(texto);
        setCopiado(true);
        setTimeout(() => setCopiado(false), 2000);
      }}
      className={`w-full rounded-full py-2.5 font-extrabold transition ${
        copiado ? "bg-oliva text-white" : "bg-cafe text-creme hover:bg-cafe-claro"
      }`}
    >
      {copiado ? "✓ Copiado!" : rotulo}
    </button>
  );
}

export default function PagamentoPix({ valor }: { valor: number }) {
  const copiaECola = gerarPixCopiaECola({
    chave: config.pix.chave,
    nome: config.pix.nomeRecebedor,
    cidade: config.pix.cidade,
    valor,
  });
  const [qr, setQr] = useState("");

  useEffect(() => {
    let ativo = true;
    QRCode.toDataURL(copiaECola, { width: 400, margin: 1, color: { dark: "#3b2416", light: "#ffffff" } }).then(
      (url) => ativo && setQr(url)
    );
    return () => {
      ativo = false;
    };
  }, [copiaECola]);

  return (
    <div className="rounded-2xl bg-white p-4 shadow-sm space-y-3">
      <p className="text-center font-extrabold">
        Pague {formatarPreco(valor)} com Pix
      </p>

      <div className="mx-auto w-48 h-48 rounded-xl bg-creme-escuro">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {qr && <img src={qr} alt={`QR Code Pix de ${formatarPreco(valor)}`} className="w-48 h-48 rounded-xl" />}
      </div>
      <p className="text-center text-xs text-cafe-claro">Abra o app do banco, escolha Pix e leia o QR Code</p>

      <BotaoCopiar texto={copiaECola} rotulo="📋 Copiar Pix copia e cola" />

      <div className="rounded-xl bg-creme px-3 py-2">
        <p className="text-xs font-bold text-cafe-claro">Chave Pix (aleatória)</p>
        <p className="font-mono text-sm break-all select-all">{config.pix.chave}</p>
      </div>
      <BotaoCopiar texto={config.pix.chave} rotulo="🔑 Copiar chave Pix" />

      <p className="rounded-xl border-2 border-tomate bg-tomate/10 px-3 py-2 text-sm font-bold text-tomate">
        ⚠️ A entrega só é feita após o envio do comprovante do Pix no WhatsApp, junto com o pedido.
      </p>
    </div>
  );
}
