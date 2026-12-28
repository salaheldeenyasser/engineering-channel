// Minute 3 (episode time 120:00 to 180:00), beats 33-48 of the shot list.
//
// Times are the narration card times from timeline.json, shifted so the minute starts at
// zero: the audio for this minute is the full mix cut at 120 s, so beat 33 opens at 0.82 s
// exactly as it does in the episode. Beat 48 runs past the minute and is cut at 60.

import { Beat, Kind, Page, Pattern, Word } from "../ep1/beats";

/* "*cabin*" -> ["cabin", "h"]; "|" ends a line, "||" ends a page. Every asterisk comes out
   and the kind carries the emphasis, so a hero word keeps its punctuation. */
const parse = (src: string): Page[] =>
  src.split("||").map((pg) =>
    pg
      .split("|")
      .map((line) =>
        line
          .trim()
          .split(/\s+/)
          .filter(Boolean)
          .map((tok): Word => {
            const hero = tok.includes("*");
            const w = tok.replace(/\*/g, "");
            return [w, (hero ? "h" : "n") as Kind];
          })
      )
      .filter((l) => l.length)
  );

const beat = (
  id: number,
  s: number,
  e: number,
  pattern: Pattern,
  scene: string,
  caption: string,
  number?: string,
  counter?: number
): Beat => ({ id, s, e, pattern, scene, pages: parse(caption), number, counter });

export const BEATS3: Beat[] = [
  beat(33, 0.82, 3.88, "P6", "rigtest", "They tested that fuselage |*harder* than the rules asked.", "1.33x then 2x"),
  beat(34, 4.42, 8.12, "P3", "rule", "The rules said squeeze it |to *one and a third* times |working pressure.", "1.33x"),
  beat(35, 8.64, 13.58, "P3", "over", "They squeezed it to *twice*. ||Then they did something |that made sense at the time.", "2.0x"),
  beat(36, 14.08, 16.08, "P6", "rigout", "They took that same fuselage,"),
  beat(37, 16.16, 19.27, "P6", "stamp", "the one they had just squeezed |to *twice* its working pressure,", "2.0x"),
  beat(38, 19.35, 21.49, "P6", "seat", "and used it for the |*fatigue* test."),
  beat(39, 21.57, 24.87, "P1", "cycling", "Pump it up, let it down, |*again* and *again*,", "counter"),
  beat(40, 25.24, 30.14, "P1", "crack", "and count until it cracks. ||It cracked at |*sixteen thousand* cycles.", "16,000", 16000),
  beat(41, 30.80, 34.74, "P3", "strip", "The design target was *ten thousand*. |Sixteen thousand was a *pass*.", "10,000 and 16,000"),
  beat(42, 35.34, 38.58, "P3", "drain", "A comfortable pass. |There was one *problem*.", "both numbers"),
  beat(43, 39.38, 43.16, "P4", "grain", "Squeezing metal past its *yield point* |does not just test it."),
  beat(44, 43.36, 46.08, "P4", "worked", "It changes it. |It *cold-works* it.", "cold-worked"),
  beat(45, 46.26, 50.98, "P3", "corners", "And cold-worked aluminium |at that corner was *tougher*"),
  beat(46, 51.06, 53.08, "P6", "production", "than the aluminium in the airplanes"),
  beat(47, 53.64, 56.52, "P6", "pair", "that were about to be sold. ||The test article was not |a *production* airplane anymore."),
  beat(48, 56.92, 60.9, "P5", "date", "It was a *better* one. |Second of May, *1953*.", "2 May 1953"),
];

export const END3 = 60.0;

export const beatAt3 = (sec: number): Beat | undefined =>
  BEATS3.find((b) => sec >= b.s && sec <= b.e);
