import type { Booking, Service } from "./storage";

export function toCSV(bookings: Booking[], services: Service[]) {
  const svc = new Map(services.map(s => [s.id, s.name]));
  const rows = [["status","data","hora","servico","cliente","whatsapp","observacao","criado_em"].join(",")];
  for (const b of bookings) {
    rows.push([
      b.status,
      b.date,
      b.time,
      quote(svc.get(b.serviceId) || b.serviceId),
      quote(b.customerName),
      quote(b.customerPhone),
      quote(b.note || ""),
      b.createdAt
    ].join(","));
  }
  return rows.join("\n");
}
function quote(v: string) { const s = String(v).replaceAll('"','""'); return `"${s}"`; }

export function downloadCSV(filename: string, csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
