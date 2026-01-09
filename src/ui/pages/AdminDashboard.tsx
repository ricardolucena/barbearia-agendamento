import React from "react";
import { useLocation } from "wouter";
import { isAdminSession, setAdminSession } from "../lib/session";
import { loadDB, saveDB, uid, type Service, type Booking } from "../lib/storage";
import { toCSV, downloadCSV } from "../lib/csv";
import { CalendarDays, Download, LogOut, Plus, Trash2, Clock, Scissors, Settings2, XCircle } from "lucide-react";

const dayNames = ["Dom","Seg","Ter","Qua","Qui","Sex","Sáb"];

export function AdminDashboard() {
  const [, nav] = useLocation();
  const [services, setServices] = React.useState<Service[]>([]);
  const [schedule, setSchedule] = React.useState<any>(null);
  const [bookings, setBookings] = React.useState<Booking[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [sName, setSName] = React.useState("");
  const [sPrice, setSPrice] = React.useState<number>(40);
  const [sDur, setSDur] = React.useState<number>(30);

  React.useEffect(() => {
    if (!isAdminSession()) return nav("/admin");
    (async () => {
      const db = await loadDB();
      setServices(db.services);
      setSchedule(db.schedule);
      setBookings(db.bookings);
      setLoading(false);
    })();
  }, []);

  async function persist(next: { services?: Service[]; schedule?: any; bookings?: Booking[] }) {
    const db = await loadDB();
    if (next.services) db.services = next.services;
    if (next.schedule) db.schedule = next.schedule;
    if (next.bookings) db.bookings = next.bookings;
    saveDB(db);
    setServices(db.services);
    setSchedule(db.schedule);
    setBookings(db.bookings);
  }

  function logout() {
    setAdminSession(false);
    nav("/");
  }

  if (loading) return <div className="container-x"><div className="card p-6">Carregando painel...</div></div>;

  return (
    <div className="container-x">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-sm text-slate-200/70">Painel</div>
          <h1 className="h1">Admin</h1>
          <div className="text-sm text-slate-200/70 mt-1">Serviços, agenda semanal e agendamentos.</div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button className="btn-ghost" onClick={() => downloadCSV("agendamentos.csv", toCSV(bookings, services))}>
            <Download size={16} /> Exportar CSV
          </button>
          <button className="btn-danger" onClick={logout}>
            <LogOut size={16} /> Sair
          </button>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2 items-start">
        <div className="card p-6">
          <div className="flex items-center gap-2 text-sm text-slate-200/75">
            <Scissors size={16} className="text-sky-300" /> Serviços
          </div>

          <div className="mt-4 grid gap-3">
            {services.map((s) => (
              <div key={s.id} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-extrabold">{s.name}</div>
                    <div className="text-sm text-slate-200/75">R$ {s.price} • {s.durationMin} min</div>
                  </div>
                  <button className="btn-ghost" onClick={() => persist({ services: services.filter(x => x.id !== s.id) })} title="Remover">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form className="mt-5 rounded-2xl bg-black/25 border border-white/10 p-4 grid gap-3" onSubmit={(e) => {
            e.preventDefault();
            const next: Service[] = [{ id: uid("srv"), name: sName.trim(), price: Number(sPrice), durationMin: Number(sDur) }, ...services];
            setSName(""); setSPrice(40); setSDur(30);
            persist({ services: next });
          }}>
            <div className="flex items-center gap-2 text-sm text-slate-200/75"><Plus size={16} className="text-sky-300" /> Novo serviço</div>
            <input className="input" placeholder="Nome (ex.: Corte)" value={sName} onChange={(e) => setSName(e.target.value)} required />
            <div className="grid grid-cols-2 gap-3">
              <input className="input" type="number" min={0} value={sPrice} onChange={(e) => setSPrice(Number(e.target.value))} required />
              <input className="input" type="number" min={10} step={5} value={sDur} onChange={(e) => setSDur(Number(e.target.value))} required />
            </div>
            <button className="btn-primary" type="submit">Adicionar</button>
          </form>
        </div>

        <div className="card p-6">
          <div className="flex items-center gap-2 text-sm text-slate-200/75">
            <Settings2 size={16} className="text-sky-300" /> Agenda semanal
          </div>

          <div className="mt-4 grid gap-3">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="text-sm text-slate-200/75 flex items-center gap-2"><Clock size={16} className="text-sky-300" /> Slot (min)</div>
                <input className="input max-w-[140px]" type="number" min={10} step={5} value={schedule.slotMin}
                  onChange={(e) => persist({ schedule: { ...schedule, slotMin: Number(e.target.value) } })} />
              </div>
              <div className="mt-2 text-xs text-slate-200/55">Ex.: 30 min. Serviços de 60 min ocupam 2 slots.</div>
            </div>

            {Object.keys(schedule.days).map((k) => {
              const d = Number(k);
              const rule = schedule.days[d];
              return (
                <div key={k} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div className="font-extrabold">{dayNames[d]}</div>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={rule.open} onChange={(e) => persist({ schedule: { ...schedule, days: { ...schedule.days, [d]: { ...rule, open: e.target.checked } } } })} />
                      Aberto
                    </label>
                  </div>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="grid gap-2">
                      <div className="text-xs text-slate-200/60">Início</div>
                      <input className="input" type="time" value={rule.start} disabled={!rule.open}
                        onChange={(e) => persist({ schedule: { ...schedule, days: { ...schedule.days, [d]: { ...rule, start: e.target.value } } } })} />
                    </div>
                    <div className="grid gap-2">
                      <div className="text-xs text-slate-200/60">Fim</div>
                      <input className="input" type="time" value={rule.end} disabled={!rule.open}
                        onChange={(e) => persist({ schedule: { ...schedule, days: { ...schedule.days, [d]: { ...rule, end: e.target.value } } } })} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-6 card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-sm text-slate-200/75"><CalendarDays size={16} className="text-sky-300" /> Agendamentos</div>
          <div className="text-sm text-slate-200/70">Total: <span className="font-extrabold">{bookings.length}</span></div>
        </div>

        <div className="mt-4 grid gap-3">
          {bookings.length === 0 ? (
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4 text-sm text-slate-200/80">Nenhum agendamento ainda.</div>
          ) : (
            bookings.map((b) => (
              <div key={b.id} className="rounded-2xl bg-white/5 border border-white/10 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="font-extrabold">
                      {b.date} • {b.time} • {serviceName(services, b.serviceId)}
                      {b.status === "cancelled" && <span className="ml-2 text-xs font-black text-rose-300">CANCELADO</span>}
                    </div>
                    <div className="text-sm text-slate-200/75">{b.customerName} • {b.customerPhone}{b.note ? ` • ${b.note}` : ""}</div>
                    <div className="text-xs text-slate-200/55 mt-1">Criado em: {b.createdAt}</div>
                  </div>

                  {b.status === "active" && (
                    <button className="btn-ghost" onClick={() => persist({ bookings: bookings.map(x => x.id === b.id ? { ...x, status: "cancelled" as const } : x) })} title="Cancelar">
                      <XCircle size={16} /> Cancelar
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function serviceName(services: Service[], id: string) {
  return services.find(s => s.id === id)?.name || id;
}
