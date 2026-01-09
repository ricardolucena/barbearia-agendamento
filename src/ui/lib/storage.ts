export type Service = { id: string; name: string; price: number; durationMin: number };
export type DayRule = { open: boolean; start: string; end: string }; // "09:00".."18:00"
export type WeeklySchedule = { slotMin: number; days: Record<number, DayRule> };

export type Booking = {
  id: string;
  serviceId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  customerName: string;
  customerPhone: string;
  note?: string;
  createdAt: string;
  status: "active" | "cancelled";
};

const KEY = "barbearia_agendamento_v1";

type DB = {
  services: Service[];
  schedule: WeeklySchedule;
  bookings: Booking[];
  admin: { pinHash: string };
};

export function uid(prefix="id") {
  return prefix + "_" + Math.random().toString(16).slice(2) + "_" + Date.now().toString(16);
}

async function sha256(text: string) {
  const enc = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", enc);
  return Array.from(new Uint8Array(digest)).map(b => b.toString(16).padStart(2,"0")).join("");
}

const defaultDB: DB = {
  services: [
    { id: "srv_corte", name: "Corte", price: 40, durationMin: 30 },
    { id: "srv_barba", name: "Barba", price: 30, durationMin: 30 },
    { id: "srv_corte_barba", name: "Corte + Barba", price: 65, durationMin: 60 }
  ],
  schedule: {
    slotMin: 30,
    days: {
      0: { open: false, start: "09:00", end: "18:00" },
      1: { open: true, start: "09:00", end: "19:00" },
      2: { open: true, start: "09:00", end: "19:00" },
      3: { open: true, start: "09:00", end: "19:00" },
      4: { open: true, start: "09:00", end: "19:00" },
      5: { open: true, start: "09:00", end: "19:00" },
      6: { open: true, start: "09:00", end: "16:00" }
    }
  },
  bookings: [],
  admin: { pinHash: "" }
};

export async function loadDB(): Promise<DB> {
  const raw = localStorage.getItem(KEY);
  if (!raw) return await initDB();
  try { return JSON.parse(raw) as DB; } catch { return await initDB(); }
}

export function saveDB(db: DB) { localStorage.setItem(KEY, JSON.stringify(db)); }

export async function initDB(): Promise<DB> {
  const pin = import.meta.env.VITE_ADMIN_PIN || "1234";
  const db: DB = structuredClone(defaultDB);
  db.admin.pinHash = await sha256(pin);
  saveDB(db);
  return db;
}

export async function verifyPin(pin: string) {
  const db = await loadDB();
  const hash = await sha256(pin);
  return hash === db.admin.pinHash;
}
