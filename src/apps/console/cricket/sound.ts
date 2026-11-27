// The original's sounds on the page (phase 6 part G3): a small Web Audio player for the recordings in
// art/sound/ (effects and music by the original's Z80 ids). One mute switch, kept in the browser
// (`cc-sound-muted`). Browsers only allow sound after the user has pressed a key or touched the page, so
// the player starts on the first such press; until then requests are ignored (music asked for earlier
// starts then). Each file is fetched and decoded the first time it's needed.
import { useSyncExternalStore } from "react";
import { FX, MUSIC } from "./art/sound";

const KEY = "cc-sound-muted";
let muted = readMuted();
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const buffers = new Map<string, Promise<AudioBuffer | null>>();
const listeners = new Set<() => void>();

function readMuted(): boolean {
  try { return typeof localStorage !== "undefined" && localStorage.getItem(KEY) === "1"; } catch { return false; }
}

/** the player's context, made (or resumed) on a user's press; null before one, or without Web Audio */
function audio(): AudioContext | null {
  if (ctx) return ctx;
  if (typeof window === "undefined" || !unlocked) return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  try {
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    master.connect(ctx.destination);
  } catch { ctx = null; }
  return ctx;
}

let unlocked = false;
function unlock() {
  if (unlocked) return;
  unlocked = true;
  const c = audio();
  if (c && c.state === "suspended") c.resume().catch(() => {});
  if (wantMusic !== null) { const t = wantMusic; wantMusic = null; music(t); }
}
if (typeof window !== "undefined") {
  for (const ev of ["pointerdown", "keydown", "touchstart"]) window.addEventListener(ev, unlock, { capture: true, passive: true });
}

function load(src: string): Promise<AudioBuffer | null> {
  let p = buffers.get(src);
  if (!p) {
    const c = audio();
    if (!c) return Promise.resolve(null);
    p = fetch(src).then((r) => r.arrayBuffer()).then((b) => c.decodeAudioData(b)).catch(() => null);
    buffers.set(src, p);
  }
  return p;
}

// ---------------------------------------------------------------- effects

const playing = new Map<number, AudioBufferSourceNode>();
/** an effect by the original's id. The same effect playing again restarts it (as the driver's channel
 *  would); different effects overlap. */
export function fx(id: number): void {
  const s = FX[id];
  const c = audio();
  if (!s || !c || muted) return;
  load(s.src).then((buf) => {
    if (!buf || !master) return;
    playing.get(id)?.stop();
    const src = c.createBufferSource();
    src.buffer = buf;
    src.loop = !!s.loop;
    src.connect(master);
    src.onended = () => { if (playing.get(id) === src) playing.delete(id); };
    playing.set(id, src);
    src.start();
  });
}
/** stop an effect (the crowd loop, 4) */
export function stopFx(id: number): void {
  playing.get(id)?.stop();
  playing.delete(id);
}

// ---------------------------------------------------------------- music

let wantMusic: number | null = null;
let current: { track: number; gain: GainNode; timer: number | null; sources: AudioBufferSourceNode[] } | null = null;
const FADE = 2;

/** play a track (the same one already playing goes on). The title track (20) repeats: 2 s before its end a
 *  new copy starts and the two are crossfaded (the recording has no exact loop point). The venues' tracks
 *  play once, as the original's between overs. */
export function music(track: number): void {
  if (current?.track === track) return;
  stopMusic();
  const s = MUSIC[track];
  const c = audio();
  if (!s) return;
  if (!c) { wantMusic = track; return; }
  const gain = c.createGain();
  gain.connect(master!);
  const cur = (current = { track, gain, timer: null as number | null, sources: [] as AudioBufferSourceNode[] });
  load(s.src).then((buf) => {
    if (!buf || current !== cur) return;
    const play = (at: number, fadeIn: boolean) => {
      const g = c.createGain();
      g.connect(gain);
      const src = c.createBufferSource();
      src.buffer = buf;
      src.connect(g);
      if (fadeIn) { g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + FADE); }
      src.start(at);
      cur.sources.push(src);
      if (track === 20) {
        const end = at + buf.duration;
        g.gain.setValueAtTime(1, end - FADE);
        g.gain.linearRampToValueAtTime(0, end);
        cur.timer = window.setTimeout(() => { if (current === cur) { cur.sources = cur.sources.slice(-1); play(end - FADE, true); } }, Math.max(0, (end - FADE - c.currentTime - 1) * 1000));
      }
    };
    play(c.currentTime + 0.05, false);
  });
}

/** stop the music, with a short fade */
export function stopMusic(): void {
  wantMusic = null;
  const cur = current;
  current = null;
  if (!cur || !ctx) return;
  if (cur.timer !== null) clearTimeout(cur.timer);
  const t = ctx.currentTime;
  cur.gain.gain.setValueAtTime(cur.gain.gain.value, t);
  cur.gain.gain.linearRampToValueAtTime(0, t + 0.3);
  for (const s of cur.sources) { try { s.stop(t + 0.35); } catch { /* already stopped */ } }
}

/** the venue's track (the original's venue table: struct $2C122[venue] + 2) */
const VENUE_TRACK = [23, 26, 26, 27, 27, 27, 25, 25, 25, 20, 25, 27, 20];
export const venueTrack = (venue: number) => VENUE_TRACK[venue] ?? 20;

// ---------------------------------------------------------------- the mute switch

export function setMuted(on: boolean): void {
  muted = on;
  try { localStorage.setItem(KEY, on ? "1" : "0"); } catch { /* private mode */ }
  if (master && ctx) master.gain.setTargetAtTime(on ? 0 : 1, ctx.currentTime, 0.02);
  if (on) for (const id of [...playing.keys()]) if (!FX[id]?.loop) stopFx(id);
  listeners.forEach((f) => f());
}
export function useMuted(): boolean {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => muted, () => false);
}
