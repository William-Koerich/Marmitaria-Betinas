import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "betina_admin";
const DIAS = 30;

function segredo() {
  const s = process.env.SESSAO_SEGREDO;
  if (!s || s.length < 32) throw new Error("Configure SESSAO_SEGREDO (64 caracteres) no .env.local / Vercel.");
  return s;
}

const assinar = (valor: string) => crypto.createHmac("sha256", segredo()).update(valor).digest("base64url");

function iguais(a: Buffer, b: Buffer) {
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

/** Confere usuário e senha com ADMIN_USUARIO e ADMIN_SENHA_HASH ("sal:hash" scrypt) */
export function senhaConfere(usuario: string, senha: string) {
  const u = process.env.ADMIN_USUARIO;
  const [sal, hash] = (process.env.ADMIN_SENHA_HASH ?? "").split(":");
  if (!u || !sal || !hash) return false;
  const calculado = crypto.scryptSync(senha, sal, 64);
  const senhaOk = iguais(calculado, Buffer.from(hash, "hex"));
  return senhaOk && usuario.trim().toLowerCase() === u.toLowerCase();
}

export async function criarSessao() {
  const valor = `${process.env.ADMIN_USUARIO}.${Date.now() + DIAS * 86_400_000}`;
  (await cookies()).set(COOKIE, `${valor}.${assinar(valor)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DIAS * 86_400,
  });
}

export async function encerrarSessao() {
  (await cookies()).delete(COOKIE);
}

export async function logado() {
  const cookie = (await cookies()).get(COOKIE)?.value;
  if (!cookie) return false;
  const i = cookie.lastIndexOf(".");
  const valor = cookie.slice(0, i);
  if (!iguais(Buffer.from(cookie.slice(i + 1)), Buffer.from(assinar(valor)))) return false;
  return Number(valor.split(".").pop()) > Date.now();
}

/** Coloque no começo de toda página e ação do painel */
export async function exigirLogin() {
  if (!(await logado())) redirect("/admin/login");
}
