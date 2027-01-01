// Festive tunes played by the browser itself, so there is no recording to license.
// The melodies were written for this site, except "Jingle Bells" (1857, public domain).
// A tune is a list of [note, beats]; 0 is a rest. The owner can upload their own
// licensed recording on the admin page, and it then plays instead.
const TUNES = {
  cny: { bpm: 126, voice: "pluck", drum: [1, 0, 0.5, 0.5, 1, 0, 0.7, 0], bass: [43, 50, 40, 47, 43, 50, 38, 43],
    notes: [[79, 1], [76, .5], [79, .5], [81, 1], [79, 1], [76, .5], [74, .5], [76, .5], [79, .5], [74, 2], [71, 1], [74, .5], [76, .5], [79, 1], [76, 1], [74, .5], [71, .5], [69, .5], [71, .5], [67, 2], [74, .5], [76, .5], [79, 1], [83, 1], [81, 1], [79, .5], [81, .5], [79, .5], [76, .5], [74, 2], [71, .5], [74, .5], [69, .5], [71, .5], [74, 1], [76, 1], [79, .5], [76, .5], [74, .5], [71, .5], [67, 2]] },
  raya: { bpm: 104, voice: "accordion", drum: [1, 0, 0.6, 0.4, 0, 0.6, 0.8, 0.4], bass: [45, 45, 50, 45, 52, 52, 45, 45],
    notes: [[69, 1.5], [71, .5], [72, 1], [76, 1], [74, .5], [72, .5], [71, 1], [69, 2], [74, 1.5], [76, .5], [77, 1], [74, 1], [76, .5], [74, .5], [72, 1], [69, 2], [76, 1], [80, .5], [81, .5], [80, 1], [76, 1], [77, .5], [76, .5], [74, 1], [71, 2], [72, .5], [74, .5], [76, 1], [74, .5], [72, .5], [71, 1], [68, 1], [71, 1], [69, 2]] },
  raga: { bpm: 112, voice: "reed", drum: [1, 0.4, 0, 0.6, 0.9, 0, 0.5, 0.5], bass: [48, 48, 48, 48, 55, 55, 48, 48], drone: true,
    notes: [[72, 1], [73, .5], [76, .5], [77, 1], [79, 1], [80, .5], [79, .5], [77, .5], [76, .5], [77, 2], [79, .5], [80, .5], [83, 1], [84, 2], [83, .5], [80, .5], [79, .5], [77, .5], [79, 2], [84, 1], [83, .5], [80, .5], [79, 1], [77, 1], [76, .5], [77, .5], [79, .5], [77, .5], [76, 2], [77, .5], [76, .5], [73, 1], [76, .5], [73, .5], [71, 1], [72, 4]] },
  moon: { bpm: 72, voice: "pluck", bass: [45, 52, 41, 48, 45, 52, 43, 45],
    notes: [[76, 1.5], [79, .5], [81, 2], [79, 1], [76, .5], [74, .5], [76, 2], [72, 1], [74, .5], [76, .5], [79, 1], [76, 1], [74, 1], [72, .5], [69, .5], [72, 2], [81, 1.5], [84, .5], [81, 1], [79, 1], [76, 1], [79, .5], [76, .5], [74, 2], [72, .5], [74, .5], [76, 1], [74, .5], [72, .5], [67, 1], [69, 4]] },
  calm: { bpm: 66, voice: "pluck", bass: [48, 55, 45, 52, 41, 48, 43, 48],
    notes: [[76, 2], [79, 1], [84, 1], [83, 2], [79, 2], [76, 1], [77, 1], [79, 1], [72, 1], [74, 4], [69, 1], [72, 1], [77, 2], [76, 1], [72, 1], [74, 2], [71, 1], [74, 1], [72, 1], [67, 1], [72, 4]] },
  jingle: { bpm: 184, voice: "bell", bass: [43, 43, 43, 43, 48, 43, 45, 50, 43, 43, 43, 43, 48, 43, 50, 43], drum: [0.4, 0, 0.4, 0, 0.4, 0, 0.4, 0],
    notes: [[71, 1], [71, 1], [71, 2], [71, 1], [71, 1], [71, 2], [71, 1], [74, 1], [67, 1.5], [69, .5], [71, 4], [72, 1], [72, 1], [72, 1.5], [72, .5], [72, 1], [71, 1], [71, 1], [71, .5], [71, .5], [71, 1], [69, 1], [69, 1], [71, 1], [69, 2], [74, 2], [71, 1], [71, 1], [71, 2], [71, 1], [71, 1], [71, 2], [71, 1], [74, 1], [67, 1.5], [69, .5], [71, 4], [72, 1], [72, 1], [72, 1.5], [72, .5], [72, 1], [71, 1], [71, 1], [71, .5], [71, .5], [74, 1], [74, 1], [72, 1], [69, 1], [67, 4]] }
};
const hz = (m) => 440 * 2 ** ((m - 69) / 12);

function pluckBuffer(ctx, midi) {
  const n = Math.round(ctx.sampleRate / hz(midi)), len = Math.round(ctx.sampleRate * 1.6);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = i < n ? Math.random() * 2 - 1 : (d[i - n] + d[Math.max(0, i - n - 1)]) * 0.4985;
  for (let i = 0; i < 400; i++) d[len - 1 - i] *= i / 400;
  return buf;
}

/** Schedules one pass of a tune and returns its length in seconds. */
export function scheduleTune(ctx, out, id, start, cache = {}) {
  const tune = TUNES[id] || TUNES.calm, beat = 60 / tune.bpm;
  const env = (node, t, peak, dur, attack = 0.01) => {
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    node.connect(g).connect(out);
  };
  const osc = (type, f, t, dur, peak, attack) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = f; env(o, t, peak, dur, attack); o.start(t); o.stop(t + dur); };
  const pluck = (m, t, peak) => { const s = ctx.createBufferSource(); s.buffer = cache[m] ||= pluckBuffer(ctx, m); env(s, t, peak, 1.5, 0.002); s.start(t); };
  let t = start;
  for (const [m, b] of tune.notes) {
    const dur = b * beat;
    if (m && tune.voice === "pluck") pluck(m, t, 0.34);
    if (m && tune.voice === "bell") { osc("sine", hz(m + 12), t, 0.9, 0.15); osc("sine", hz(m + 12) * 2.76, t, 0.35, 0.05); }
    if (m && tune.voice === "accordion") { osc("triangle", hz(m), t, dur * 1.05, 0.2, 0.04); osc("sawtooth", hz(m) * 1.004, t, dur, 0.035, 0.04); }
    if (m && tune.voice === "reed") { osc("sawtooth", hz(m), t, dur * 1.05, 0.05, 0.03); osc("square", hz(m), t, dur, 0.025, 0.03); osc("sine", hz(m), t, dur, 0.09, 0.03); }
    t += dur;
  }
  const beats = Math.round((t - start) / beat);
  for (let i = 0; i < beats / 4; i++) {
    const m = tune.bass[i % tune.bass.length];
    pluck(m, start + i * 4 * beat, 0.3); pluck(m + 7, start + (i * 4 + 2) * beat, 0.18);
  }
  if (tune.drone) for (let i = 0; i < beats; i += 8) { osc("triangle", hz(48), start + i * beat, 8 * beat, 0.05, 0.4); osc("triangle", hz(55), start + i * beat, 8 * beat, 0.035, 0.4); }
  if (tune.drum) for (let i = 0; i < beats * 2; i++) {
    const v = tune.drum[i % 8]; if (!v) continue;
    const at = start + (i * beat) / 2, o = ctx.createOscillator();
    o.frequency.setValueAtTime(v > 0.8 ? 130 : 210, at); o.frequency.exponentialRampToValueAtTime(v > 0.8 ? 55 : 120, at + 0.12);
    env(o, at, 0.22 * v, 0.2, 0.002); o.start(at); o.stop(at + 0.22);
  }
  return t - start;
}

const wait = (ms) => new Promise((done) => setTimeout(done, ms));

export class Music {
  constructor(onEnd = () => {}) { this.playing = false; this.onEnd = onEnd; }
  /**
   * Plays a recording, or the built-in tune when there is none or it fails.
   * from and to are seconds in the recording; to = 0 means its end.
   * Resolves to false when the browser refuses sound before the visitor's first tap.
   */
  async start(id, fileUrl = "", { from = 0, to = 0, loop = true } = {}) {
    this.stop();
    const run = (this.run = {});
    this.playing = true;
    if (fileUrl) {
      const audio = (this.audio = new Audio(fileUrl)), whole = !from && !(to > from);
      audio.volume = 0.6; audio.loop = loop && whole;
      const finish = () => {
        if (this.run !== run) return;
        if (!loop) { this.stop(); this.onEnd(); return; }
        audio.currentTime = from; audio.play().catch(() => {});
      };
      if (from) audio.addEventListener("loadedmetadata", () => { if (from < audio.duration) audio.currentTime = from; }, { once: true });
      if (to > from) audio.addEventListener("timeupdate", () => { if (audio.currentTime >= to) finish(); });
      audio.addEventListener("ended", finish);
      try { await audio.play(); return true; } catch (err) {
        if (this.run !== run || err.name === "AbortError") return true; // stopped or paused while loading
        if (err.name === "NotAllowedError") { this.stop(); return false; }
        this.audio = null;
      }
    }
    const ctx = (this.ctx = new (window.AudioContext || window.webkitAudioContext)());
    await Promise.race([ctx.resume(), wait(1000)]);
    if (this.run !== run) return true;
    if (ctx.state !== "running") { this.stop(); return false; }
    const out = ctx.createGain(); out.gain.value = 1.1;
    const limiter = ctx.createDynamicsCompressor(); out.connect(limiter); limiter.connect(ctx.destination);
    const cache = {};
    const pass = (at) => { const len = scheduleTune(ctx, out, id, at, cache); this.timer = setTimeout(() => pass(at + len), (at + len - ctx.currentTime - 0.5) * 1000); };
    pass(ctx.currentTime + 0.08);
    return true;
  }
  pause() { this.audio?.pause(); this.ctx?.suspend(); }
  async resume() { await (this.audio ? this.audio.play() : this.ctx?.resume()); }
  stop() {
    this.playing = false; this.run = null; clearTimeout(this.timer);
    this.audio?.pause(); this.audio = null; this.ctx?.close(); this.ctx = null;
  }
}
