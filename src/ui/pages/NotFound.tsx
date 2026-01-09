import React from "react";
import { Link } from "wouter";

export function NotFound() {
  return (
    <div className="container-x">
      <div className="max-w-xl mx-auto card p-6">
        <h1 className="h1">Página não encontrada</h1>
        <p className="p mt-3">Volte para a página inicial.</p>
        <div className="mt-5">
          <Link href="/" className="btn-primary">Ir para Agendamento</Link>
        </div>
      </div>
    </div>
  );
}
