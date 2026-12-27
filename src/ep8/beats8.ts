// Minute 8 (episode time 420.00 to 484.52), beats 121-137 of the shot list.
//
// Times are the narration card times from timeline.json, shifted so the minute starts at
// zero: the audio for this minute is the mix cut at 420 s, so beat 121 opens at 0.83 s
// exactly as it does in the episode. The cut runs to 484.52 s, so the episode's closing
// image (beat 137) is the last beat of the minute and the tail is the episode's own close.

import { Beat, Kind, Page, Pattern, Word } from "../ep1/beats";

/* "*word*" -> ["word", "h"]; "|" ends a line, "||" ends a page. Every asterisk comes out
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
  number?: string
): Beat => ({ id, s, e, pattern, scene, pages: parse(caption), number });

export const BEATS8: Beat[] = [
  beat(121, 0.83, 4.37, "P3", "square", "and it is not a square |because the square |*concentrates* *stress*."),
  beat(122, 4.45, 8.05, "P3", "trade", "It is the shape that costs the |least *weight* for the *most* *glass*."),
  beat(123, 8.32, 12.30, "P3", "seventy", "That is the whole design, |and it has not changed |in *70* *years*.", "70 years"),
  beat(124, 13.00, 15.16, "P2", "breath", "Which brings us back |to the *test*."),
  beat(125, 16.88, 19.36, "P5", "claim", "*Sixteen* *thousand* cycles. |That is what the test said.", "16,000"),
  beat(126, 19.76, 21.76, "P5", "claimrig", "That is what everybody |in the room *believed*.", "16,000"),
  beat(127, 25.22, 29.66, "P3", "elba", "That is how many pressurised |flights the airplane at |*Elba* had made when it broke.", "1,290"),
  beat(128, 31.72, 33.96, "P3", "naples", "That is what the airplane |at *Naples* had made.", "900"),
  beat(129, 35.04, 37.58, "P3", "lesson", "The gap between those numbers |is the *whole* *lesson*.", "900 / 1,290 / 16,000"),
  beat(130, 38.28, 41.02, "P6", "fair", "Not that the engineers |were careless. |They *were* *not*."),
  beat(131, 41.22, 43.71, "P3", "over", "They went beyond the rules. |The gap is", "2.0x"),
  beat(132, 43.79, 46.90, "P6", "stamped", "that they tested an airplane |that had already been |*squeezed*,", "2.0x"),
  beat(133, 47.14, 53.16, "P6", "inherit", "and the squeezing hid the answer. ||Every airliner you get on |has a *radius* on its |window corners,"),
  beat(134, 53.56, 55.98, "P3", "cycles", "a number for how many cycles |its skin can take,", "16,000 cycles"),
  beat(135, 56.54, 58.54, "P5", "rule", "and a rule that says |the *thing*"),
  beat(136, 58.62, 62.14, "P3", "prove", "that proves it safe has to be |a thing that has never |been proved before."),
  /* the corrected cut is 420.00 to 484.52 s, so the episode's own closing image is inside
     this minute after all: night wide, the window on the ground, moon behind, reeds in front */
  beat(137, 62.50, 64.50, "P2", "close", "That is what the corner *bought*."),
];

export const END8 = 64.52;

export const beatAt8 = (sec: number): Beat | undefined =>
  BEATS8.find((b) => sec >= b.s && sec <= b.e);
