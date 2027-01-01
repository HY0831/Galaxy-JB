// Where products and settings come from. The public page reads over plain HTTPS;
// only the admin page loads the full Supabase library. Demo mode ("?demo")
// keeps everything in this browser, for trying things out safely.
import { SUPABASE_URL, SUPABASE_KEY, DEFAULT_WHATSAPP } from "./config.js";

export const DEMO = document.documentElement.hasAttribute("data-demo") || new URLSearchParams(location.search).has("demo");
export const DEFAULT_SETTINGS = { theme: "auto", whatsapp: DEFAULT_WHATSAPP, festival_dates: {}, music_path: "", music: {}, music_options: {} };
const BUCKET = "site-media";

export const mediaUrl = (path) => !path ? "" : path.startsWith("data:") ? path
  : `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${path.split("/").map(encodeURIComponent).join("/")}`;

/* ---------- Demo ---------- */
const DEMO_KEY = "galaxy-demo-v1";
const sample = (i, name, ms, zh) => ({ id: `sample-${i}`, name, name_ms: ms, name_zh: zh, sample: i, image_path: "", visible: true, sort: i,
  description: "This is a sample. Your own photo, name and details will show here.", description_ms: "Ini contoh sahaja. Gambar, nama dan butiran anda akan dipaparkan di sini.", description_zh: "这是示例。您的照片、名称和详情会显示在这里。" });
const demoData = () => {
  try { const saved = JSON.parse(localStorage.getItem(DEMO_KEY)); if (saved) return saved; } catch { /* use the samples */ }
  return { settings: { ...DEFAULT_SETTINGS }, products: [
    sample(0, "Sample tin", "Contoh tin", "示例罐装"), sample(1, "Sample gift box", "Contoh kotak hadiah", "示例礼盒"), sample(2, "Sample bag", "Contoh beg", "示例袋子"),
    sample(3, "Sample mug", "Contoh cawan", "示例杯子"), sample(4, "Sample jar", "Contoh balang", "示例饼罐"), sample(5, "Sample bowl", "Contoh mangkuk", "示例碗")] };
};
let demo = DEMO ? demoData() : null;
const keep = () => { try { localStorage.setItem(DEMO_KEY, JSON.stringify(demo)); } catch { /* full or blocked: lasts until reload */ } };
const readAsDataUrl = (blob) => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(blob); });

/* ---------- Public page ---------- */
async function rest(path) {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, { headers: { apikey: SUPABASE_KEY } });
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res.json();
}
export async function loadSettings() {
  if (DEMO) return demo.settings;
  const [row] = await rest("site_settings?select=theme,whatsapp,festival_dates,music_path,music,music_options&id=eq.1");
  return { ...DEFAULT_SETTINGS, ...row };
}
export async function loadProducts() {
  if (DEMO) return demo.products.filter((p) => p.visible).sort((a, b) => a.sort - b.sort);
  return rest("site_products?select=*&visible=is.true&order=sort.asc,created_at.asc");
}

/* ---------- Admin page ---------- */
const demoAdmin = {
  async session() { return { email: "demo" }; }, async isAdmin() { return true; }, async signIn() {}, async signOut() {},
  async resetPassword() {}, async setPassword() {}, onRecovery() {},
  async products() { return structuredClone(demo.products).sort((a, b) => a.sort - b.sort); },
  async saveProduct(p) { const row = { ...p, id: p.id || crypto.randomUUID() }; const i = demo.products.findIndex((x) => x.id === row.id); if (i < 0) demo.products.push(row); else demo.products[i] = { ...demo.products[i], ...row }; keep(); return row; },
  async deleteProduct(id) { demo.products = demo.products.filter((p) => p.id !== id); keep(); },
  async settings() { return { ...demo.settings }; }, async saveSettings(s) { demo.settings = { ...demo.settings, ...s }; keep(); },
  async upload(blob) { return readAsDataUrl(blob); }, async removeFile() {}
};

function liveAdmin() {
  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { storageKey: "galaxy-site-admin" } });
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  // An update that the rules refuse changes no row and gives no error, so check that a row came back.
  const one = (res) => { const rows = ok(res); if (!rows.length) throw new Error("Not saved. This login may no longer have owner access."); return rows[0]; };
  return {
    async session() { return ok(await db.auth.getSession()).session?.user || null; },
    async isAdmin() { return ok(await db.from("site_admins").select("user_id")).length > 0; },
    async signIn(email, password) { ok(await db.auth.signInWithPassword({ email, password })); },
    async signOut() { await db.auth.signOut({ scope: "local" }); },
    async resetPassword(email) { ok(await db.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); },
    async setPassword(password) { ok(await db.auth.updateUser({ password })); },
    onRecovery(fn) { db.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") setTimeout(fn, 0); }); },
    async products() { return ok(await db.from("site_products").select("*").order("sort").order("created_at")); },
    async saveProduct({ id, ...row }) { return one(id ? await db.from("site_products").update(row).eq("id", id).select() : await db.from("site_products").insert(row).select()); },
    async deleteProduct(id) { one(await db.from("site_products").delete().eq("id", id).select()); },
    async settings() { return { ...DEFAULT_SETTINGS, ...one(await db.from("site_settings").select("theme,whatsapp,festival_dates,music_path,music,music_options").eq("id", 1)) }; },
    async saveSettings(s) { one(await db.from("site_settings").update(s).eq("id", 1).select()); },
    async upload(blob, folder, ext) { const path = `${folder}/${crypto.randomUUID()}.${ext}`; ok(await db.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, cacheControl: "31536000" })); return path; },
    async removeFile(path) { if (path) await db.storage.from(BUCKET).remove([path]); }
  };
}
export const createAdmin = () => (DEMO ? demoAdmin : liveAdmin());
export const resetDemo = () => { try { localStorage.removeItem(DEMO_KEY); } catch { /* nothing saved */ } demo = demoData(); };
