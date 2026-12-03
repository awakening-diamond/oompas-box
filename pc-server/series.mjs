// Series channels: a show's episodes played in order, by the clock, with bumpers at the part breaks.
// Listed in lineups/series.json (live-updated from GitHub, like youtube.json). Every copy of the app
// works out the same schedule: the bumper at each break is "random" but comes from a fixed seed.
import crypto from 'node:crypto';

const EPOCH = Date.UTC(2026, 0, 1);
const h32 = s => crypto.createHash('sha1').update(String(s)).digest().readUInt32LE(0);
const VID = /^[\w-]{11}$/;

export const validSeries = j => Array.isArray(j?.channels) && j.channels.every(c =>
  /^[\w-]{2,20}$/.test(c.id) && c.dial >= 1 && c.dial <= 9999 && typeof c.name === 'string' &&
  Array.isArray(c.episodes) && c.episodes.length > 0 && c.episodes.every(e => VID.test(e.id) && e.dur > 0 && (!e.breaks || Array.isArray(e.breaks))));

// The schedule of one series channel. Cycle k plays every episode once, in order; cycles differ only in
// which bumpers play, so their lengths differ a little and are added up from EPOCH (cached).
export class SeriesClock {
  constructor(def) {
    this.def = def;
    this.bumpers = (def.bumpers?.videos || []).filter(b => VID.test(b.id) && b.dur > 0);
    this.starts = [EPOCH];   // starts[k] = when cycle k begins (ms)
  }

  // Episode i as aired in cycle k: its pieces in order ({ videoId, from, to } in seconds of that video).
  airing(k, i) {
    const e = this.def.episodes[i], B = this.bumpers;
    const cuts = B.length ? (e.breaks || []).map(b => +b.at).filter(a => a > 0 && a < e.dur).sort((a, b) => a - b) : [];
    const segs = [];
    let from = 0, last = -1;
    const bumper = j => {
      let n = h32(`${this.def.id}|${k}|${i}|${j}`) % B.length;
      if (n === last && B.length > 1) n = (n + 1) % B.length;   // not the same bumper twice in a row
      last = n;
      segs.push({ videoId: B[n].id, from: 0, to: B[n].dur, bumper: B[n] });
    };
    cuts.forEach((at, j) => {
      segs.push({ videoId: e.id, from, to: at, ep: true });
      bumper(j);
      from = at;
    });
    segs.push({ videoId: e.id, from, to: e.dur, ep: true });
    if (B.length) bumper(cuts.length);   // and one between episodes
    return { e, i, segs, ms: Math.round(segs.reduce((t, g) => t + (g.to - g.from), 0) * 1000) };
  }

  cycleMs(k) { let t = 0; for (let i = 0; i < this.def.episodes.length; i++) t += this.airing(k, i).ms; return t; }

  // The cycle containing t.
  cycleAt(t) {
    if (t < EPOCH) return 0;
    while (this.starts.at(-1) <= t) { const k = this.starts.length - 1; this.starts.push(this.starts[k] + this.cycleMs(k)); }
    let lo = 0, hi = this.starts.length - 2;   // starts[hi + 1] > t
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (this.starts[mid] <= t) lo = mid; else hi = mid - 1; }
    return lo;
  }

  // Airings overlapping [from, until), each with its start time.
  *airings(from, until) {
    let k = this.cycleAt(from), s = this.starts[k], guard = 0;
    while (s < until && guard++ < 1000) {
      for (let i = 0; i < this.def.episodes.length && s < until; i++) {
        const a = this.airing(k, i);
        if (s + a.ms > from) yield { ...a, k, startMs: s, endMs: s + a.ms };
        s += a.ms;
      }
      k++;
      this.cycleAt(s);   // keep starts[] filled
    }
  }

  // Guide listings: one per episode (its bumpers included). The grid shows the series' name (title); the
  // guide's top panel shows the episode (head) and its description (desc).
  programs(ch, from, until) {
    const out = [];
    for (const a of this.airings(from, until))
      out.push({ key: `${ch.id}@${a.startMs}`, title: this.def.name, head: epHead(a.e), sub: '', desc: a.e.desc || '', year: '',
                 startMs: a.startMs, endMs: a.endMs, videoId: a.e.id });
    return out;
  }

  // What to play at t: the video, where in it, and where this piece ends (an episode stops at its part break).
  playAt(t) {
    for (const a of this.airings(t, t + 1)) {
      let s = a.startMs;
      for (const g of a.segs) {
        const e = s + (g.to - g.from) * 1000;
        if (t < e) {
          const out = { videoId: g.videoId, start: g.from + (t - s) / 1000, from: g.from, endMs: Math.round(e), cutAt: g.to,
                        dur: g.ep ? a.e.dur : g.bumper.dur, title: g.ep ? a.e.title : 'Bumper', epTitle: a.e.title, bumper: !g.ep,
                        subs: g.ep && a.e.subs ? `/tv/subs/${a.e.subs}` : '' };
          return out;
        }
        s = e;
      }
    }
    return null;
  }
}

export const epHead = e => (e.season && e.episode ? `S${e.season} E${e.episode} · ${e.title}` : e.title);
