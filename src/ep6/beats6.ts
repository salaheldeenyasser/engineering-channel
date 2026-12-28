// Minute 6 (episode time 300:00 to 360:00), beats 81-100 of the shot list.
//
// Times are the narration card times from timeline.json, shifted so the minute starts at
// zero: the audio for this minute is the full mix cut at 300 s, so beat 81's card opens at
// -3.22 s and closes at 0.74 s, exactly as it does in the episode. Its scene is the sheet
// the minute opens on, so the cut lands mid-card and the words finish over the picture.
//
// Pages are authored the way minutes 1-3 authored them: one page is one caption window, a
// line break is a reading break, and a word wrapped in *asterisks* is a hero word. The
// parser strips every asterisk, so a hero word keeps its punctuation.

import { Beat, Kind, Page, Pattern, Word } from "../ep1/beats";

/* "*sheet*" -> ["sheet", "h"]; "|" ends a line, "||" ends a page */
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
  number?: string
): Beat => ({ id, s, e, pattern, scene, pages: parse(caption), number });

export const BEATS6: Beat[] = [
  beat(81, -3.22, 0.74, "P3", "sheetload",
    "Pull on a sheet of metal ||and the stress runs | through it in *straight* lines."),
  beat(82, 1.58, 3.60, "P3", "punch",
    "Put a hole | in the *sheet*,"),
  beat(83, 3.70, 5.66, "P3", "detour",
    "and the lines | have to go | *around* it,"),
  beat(84, 5.74, 7.74, "P4", "crowd",
    "so they crowd | together at | the *edge*."),
  beat(85, 7.82, 9.80, "P3", "round",
    "At a *round* hole,"),
  beat(86, 9.90, 13.74, "P3", "three",
    "the stress at the edge ||is *three times* the | stress in the open sheet.", "3x"),
  beat(87, 13.82, 15.92, "P5", "threecard",
    "Three. | That is *not* a defect.", "3"),
  beat(88, 16.00, 19.62, "P3", "geometry",
    "That is *geometry*, | and every engineer | knows it."),
  beat(89, 20.42, 23.08, "P3", "morph",
    "Now make the hole | a *rectangle* | with a *tight* corner."),
  beat(90, 23.94, 27.78, "P4", "jam",
    "The lines cannot get |*around* it smoothly. ||They *pile up* | in the corner."),
  beat(91, 28.40, 30.46, "P3", "piles",
    "The *tighter* the corner, | the *higher* the pile."),
  beat(92, 31.76, 34.22, "P3", "fixes",
    "So the fix is *boring* | and it is *everywhere*."),
  beat(93, 34.98, 37.96, "P4", "radius",
    "A bigger *corner radius*. | *Thicker* skin."),
  beat(94, 38.72, 40.72, "P3", "doubler",
    "A *doubler ring* | around the opening,"),
  beat(95, 40.80, 43.62, "P3", "spread",
    "so the load has |*more metal* | to travel through."),
  beat(96, 44.08, 46.08, "P6", "oval",
    "The Comet's windows | became *oval*,"),
  beat(97, 46.16, 50.00, "P3", "today",
    "and later jets | settled on the ||*rounded rectangle* | you see today."),
  beat(98, 50.78, 53.18, "P3", "page",
    "And the *deeper fix* | was not the shape | at all."),
  beat(99, 53.54, 55.54, "P5", "rule",
    "It was the *rule* | that came after:"),
  beat(100, 56.60, 59.80, "P3", "cabins",
    "fatigue-test | a pressure cabin ||that has never | been used for | *anything else*."),
];

export const END6 = 60.0;

export const beatAt6 = (sec: number): Beat | undefined =>
  BEATS6.find((b) => sec >= b.s && sec <= b.e);
