// One street, one sky, many festivals.
//
// Every festival changes the sky, the lamps on the shops, the colours, the
// greeting and the music. The moon is drawn as it really looks on the night:
// none for Chinese New Year and Deepavali, a thin crescent for Aidilfitri,
// a full moon for Mid-Autumn, Wesak and Thaipusam.
//
// dates:  first day of the festival, YYYY-MM-DD. Moon-based dates need adding
//         each year, here or on the admin page. `yearly` dates never move.
// before / after: how many days the theme shows around that date.
// video:  optional song, played in YouTube's own visible player when a visitor
//         presses the music button. Use only an upload from the artist or label.

export const THEMES = {
  everyday: {
    name: { en: "Everyday", ms: "Hari biasa", zh: "平日" },
    greeting: { en: "Welcome to Galaxy", ms: "Selamat datang ke Galaxy", zh: "欢迎来到 Galaxy" },
    wish: { en: "The whole street is lit. Come on in.", ms: "Seluruh jalan sudah terang. Jemput masuk.", zh: "整条街都亮了，欢迎光临。" },
    lamp: "bulb", sky: "spiral", effect: "drift", music: "calm",
    colors: { sky1: "#12324a", sky2: "#2f6d80", sky3: "#f5b78a", page: "#ecf4f5", ink: "#0f2836", accent: "#0f5c6e", glow: "#ffd58a", wall1: "#dfeceb", wall2: "#f2c3a0", wall3: "#8fb9bd", trim: "#1c4a5c" }
  },
  ponggal: {
    name: { en: "Ponggal", ms: "Ponggal", zh: "丰收节" },
    greeting: { en: "Happy Ponggal", ms: "Selamat Hari Ponggal", zh: "丰收节快乐" },
    wish: { en: "May your pot always overflow.", ms: "Semoga rezeki melimpah ruah.", zh: "愿您家家丰足，年年有余。" },
    yearly: ["01-15"], before: 3, after: 2,
    lamp: "pot", sky: "sun", effect: "drift", music: "raga", dark: true,
    colors: { sky1: "#ffc23d", sky2: "#ffd873", sky3: "#fff0c2", page: "#f0f7dd", ink: "#24380f", accent: "#2f6b1f", glow: "#ff8a1f", wall1: "#fff3cf", wall2: "#f29b4b", wall3: "#a9c96a", trim: "#3f6a22" }
  },
  thaipusam: {
    name: { en: "Thaipusam", ms: "Thaipusam", zh: "大宝森节" },
    greeting: { en: "Blessed Thaipusam", ms: "Selamat Hari Thaipusam", zh: "大宝森节吉祥" },
    wish: { en: "Wishing you strength and peace.", ms: "Semoga diberi kekuatan dan ketenangan.", zh: "愿您坚强，平安喜乐。" },
    dates: ["2027-01-22", "2028-02-13"], before: 3, after: 0,
    lamp: "vilakku", sky: "peacock", effect: "drift", music: "raga",
    colors: { sky1: "#0b2658", sky2: "#0d6f80", sky3: "#f2c65a", page: "#e8f4f3", ink: "#0b2447", accent: "#0b5f7a", glow: "#ffc94d", wall1: "#e2f0ea", wall2: "#f0bf52", wall3: "#4fa39c", trim: "#0e3f6b" }
  },
  cny: {
    name: { en: "Chinese New Year", ms: "Tahun Baru Cina", zh: "农历新年" },
    greeting: { en: "Happy Chinese New Year", ms: "Selamat Tahun Baru Cina", zh: "新年快乐，恭喜发财" },
    wish: { en: "Gong xi fa cai. May good fortune find your door.", ms: "Gong xi fa cai. Semoga tuah mengetuk pintu anda.", zh: "福到门前，万事如意，年年有余。" },
    dates: ["2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03", "2031-01-23"], before: 30, after: 14,
    lamp: "lantern", sky: "fireworks", effect: "fireworks", music: "cny",
    // From "Andy Lau - Topic", the channel YouTube builds from recordings the label supplies.
    video: { id: "8pifUrKaQQI", title: "恭喜发财 · 刘德华 Andy Lau" },
    colors: { sky1: "#6d0a1c", sky2: "#c0272b", sky3: "#f98f4e", page: "#ffe9e4", ink: "#43080f", accent: "#b3121f", glow: "#ffcf52", wall1: "#ffd9c4", wall2: "#e8553c", wall3: "#f3b13c", trim: "#7a0f1c" }
  },
  raya: {
    name: { en: "Hari Raya Aidilfitri", ms: "Hari Raya Aidilfitri", zh: "开斋节" },
    greeting: { en: "Selamat Hari Raya Aidilfitri", ms: "Selamat Hari Raya Aidilfitri", zh: "开斋节快乐" },
    wish: { en: "Maaf zahir dan batin. Safe travels home.", ms: "Maaf zahir dan batin. Selamat pulang ke kampung.", zh: "愿您阖家团圆，平安返乡。" },
    dates: ["2027-03-10", "2028-02-27"], before: 21, after: 14,
    lamp: "pelita", sky: "crescent", effect: "fireworks", music: "raya",
    colors: { sky1: "#05332c", sky2: "#0f6b55", sky3: "#c9dc93", page: "#e7f4e6", ink: "#08291f", accent: "#0a6148", glow: "#ffd35c", wall1: "#e9f3d8", wall2: "#58ab84", wall3: "#f0cd6d", trim: "#0a4a3a" }
  },
  haji: {
    name: { en: "Hari Raya Haji", ms: "Hari Raya Aidiladha", zh: "哈芝节" },
    greeting: { en: "Selamat Hari Raya Aidiladha", ms: "Selamat Hari Raya Aidiladha", zh: "哈芝节快乐" },
    wish: { en: "May every sacrifice return as a blessing.", ms: "Semoga setiap pengorbanan diberkati.", zh: "愿每一份付出，都化作祝福。" },
    dates: ["2027-05-17", "2028-05-05"], before: 10, after: 2,
    lamp: "fanous", sky: "gibbous", effect: "drift", music: "raya",
    colors: { sky1: "#102f4a", sky2: "#2a7280", sky3: "#f0cb8d", page: "#e8f2f0", ink: "#0f2b3c", accent: "#16616d", glow: "#ffd98a", wall1: "#f6ead2", wall2: "#d9a45f", wall3: "#7db3ae", trim: "#174b5c" }
  },
  wesak: {
    name: { en: "Wesak", ms: "Hari Wesak", zh: "卫塞节" },
    greeting: { en: "Happy Wesak Day", ms: "Selamat Hari Wesak", zh: "卫塞节吉祥" },
    wish: { en: "May all beings be well and at peace.", ms: "Semoga semua sejahtera dan damai.", zh: "愿众生安乐，世界祥和。" },
    dates: ["2027-05-20", "2028-05-09"], before: 5, after: 1,
    lamp: "lotus", sky: "fullmoon", effect: "drift", music: "calm",
    colors: { sky1: "#33285f", sky2: "#7c62a8", sky3: "#f9ccd8", page: "#f3eef9", ink: "#2a1f4d", accent: "#5a3c92", glow: "#ffdfa0", wall1: "#f7e6ee", wall2: "#e59ab4", wall3: "#a796cf", trim: "#46357a" }
  },
  merdeka: {
    name: { en: "Merdeka and Malaysia Day", ms: "Merdeka dan Hari Malaysia", zh: "国庆日与马来西亚日" },
    greeting: { en: "Happy birthday, Malaysia", ms: "Selamat ulang tahun, Malaysia", zh: "马来西亚，生日快乐" },
    wish: { en: "One street, all of us. Merdeka!", ms: "Satu jalan, kita semua. Merdeka!", zh: "同一条街，同一个家。Merdeka！" },
    yearly: ["08-31", "09-16"], before: 9, after: 1,
    lamp: "hibiscus", sky: "sunburst", effect: "fireworks", music: "raya",
    colors: { sky1: "#0a2566", sky2: "#2c5cb0", sky3: "#ffe391", page: "#ebf1fb", ink: "#0b1f4d", accent: "#b3152b", glow: "#ffdb4d", wall1: "#ffffff", wall2: "#d8384a", wall3: "#6f9be0", trim: "#12337c" }
  },
  midautumn: {
    name: { en: "Mid-Autumn Festival", ms: "Pesta Kuih Bulan", zh: "中秋节" },
    greeting: { en: "Happy Mid-\u2060Autumn Festival", ms: "Selamat Pesta Kuih Bulan", zh: "中秋节快乐" },
    wish: { en: "Wherever you are, we share the same moon.", ms: "Walau di mana, kita memandang bulan yang sama.", zh: "但愿人长久，千里共婵娟。" },
    dates: ["2027-09-15", "2028-10-03", "2029-09-22", "2030-09-12", "2031-10-01"], before: 21, after: 1,
    lamp: "paper", sky: "harvest", effect: "drift", music: "moon",
    colors: { sky1: "#0c1b47", sky2: "#304f96", sky3: "#efb277", page: "#e9eef8", ink: "#101f47", accent: "#2a4690", glow: "#ffd27a", wall1: "#dfe5f3", wall2: "#e79a5b", wall3: "#7f97cc", trim: "#1d3170" }
  },
  deepavali: {
    name: { en: "Deepavali", ms: "Deepavali", zh: "屠妖节" },
    greeting: { en: "Happy Deepavali", ms: "Selamat Hari Deepavali", zh: "屠妖节快乐" },
    wish: { en: "May light win, in your home and in your year.", ms: "Semoga cahaya menerangi rumah dan hidup anda.", zh: "愿光明常驻您家。" },
    dates: ["2027-10-28", "2028-10-17"], before: 21, after: 3,
    lamp: "diya", sky: "kolam", effect: "fireworks", music: "raga",
    colors: { sky1: "#2a0a48", sky2: "#8a1d74", sky3: "#f58a35", page: "#fbeaf4", ink: "#330c42", accent: "#8a1a72", glow: "#ffb52e", wall1: "#ffdcb8", wall2: "#ee6a3b", wall3: "#c04a9c", trim: "#551463" }
  },
  christmas: {
    name: { en: "Christmas", ms: "Krismas", zh: "圣诞节" },
    greeting: { en: "Merry Christmas", ms: "Selamat Hari Krismas", zh: "圣诞快乐" },
    wish: { en: "Peace, good food and everyone home.", ms: "Semoga damai dan gembira bersama keluarga.", zh: "愿您与家人平安喜乐。" },
    yearly: ["12-25"], before: 24, after: 1,
    lamp: "star", sky: "northstar", effect: "drift", music: "jingle",
    colors: { sky1: "#08262b", sky2: "#1c5b50", sky3: "#d8e2c4", page: "#eaf4ef", ink: "#0b2a27", accent: "#a01f2c", glow: "#ffe08a", wall1: "#e9f0e2", wall2: "#c8434a", wall3: "#6fa58d", trim: "#134239" }
  }
};

const DAY = 86400000;
const toDay = (iso) => Date.parse(iso + "T00:00:00Z") / DAY;

/** Today's date in Malaysia, whatever the visitor's own clock zone. */
export function malaysiaToday(now = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kuala_Lumpur", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** All start dates near `today`. A date saved on the admin page replaces the built-in one for that year. */
export function festivalDates(id, today, saved = {}) {
  const theme = THEMES[id];
  const year = Number(today.slice(0, 4));
  if (theme.yearly) return [year - 1, year, year + 1].flatMap((y) => theme.yearly.map((d) => `${y}-${d}`));
  const own = (saved[id] || []).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));
  const ownYears = new Set(own.map((d) => d.slice(0, 4)));
  return [...(theme.dates || []).filter((d) => !ownYears.has(d.slice(0, 4))), ...own].sort();
}

/** The theme for a date. When two festivals overlap, the one closest in time wins. */
export function themeForDate(today, saved = {}) {
  let best = { id: "everyday", gap: Infinity };
  for (const [id, theme] of Object.entries(THEMES)) {
    if (id === "everyday") continue;
    for (const date of festivalDates(id, today, saved)) {
      const diff = toDay(today) - toDay(date);
      if (diff < -theme.before || diff > theme.after) continue;
      if (Math.abs(diff) < best.gap) best = { id, gap: Math.abs(diff) };
    }
  }
  return best.id;
}

/** First upcoming (or current) date, or null when none is known yet. */
export function nextDate(id, today, saved = {}) {
  return festivalDates(id, today, saved).find((d) => d >= today) || null;
}

export function resolveTheme(settings = {}, override = null, now = new Date()) {
  if (override && THEMES[override]) return override;
  if (settings.theme && THEMES[settings.theme]) return settings.theme;
  return themeForDate(malaysiaToday(now), settings.festival_dates || {});
}

export function applyColors(el, id) {
  for (const [key, value] of Object.entries(THEMES[id].colors)) el.style.setProperty(`--${key}`, value);
  el.style.setProperty("--onsky", THEMES[id].dark ? THEMES[id].colors.ink : "#ffffff");
}
