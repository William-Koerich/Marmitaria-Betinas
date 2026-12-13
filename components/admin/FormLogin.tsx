"use client";

import { useActionState } from "react";
import { entrar } from "@/app/admin/actions";

const campo = "mt-1 w-full rounded-xl border border-creme-escuro bg-white px-3 py-2.5 outline-tomate";

export default function FormLogin() {
  const [erro, acao, enviando] = useActionState(entrar, null);
  return (
    <form action={acao} className="mx-auto mt-10 max-w-sm rounded-3xl bg-white p-6 shadow-sm space-y-4">
      <h1 className="text-2xl font-extrabold">Entrar no painel</h1>
      <label className="block">
        <span className="text-sm font-bold">Usuário</span>
        <input name="usuario" autoComplete="username" autoCapitalize="none" required className={campo} />
      </label>
      <label className="block">
        <span className="text-sm font-bold">Senha</span>
        <input name="senha" type="password" autoComplete="current-password" required className={campo} />
      </label>
      {erro && <p className="text-sm font-bold text-tomate">{erro}</p>}
      <button
        disabled={enviando}
        className="w-full rounded-full bg-tomate py-3 font-extrabold text-white hover:bg-tomate-escuro disabled:opacity-60"
      >
        {enviando ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
