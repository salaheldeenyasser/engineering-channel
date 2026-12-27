// Minute 7 (episode time 360 s to 420 s), beats 101-120 of the shot list.
//
// Times are the narration card times from timeline.json shifted by 360, so a beat opens at
// the same second it does in the episode. The audio is the full mix cut at 360 s. Beat 120
// runs past the minute (to 420.8) and is cut at 60.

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

export const BEATS7: Beat[] = [
  beat(101, 0.5, 5.3, "P5", "date1956", "That regulation changed |in *1956*, and it changed |because of *this*.", "1956"),
  beat(102, 6.0, 8.4, "P4", "window", "Now look at the window |in front of you again."),
  beat(103, 9.1, 11.1, "P3", "twopanes", "It is not |*one* piece of glass,"),
  beat(104, 11.2, 13.4, "P3", "gap", "it is *two*, with a *gap* |between them.", "gap"),
  beat(105, 13.7, 15.7, "P3", "load", "The *outer* pane |carries the pressure."),
  beat(106, 16.0, 19.8, "P3", "fail", "The inner pane is there |to catch the *one time* |the outer one does not."),
  beat(107, 20.5, 22.8, "P4", "hole", "There is a *tiny hole* |in the inner pane,"),
  beat(108, 22.9, 24.9, "P4", "tip", "about the width |of a *pen tip*."),
  beat(109, 25.2, 28.0, "P5", "label", "It is called the |*breather hole*, |and it does *two* jobs."),
  beat(110, 28.6, 31.3, "P3", "leak", "It lets cabin air leak |*slowly* into the gap,"),
  beat(111, 31.5, 33.5, "P3", "shift", "so the *outer* pane |takes the load,"),
  beat(112, 33.6, 36.4, "P3", "slack", "and the inner pane stays |*unloaded* until it is needed."),
  beat(113, 37.4, 40.4, "P4", "moist", "And it lets a little |*moisture* out, so the window |does not *fog*."),
  beat(114, 41.2, 44.1, "P4", "finger", "If you have ever put your |*finger* on that hole |and felt *nothing*,"),
  beat(115, 44.6, 47.2, "P3", "outward", "that is because it is not |blowing air *into* the cabin."),
  beat(116, 47.7, 49.7, "P3", "reverse", "It is bleeding pressure |the *other way*,"),
  beat(117, 49.7, 52.1, "P3", "fill", "from the cabin, *into* |the gap between the panes."),
  beat(118, 53.2, 55.2, "P3", "outline", "And the *shape* |you are looking at,"),
  beat(119, 55.3, 57.3, "P3", "settle", "the *rounded* rectangle,"),
  beat(120, 57.3, 60.8, "P3", "waste", "is not a circle because |the circle *wastes* |the corners of the frame,"),
];

export const END7 = 60.0;

export const beatAt7 = (sec: number): Beat | undefined =>
  BEATS7.find((b) => sec >= b.s && sec <= b.e);
