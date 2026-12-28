// Minute 4 (episode time 180:00 to 240:00), beats 48-63 of the shot list.
//
// Times are the narration card times from timeline.json, shifted so the minute starts at
// zero: the audio for this minute is the full mix cut at 180 s, so beat 49 opens at 1.90 s
// exactly as it does in the episode. Beat 48 opens before the minute (it is the date card
// that closes minute 3) and is carried here for its last 0.9 s, so the seam at 3:00 is the
// same frame on both sides. Beat 63 runs past the minute and is cut at 60.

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
  number?: string
): Beat => ({ id, s, e, pattern, scene, pages: parse(caption), number });

export const BEATS4: Beat[] = [
  // the tail of minute 3's closing date card. The narration says one word here ("1953") and
  // then stops, so the card carries one word: holding the whole two-sentence card over the
  // cut showed text whose first half had already been said in minute 3.
  beat(48, -3.08, 1.10, "P5", "better", "*1953*.", "2 May 1953"),
  beat(49, 1.52, 4.90, "P5", "yearpair", "One *year* to the day |after the first |passenger flight.", "two dates"),
  beat(50, 4.90, 9.40, "P6", "storm", "A Comet takes off |from Calcutta into ||a *thunderstorm* |and comes apart."),
  beat(51, 10.40, 13.30, "P5", "count43", "Forty-three people. |That one was |not *fatigue*.", "43"),
  beat(52, 14.00, 17.50, "P3", "gust", "That one was the *weather*, ||and how the airplane |was flown through it."),
  beat(53, 17.70, 19.80, "P2", "night", "But it put the |*question* on the table."),
  beat(54, 21.90, 26.80, "P5", "reg", "Tenth of January, 1954. |G-ALYP, Rome to London.", "10 Jan 1954, G-ALYP"),
  beat(55, 27.90, 30.70, "P3", "climb", "Twenty minutes out, |climbing through |*twenty-seven* thousand feet,", "27,000 and 20 min"),
  beat(56, 31.30, 36.20, "P3", "radio", "the radio transmission |stops mid-sentence. ||It comes down off |the island of *Elba*."),
  beat(57, 37.40, 40.30, "P5", "grounded", "Thirty-five people. |They *grounded* |the fleet.", "35"),
  beat(58, 40.80, 42.90, "P3", "seabed", "They dragged the |seabed for the rest |of the *year*."),
  beat(59, 43.30, 46.60, "P5", "nofault", "They found no fault. |On the twenty-third |of *March*,", "23 March 1954"),
  beat(60, 46.60, 49.90, "P6", "fleetback", "1954, they put the |Comets back |in the *air*."),
  beat(61, 50.80, 52.80, "P5", "reg2", "On the eighth of |April, 1954, |*G-ALYY*,", "8 Apr 1954, G-ALYY"),
  beat(62, 55.20, 58.00, "P3", "route2", "Rome to Cairo, |climbing through |*thirty-five* thousand feet,", "35,000"),
  beat(63, 58.60, 61.20, "P3", "naples", "broke up near *Naples*. |Twenty-one people.", "21"),
];

export const END4 = 60.0;

export const beatAt4 = (sec: number): Beat | undefined =>
  BEATS4.find((b) => sec >= b.s && sec <= b.e);
