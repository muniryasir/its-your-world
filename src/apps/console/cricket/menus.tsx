// The original's menu screens (phase 6 part F2): the green "LARA 96" background, the stone title plaque,
// the tile font with red ball bullets and the pointing hand, the scorecard's small font and red header
// bars, the in-game menu's box. Art cut from the emulator's video memory by
// analysis/tools/p6/menu_art.py (console/cricket branch only). Each screen is a 320×224 canvas scaled
// like the game screen, with transparent buttons over its items for the mouse, touch and screen readers;
// the keyboard moves the hand (arrows), changes a setting (left / right) and picks (Z, Enter or Space).
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import menuBg from "./art/menu-bg.png";
import plaque1 from "./art/menu-plaque1.png";
import plaque2 from "./art/menu-plaque2.png";
import menuFont from "./art/menu-font.png";
import titleFont from "./art/title-font.png";
import smallFont from "./art/small-font.png";
import barBat from "./art/card-bar-bat.png";
import barBowl from "./art/card-bar-bowl.png";
import ballImg from "./art/menu-ball.png";
import handImg from "./art/menu-hand.png";
import arrowImg from "./art/menu-arrow.png";
import boxImg from "./art/menu-box.png";
import { HUD_FONT, PANEL_CHARS } from "./art/atlas";
import { fx } from "./sound";

// the original's menu sounds (effect ids): the hand moves, pick, back
const MOVE = 0x13, PICK = 0x15, BACK = 0x16;

export const W = 320, H = 224;

export interface MenuArt {
  bg: HTMLImageElement; plaque1: HTMLImageElement; plaque2: HTMLImageElement; font: HTMLImageElement; title: HTMLImageElement;
  small: HTMLImageElement; barBat: HTMLImageElement; barBowl: HTMLImageElement; ball: HTMLImageElement; hand: HTMLImageElement;
  arrow: HTMLImageElement; box: HTMLImageElement;
}

let art: MenuArt | null = null;
let pending: Promise<MenuArt> | null = null;
function loadMenuArt(): Promise<MenuArt> {
  if (!pending) {
    const load = (src: string) => new Promise<HTMLImageElement>((ok, fail) => { const im = new Image(); im.onload = () => ok(im); im.onerror = fail; im.src = src; });
    pending = Promise.all([menuBg, plaque1, plaque2, menuFont, titleFont, smallFont, barBat, barBowl, ballImg, handImg, arrowImg, boxImg].map(load))
      .then(([bg, p1, p2, font, title, small, bb, bw, ball, hand, arrow, box]) => (art = { bg, plaque1: p1, plaque2: p2, font, title, small, barBat: bb, barBowl: bw, ball, hand, arrow, box }));
  }
  return pending;
}
/** the menu art, once loaded (the component re-renders then) */
export function useMenuArt(): MenuArt | null {
  const [a, setA] = useState<MenuArt | null>(art);
  useEffect(() => {
    if (a || typeof Image === "undefined") return;
    let live = true;
    loadMenuArt().then((x) => { if (live) setA(x); }).catch(() => { /* drawn without the art */ });
    return () => { live = false; };
  }, [a]);
  return a;
}

// ---------------------------------------------------------------- text and pieces

/** the 8×16 tile font (as the settings and message screens draw it), capitals; white or yellow */
export function menuText(ctx: CanvasRenderingContext2D, a: MenuArt, s: string, x: number, y: number, yellow = false): void {
  for (const c of s.toUpperCase()) {
    const k = PANEL_CHARS.indexOf(c);
    if (k > 0) ctx.drawImage(a.font, k * 8, yellow ? 16 : 0, 8, 16, x, y, 8, 16);
    x += 8;
  }
}

const SMALL_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789./'";
/** the scorecards' 8×7 font, capitals; white or yellow ('-' drawn as the font would) */
export function smallText(ctx: CanvasRenderingContext2D, a: MenuArt, s: string, x: number, y: number, yellow = false): void {
  for (const c of s.toUpperCase()) {
    const k = SMALL_CHARS.indexOf(c);
    if (k >= 0) ctx.drawImage(a.small, k * 8, yellow ? 7 : 0, 8, 7, x, y, 8, 7);
    else if (c === "-") { ctx.fillStyle = yellow ? "#dbdb00" : "#dbdbdb"; ctx.fillRect(x + 2, y + 3, 4, 1); }
    x += 8;
  }
}
/** right-aligned (the last character ends at x) */
export const smallRight = (ctx: CanvasRenderingContext2D, a: MenuArt, s: string, x: number, y: number, yellow = false) => smallText(ctx, a, s, x - 8 * s.length, y, yellow);

/** the proportional font in white (the plaque titles) */
export function titleText(ctx: CanvasRenderingContext2D, a: MenuArt, s: string, x: number, y: number): void {
  for (const c of s) {
    const g = HUD_FONT[c] ?? HUD_FONT[" "];
    if (g[1]) ctx.drawImage(a.title, g[0], 0, g[1], 16, x, y, g[1], 16);
    x += g[2];
  }
}
export function titleWidth(s: string): number {
  let w = 0;
  for (const c of s) w += (HUD_FONT[c] ?? HUD_FONT[" "])[2];
  return w;
}

/** the stone plaque with one or two title lines, sized to the text as the original's is */
export function plaque(ctx: CanvasRenderingContext2D, a: MenuArt, lines: string[], wide = false): void {
  const img = lines.length > 1 ? a.plaque2 : a.plaque1;
  const want = wide ? img.width : Math.max(120, Math.min(312, Math.max(...lines.map(titleWidth)) + 46));
  const END = 24, mid = img.width - END;
  // the left part (repeated if the plaque must be wider than the capture), then the slanted end
  for (let x = 0; x < want - END; x += mid) ctx.drawImage(img, 0, 0, Math.min(mid, want - END - x), img.height, x, 8, Math.min(mid, want - END - x), img.height);
  ctx.drawImage(img, mid, 0, END, img.height, want - END, 8, END, img.height);
  lines.forEach((s, i) => titleText(ctx, a, s, 16, 14 + 19 * i));
}

export const ball = (ctx: CanvasRenderingContext2D, a: MenuArt, x: number, y: number) => ctx.drawImage(a.ball, x, y);
export const hand = (ctx: CanvasRenderingContext2D, a: MenuArt, x: number, y: number) => ctx.drawImage(a.hand, x - 8, y - 8);
export const arrow = (ctx: CanvasRenderingContext2D, a: MenuArt, x: number, y: number) => ctx.drawImage(a.arrow, x, y);

/** the screens' background (falls back to a gradient until the art is in) */
export function background(ctx: CanvasRenderingContext2D, a: MenuArt | null): void {
  if (a) { ctx.drawImage(a.bg, 0, 0); return; }
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#00ff00"); g.addColorStop(1, "#002400");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}

let checker: CanvasPattern | null = null;
/** the in-game menu's box: its border (9-sliced from the capture; the bottom is the top mirrored) and the
 *  black checker that darkens the game inside */
export function menuBox(ctx: CanvasRenderingContext2D, a: MenuArt, x: number, y: number, w: number, h: number): void {
  if (!checker) {
    const c = document.createElement("canvas"); c.width = 2; c.height = 2;
    const cx = c.getContext("2d")!; cx.fillStyle = "#000"; cx.fillRect(1, 0, 1, 1); cx.fillRect(0, 1, 1, 1);
    checker = ctx.createPattern(c, "repeat");
  }
  const C = 16, b = a.box;
  ctx.save();
  ctx.fillStyle = checker!;
  ctx.fillRect(x + 6, y + 6, w - 12, h - 12);
  const part = (sx: number, sy: number, sw: number, sh: number, dx: number, dy: number, dw: number, dh: number, flip = false) => {
    if (!flip) { ctx.drawImage(b, sx, sy, sw, sh, dx, dy, dw, dh); return; }
    ctx.save(); ctx.translate(0, dy * 2 + dh); ctx.scale(1, -1); ctx.drawImage(b, sx, sy, sw, sh, dx, dy, dw, dh); ctx.restore();
  };
  for (const flip of [false, true]) {
    const ty = flip ? y + h - C : y;
    part(0, 0, C, C, x, ty, C, C, flip);
    part(b.width - C, 0, C, C, x + w - C, ty, C, C, flip);
    for (let xx = x + C; xx < x + w - C; xx += 8) { const ww = Math.min(8, x + w - C - xx); part(C + 64, 0, ww, C, xx, ty, ww, C, flip); }
  }
  for (let yy = y + C; yy < y + h - C; yy += 8) {
    const hh = Math.min(8, y + h - C - yy);
    part(0, C + 16, 8, hh, x, yy, 8, hh); part(b.width - 8, C + 16, 8, hh, x + w - 8, yy, 8, hh);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- a screen with items

export interface MenuItem {
  /** the button's accessible name */
  label: string;
  /** the clickable area on the 320×224 screen */
  x: number; y: number; w: number; h: number;
  /** where the hand points (the item's ball) */
  at: [number, number];
  act?: () => void;
  /** left / right change a setting; a click or Z moves it on */
  change?: (dir: 1 | -1) => void;
  col?: number;
}

/** a 320×224 screen drawn by `draw` with the hand at the chosen item. `full`: covers the game screen
 *  (otherwise transparent, over the game). `back`: Escape / X */
export function MenuScreen({ draw, items, start = 0, back, full = true, label, className, children, keys = true }: {
  draw: (ctx: CanvasRenderingContext2D, a: MenuArt | null) => void; items: MenuItem[]; start?: number; back?: () => void; full?: boolean;
  label: string; className?: string; children?: ReactNode; keys?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  const a = useMenuArt();
  const [cur, setCur] = useState(Math.min(start, Math.max(0, items.length - 1)));
  const c = Math.min(cur, items.length - 1);
  const live = useRef({ items, c, back });
  live.current = { items, c, back };
  useEffect(() => {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);
    draw(ctx, a);
    const it = items[c];
    if (a && it) hand(ctx, a, it.at[0], it.at[1]);
  });
  useEffect(() => {
    if (!keys) return;
    const down = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest?.("input, select, textarea")) return;
      const { items: its, c: k, back: bk } = live.current;
      const it = its[k];
      const move = (dy: number) => {
        // the next item in the same column, up or down
        const col = it?.col ?? 0;
        const same = its.map((x, i) => [x, i] as const).filter(([x]) => (x.col ?? 0) === col);
        const p = same.findIndex(([, i]) => i === k);
        if (same.length > 1) { setCur(same[(p + dy + same.length) % same.length][1]); fx(MOVE); }
      };
      const side = (dx: 1 | -1) => {
        if (it?.change) { it.change(dx); fx(PICK); return; }
        const col = (it?.col ?? 0) + dx;
        const row = its.filter((x) => (x.col ?? 0) === (it?.col ?? 0)).indexOf(it);
        const other = its.filter((x) => (x.col ?? 0) === col);
        if (other.length) { setCur(its.indexOf(other[Math.min(row, other.length - 1)])); fx(MOVE); }
      };
      let used = true;
      switch (e.code) {
        case "ArrowUp": move(-1); break;
        case "ArrowDown": move(1); break;
        case "ArrowLeft": side(-1); break;
        case "ArrowRight": side(1); break;
        case "Enter": case "Space": case "KeyZ": fx(PICK); if (it?.act) it.act(); else it?.change?.(1); break;
        case "Escape": case "KeyX": if (bk) { fx(BACK); bk(); } else used = false; break;
        default: used = false;
      }
      if (used) { e.preventDefault(); e.stopImmediatePropagation(); }
    };
    window.addEventListener("keydown", down, true);
    return () => window.removeEventListener("keydown", down, true);
  }, [keys]);
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;
  return (
    <div className={`cc-mn${full ? " cc-mn--full" : ""}${className ? " " + className : ""}`} role="dialog" aria-label={label}>
      <canvas ref={ref} width={W} height={H} />
      {items.map((it, i) => (
        <button key={i} type="button" className="cc-mn-hit" aria-label={it.label}
          style={{ left: pct(it.x, W), top: pct(it.y, H), width: pct(it.w, W), height: pct(it.h, H) }}
          onMouseEnter={() => setCur(i)} onFocus={() => setCur(i)}
          onClick={() => { setCur(i); fx(PICK); if (it.act) it.act(); else it.change?.(1); }} />
      ))}
      {children}
    </div>
  );
}

/** rows of a settings screen: ball, white label, yellow value (the original's "Current Match Settings") */
export interface SettingRow { label: string; value?: string; act?: () => void; change?: (dir: 1 | -1) => void; dim?: boolean }
export function settingsItems(rows: SettingRow[], lx = 80, y0 = 72): MenuItem[] {
  return rows.map((r, i) => ({
    label: r.value !== undefined ? `${r.label}: ${r.value}` : r.label,
    x: lx - 24, y: y0 + 16 * i, w: W - (lx - 24) - 8, h: 16, at: [lx - 20, y0 + 16 * i] as [number, number],
    act: r.act, change: r.change,
  }));
}
export function drawSettings(ctx: CanvasRenderingContext2D, a: MenuArt, rows: SettingRow[], lx = 80, vx = 160, y0 = 72): void {
  rows.forEach((r, i) => {
    const y = y0 + 16 * i;
    ball(ctx, a, lx - 20, y);
    menuText(ctx, a, r.label, lx, y, r.value === undefined && !r.dim ? true : false);
    if (r.value !== undefined) menuText(ctx, a, r.value, vx, y, !r.dim);
  });
}
