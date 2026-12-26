// Minute 2 (episode time 60:00 to 120:00), beats 16-32 of the shot list.
//
// Times are the narration card times from timeline.json, shifted so the minute starts at
// zero: the audio for this minute is the full mix cut at 60 s, so beat 16 opens at 1.28 s
// exactly as it does in the episode.
//
// Pages are authored the way minute 1 authored them: one page is one caption window, a
// line break is a reading break, and a word wrapped in *asterisks* is a hero word, which
// the caption engine sets larger and in the warm colour. The engine still splits a page
// that cannot hold its lines at full size, so the page breaks here are the reading ones.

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
            /* a hero word keeps its punctuation: "*inflates*." is the word plus a full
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

export const BEATS2: Beat[] = [
  beat(16, 1.28, 3.47, "P3", "tally", "Add it up over the whole |*cabin*", "running total"),
  beat(17, 3.55, 7.94, "P1", "bigger", "and you have *tens* of *thousands* of pounds ||trying to make |the airplane *bigger*.", "tens of thousands"),
  beat(18, 8.98, 12.98, "P1", "cycle", "Every flight, it *inflates*. |Every landing, it *deflates*.", "counter 1", 1),
  beat(19, 13.54, 15.54, "P1", "wave", "One flight, *one* *cycle*.", "counter 1", 1),
  beat(20, 16.26, 18.57, "P1", "membrane", "The skin of an airliner |is a *balloon*"),
  beat(21, 18.65, 21.82, "P1", "four", "that gets pumped up and let down |*several* times a day,", "counter 1-4", 4),
  beat(22, 21.90, 24.19, "P3", "years", "for *decades*. And in *1950*,", "year 1950"),
  beat(23, 24.27, 28.38, "P1", "race", "nobody had ever done that |*thousands* of times before.", "counter to 3,000", 3000),
  beat(24, 28.82, 31.32, "P6", "lower", "The piston airliners of the day |flew much *lower*,", "altitudes"),
  beat(25, 31.74, 35.92, "P6", "softer", "so their balloons were softer. ||De Havilland built |the *Comet*."),
  beat(26, 36.50, 42.50, "P5", "firstjet", "The first jet airliner. ||First passenger flight: |*second* of *May*, *1952*", "2 May 1952"),
  beat(27, 42.76, 46.12, "P3", "route", "*London* to *Johannesburg*. |And it was beautiful.", "two cities"),
  beat(28, 46.20, 49.50, "P6", "windows", "*Big* *windows*. |That was the whole point."),
  beat(29, 50.32, 52.72, "P4", "grow", "Windows sold tickets, |and to make them *big*,"),
  beat(30, 53.00, 55.00, "P4", "radius", "the corners had to be *tight*."),
  beat(31, 55.20, 57.26, "P3", "stress", "A *tight* corner |is what you get"),
  beat(32, 57.34, 59.98, "P3", "trade", "when a designer wants |more *glass* |and less *metal*."),
];

export const END2 = 60.0;

export const beatAt2 = (sec: number): Beat | undefined =>
  BEATS2.find((b) => sec >= b.s && sec <= b.e);
