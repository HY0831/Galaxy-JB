import { THEMES, malaysiaToday, themeForDate, nextDate, festivalDates, applyColors } from "./themes.js";
import { sky, lamp, sampleArt } from "./art.js";
import { DEMO, createAdmin, mediaUrl } from "./store.js";

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
const admin = createAdmin();
let products = [], settings = {}, editing = null, photo = null, recovering = false;

let toastTimer;
function toast(text, bad = false) {
  clearTimeout(toastTimer); $("toast").textContent = text; $("toast").classList.toggle("bad", bad);
  toastTimer = setTimeout(() => { $("toast").textContent = ""; }, bad ? 9000 : 4000);
}
const reason = (e) => /fetch|network/i.test(e?.message || "") ? "No connection. Check your internet and try again." : e?.message || "Something went wrong. Try again.";
async function busy(button, work) {
  button.disabled = true;
  try { return await work(); } finally { button.disabled = false; }
}
const attempt = (button, work) => busy(button, work).catch((e) => toast(reason(e), true));

/* ---------- Signing in ---------- */
function showGate(message = "", ok = false) {
  $("gate").hidden = false; $("app").hidden = true;
  $("login").hidden = recovering; $("newpass").hidden = !recovering;
  $("gateMsg").textContent = message; $("gateMsg").classList.toggle("ok", ok);
}
async function enter() {
  if (recovering) return showGate("Choose a new password.", true);
  if (!(await admin.session())) return showGate();
  if (!(await admin.isAdmin())) { await admin.signOut(); return showGate("This login works, but it does not have access to the website admin."); }
  [products, settings] = await Promise.all([admin.products(), admin.settings()]);
  $("gate").hidden = true; $("app").hidden = false;
  drawList(); drawThemes(); drawDates(); drawShop(); route();
}
const start = () => enter().catch((e) => showGate(reason(e)));
$("login").addEventListener("submit", (e) => {
  e.preventDefault();
  busy(e.submitter, async () => { await admin.signIn($("email").value.trim(), $("password").value); $("password").value = ""; await enter(); }).catch((err) => showGate(/invalid login/i.test(err.message) ? "The email or password is not right." : reason(err)));
});
$("forgot").addEventListener("click", (e) => {
  const email = $("email").value.trim();
  if (!email) { showGate("Type your email first, then press Forgot password."); $("email").focus(); return; }
  busy(e.target, () => admin.resetPassword(email)).then(() => showGate("If this email has a login, a reset link is on its way.", true)).catch((err) => showGate(reason(err)));
});
$("newpass").addEventListener("submit", (e) => {
  e.preventDefault();
  busy(e.submitter, async () => { await admin.setPassword($("password2").value); $("password2").value = ""; recovering = false; await enter(); }).catch((err) => showGate(reason(err)));
});
admin.onRecovery(() => { recovering = true; showGate("Choose a new password.", true); });
$("logout").addEventListener("click", async () => { await admin.signOut(); location.reload(); });

/* ---------- Tabs ---------- */
const TABS = ["products", "festivals", "shop"];
function route() {
  const tab = TABS.includes(location.hash.slice(1)) ? location.hash.slice(1) : "products";
  for (const id of TABS) $(`tab-${id}`).hidden = id !== tab;
  document.querySelectorAll(".bar nav a").forEach((a) => (a.hash === `#${tab}` ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  scrollTo(0, 0);
}
addEventListener("hashchange", route);

/* ---------- Products ---------- */
function thumb(p) {
  if (p.image_path) { const i = new Image(); i.className = "thumb"; i.alt = ""; i.src = mediaUrl(p.image_path); return i; }
  const d = el("span", "thumb"); if (p.sample !== undefined) d.innerHTML = sampleArt(p.sample); return d;
}
function drawList() {
  const op = (text, label, fn, cls = "") => { const b = el("button", `text ${cls}`, text); b.type = "button"; b.setAttribute("aria-label", label); b.addEventListener("click", () => fn(b)); return b; };
  $("list").replaceChildren(...products.map((p, i) => {
    const li = el("li"), info = el("div"), ops = el("div", "ops");
    info.append(el("b", "", p.name), el("small", "", p.visible ? "On the website" : "Hidden"));
    if (i) ops.append(op("Move up", `Move ${p.name} up`, (b) => attempt(b, () => move(i, -1))));
    if (i < products.length - 1) ops.append(op("Move down", `Move ${p.name} down`, (b) => attempt(b, () => move(i, 1))));
    ops.append(op("Edit", `Edit ${p.name}`, () => edit(p)), op("Delete", `Delete ${p.name}`, () => askDelete(p), "danger"));
    li.append(thumb(p), info, ops); return li;
  }));
  if (!products.length) $("list").append(el("li", "none", "No products yet. Press Add product to put the first one on the website."));
}
async function move(from, by) {
  const next = [...products]; next.splice(from + by, 0, next.splice(from, 1)[0]);
  try { for (const [i, p] of next.entries()) if (p.sort !== i) await admin.saveProduct({ id: p.id, sort: i }); }
  finally { products = await admin.products(); drawList(); }
}

const FIELDS = ["name", "description", "name_ms", "description_ms", "name_zh", "description_zh"];
function edit(p) {
  editing = p; photo = null; $("photo").value = ""; $("editMsg").textContent = "";
  $("editTitle").textContent = p ? "Edit product" : "Add product";
  for (const f of FIELDS) $(`p-${f}`).value = p?.[f] || "";
  $("p-visible").checked = p ? p.visible : true;
  showPhoto(p?.image_path ? mediaUrl(p.image_path) : "");
  $("editor").showModal();
}
function showPhoto(src) {
  if (!src) return $("preview").replaceChildren("No photo yet");
  const i = new Image(); i.alt = "Chosen photo"; i.src = src; $("preview").replaceChildren(i);
}
/** Shrinks a phone photo so the website stays quick. Also drops the location data phones save in photos. */
async function shrink(file) {
  let bitmap;
  try { bitmap = await createImageBitmap(file); } catch { throw new Error("This photo could not be opened. Use a JPG or PNG."); }
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height)), c = document.createElement("canvas");
  c.width = Math.round(bitmap.width * scale); c.height = Math.round(bitmap.height * scale);
  const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bitmap, 0, 0, c.width, c.height);
  const blob = await new Promise((ok) => c.toBlob(ok, "image/webp", 0.84));
  // Safari cannot write WebP and hands back a PNG, so use JPEG there.
  return blob?.type === "image/webp" ? blob : new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.86));
}
$("add").addEventListener("click", () => edit(null));
$("cancel").addEventListener("click", () => $("editor").close());
$("photo").addEventListener("change", async () => {
  const file = $("photo").files[0]; if (!file) return;
  $("editMsg").textContent = "";
  try { photo = await shrink(file); showPhoto(URL.createObjectURL(photo)); } catch (e) { photo = null; $("editMsg").textContent = e.message; }
});
$("product").addEventListener("submit", (e) => {
  e.preventDefault();
  const row = Object.fromEntries(FIELDS.map((f) => [f, $(`p-${f}`).value.trim()]));
  if (!row.name) { $("editMsg").textContent = "Give the product a name."; $("p-name").focus(); return; }
  for (const box of $("product").querySelectorAll("[data-max]")) {
    const over = box.value.trim().length - Number(box.dataset.max);
    if (over > 0) { $("editMsg").textContent = `${document.querySelector(`label[for="${box.id}"]`).textContent} is ${over} characters too long. Nothing was cut; shorten it and save again.`; box.closest("details")?.setAttribute("open", ""); box.focus(); return; }
  }
  row.visible = $("p-visible").checked;
  busy($("saveProduct"), async () => {
    const old = editing?.image_path;
    if (photo) row.image_path = await admin.upload(photo, "products", photo.type === "image/webp" ? "webp" : "jpg");
    if (editing) row.id = editing.id; else row.sort = products.length ? Math.max(...products.map((p) => p.sort)) + 1 : 0;
    try { await admin.saveProduct(row); } catch (err) { if (photo) await admin.removeFile(row.image_path); throw err; }
    if (photo && old) await admin.removeFile(old);
    products = await admin.products(); drawList(); $("editor").close(); toast("Product saved");
  }).catch((err) => { $("editMsg").textContent = reason(err); });
});
let doomed = null;
function askDelete(p) { doomed = p; $("confirmText").textContent = `Delete “${p.name}” and its photo? This cannot be undone. To take it off the website for now, edit it and untick “Show on the website”.`; $("confirm").showModal(); $("no").focus(); }
$("no").addEventListener("click", () => $("confirm").close());
$("yes").addEventListener("click", (e) => attempt(e.target, async () => {
  await admin.deleteProduct(doomed.id); await admin.removeFile(doomed.image_path);
  products = await admin.products(); drawList(); $("confirm").close(); toast("Product deleted");
}));

/* ---------- Festivals ---------- */
const niceDate = (iso) => new Date(iso + "T00:00:00Z").toLocaleDateString("en-MY", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const autoTheme = () => themeForDate(malaysiaToday(), settings.festival_dates);
function drawNow() {
  const id = settings.theme !== "auto" && THEMES[settings.theme] ? settings.theme : autoTheme();
  $("nowShowing").textContent = `The website is showing the ${THEMES[id].name.en} design${settings.theme === "auto" ? ", chosen by date." : " until you change it."}`;
}
function drawThemes() {
  $("themeGrid").replaceChildren(...["auto", ...Object.keys(THEMES)].map((id) => {
    const look = id === "auto" ? autoTheme() : id, card = el("label", "pick"), scene = el("span", "scene"), cap = el("span", "cap"), input = el("input");
    applyColors(card, look);
    scene.innerHTML = `${sky(THEMES[look].sky).replace("<svg", '<svg class="m"')}${lamp(THEMES[look].lamp).replace("<svg", '<svg class="l"')}`;
    input.type = "radio"; input.name = "theme"; input.value = id; input.checked = settings.theme === id;
    cap.append(input, el("span", "", id === "auto" ? "Automatic, by date" : THEMES[id].name.en)); card.append(scene, cap); return card;
  }));
  drawNow();
}
$("themes").addEventListener("change", async (e) => {
  const theme = e.target.value;
  try { await admin.saveSettings({ theme }); settings.theme = theme; drawNow(); toast("Design saved"); }
  catch (err) { toast(reason(err), true); drawThemes(); }
});
function drawDates() {
  const today = malaysiaToday();
  $("dateGrid").replaceChildren(...Object.entries(THEMES).filter(([, th]) => th.dates).map(([id, th]) => {
    const box = el("div"), label = el("label", "", th.name.en), input = el("input"), known = nextDate(id, today, settings.festival_dates);
    input.type = "date"; input.id = `d-${id}`; input.name = id; input.min = today; input.value = known || ""; label.htmlFor = input.id;
    box.append(label, input); if (!known) box.append(el("small", "", "Add the next date")); return box;
  }));
}
$("dates").addEventListener("submit", (e) => {
  e.preventDefault();
  attempt(e.submitter, async () => {
    const saved = structuredClone(settings.festival_dates), today = malaysiaToday();
    for (const input of $("dateGrid").querySelectorAll("input")) {
      const id = input.name, date = input.value;
      if (!date || festivalDates(id, today, saved).includes(date)) continue;
      saved[id] = [...(saved[id] || []).filter((d) => d.slice(0, 4) !== date.slice(0, 4)), date].sort();
    }
    await admin.saveSettings({ festival_dates: saved }); settings.festival_dates = saved;
    drawDates(); drawThemes(); toast("Dates saved");
  });
});

/* ---------- Shop details ---------- */
function drawShop() {
  $("whatsapp").value = `+${settings.whatsapp}`;
  $("musicNow").textContent = settings.music_path ? "Now playing: your own recording." : "Now playing: 恭喜发财 by Andy Lau from YouTube on the Chinese New Year design, and the site's own tunes on the others.";
  $("musicOff").hidden = !settings.music_path;
}
$("shop").addEventListener("submit", (e) => {
  e.preventDefault();
  const whatsapp = $("whatsapp").value.replace(/\D/g, "");
  if (!/^[1-9]\d{7,14}$/.test(whatsapp)) { $("waMsg").textContent = "Start with the country code, for example +60 18 791 1077."; return; }
  $("waMsg").textContent = "";
  attempt(e.submitter, async () => { await admin.saveSettings({ whatsapp }); settings.whatsapp = whatsapp; drawShop(); toast("Number saved"); });
});
async function setMusic(path) {
  const old = settings.music_path;
  await admin.saveSettings({ music_path: path }); settings.music_path = path; await admin.removeFile(old); drawShop();
}
$("musicFile").addEventListener("change", () => {
  const input = $("musicFile"), file = input.files[0]; if (!file) return;
  const m4a = /\.m4a$/i.test(file.name);
  if (!m4a && !/\.mp3$/i.test(file.name)) return toast("Choose an MP3 or M4A file.", true);
  if (file.size > 15 * 1024 * 1024) return toast("This file is over 15 MB. Choose a smaller one.", true);
  toast("Uploading…");
  attempt(input, async () => {
    const path = await admin.upload(new Blob([file], { type: m4a ? "audio/mp4" : "audio/mpeg" }), "music", m4a ? "m4a" : "mp3");
    try { await setMusic(path); } catch (err) { await admin.removeFile(path); throw err; }
    toast("Recording saved");
  }).finally(() => { input.value = ""; });
});
$("musicOff").addEventListener("click", (e) => attempt(e.target, async () => { await setMusic(""); toast("Recording removed"); }));

applyColors(document.documentElement, "everyday");
if (DEMO) $("logout").hidden = true;
if (DEMO) $("view").href = document.documentElement.hasAttribute("data-demo") ? "./index.html" : "./index.html?demo";
start();
