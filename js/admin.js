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
  drawList(); drawThemes(); drawDates(); drawSongs(); drawShop(); route();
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
const TABS = ["products", "festivals", "music", "shop"];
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
}
$("shop").addEventListener("submit", (e) => {
  e.preventDefault();
  const whatsapp = $("whatsapp").value.replace(/\D/g, "");
  if (!/^[1-9]\d{7,14}$/.test(whatsapp)) { $("waMsg").textContent = "Start with the country code, for example +60 18 791 1077."; return; }
  $("waMsg").textContent = "";
  attempt(e.submitter, async () => { await admin.saveSettings({ whatsapp }); settings.whatsapp = whatsapp; drawShop(); toast("Number saved"); });
});

/* ---------- Music: one recording for each design, or one for all of them ---------- */
const ALL = "all";
const songPath = (id) => (id === ALL ? settings.music_path : settings.music[id]) || "";
const songOptions = (id) => settings.music_options.songs?.[id] || {};
async function setSong(id, path) {
  const old = songPath(id), change = id === ALL ? { music_path: path } : { music: { ...settings.music, [id]: path } };
  if (id !== ALL && !path) delete change.music[id];
  // A new file has a new length, so the old start and end no longer fit. Loop or once stays.
  const songs = { ...settings.music_options.songs }, { loop = true } = songOptions(id);
  if (path) songs[id] = { loop }; else delete songs[id];
  change.music_options = { ...settings.music_options, songs };
  await admin.saveSettings(change); Object.assign(settings, change);
  if (old) await admin.removeFile(old);
  drawSongs();
}
function drawSongs() {
  $("autoplay").checked = settings.music_options.autoplay !== false;
  $("songs").replaceChildren(...[ALL, ...Object.keys(THEMES)].map((id) => {
    const name = id === ALL ? "All designs" : THEMES[id].name.en, path = songPath(id), li = el("li"), info = el("div"), row = el("div", "row");
    info.append(el("b", "", name), el("small", "", path ? "Plays your recording" : id === ALL ? "No recording for all designs" : settings.music_path ? "Plays the recording for all designs" : "Plays the site's own tune"));
    li.append(info);
    if (path) { const a = el("audio"); a.controls = true; a.preload = "metadata"; a.src = mediaUrl(path); a.setAttribute("aria-label", `Your recording for ${name}`); li.append(a); }
    const pick = el("label", "btn line", path ? "Replace" : "Upload MP3"), input = el("input", "file");
    input.type = "file"; input.id = `song-${id}`; input.accept = ".mp3,.m4a,audio/mpeg,audio/mp4"; input.setAttribute("aria-label", `${path ? "Replace" : "Upload"} the recording for ${name}`);
    pick.htmlFor = input.id; input.addEventListener("change", () => uploadSong(id, name, input, pick));
    row.append(pick, input);
    if (path) { const off = el("button", "text danger", "Remove"); off.type = "button"; off.setAttribute("aria-label", `Remove the recording for ${name}`); off.addEventListener("click", () => attempt(off, async () => { await setSong(id, ""); toast("Recording removed"); })); row.append(off); }
    li.append(row); if (path) li.append(trimmer(id, name, li.querySelector("audio"))); return li;
  }));
}
/* Times are typed as minutes:seconds, such as 1:05, or as plain seconds. */
const showTime = (s) => { const t = Math.round(s * 10) / 10, sec = Math.round((t % 60) * 10) / 10; return `${Math.floor(t / 60)}:${sec < 10 ? "0" : ""}${sec}`; };
const readTime = (text) => { const m = /^(?:(\d{1,3}):)?(\d{1,4}(?:\.\d)?)$/.exec(text.trim()); return !m || (m[1] && m[2] >= 60) ? NaN : Number(m[1] || 0) * 60 + Number(m[2]); };

/** The part of a recording to play, and whether it repeats. */
function trimmer(id, name, audio) {
  const saved = songOptions(id), form = el("form", "trim"), msg = el("p", "msg"), length = () => (Number.isFinite(audio.duration) ? audio.duration : 0);
  form.noValidate = true; msg.setAttribute("role", "alert"); msg.id = `trim-msg-${id}`;
  const time = (key, text, value) => {
    const box = el("div"), label = el("label", "", text), line = el("div", "time"), input = el("input"), here = el("button", "text", "Use player position");
    input.id = `${key}-${id}`; label.htmlFor = input.id; input.value = value; input.autocomplete = "off"; input.setAttribute("aria-describedby", msg.id);
    here.type = "button"; here.setAttribute("aria-label", `${text}: use player position, ${name}`);
    here.addEventListener("click", () => { input.value = showTime(audio.currentTime); msg.textContent = ""; });
    line.append(input, here); box.append(label, line); form.append(box); return input;
  };
  const from = time("from", "Start at", showTime(saved.from || 0)), to = time("to", "End at", saved.to ? showTime(saved.to) : "");
  to.placeholder = "End"; const fillEnd = () => { if (length()) to.placeholder = showTime(length()); }; fillEnd(); audio.addEventListener("loadedmetadata", fillEnd);
  const box = el("div"), label = el("label", "", "When it ends"), loop = el("select");
  loop.id = `loop-${id}`; label.htmlFor = loop.id; loop.append(new Option("Loop", "loop"), new Option("Play once", "once")); loop.value = saved.loop === false ? "once" : "loop"; box.append(label, loop);
  const read = () => {
    const a = from.value.trim() ? readTime(from.value) : 0; let b = to.value.trim() ? readTime(to.value) : 0;
    const bad = Number.isNaN(a) || Number.isNaN(b) ? "Type the time as minutes and seconds, such as 1:05."
      : length() && a >= length() ? `This song is ${showTime(length())} long. Start earlier.`
      : to.value.trim() && b - a < 1 ? "The end must be at least 1 second after the start." : "";
    msg.textContent = bad; if (bad) return null;
    if (length() && b >= length()) b = 0; // the song's own end
    return { from: a, to: b, loop: loop.value === "loop" };
  };
  let stopAt = 0;
  audio.addEventListener("timeupdate", () => { if (stopAt && audio.currentTime >= stopAt) { stopAt = 0; audio.pause(); } });
  const listen = el("button", "btn line", "Play this part"), save = el("button", "btn", "Save"); listen.type = "button";
  listen.setAttribute("aria-label", `Play this part, ${name}`); save.setAttribute("aria-label", `Save the length and loop for ${name}`);
  listen.addEventListener("click", () => { const o = read(); if (!o) return; stopAt = o.to; audio.currentTime = o.from; audio.play().catch((e) => toast(reason(e), true)); });
  form.addEventListener("submit", (e) => {
    e.preventDefault(); const o = read(); if (!o) return;
    attempt(save, async () => {
      const change = { music_options: { ...settings.music_options, songs: { ...settings.music_options.songs, [id]: o } } };
      await admin.saveSettings(change); Object.assign(settings, change);
      const end = o.to || length();
      toast(`Saved. ${name} plays ${end ? `${showTime(end - o.from)}, ` : ""}${o.loop ? "on a loop" : "once"}.`);
    });
  });
  form.append(box, listen, save, msg); return form;
}
$("autoplay").addEventListener("change", (e) => {
  const on = e.target.checked, change = { music_options: { ...settings.music_options, autoplay: on } };
  attempt(e.target, async () => {
    try { await admin.saveSettings(change); } catch (err) { e.target.checked = !on; throw err; }
    Object.assign(settings, change); toast(on ? "Music starts automatically" : "Music waits for the visitor to press Play music");
  });
});
/** Checks that the browser can play the file, so a broken or renamed file never reaches visitors. */
const playable = (blob) => new Promise((done) => {
  const a = new Audio(), url = URL.createObjectURL(blob), end = (ok) => { clearTimeout(timer); URL.revokeObjectURL(url); done(ok); };
  const timer = setTimeout(() => end(false), 10000);
  a.onloadedmetadata = () => end(true); a.onerror = () => end(false); a.src = url;
});
function uploadSong(id, name, input, label) {
  const file = input.files[0]; if (!file) return;
  const m4a = /\.m4a$/i.test(file.name), stop = (text) => { input.value = ""; toast(text, true); };
  if (!m4a && !/\.mp3$/i.test(file.name)) return stop("Choose an MP3 or M4A file.");
  if (file.size > 15 * 1024 * 1024) return stop("This file is over 15 MB. Choose a smaller one.");
  label.textContent = "Uploading…";
  attempt(input, async () => {
    try {
      const blob = new Blob([file], { type: m4a ? "audio/mp4" : "audio/mpeg" });
      if (!(await playable(blob))) throw new Error("This file could not be played. Try exporting it as an MP3 again.");
      const path = await admin.upload(blob, "music", m4a ? "m4a" : "mp3");
      try { await setSong(id, path); } catch (err) { await admin.removeFile(path); throw err; }
      toast(`Recording saved for ${name}`);
    } catch (err) { drawSongs(); throw err; }
  });
}

applyColors(document.documentElement, "everyday");
if (DEMO) $("logout").hidden = true;
if (DEMO) $("view").href = document.documentElement.hasAttribute("data-demo") ? "./index.html" : "./index.html?demo";
start();
