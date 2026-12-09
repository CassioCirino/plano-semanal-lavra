// Senha única que protege o app. Troque definindo APP_SENHA nas variáveis de ambiente da Vercel
// (sem isso vale a senha padrão "admin"). Não há cadastro de usuários.
import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "lavra_sessao";
const SENHA = process.env.APP_SENHA || "admin";
const SEGREDO = process.env.APP_SEGREDO || `lavra:${SENHA}`;

// O cookie guarda só uma assinatura; trocar a senha invalida as sessões antigas.
export const tokenValido = () => createHmac("sha256", SEGREDO).update("sessao-ok").digest("hex");

const igual = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

export const senhaConfere = (s) => igual(s ?? "", SENHA);

export function autenticado(req) {
  const c = req.headers.cookie || "";
  const m = c.match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]+)`));
  return Boolean(m && igual(m[1], tokenValido()));
}
