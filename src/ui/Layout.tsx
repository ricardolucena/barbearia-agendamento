import React from "react";
import { Link, useLocation } from "wouter";
import { Scissors, Shield, CalendarDays } from "lucide-react";

export function Layout({ children }: { children: React.ReactNode }) {
  const [loc] = useLocation();
  return (
    <div className="min-h-screen gradient-bg">
      <header className="sticky top-0 z-50">
        <div className="container-x">
          <div className="mt-3 card">
            <div className="flex items-center justify-between px-4 py-3">
              <Link href="/" className="flex items-center gap-3">
                <div className="h-9 w-9 rounded-xl bg-sky-500/15 border border-sky-400/25 flex items-center justify-center">
                  <Scissors size={16} className="text-sky-300" />
                </div>
                <div className="leading-tight">
                  <div className="font-black tracking-tight">Barbearia</div>
                  <div className="text-xs text-slate-200/70 -mt-0.5">Agendamento simples</div>
                </div>
              </Link>

              <nav className="flex items-center gap-2">
                <Link href="/" className={"btn-ghost text-sm " + (loc === "/" ? "bg-white/10" : "")}>
                  <CalendarDays size={16} />
                  Agendar
                </Link>
                <Link href="/admin" className={"btn-ghost text-sm " + (loc.startsWith("/admin") ? "bg-white/10" : "")}>
                  <Shield size={16} />
                  Admin
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </header>

      <main className="py-10">{children}</main>

      <footer className="pb-10">
        <div className="container-x">
          <div className="card p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
              <div>
                <div className="font-black tracking-tight">Barbearia — Agendamentos</div>
                <div className="text-sm text-slate-200/70">
                  MVP leve: serviços + agenda semanal + agendamentos.
                </div>
              </div>
              <div className="text-sm text-slate-200/70">
                © {new Date().getFullYear()}
              </div>
            </div>

            <div className="mt-3 text-xs text-slate-200/55">
              Observação: este MVP salva dados no navegador (localStorage). Para funcionar em múltiplos dispositivos,
              basta plugar um backend simples (ex.: Supabase/Firebase/API).
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
