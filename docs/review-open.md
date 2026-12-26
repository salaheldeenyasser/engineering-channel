# Review: open items (not in the geometry pass)

Raised in the group review of the landscape minute. Recorded here so they are not
lost. None of these are done. The geometry pass that is running now covers a
separate list (placement, safe margins, centring, scale); this file is the rest.

## Outline and emptiness
- 00:06 the rectangle outline stroke is too thin to read.
- 00:15 to 00:17 "In 1954" plays over an empty frame: moon, rain, runway, nothing else.
- 00:30 leftover lines sit on a frame that is otherwise blank.

## Type
- 00:18 and 00:24 the Rome chart and timeline labels are too small.
- Label contrast and size are still inconsistent between supporting and headline labels.

## The aeroplane and the clock
- 00:38 to 00:44 the aeroplane's windows read as a row of zeros.
- 00:39 to 00:45 the clock carries no label, so nothing says what it is counting.

## Instrument behaviour
- 00:35 the pressure gauge should visibly rise and fall as the cycle counter advances,
  rather than sit static.
- The crack should be driven by the cycle counter, so the mechanism and the number
  are the same idea.

## Chronology
- The two Comet losses need separating by the January to April span so the order reads.

## The square-inch comparison
- 00:54 to 01:00 "one square inch equals one gallon of water" can be read as area equals
  volume. The comparison needs a cue that makes it a pressure or force statement, and
  Cue wants an explicit 8.25 pounds of force on one square inch.

## Decided against
- Setting `maxLines` in b4w.json: captions are off in the landscape look, so it would
  change nothing. Two reviewers confirmed independently.

## The wide cut is a crop, not a frame (found at the Rome chart, 00:18)
`Ep1.tsx` renders every scene inside `AbsoluteFill` with
`translateY(7%) scale(1.1)` about the frame centre when captions are off, which is the
wide look. So a scene coordinate is **not** a delivered-frame coordinate in landscape:

    x_frame = 1.1 * x_scene - 0.05 * W
    y_frame = 1.1 * y_scene + 0.027 * H

(portrait has no such transform). A landscape target chosen as a fraction of H therefore
lands about 10 per cent low and further down again by 0.027H, and anything placed near
the bottom of the scene falls outside the delivered frame entirely.

From here every landscape target is written as the fraction we want to see in the
delivered frame and inverted back into scene space, as the Rome chart now does.
Beat numbers written before this note were checked against the rendered still, so they
land correctly in the frame, but their fractions do not mean what they appear to mean.
