// The original's sounds (phase 6 part G2), recorded from the emulator per Z80 sound id by the analysis tools
// p6/sndrec.py (each id sent through the game's own sound queue from a quiet title screen) and p6/snd_pack.py.
// console/cricket branch only. Ids and when the original plays them: README, "Sound".
import fx00 from "./fx-00.mp3";
import fx01 from "./fx-01.mp3";
import fx02 from "./fx-02.mp3";
import fx03 from "./fx-03.mp3";
import fx04 from "./fx-04.mp3";
import fx05 from "./fx-05.mp3";
import fx06 from "./fx-06.mp3";
import fx07 from "./fx-07.mp3";
import fx08 from "./fx-08.mp3";
import fx09 from "./fx-09.mp3";
import fx11 from "./fx-11.mp3";
import fx12 from "./fx-12.mp3";
import fx13 from "./fx-13.mp3";
import fx14 from "./fx-14.mp3";
import fx15 from "./fx-15.mp3";
import fx16 from "./fx-16.mp3";
import fx17 from "./fx-17.mp3";
import fx18 from "./fx-18.mp3";
import fx19 from "./fx-19.mp3";
import fx21 from "./fx-21.mp3";
import fx22 from "./fx-22.mp3";
import fx24 from "./fx-24.mp3";
import music20 from "./music-20.mp3";
import music23 from "./music-23.mp3";
import music25 from "./music-25.mp3";
import music26 from "./music-26.mp3";
import music27 from "./music-27.mp3";

export interface Sound { src: string; secs: number; loop?: boolean }

/** effects by Z80 id (the effect table at $4D2A plays id n for entry n; entry 25 = id 5) */
export const FX: Record<number, Sound> = {
  0: { src: fx00, secs: 7.34 },
  1: { src: fx01, secs: 10.7 },
  2: { src: fx02, secs: 8.16 },
  3: { src: fx03, secs: 6.05 },
  4: { src: fx04, secs: 12.27, loop: true },
  5: { src: fx05, secs: 0.44 },
  6: { src: fx06, secs: 4.74 },
  7: { src: fx07, secs: 0.45 },
  8: { src: fx08, secs: 0.51 },
  9: { src: fx09, secs: 7.2 },
  11: { src: fx11, secs: 0.55 },
  12: { src: fx12, secs: 0.55 },
  13: { src: fx13, secs: 6.48 },
  14: { src: fx14, secs: 2.99 },
  15: { src: fx15, secs: 1.81 },
  16: { src: fx16, secs: 4.78 },
  17: { src: fx17, secs: 6.17 },
  18: { src: fx18, secs: 4.63 },
  19: { src: fx19, secs: 0.35 },
  21: { src: fx21, secs: 0.66 },
  22: { src: fx22, secs: 0.47 },
  24: { src: fx24, secs: 1.12 },
};

/** music by track: 20 title and menus; the venues' tracks 23 England, 25 West Indies / Zimbabwe / South Africa /
 *  Kenya, 26 Australia / New Zealand, 27 India / Pakistan / Sri Lanka / U.A.E. (Holland and the All Time XI: 20) */
export const MUSIC: Record<number, Sound> = {
  20: { src: music20, secs: 100.8 },
  23: { src: music23, secs: 30 },
  25: { src: music25, secs: 30 },
  26: { src: music26, secs: 30 },
  27: { src: music27, secs: 30 },
};
