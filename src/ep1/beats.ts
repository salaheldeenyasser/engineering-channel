// The minute's beat sheet: one entry per caption card, with the staging pattern and
// the number decision taken from the shot list (beats 0-15, 0:00-1:00.5).
// Times are the narration card times from timeline.json, unchanged.
// Long cards are split into pages so no page is over four lines; a page is still the
// same caption engine, just shown in sequence inside the card's own window.

export type Kind = "n" | "h";
export type Word = [string, Kind];
export type Page = Word[][];

export type Pattern = "P1" | "P2" | "P3" | "P4" | "P5" | "P6";

export type Beat = {
  id: number;
  s: number;
  e: number;
  pattern: Pattern;
  scene: string;
  pages: Page[];
  counter?: number;   // value on the docked CYCLES counter (only for cycle counts)
  number?: string;    // the number this beat carries inside the frame
};

export const END = 60.52;

export const BEATS: Beat[] = [
  {
    id: 0, s: 0.08, e: 3.42, pattern: "P4", scene: "window",
    pages: [[
      [["Look", "n"], ["at", "n"], ["an", "n"], ["airplane", "n"]],
      [["window.", "n"], ["It", "n"], ["is", "n"], ["not", "n"], ["round.", "h"]],
    ]],
  },
  {
    id: 1, s: 3.76, e: 8.52, pattern: "P3", scene: "outline",
    pages: [
      [
        [["Everybody", "n"], ["calls", "n"], ["it", "n"]],
        [["round.", "n"]],
      ],
      [
        [["It", "n"], ["is", "n"], ["a", "n"], ["rectangle", "h"]],
        [["with", "n"], ["the", "n"], ["corners", "n"]],
        [["taken", "n"], ["off,", "n"]],
      ],
    ],
  },
  {
    id: 2, s: 9.0, e: 13.18, pattern: "P6", scene: "scale",
    pages: [
      [
        [["and", "n"], ["those", "n"], ["corners", "h"]],
        [["are", "n"]],
      ],
      [
        [["the", "n"], ["most", "n"], ["important", "n"]],
        [["few", "n"], ["centimetres", "n"], ["on", "n"]],
        [["the", "n"], ["whole", "n"], ["aircraft.", "n"]],
      ],
    ],
  },
  {
    id: 3, s: 14.14, e: 16.14, pattern: "P2", scene: "hold",
    pages: [[
      [["Here", "n"], ["is", "n"], ["the", "n"], ["strange", "h"]],
      [["part.", "n"]],
    ]],
  },
  {
    id: 4, s: 16.22, e: 18.22, pattern: "P5", scene: "year",
    pages: [[[["In", "n"], ["1954,", "h"]]]],
    number: "1954",
  },
  {
    id: 5, s: 18.3, e: 23.44, pattern: "P6", scene: "two",
    pages: [
      [
        [["two", "n"], ["of", "n"], ["these", "n"], ["airplanes", "n"]],
        [["left", "n"], ["the", "n"], ["same", "n"], ["airport", "n"]],
        [["in", "n"], ["Rome,", "h"]],
      ],
      [
        [["and", "n"], ["broke", "n"], ["apart", "n"]],
        [["in", "n"], ["mid-air,", "n"]],
      ],
    ],
  },
  {
    id: 6, s: 23.52, e: 25.52, pattern: "P3", scene: "calendar",
    pages: [[
      [["three", "n"], ["months", "h"]],
      [["apart.", "n"]],
    ]],
    number: "10 JAN  8 APR",
  },
  {
    id: 7, s: 25.6, e: 30.32, pattern: "P4", scene: "rivet",
    pages: [
      [
        [["The", "n"], ["thing", "n"], ["that", "n"], ["killed", "n"]],
        [["them", "n"], ["was", "n"], ["smaller", "h"]],
        [["than", "n"], ["the", "n"], ["corner", "n"]],
        [["of", "n"], ["the", "n"], ["window", "n"]],
      ],
      [
        [["in", "n"], ["front", "n"], ["of", "n"], ["you", "n"]],
        [["right", "n"], ["now.", "n"]],
      ],
    ],
  },
  {
    id: 8, s: 30.4, e: 32.5, pattern: "P3", scene: "corner",
    pages: [[
      [["This", "n"], ["is", "n"], ["the", "n"], ["story", "n"]],
      [["of", "n"], ["that", "n"], ["corner.", "h"]],
    ]],
  },
  {
    id: 9, s: 32.98, e: 37.26, pattern: "P3", scene: "gauge",
    pages: [
      [
        [["And", "n"], ["of", "n"], ["a", "n"], ["test", "n"]],
        [["that", "n"], ["said", "n"], ["an", "n"]],
        [["airplane", "n"], ["was", "n"], ["safe", "h"]],
      ],
      [[["when", "n"], ["it", "n"], ["wasn't.", "n"]]],
    ],
    counter: 1,
  },
  {
    id: 10, s: 37.96, e: 40.82, pattern: "P3", scene: "strip",
    pages: [[
      [["A", "n"], ["jet", "n"], ["cruises", "n"], ["at", "n"]],
      [["thirty-five", "h"], ["thousand", "h"]],
      [["feet.", "h"]],
    ]],
    number: "35,000",
  },
  {
    id: 11, s: 41.32, e: 45.66, pattern: "P3", scene: "thin",
    pages: [
      [
        [["Outside,", "n"], ["the", "n"], ["air", "n"]],
        [["is", "n"], ["so", "n"], ["thin", "n"]],
      ],
      [
        [["you", "n"], ["would", "n"], ["last", "n"]],
        [["about", "n"], ["thirty", "h"], ["seconds.", "h"]],
      ],
    ],
    number: "30 s",
  },
  {
    id: 12, s: 46.34, e: 50.56, pattern: "P1", scene: "inflate",
    pages: [
      [
        [["So", "n"], ["the", "n"], ["cabin", "n"], ["is", "n"]],
        [["pumped", "h"], ["up", "h"]],
      ],
      [
        [["to", "n"], ["the", "n"], ["pressure", "n"], ["you", "n"], ["feel", "n"]],
        [["at", "n"], ["eight", "h"], ["thousand", "h"], ["feet.", "h"]],
      ],
    ],
    number: "8,000 ft",
  },
  {
    id: 13, s: 50.9, e: 52.9, pattern: "P2", scene: "mountain",
    pages: [[
      [["Roughly", "n"], ["the", "n"], ["top", "n"]],
      [["of", "n"], ["a", "n"], ["mountain.", "h"]],
    ]],
    number: "8,000 ft",
  },
  {
    id: 14, s: 52.98, e: 57.16, pattern: "P4", scene: "square",
    pages: [
      [
        [["That", "n"], ["is", "n"], ["a", "n"], ["difference", "n"]],
        [["of", "n"], ["about", "n"], ["eight", "h"], ["and", "h"]],
        [["a", "h"], ["quarter", "h"], ["pounds", "n"]],
        [["per", "n"], ["square", "n"], ["inch,", "n"]],
      ],
    ],
    number: "8.25 psi",
  },
  {
    id: 15, s: 57.44, e: 60.52, pattern: "P1", scene: "spread",
    pages: [[
      [["pushing", "n"], ["outward", "n"], ["on", "n"]],
      [["every", "h"], ["square", "h"], ["inch", "h"]],
      [["of", "n"], ["the", "n"], ["fuselage.", "n"]],
    ]],
  },
];

export const beatAt = (sec: number): Beat | undefined =>
  BEATS.find((b) => sec >= b.s && sec <= b.e);

export const pageWords = (p: Page) => p.reduce((n, l) => n + l.length, 0);
export const beatWords = (b: Beat) => b.pages.reduce((n, p) => n + pageWords(p), 0);
