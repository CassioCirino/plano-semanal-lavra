// Tela de senha do app.
//   GET    /api/login            200 se o navegador já entrou, 401 se não
//   POST   /api/login {senha}    confere a senha e grava o cookie de sessão (1 ano)
//   DELETE /api/login            sai (apaga o cookie)
import { COOKIE, autenticado, senhaConfere, tokenValido } from "./_senha.js";

const UM_ANO = 60 * 60 * 24 * 365;
const cookie = (valor, idade) => `${COOKIE}=${valor}; Path=/; Max-Age=${idade}; HttpOnly; Secure; SameSite=Lax`;

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") return res.status(autenticado(req) ? 200 : 401).json({ ok: autenticado(req) });
  if (req.method === "DELETE") {
    res.setHeader("Set-Cookie", cookie("", 0));
    return res.status(200).json({ ok: true });
  }
  if (req.method === "POST") {
    const senha = typeof req.body === "object" && req.body ? req.body.senha : undefined;
    if (!senhaConfere(senha)) {
      await new Promise((r) => setTimeout(r, 600)); // freia tentativas em sequência
      return res.status(401).json({ erro: "senha incorreta" });
    }
    res.setHeader("Set-Cookie", cookie(tokenValido(), UM_ANO));
    return res.status(200).json({ ok: true });
  }
  return res.status(405).json({ erro: "método não suportado" });
}
