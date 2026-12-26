# Episode 1 upload package: title and thumbnail

**Format:** the episode is **1920x1080 landscape**. 1080x1920 vertical is the **shorts format only**, rendered from the same components with its own look file (`src/looks/b4v.json`); the shorts are never a crop of the episode. The earlier build of the first minute was vertical by mistake, measured off a style reference rather than decided as a format, and that is corrected here so it cannot come back. The thumbnail is 1280x720 landscape and was always correct: do not "fix" it to match a vertical frame.

Locked by the owner. No further variants.

- Title: WHY AIRPLANE WINDOWS AREN'T ROUND
- Thumbnail: option B, "THE CORNER THAT BROKE TWO AIRPLANES"
- Thumbnail file: `assets/thumbnails/ep1_thumbnail_1280x720.png`, 1280x720, PNG
- Base image: approved still of the fuselage skin at night with the crack leaving the window corner (made separately, approved by the owner). The type is the only thing added.
- Type: Poppins ExtraBold (the caption display weight), all caps, body cream #F4EFE6, key word BROKE in gold #E3A93B, shadow is the caption shadow only.

The thumbnail image itself is kept out of git by `.gitignore` (it is a media asset); it lives beside the build in `assets/thumbnails/` and is copied into the upload package from there.

The two other title options that were set and rejected as thumbnails, kept only so the record is complete:
- A, "WHY AIRPLANE WINDOWS / WINDOWS / AREN'T ROUND" (the title that was chosen, not the thumbnail)
- C, "A ROUNDED CORNER KILLED 56 PEOPLE"

## Dead assets

The old episode master `/workspace/ep1/ep1_master.mp4` (118 MB, 8:04, the build that mixed AI stills with components) is dead. It is superseded by the pure-component build, it is not in any delivery path, and it must not be packaged, uploaded or sent by anyone later. Same for `/workspace/ep1/ep1_review.mp4`, which is the same cut at review size.

## Deviations from the shot list, on record

Beats already built and delivered in the first minute, where the frame differs from the shot list and why:

- Beat 5 (two Comets): both aircraft in one frame on a shared lit band, break-ups staggered inside that one shot, instead of the shot list's one-behind-the-other single frame. Proves the same origin.
- Beat 7 (rivet and corner): one rivet, one corner, one frame, because the shot list's split frame read as two unrelated pictures.
- Beat 14 (square inch): built as a measurement with the load pressing on the square and a gallon of water beside it, not as radiating arrows. The arrows read as a sunburst, not a load.
- Beat 15 (pressure outward): the section is pulled back with the gap held, no radiating arrows, the pressure carried by the tint and the gap.
- Captions: long cards are split into pages at noun or verb boundaries, and the caption block sits clear of the bottom texture strip, which is dimmed under it.

Beats 16 to 137 are not built. The six beats the shot list itself flags as not working in this style are built to the substitutes below, decided here and not held for approval:

- Break-ups (cards 5, 50, 56, 63): no debris. The silhouette holds, the path line breaks and stops, then the cut goes to the count.
- Calcutta storm (card 50): three flat storm masses with a gust arrow, the path bending through them. If it reads weak in the cut, it is cut and the date and count carry the beat.
- Wreckage fingerprint (cards 72-74): one drawn crack and a label saying the wreck matched it. Two drawn cracks are not attempted.
- Seabed search (card 58): the sweeping grid with the moon reflected in the water, so the frame has an object in it.
- Room of heads (card 126): the number alone on the ground with one rig silhouette beside it. No crowd of silhouettes.
- Modern airliner (cards 133-134): the Comet-derived body with a modern window row and a winglet, noted in the look config.

## Review cut boundaries after 1:00

- Cut 1: 1:00.5 to 3:04, beats 16 to 49. Closes the balloon section and the whole decision section, ends where the consequence begins.
- Cut 2: 3:04 to 4:56, beats 50 to 79. The consequence.
- Cut 3: 4:56 to 7:13, beats 80 to 123. The fix.
- Cut 4: 7:13 to 8:04, beats 124 to 137. The payoff.
