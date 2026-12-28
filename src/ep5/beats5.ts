// Minute 5 (episode time 240:00 to 300:00), beats 64-81 of the shot list.
//
// Times are the narration card times from timeline.json, shifted so the minute starts at
// zero: the audio for this minute is the full mix cut at 240 s (public/ep5_min.flac), so
// beat 64 opens at 2.30 s exactly as it does in the episode.
//
// Pages are authored the way minutes 1, 2 and 3 authored them: one page is one caption
// window, a line break is a reading break, and a word wrapped in *asterisks* is a hero
// word, which the caption engine sets larger and in the warm colour. The engine still
// splits a page that cannot hold its lines at full size, so the page breaks here are the
// reading ones.

import { Beat, Kind, Page, Pattern, Word } from "../ep1/beats";

/* "*cabin*" -> ["cabin", "h"]; "|" ends a line, "||" ends a page */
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
            /* a hero word keeps its punctuation: "*cycles*." is the word plus a full
               stop, so every asterisk comes out and the kind is what carries the emphasis */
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

export const BEATS5: Beat[] = [
  beat(64, 2.30, 5.80, "P5", "certificate", "This time the *certificate* was pulled, |and the fleet *never* came back.", "certificate"),
  beat(65, 7.20, 9.20, "P2", "breath", "Now they had to *prove* it."),
  beat(66, 9.40, 12.90, "P6", "clean", "At *Farnborough* they took a Comet fuselage ||that had *never* carried a passenger,"),
  beat(67, 13.40, 15.80, "P6", "tank", "put it in a water tank |built to hold the whole thing,"),
  beat(68, 15.90, 19.10, "P1", "water", "and pumped water in and out |to simulate the pressure *cycles*.", "counter", 4),
  beat(69, 19.90, 22.60, "P4", "noair", "*Water*, not air, |because water does not *explode*."),
  beat(70, 23.50, 26.00, "P1", "burst", "It burst at just over |*three* *thousand* cycles.", "3,000", 3000),
  beat(71, 26.50, 29.70, "P4", "tear", "It split at the corner |of a cut-out, from a *rivet* *hole*."),
  beat(72, 30.70, 33.10, "P3", "match", "And the wreckage from *Elba* |carried the same *fingerprint*."),
  beat(73, 33.90, 35.90, "P4", "grain", "A *fatigue* crack"),
  beat(74, 36.00, 40.40, "P6", "roof", "that began at a countersunk rivet hole ||at the corner of the rear ||*direction-finder* window."),
  beat(75, 40.50, 43.10, "P4", "antenna", "That is an *antenna* window. |On the *roof*."),
  beat(76, 43.20, 45.20, "P6", "cockpit", "Above the *cockpit*."),
  beat(77, 45.30, 47.30, "P3", "twowindows", "That detail *matters*,"),
  beat(78, 47.40, 51.90, "P5", "versions", "because it is where the version ||of this story you have probably heard ||goes *wrong*."),
  beat(79, 52.00, 54.00, "P6", "rowstruck", "It was *not* the |passenger windows."),
  beat(80, 54.10, 56.10, "P3", "sheet", "Here is what a *corner* does."),
  beat(81, 56.80, 60.00, "P3", "stress", "Pull on a sheet of metal |and the stress runs through it |in *straight* lines."),
];

export const END5 = 60.0;

export const beatAt5 = (sec: number): Beat | undefined =>
  BEATS5.find((b) => sec >= b.s && sec <= b.e);
