# Minute rebuild against the review list (parent, 3:57 PM)

Do not send a version until every item is in.

## Done in the file (verified on stills)
1. Numbers twice: stage numerals removed on beats 4 (1954 card), 10 (35,000), 11 (30 s), 12 (8,000), 13 (8,000). Kept: cycle counter (beat 9) and 8.25 PSI (beat 15) because their captions carry no number. Unit lands in the caption page 2 of beat 14 ("pounds per square inch").
2. Tiny grey labels: altitude axis 0/10k/20k/30k/40k at 30 px; PSI label at 34 px; "FEET OF CABIN ALTITUDE" deleted; ROME at 44 px.
3. Backgrounds: Sky (moon/rain) and Ground/reed band only on P2 and P6 wide beats; moon only on P2. Per-pattern value ladder in kit.tsx VALUES (P4 darkest, P1 mid, P3 lightest, P5 near black) + ValueLayer.
4. Mountain beat 13: section up from 0.40 to 0.66, seats/door/windows read.
5. Strip beats 10/11 restaged: axis x=132 top=268 bot=1180, aircraft len 330, mark dashed across the frame, clock r=180 at (720,700).
6. Beat 0 window: scaled 2.05 so the window is the frame.

## Still to do
- Rivet beat 7: rebuild full frame, hole + corner + crack start in one readable composition (currently clipped and colliding).
- Corner beat 8, gauge beat 9: lay across the frame, labels readable in the corners they own.
- Cabin beats 12 and 15: bring the section to fill the frame (P1 at fill size, not stamp size).
- Square inch beat 14: redo as a measurement (square + stated load + readable comparison), no radiating arrows.
- Cause chain: hole -> crack grows with each counted cycle -> the grown crack fails. Needs a shared crack motif across beats 7-15.
- Distinct ground plane per pattern (P3 lit surface, P4 none, P5 none, P1 none).
- Then one full render + contact sheet + report.

## Render recipe
npx remotion render src/index.ts Ep1 out/nN.mp4 --frames=A-B --concurrency=1 --browser-executable=/usr/bin/google-chrome --overwrite
~40-115 s per 200-frame chunk on 1 CPU. Concat list + ffmpeg -c copy, then mux public/ep1_min.wav. Delivery copy: -crf 24 (~10 MB) to stay under the 20 MB attachment limit.
