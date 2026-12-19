"use client";

import { useEffect, useState } from "react";
import { agoraBrasilia, type Agora } from "@/lib/prazo";

/** Hora de Brasília, atualizada a cada 30s (null até a página carregar no navegador) */
export function useAgora() {
  const [agora, setAgora] = useState<Agora | null>(null);
  useEffect(() => {
    const atualizar = () => setAgora(agoraBrasilia());
    atualizar();
    const id = setInterval(atualizar, 30_000);
    return () => clearInterval(id);
  }, []);
  return agora;
}
