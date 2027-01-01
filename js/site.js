import { THEMES, resolveTheme, applyColors } from "./themes.js";
import { TEXT, LANGS, fill } from "./i18n.js";
import { house, lamp, sky, stars, sampleArt } from "./art.js";
import { Music } from "./music.js";
import { DEMO, DEFAULT_SETTINGS, loadSettings, loadProducts, mediaUrl } from "./store.js";

const $ = (id) => document.getElementById(id);
const memory = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* private browsing */ } }
};
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const params = new URLSearchParams(location.search);
const music = new Music(() => drawSound());

let lang = LANGS.includes(memory.get("galaxy-language")) ? memory.get("galaxy-language") : "en";
let settings = { ...DEFAULT_SETTINGS };
try { settings = { ...settings, ...JSON.parse(memory.get(DEMO ? "none" : "galaxy-settings") || "{}") }; } catch { /* use defaults */ }
let preview = params.get("theme");
let themeId = "";
let products = null;
let failed = false;

const t = (key, vars) => (vars ? fill(TEXT[lang][key], vars) : TEXT[lang][key]);
const waLink = (message) => `https://wa.me/${settings.whatsapp}?text=${encodeURIComponent(message)}`;
const inLang = (p, field) => (lang !== "en" && p[`${field}_${lang}`]) || p[field];

/* ---------- Theme and street ---------- */
function setTheme(id) {
  if (id === themeId) return;
  themeId = id;
  const theme = THEMES[id];
  applyColors(document.documentElement, id);
  document.documentElement.classList.toggle("light-sky", Boolean(theme.dark));
  $("stars").innerHTML = theme.dark ? "" : stars();
  $("sky").innerHTML = sky(theme.sky);
  $("street").innerHTML = Array.from({ length: 9 }, (_, i) =>
    `<div class="house">${house(i)}<button class="lamp" type="button" aria-pressed="false">${lamp(theme.lamp)}</button></div>`).join("");
  if (music.playing) startTune();
  drawText();
}
const shownHouses = () => [...$("street").children].filter((h) => h.offsetParent);

function updateHint() {
  const all = shownHouses(), lit = all.filter((h) => h.classList.contains("lit")).length;
  const done = all.length > 0 && lit === all.length;
  $("hint").classList.toggle("done", done);
  $("hint").textContent = done ? THEMES[themeId].wish[lang] : lit ? t("lampCount", { n: lit, total: all.length }) : t("lampHint");
  return done;
}
$("street").addEventListener("click", (event) => {
  const button = event.target.closest(".lamp");
  if (!button) return;
  const lit = button.parentElement.classList.toggle("lit");
  button.setAttribute("aria-pressed", String(lit));
  if (updateHint() && lit) celebrate(THEMES[themeId].effect);
});
addEventListener("resize", () => themeId && updateHint());

/* ---------- Celebration: runs once for a few seconds when the whole street is lit ---------- */
let frame = 0;
function celebrate(kind) {
  if (calm.matches) return;
  cancelAnimationFrame(frame);
  const canvas = $("fx"), ctx = canvas.getContext("2d"), ratio = Math.min(devicePixelRatio, 2);
  const w = innerWidth, h = innerHeight, c = THEMES[themeId].colors;
  canvas.width = w * ratio; canvas.height = h * ratio; ctx.scale(ratio, ratio);
  const colors = [c.glow, c.wall1, c.wall2, "#ffffff"], bits = [], begin = performance.now(), length = kind === "fireworks" ? 4200 : 6000;
  let shot = 0, last = begin;
  const add = (o) => bits.push({ color: colors[bits.length % colors.length], age: 0, ...o });
  if (kind !== "fireworks") for (let i = 0; i < Math.min(80, w / 10); i++) add({ x: Math.random() * w, y: -Math.random() * h * 0.8, vx: Math.random() * 30 - 15, vy: 90 + Math.random() * 90, life: 9, r: 4 + Math.random() * 5, turn: Math.random() * 6 });
  const tick = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000); last = now;
    ctx.clearRect(0, 0, w, h);
    if (kind === "fireworks" && shot < 9 && now - begin > shot * 330) {
      const x = w * (0.12 + Math.random() * 0.76), y = h * (0.1 + Math.random() * 0.35), n = 42, speed = 130 + Math.random() * 110, color = colors[shot++ % 4];
      for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, s = speed * (i % 2 ? 1 : 0.6); add({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1.5, r: 2.6, color, g: 90 }); }
    }
    for (const b of bits) {
      b.age += dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.g) { b.vy += b.g * dt; b.vx *= 0.985; }
      const left = Math.min(1 - b.age / b.life, (begin + length - now) / 700);
      if (left <= 0) continue;
      ctx.globalAlpha = Math.min(1, left * 1.4); ctx.fillStyle = b.color; ctx.beginPath();
      if (b.g) ctx.arc(b.x, b.y, b.r, 0, 7); else ctx.ellipse(b.x + Math.sin(b.age * 2 + b.turn) * 14, b.y, b.r, b.r * 0.55, b.turn + b.age, 0, 7);
      ctx.fill();
    }
    if (now - begin < length) frame = requestAnimationFrame(tick); else ctx.clearRect(0, 0, w, h);
  };
  frame = requestAnimationFrame(tick);
}

/* ---------- Products ---------- */
function picture(p) {
  if (p.sample !== undefined && !p.image_path) { const d = document.createElement("div"); d.style.height = "100%"; d.innerHTML = sampleArt(p.sample); return d; }
  const img = new Image();
  img.alt = inLang(p, "name"); img.loading = "lazy"; img.decoding = "async"; img.width = 800; img.height = 1000;
  if (p.image_path) img.src = mediaUrl(p.image_path); else img.hidden = true;
  return img;
}
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };

function drawProducts() {
  const grid = $("grid"), notice = $("notice");
  grid.setAttribute("aria-busy", String(!products && !failed));
  if (!products && !failed) { grid.replaceChildren(...[0, 1, 2].map(() => { const li = el("li", "item wait"); li.append(el("div", "pic")); return li; })); return; }
  grid.replaceChildren(...(products || []).map((p) => {
    const li = el("li", "item"), open = el("button", "open"), pic = el("span", "pic"), link = el("a", "", t("ask"));
    open.type = "button"; open.setAttribute("aria-haspopup", "dialog"); pic.append(picture(p));
    open.append(pic, el("h3", "", inLang(p, "name"))); open.addEventListener("click", () => showDetail(p));
    link.href = waLink(t("messageItem", { name: inLang(p, "name") })); link.target = "_blank"; link.rel = "noopener";
    link.setAttribute("aria-label", `${t("ask")}: ${inLang(p, "name")}`);
    li.append(open); if (inLang(p, "description")) li.append(el("p", "", inLang(p, "description"))); li.append(link);
    return li;
  }));
  notice.hidden = !failed && products.length > 0;
  notice.querySelector("p").textContent = failed ? t("loadError") : t("empty");
  notice.querySelector("button").hidden = !failed;
  updateArrows();
}

/* The product row scrolls sideways by swipe, trackpad, keyboard or the arrow buttons. */
function updateArrows() {
  const row = $("grid"), room = row.scrollWidth - row.clientWidth;
  $("arrows").hidden = room < 8;
  // aria-disabled, not disabled, so keyboard focus is not lost at either end.
  $("prev").setAttribute("aria-disabled", String(row.scrollLeft < 8));
  $("next").setAttribute("aria-disabled", String(row.scrollLeft > room - 8));
}
function slide(direction) {
  const row = $("grid"), card = row.querySelector(".item");
  if (!card) return;
  const step = card.offsetWidth + parseFloat(getComputedStyle(row).columnGap);
  const fit = Math.max(1, Math.floor(row.clientWidth / step));
  row.scrollBy({ left: direction * step * fit, behavior: calm.matches ? "auto" : "smooth" });
}
$("prev").addEventListener("click", () => slide(-1));
$("next").addEventListener("click", () => slide(1));
$("grid").addEventListener("scroll", updateArrows, { passive: true });
new ResizeObserver(updateArrows).observe($("grid"));
function showDetail(p) {
  $("detailPic").replaceChildren(picture(p));
  $("detailPic").hidden = !p.image_path && p.sample === undefined;
  $("detailName").textContent = inLang(p, "name"); $("detailText").textContent = inLang(p, "description");
  $("detailAsk").href = waLink(t("messageItem", { name: inLang(p, "name") }));
  $("detail").showModal(); $("detail").scrollTop = 0;
}
$("detail").addEventListener("click", (e) => { if (!e.target.closest(".sheet") || e.target.closest(".x")) $("detail").close(); });

async function getProducts() {
  failed = false; products = null; drawProducts();
  try { products = await loadProducts(); } catch { failed = true; }
  drawProducts();
}
$("notice").querySelector("button").addEventListener("click", getProducts);

/* ---------- Text ---------- */
function drawSound() {
  const on = music.playing;
  $("sound").setAttribute("aria-pressed", String(on));
  $("soundText").textContent = t(on ? "soundOff" : "soundOn");
}
function drawText() {
  document.documentElement.lang = { en: "en", ms: "ms", zh: "zh-Hans" }[lang];
  document.querySelectorAll("[data-t]").forEach((n) => { n.textContent = t(n.dataset.t); });
  document.querySelectorAll("[data-t-label]").forEach((n) => n.setAttribute("aria-label", t(n.dataset.tLabel)));
  document.querySelectorAll("[data-lang]").forEach((n) => n.setAttribute("aria-pressed", String(n.dataset.lang === lang)));
  document.querySelectorAll(".lamp").forEach((n, i) => n.setAttribute("aria-label", t("lampLabel", { n: i + 1 })));
  document.querySelectorAll(".wa").forEach((n) => { n.href = waLink(t("message")); });
  $("greeting").textContent = THEMES[themeId].greeting[lang];
  $("number").textContent = `+${settings.whatsapp}`;
  drawSound(); updateHint(); drawProducts();
}
document.querySelector(".langs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-lang]"); if (!b) return;
  lang = b.dataset.lang; memory.set("galaxy-language", lang); drawText();
});
/* The owner's recording for this festival, else the one for all designs, else the built-in tune. */
function startTune() {
  const own = settings.music?.[themeId], path = own || settings.music_path;
  return music.start(THEMES[themeId].music, mediaUrl(path), path ? settings.music_options?.songs?.[own ? themeId : "all"] : undefined);
}

/* Music starts by itself when the owner wants that. Most browsers refuse sound until the
   visitor's first tap, click or key press, so a refused start is tried again at that moment.
   A visitor who stops the music is left in peace for the rest of the visit. */
const quiet = { get on() { try { return sessionStorage.getItem("galaxy-quiet") === "1"; } catch { return false; } }, set on(v) { try { sessionStorage.setItem("galaxy-quiet", v ? "1" : ""); } catch { /* private browsing */ } } };
const FIRST_TOUCH = ["touchend", "click", "keydown"];
let waiting = false;
function waitForTouch(on) {
  waiting = on;
  for (const type of FIRST_TOUCH) (on ? document.addEventListener : document.removeEventListener).call(document, type, onTouch, true);
}
const onTouch = (event) => { if (!event.target.closest?.("#sound")) autoStart(); };
async function autoStart() {
  if (music.playing || document.hidden) return;
  if (await startTune()) waitForTouch(false);
  drawSound();
}
function autoplay() {
  if (settings.music_options?.autoplay === false || quiet.on || music.playing) return;
  waitForTouch(true); autoStart();
}
$("sound").addEventListener("click", async () => {
  waitForTouch(false);
  if (music.playing) { music.stop(); quiet.on = true; } else { quiet.on = false; const started = startTune(); drawSound(); await started; }
  drawSound();
});
/* Quiet while the page is out of sight, then carries on from the same place. */
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { if (music.playing) music.pause(); }
  else if (music.playing) music.resume().catch(() => { music.stop(); drawSound(); });
  else if (waiting) autoStart();
});

/* ---------- Demo bar ---------- */
function demoBar() {
  const bar = el("div", "demo"), label = el("label", "", "Festival "), pick = el("select"), link = el("a", "", "Try the admin page");
  pick.id = "demo-theme"; label.htmlFor = pick.id;
  for (const [id, th] of [["", { name: { en: "Automatic" } }], ...Object.entries(THEMES)]) pick.append(new Option(th.name.en, id));
  pick.value = THEMES[preview] ? preview : "";
  pick.addEventListener("change", () => { preview = pick.value; setTheme(resolveTheme(settings, preview)); });
  link.href = DEMO && document.documentElement.hasAttribute("data-demo") ? "./admin.html" : "./admin.html?demo";
  bar.append(el("span", "", "Demo with sample products"), label, pick, link); document.body.append(bar); document.body.classList.add("has-demo");
}

/* ---------- Start ---------- */
if (document.documentElement.dataset.demoTheme && !preview) preview = document.documentElement.dataset.demoTheme;
setTheme(resolveTheme(settings, preview));
if (DEMO) demoBar();
getProducts();
loadSettings().then((fresh) => {
  settings = fresh; if (!DEMO) memory.set("galaxy-settings", JSON.stringify(fresh));
  setTheme(resolveTheme(settings, preview)); drawText();
}).catch(() => { /* keep the saved or default settings */ }).then(autoplay);
