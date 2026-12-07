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
// which bumpers play, so their lengths can differ a little and are added up from the start (cached).
// Bumpers fill a fixed slot (bumpers.slot seconds) when one is set: a shorter one plays again, a longer one is cut.
// "start": { "at": ISO time, "episode": video id } restarts the schedule there, from that episode; before that
// time the old schedule runs as it was (cut off at the restart). With "bumpersFrom" (an ISO time before "at"), bumpers
// play back to back from then until the restart: a bumper block leading into a premiere.
export class SeriesClock {
  constructor(def) {
    this.def = def;
    this.slot = +def.bumpers?.slot > 0 ? +def.bumpers.slot : 0;
    this.bumpers = (def.bumpers?.videos || []).filter(b => VID.test(b.id) && (this.slot || b.dur > 0));
    const at = Date.parse(def.start?.at), off = def.episodes.findIndex(e => e.id === def.start?.episode);
    this.base = EPOCH; this.off = 0;
    if (at > EPOCH && off >= 0) {
      const { start, ...rest } = def;   // the old schedule, as it was (bumpers at their own length)
      this.before = new SeriesClock({ ...rest, bumpers: rest.bumpers && { ...rest.bumpers, slot: 0 } });
      this.base = at; this.off = off;
      const lead = Date.parse(def.start.bumpersFrom);
      if (lead < at && lead > EPOCH && this.bumpers.length) this.leadFrom = lead;
    }
    this.starts = [this.base];   // starts[k] = when cycle k begins (ms)
  }

  // Episode i as aired in cycle k: its pieces in order ({ videoId, from, to } in seconds of that video).
  airing(k, slot) {
    const n = this.def.episodes.length, i = (this.off + slot) % n, e = this.def.episodes[i], B = this.bumpers;
    const cuts = B.length ? (e.breaks || []).map(b => +b.at).filter(a => a > 0 && a < e.dur).sort((a, b) => a - b) : [];
    const segs = [];
    let from = 0, last = -1;
    const bumper = j => {
      let n = h32(`${this.def.id}|${k}|${i}|${j}`) % B.length;
      if (n === last && B.length > 1) n = (n + 1) % B.length;   // not the same bumper twice in a row
      last = n;
      segs.push({ videoId: B[n].id, from: 0, to: this.slot || B[n].dur, bumper: B[n] });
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

  // The bumper block before a restart: bumpers back to back (the last one cut off at the restart).
  leadBlock() {
    if (this._lead) return this._lead;
    const B = this.bumpers, next = this.def.episodes[this.off], segs = [];
    // Every bumper once (in a shuffled order that's the same on every computer) before any plays again.
    const order = B.map((b, n) => n).sort((x, y) => h32(`${this.def.id}|lead|${this.leadFrom}|${B[x].id}`) - h32(`${this.def.id}|lead|${this.leadFrom}|${B[y].id}`));
    let t = this.leadFrom, j = 0;
    while (t < this.base) {
      const b = B[order[j++ % order.length]], len = this.slot || b.dur;
      segs.push({ videoId: b.id, from: 0, to: len, bumper: b });
      t += len * 1000;
    }
    const e = { id: B[0].id, title: 'Bumper block', dur: 0, desc: `Bumpers until the premiere of ${epHead(next)}.` };
    return (this._lead = { e, head: 'Bumper block', i: -1, k: -1, segs, ms: this.base - this.leadFrom, startMs: this.leadFrom, endMs: this.base });
  }

  cycleMs(k) { let t = 0; for (let i = 0; i < this.def.episodes.length; i++) t += this.airing(k, i).ms; return t; }

  // The cycle containing t.
  cycleAt(t) {
    if (t < this.base) return 0;
    while (this.starts.at(-1) <= t) { const k = this.starts.length - 1; this.starts.push(this.starts[k] + this.cycleMs(k)); }
    let lo = 0, hi = this.starts.length - 2;   // starts[hi + 1] > t
    while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (this.starts[mid] <= t) lo = mid; else hi = mid - 1; }
    return lo;
  }

  // Airings overlapping [from, until), each with its start time.
  *airings(from, until) {
    if (this.before && from < this.base) {
      const cut = this.leadFrom || this.base;
      if (from < cut) for (const a of this.before.airings(from, Math.min(until, cut)))
        yield a.endMs > cut ? { ...a, endMs: cut } : a;
      if (this.leadFrom && until > this.leadFrom) yield this.leadBlock();
      if (until <= this.base) return;
      from = this.base;
    }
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

  // Guide listings: one per episode (its bumpers included). The grid shows the show's name (title: "show" on the
  // episode or the channel, else the channel's name); the
  // guide's top panel shows the episode (head) and its description (desc).
  programs(ch, from, until) {
    const out = [];
    for (const a of this.airings(from, until))
      out.push({ key: `${ch.id}@${a.startMs}`, title: a.e.show || this.def.show || this.def.name, head: a.head || epHead(a.e), sub: '', desc: a.e.desc || '', year: '',
                 startMs: a.startMs, endMs: a.endMs, videoId: a.e.id });
    return out;
  }

  // What to play at t: the video, where in it, and where this piece ends (an episode stops at its part break).
  playAt(t) {
    for (const a of this.airings(t, t + 1)) {
      let s = a.startMs;
      for (const g of a.segs) {
        const e = Math.min(s + (g.to - g.from) * 1000, a.endMs);   // a piece cut off by a restart ends there
        if (t < e) {
          const out = { videoId: g.videoId, start: g.from + (t - s) / 1000, from: g.from, endMs: Math.round(e), cutAt: g.from + (e - s) / 1000,
                        dur: g.ep ? a.e.dur : g.bumper.dur || 0, title: g.ep ? a.e.title : 'Bumper', epTitle: a.e.title, bumper: !g.ep,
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
