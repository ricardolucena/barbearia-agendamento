import type { Booking, Service, WeeklySchedule } from "./storage";
import { hhmm, minutes, parseISODate, toISODate, addDays, weekday } from "./time";

export function computeSlotsForDate(args: { isoDate: string; service: Service; schedule: WeeklySchedule; bookings: Booking[] }) {
  const { isoDate, service, schedule, bookings } = args;
  const d = parseISODate(isoDate);
  const rule = schedule.days[weekday(d)];
  if (!rule?.open) return [] as string[];

  const start = minutes(rule.start);
  const end = minutes(rule.end);

  const slotMin = schedule.slotMin;
  const duration = service.durationMin;

  const possible: string[] = [];
  for (let t = start; t + duration <= end; t += slotMin) possible.push(hhmm(t));

  const booked = new Set(bookings.filter(b => b.status === "active" && b.date === isoDate).map(b => b.time));
  return possible.filter((t) => !booked.has(t));
}

export function nextDays(fromISO: string, days: number) {
  const d = parseISODate(fromISO);
  const out: string[] = [];
  for (let i=0;i<days;i++) out.push(toISODate(addDays(d,i)));
  return out;
}
