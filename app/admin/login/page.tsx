import { redirect } from "next/navigation";
import { logado } from "@/lib/sessao";
import FormLogin from "@/components/admin/FormLogin";

export default async function LoginPage() {
  if (await logado()) redirect("/admin");
  return <FormLogin />;
}
