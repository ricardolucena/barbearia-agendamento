import React from "react";
import { useLocation } from "wouter";
import { verifyPin } from "../lib/storage";
import { setAdminSession, isAdminSession } from "../lib/session";
import { Lock } from "lucide-react";

export function AdminLogin() {
  const [, nav] = useLocation();
  const [pin, setPin] = React.useState("");
  const [err, setErr] = React.useState("");

  React.useEffect(() => { if (isAdminSession()) nav("/admin/painel"); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    const ok = await verifyPin(pin);
    if (!ok) return setErr("PIN inválido");
    setAdminSession(true);
    nav("/admin/painel");
  }

  return (
    <div className="container-x">
      <div className="max-w-md mx-auto card p-6">
        <div className="flex items-center gap-2 text-sm text-slate-200/75">
          <Lock size={16} className="text-sky-300" /> Acesso do barbeiro
        </div>
        <h1 className="h1 mt-3">Admin</h1>
        <p className="p mt-2">Informe o PIN para acessar o painel (padrão: 1234).</p>

        <form className="mt-6 grid gap-3" onSubmit={submit}>
          <input className="input" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN" type="password" required />
          <button className="btn-primary" type="submit">Entrar</button>
          {err && <div className="text-sm text-rose-300">{err}</div>}
          <div className="text-xs text-slate-200/55">Defina VITE_ADMIN_PIN nas variáveis do Netlify.</div>
        </form>
      </div>
    </div>
  );
}
