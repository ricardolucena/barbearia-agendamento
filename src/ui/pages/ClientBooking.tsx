import React from "react";
import { CalendarDays, CheckCircle2, Clock, Scissors, MessageCircle } from "lucide-react";
import { loadDB, saveDB, uid, type Booking, type Service } from "../lib/storage";
import { computeSlotsForDate, nextDays } from "../lib/availability";
import { toISODate } from "../lib/time";

const barberWhatsapp = import.meta.env.VITE_BARBER_WHATSAPP || "";
const barberName = import.meta.env.VITE_BARBER_NAME || "Barbearia";
const daysAhead = Number(import.meta.env.VITE_DAYS_AHEAD || 14);

function waLink(text: string) {
  if (!barberWhatsapp) return "";
  return `https://wa.me/${barberWhatsapp}?text=${encodeURIComponent(text)}`;
}

export function ClientBooking() {
  const [loading, setLoading] = React.useState(true);
  const [services, setServices] = React.useState<Service[]>([]);
  const [selectedServiceId, setSelectedServiceId] = React.useState<string>("");
  const [date, setDate] = React.useState<string>(toISODate(new Date()));
  const [slots, setSlots] = React.useState<string[]>([]);
  const [time, setTime] = React.useState<string>("");
  const [name, setName] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [note, setNote] = React.useState("");
  const [status, setStatus] = React.useState<"idle"|"saved"|"error">("idle");

  const [schedule, setSchedule] = React.useState<any>(null);
  const [bookings, setBookings] = React.useState<Booking[]>([]);

  React.useEffect(() => {
    (async () => {
      const db = await loadDB();
      setServices(db.services);
      setSelectedServiceId(db.services[0]?.id || "");
      setSchedule(db.schedule);
      setBookings(db.bookings);
      setLoading(false);
    })();
  }, []);

  const service = React.useMemo(
    () => services.find((s) => s.id === selectedServiceId),
    [services, selectedServiceId]
  );

  const availableDates = React.useMemo(() => {
    const start = toISODate(new Date());
    return nextDays(start, daysAhead);
  }, []);

  React.useEffect(() => {
    if (!service || !schedule) return;
    const s = computeSlotsForDate({ isoDate: date, service, schedule, bookings });
    setSlots(s);
    setTime(s.includes(time) ? time : "");
  }, [date, service, schedule, bookings]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!service) return;

    try {
      const db = await loadDB();
      const currentSlots = computeSlotsForDate({ isoDate: date, service, schedule: db.schedule, bookings: db.bookings });
      if (!currentSlots.includes(time)) throw new Error("Horário indisponível");

      const b: Booking = {
        id: uid("bk"),
        serviceId: service.id,
        date,
        time,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        note: note.trim() || undefined,
        createdAt: new Date().toISOString(),
        status: "active"
      };
      db.bookings = [b, ...db.bookings];
      saveDB(db);

      setBookings(db.bookings);
      setStatus("saved");
      setNote("");

      const link = waLink(`Olá ${barberName}! Quero confirmar um agendamento:\n\n• Serviço: ${service.name}\n• Data: ${date}\n• Hora: ${time}\n• Nome: ${b.customerName}\n• WhatsApp: ${b.customerPhone}${b.note ? `\n• Obs: ${b.note}` : ""}`);
      if (link) window.open(link, "_blank");
    } catch {
      setStatus("error");
    }
  }

  if (loading) {
    return <div className="container-x"><div className="card p-6">Carregando...</div></div>;
  }

  return (
    <div className="container-x">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] items-start">
        <div className="card p-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="badge"><Scissors size={14} className="text-sky-300" /> Agende em poucos cliques</span>
            <span className="badge"><Clock size={14} className="text-sky-300" /> Só horários disponíveis</span>
          </div>
          <h1 className="h1 mt-4">Agendamento</h1>
          <p className="p mt-2">Escolha o serviço e um horário disponível. Sem enrolação.</p>

          <form className="mt-6 grid gap-4" onSubmit={submit}>
            <div className="grid gap-2">
              <label className="text-sm font-semibold">Serviço</label>
              <select className="input" value={selectedServiceId} onChange={(e) => setSelectedServiceId(e.target.value)}>
                {services.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — R$ {s.price} ({s.durationMin} min)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-semibold flex items-center gap-2">
                <CalendarDays size={16} className="text-sky-300" /> Data
              </label>
              <select className="input" value={date} onChange={(e) => setDate(e.target.value)}>
                {availableDates.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <div className="text-xs text-slate-200/60">Mostrando os próximos {daysAhead} dias.</div>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-semibold flex items-center gap-2">
                <Clock size={16} className="text-sky-300" /> Horários disponíveis
              </label>

              {slots.length === 0 ? (
                <div className="rounded-xl bg-white/5 border border-white/10 p-4 text-sm text-slate-200/80">
                  Sem horários disponíveis para esta data.
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                  {slots.map((s) => (
                    <button
                      type="button"
                      key={s}
                      onClick={() => setTime(s)}
                      className={
                        "rounded-xl border px-3 py-2 text-sm font-extrabold transition " +
                        (time === s ? "bg-sky-500 text-slate-950 border-sky-400/40" : "bg-white/5 border-white/10 hover:bg-white/10")
                      }
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="grid gap-2">
                <label className="text-sm font-semibold">Seu nome</label>
                <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div className="grid gap-2">
                <label className="text-sm font-semibold">Seu WhatsApp</label>
                <input className="input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(DDD) 9xxxx-xxxx" required />
              </div>
            </div>

            <div className="grid gap-2">
              <label className="text-sm font-semibold">Observação (opcional)</label>
              <input className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Ex.: preferência de barbeiro, atraso, etc." />
            </div>

            <button className="btn-primary" type="submit" disabled={!time}>Confirmar agendamento</button>

            {status === "saved" && (
              <div className="text-sm text-emerald-300 flex items-center gap-2">
                <CheckCircle2 size={16} /> Agendamento registrado!
              </div>
            )}
            {status === "error" && (
              <div className="text-sm text-rose-300">Não foi possível agendar. Selecione outro horário.</div>
            )}

            {barberWhatsapp && (
              <div className="text-xs text-slate-200/60 flex items-center gap-2">
                <MessageCircle size={14} className="text-emerald-300" />
                Ao confirmar, abrimos o WhatsApp para confirmar manualmente (opcional).
              </div>
            )}
          </form>
        </div>

        <div className="card p-6">
          <div className="text-sm text-slate-200/70">Resumo</div>
          <div className="mt-2 text-xl font-black tracking-tight">Seu agendamento</div>

          <div className="mt-4 grid gap-3">
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="text-xs text-slate-200/60">Serviço</div>
              <div className="mt-1 font-extrabold">{service ? service.name : "—"}</div>
              {service && <div className="text-sm text-slate-200/75">R$ {service.price} • {service.durationMin} min</div>}
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="text-xs text-slate-200/60">Data</div>
              <div className="mt-1 font-extrabold">{date}</div>
            </div>
            <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
              <div className="text-xs text-slate-200/60">Hora</div>
              <div className="mt-1 font-extrabold">{time || "Selecione um horário"}</div>
            </div>
          </div>

          <div className="mt-6 rounded-2xl bg-black/25 border border-white/10 p-4 text-sm text-slate-200/75">
            Quer multi-dispositivo? Plugamos backend e o barbeiro vê tudo no painel dele.
          </div>
        </div>
      </div>
    </div>
  );
}
