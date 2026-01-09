const KEY = "barbearia_admin_session";
export function setAdminSession(v: boolean) { localStorage.setItem(KEY, v ? "1" : "0"); }
export function isAdminSession() { return localStorage.getItem(KEY) === "1"; }
