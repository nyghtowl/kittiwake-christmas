# Kittiwake full-dive interior review

Model based on the complete two-file original dive from December 19, 2024, not solely the 85-second interior edit. Original recording durations are 29:59 and 14:16 (approximately 44:15 total). Both native fisheye views were reviewed across both files, sampling the continuous main interior at 10-second intervals, the second penetration at 5-second intervals across the recording split, and the other portions at 40-second intervals. The existing 8K stabilized 360 edit and air-pocket edit informed the roll and appearance. This is a reference-driven model, not a metric reconstruction, sonar survey, or dive map. No footage or diver likeness is included.

## What the continuous footage changed

| Source file, file time | Observation | Prototype decision |
|---|---|---|
| 006 05:20–05:50 | Guide approaches a square hatch beside the winch, crosses thick rounded-square opening; nested aperture inside | Aft lower entry with inset bulkheads, raised sills and deep jambs |
| 006 06:00–07:25 | Ribbed, strongly tilted compartments, discrete rectangular daylight cutouts, deep welded beams, diver climbs through frames | Interrupted wall/roof openings; curved knees; different-size offset doors, not identical windows throughout |
| 006 07:30–08:30 | Round access plates; substantial hollow/round-ended machinery at one side; framework, grating/rails and ladder-like structures | Asymmetric tanks, punched-looking access plates, elevated side catwalk with railings, service frame |
| 006 08:40–10:10 | Torch-dependent darkness; cylindrical/banded equipment and handrails; isolated blue apertures | Dark service bay and rails, deliberately sparse window lighting |
| 006 10:20–11:40 | Bright multi-level machinery area, large equipment beds, overhead opening and frame | Bright lower machinery bay, actual open shaft to an upper deck, railings/ladder |
| 006 11:50–13:30 | Additional rooms, round and square openings, largely dark service passages | Upper return with offset partition and darker sections |
| 006 13:40–14:20 | Large bright openings, beams, multiple elevations and stairs | Upper ladder wells and room dividers |
| 006 14:30–17:10 | Very dark rails/frames, turns into narrower spaces, dim isolated rectangles | Dark rail passage and partitioned rooms |
| 006 17:20–18:10 | Bright final rooms with visible steps and exit to open deck near arch | Upper return exit near rescue deck (exact attachment unverified) |
| 006 19:04–21:08 | Outside between main route and separate cylindrical air chamber; side doorway, water surface and air pocket | Keep enclosed air chamber independent |
| 006 28:20–29:50 | Second entry from exterior superstructure side with big doorway; ribbed cabins, small round portholes, bench-like raised cutout | Separate forward cabin portal/rooms; do not assert direct interior connection to main route |
| 007 00:00–01:05 | Continuous with second penetration; squared lower opening, narrowing circular shaft, radial ribs, a rim with slots, rises into daylight | Playable tapered open cylinder, genuine slotted rim; climb along shaft and use R to return outside. Not the capped air chamber. |

Absolute deck ordering, the exact location of each room, scale, and compass direction cannot be recovered reliably from these uncalibrated fisheye views with limited overlap, torch motion and diver occlusion. The two-level return is a plausible gameplay layout informed by visible shafts and stair structures, not a claim the real route has this exact topology. Distinct forward and aft circuits are separated because the recording shows the dive moving outside between them. Some photographed spaces may be revisits.

## What changed in the prototype

- New editable Blender model and generated collision layout: lower rooms, connected upper return, 4 ladder/hatch openings, and separate forward rooms with open circular shaft. The previous uniformly repetitive hold is replaced. Fixtures are original approximations based on footage.
- Real playable unobstructed openings in the deck, not simply portals between interior rooms. Collision boundaries come from the same geometry-building script; conservative simplifications remain for smaller rails and curved shells. Game-only exterior transitions remain.
- The Ship map becomes an interior route chart with the current area highlighted. It is labeled an illustrative game route.
- A new map location called Forward cabin enters the second route. The open funnel exit is slotted on the exterior to match the new cylinder.
- Holiday clues, exterior exploration, air chamber, rendering modes and analytics configuration remain in place. Local analytics does not send to the public tracker.

## Try it
Open the [public game](https://nyghtowl.github.io/kittiwake-christmas/) or serve this repository locally.
- **Main circuit:** Begin dive → Ship map → Dive at Aft deck → Hatch → approach/rise until Enter Aft hatch → R. Swim through lower bays; at the machinery lightwell, rise through the open ladder well, then turn back along the upper deck toward the guarded rescue hatch. Ship map shows current section.
- **Second circuit:** Ship map → Dive at Forward cabin → Enter Forward cabin door. Swim along the ribbed cabin and through the workbench and vestibule spaces. At the open cylinder, tap Hatch to look toward the circular opening; rise (Space) and R to return to the exterior funnel.
- Angled controls inside follow the ship's local vertical/side axes to make narrow shafts navigable, while the camera horizon stays world-level.

## Verification
A grid search of actual game collision rules confirms both circuits are independently connected and the open ladder well connects levels while an adjacent solid deck blocks movement. All five entry points and three interior discovery points checked as clear. Browser test: entered aft hatch, swam through lower rooms and collected Engine Bay, rose to upper tier, traversed to guarded rescue hatch and exited. Forward cabin entry, W through the rooms, Hatch aimed at the bright slotted cylinder, ascent and exit to the exterior confirmed. No error/warning console entries in that test. Full quest completion, exact real-world dimensional accuracy, mobile performance, and the final version's exterior visual continuity are not yet independently verified.
