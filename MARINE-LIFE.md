# Marine life and visual quality pass

This version preserves the two independently explorable interior circuits, original discovery goals, and existing analytics. The default exploration mode lasts 20 real minutes; challenge mode lasts 10. Both represent 60 simulated minutes. Common passes are more numerous on longer dives; rare-animal probabilities are unchanged. Wildlife is ambient, not a required collectible or a reward for pursuit.

- Regular southern-stingray-inspired sand cruises; occasional close, non-contact passes.
- Schools of silver jack-like pelagics, one or two possible green-turtle-like sightings, occasional spotted eagle ray.
- A slow, low-swimming nurse shark (43% of schedules) and a Caribbean reef shark (22%), with separate models and lateral tail motion.
- A small bottlenose-style dolphin pod occasionally cruises high and offshore (4.5% of schedules).
- One roughly 17m humpback-like whale passes far out in the blue (0.5%, about one scheduled dive in 200).
- These are fictional probabilities, not observed rates near the wreck. The Cayman Department of Environment confirms that nurse and reef sharks occur there and cetacean sightings nearshore are rare: https://doe.ky/marine/sharks/ and https://doe.ky/marine/whales-and-dolphins/.
- No sightings are guaranteed: location, elapsed time, visibility and timing affect encounters.
- Blender-source meshes and animated glTF assets are original, approximate wildlife designs. See `blender/build_marine_life.py` and `blender/build_predators.py`.
- Exterior quality: PBR sand textures, gentler caustics, softer light shafts, depth-dependent fog and balanced lighting. High graphics retains contact shadows and adds exterior AO; basic mode reduces rendering load.

Verify with `node tests/marine-schedule.mjs`, `node tests/dive-challenge.mjs`, `node tests/interior-connectivity.mjs`. Browser verified new model loads, no console errors, 10-minute timer of the original marine update and playable exterior. Rare sightings are not guaranteed during a QA playthrough.

Real NOAA hydrophone recordings match the two cetacean species. Calls play at the animal’s position and fade with distance, with a HUD mute control. Audio credits: [NOAA recordings](assets/audio/CREDITS.md).
