export function pad2(n: number) { return String(n).padStart(2, "0"); }
export function toISODate(d: Date) { return d.getFullYear() + "-" + pad2(d.getMonth()+1) + "-" + pad2(d.getDate()); }
export function parseISODate(iso: string) { const [y,m,day] = iso.split("-").map(Number); return new Date(y, m-1, day); }
export function minutes(hhmm: string) { const [h,m] = hhmm.split(":").map(Number); return h*60 + m; }
export function hhmm(min: number) { const h = Math.floor(min/60); const m = min%60; return pad2(h)+":"+pad2(m); }
export function addDays(d: Date, n: number) { const x = new Date(d); x.setDate(x.getDate()+n); return x; }
export function weekday(d: Date) { return d.getDay(); }
