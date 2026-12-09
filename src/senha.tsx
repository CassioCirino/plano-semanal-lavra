import { useEffect, useState, type FormEvent, type ReactNode } from "react";

// Tela de senha única. A senha é conferida no servidor (/api/login), que grava um cookie de sessão;
// sem ele a função do plano (/api/blob) não entrega nem grava dados.
const LOGIN_API = "/api/login";
const MARCA = "lavra.entrou.v1"; // lembra que este aparelho já entrou, para abrir sem internet

type Estado = "verificando" | "pedir" | "liberado";

export function Senha({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>("verificando");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    let vivo = true;
    fetch(LOGIN_API, { cache: "no-store", credentials: "same-origin" })
      .then((r) => {
        if (!vivo) return;
        if (r.ok) {
          localStorage.setItem(MARCA, "1");
          setEstado("liberado");
        } else if (r.status === 401) {
          localStorage.removeItem(MARCA);
          setEstado("pedir");
        } else {
          // sem servidor de login (ambiente local de desenvolvimento): segue sem senha
          setEstado("liberado");
        }
      })
      .catch(() => vivo && setEstado(localStorage.getItem(MARCA) ? "liberado" : "pedir"));
    return () => {
      vivo = false;
    };
  }, []);

  async function entrar(e: FormEvent) {
    e.preventDefault();
    if (!senha || enviando) return;
    setEnviando(true);
    setErro("");
    try {
      const r = await fetch(LOGIN_API, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ senha }),
      });
      if (r.ok) {
        localStorage.setItem(MARCA, "1");
        setEstado("liberado");
      } else setErro(r.status === 401 ? "Senha incorreta." : "Não foi possível entrar agora. Tente de novo.");
    } catch {
      setErro("Sem conexão. Conecte-se à internet para entrar.");
    } finally {
      setEnviando(false);
    }
  }

  if (estado === "liberado") return <>{children}</>;
  if (estado === "verificando") return <div className="senha-tela" aria-busy="true" />;
  return (
    <div className="senha-tela">
      <form className="senha-caixa" onSubmit={entrar}>
        <h1>Plano Semanal de Lavra</h1>
        <p>Digite a senha para acessar.</p>
        <input
          type="password"
          autoFocus
          autoComplete="current-password"
          placeholder="Senha"
          aria-label="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        {erro && <div className="senha-erro" role="alert">{erro}</div>}
        <button type="submit" disabled={!senha || enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
      </form>
    </div>
  );
}
