# Christmas at the Kittiwake — immersive wreck edition
An original stylized 3D WebGL game, inspired by Nyghtowl's Kittiwake dive footage, with a holiday scavenger hunt. All geometry is independently modeled; there is no footage playback or third-party reference mesh. The live game can optionally send aggregate gameplay analytics to the owner’s self-hosted Umami service; no player account is required. Analytics is disabled in unconfigured local builds.

**[Play Christmas at the Kittiwake](https://nyghtowl.github.io/kittiwake-christmas/)** · [Watch a 9-second gameplay preview (MP4)](https://nyghtowl.github.io/kittiwake-christmas/media/gameplay-preview.mp4)

[![Gameplay preview: ship map, bridge, funnel and a swim through the interior](media/gameplay-preview.gif)](https://nyghtowl.github.io/kittiwake-christmas/)

Explore a real dive site reimagined as a festive underwater world. Find wreck landmarks, hidden wildlife, and missing ornaments without a fixed route.

### Immersive update
This holiday update uses original Blender-authored glTF meshes and animated models, physically based materials, a tilted interior with distinct light and dark compartments, and upgraded scuba diver, octopus, fish, ray, winch and tree geometry. The separate air chamber remains an artistic interpretation of the source dive. Premium desktop rendering adds ambient occlusion, bloom and soft underwater light; Basic mode retains direct WebGL rendering. The original holiday discoveries and game controls remain.

Use **Quality** to cycle Auto / High / Basic; **Clean view** (H) hides the journal and markers. **Photo** saves an image of the rendered game. To explore the interior quickly, choose **Ship map → Dive at Aft deck**, approach its hatch, enter, and swim through the lightwell and dark machinery passage. The earlier preview images below show the mapped edition. Blender generation scripts are included in [blender/](blender/README.md); the browser loads the generated models in models/.


### A look below the surface

| Wreck overview | The air chamber |
| --- | --- |
| ![Whole-ship map with six dive locations](media/ship-map.jpg) | ![Decorated cylindrical chamber and its entry hatch](media/air-chamber.jpg) |
| **Dive the bridge** | **Explore below deck** |
| ![Diver exploring the bridge decorated in holiday lights](media/bridge.jpg) | ![First-person view through the interior bulkheads](media/interior.jpg) |

[Look down the open funnel](media/open-funnel.jpg).

### The real wreck behind the game

Watch Nyghtowl's published 360° dive videos of the [air pocket](https://www.youtube.com/watch?v=63RPSn0Qmbs) and [inside the USS Kittiwake](https://www.youtube.com/watch?v=po3r932eyP4). The game is an imaginative interpretation of those dives, not a video tour or navigation guide.

## Play
WASD or touch joystick moves horizontally; drag to look; Space/Shift or touch arrows rise/sink; E inspects nearby discoveries; C toggles trim; V changes view. R enters/leaves a marked hatch when close. The distinct open funnel can connect to the engine-bay vignette. The closed air-chamber vignette has a side opening, rippling surface and hidden holiday bell. Use Ship map to jump to any of six outside dive locations. Finish 13 discoveries and 5 holiday goals: collect two parcels and the star to light the holiday tree. Two octopuses remain unmarked until close with light on. Recovered gifts, camera, animals, Christmas decorations and holiday story are fictional.

## How it works

The dive footage was a **reference**, not a video background. Visible landmarks informed independently modeled geometry, and cropped material surfaces became raster textures. The full game is rendered in real time in the player's browser. It is not an automatic reconstruction or a surveyed wreck model.

![Architecture: offline dive-reference modeling, static GitHub Pages hosting, and the WebGL game loop in the player browser](media/architecture.svg)

<details>
<summary>Editable Mermaid diagram</summary>

```mermaid
flowchart TD
    subgraph Build[Build time]
        A[Original 360 dive footage - private] --> B[Review landmarks and surface textures]
        R[Public wreck reference - view only] --> B
        B --> M[Approximate 3D geometry and cropped textures]
        M --> P[Static HTML, CSS, JS and assets]
    end
    P --> G[GitHub Pages]
    subgraph Browser[Player browser]
        I[Keyboard, pointer or touch] --> L[Game loop: movement, collisions, zones and discoveries]
        L --> H[HUD and field journal]
        L --> S[3D scene: wreck, diver, wildlife and lighting]
        S --> W[Three.js and WebGL GPU rasterization]
        W --> C[Interactive canvas]
    end
    G --> L
    G --> S
```

</details>

- **Rendering:** Three.js loads original Blender-exported glTF meshes and animations and creates browser-rendered lights, materials, effects and the camera. WebGL rasterizes the scene on the device.
- **World and gameplay:** `game.js` contains geometry, movement and collision checks, hatch transitions, animation, discovery logic, and the dive/holiday journal. The UI is ordinary HTML/CSS. Progress is held in memory during each session.
- **Assets and hosting:** `assets/` contains the material JPEGs and bump textures; `vendor/` contains Three.js. GitHub Pages hosts the static files. No server, database, API key, live AI inference, or account is needed to play.

## Reference work and limits
- Wreck silhouette and basic layout use the public, view-only 3D reference by Reef Smart Guides, https://sketchfab.com/models/546207c69c9448b999839102adb19c96/embed and https://reefsmartguides.com/kittiwake/. These are visual references only; no mesh, image, watermark, or texture copied or redistributed. Layout includes a continuous hull, wide forward superstructure, open funnel immediately astern of it, adjacent narrow vessel, aft recovery frame and capped aft cylinder, nearby rocky reef. The length/beam proportions are informed by the vessel dimensions and dive operator description: https://sunsethouse.com/tour/diving-the-kittiwake-wreck/.
- The rounded hatch, winch, ramps and aft details are based on Nyghtowl’s Outside 360 footage around 34–61 seconds. The Air Pocket – Wide edit shows a domed weathered cylinder with side cutout and ladder around 2–10 and 54–66 s, and a glimmering trapped waterline in the middle. The inside edit shows distinct transverse curved ribs, light cutouts and bulkheads. Bow and Mast From Above shows the foredeck and mast. The wider hull and bridge redraw are visual approximations, not survey geometry. 
- The cylinder exit and air-pocket locations are represented separately. This edition therefore separates the open-topped funnel and an enclosed side-entry chamber. The exact physical location of the air pocket in the real wreck is **not independently verified**: its placement farther aft is an approximation, not a real dive route. Portal transitions likewise are stylized game mechanics, not actual connected navigation.
- Original exterior material textures consist of cropped unobstructed surfaces from the supplied footage. No raw videos or identifiable divers are included. No reference-provider assets are distributed. All unfilmed features are approximate. Simulated rate notices and the air-pocket depiction are **not diving instruction** and not evidence of breathable air.

## Run locally or on GitHub Pages
Serve the folder as a static site, entry point index.html. Three.js r169 is vendored under MIT (vendor/THREE-LICENSE.txt). Source and textures are provided in the static bundle; the owner retains ownership of the source dive footage. The game is an artistic interpretation and not a navigation or dive training aid.

## Optional usage analytics
Tracking runs only on the public game page, using a dedicated Umami website ID set in `analytics.js`.
Local and forked copies send nothing.
On the configured public hostname, Umami receives pageviews and a short allowlist of
gameplay milestones: start/restart, entering the wreck and air chamber, reaching the
air pocket, finding each octopus, completing the holiday goals and entire journal,
and visible play milestones (30 seconds, 2, 5, and 10 minutes). Counts are not exact
unique people; blockers and network failures can exclude visits. Nothing depends on
the tracker. No player-supplied values, coordinates, cookies, credentials, cross-site
IDs, free-form input or query strings are deliberately added by the game. Referrer
and standard technical attributes follow the Umami tracker. Browser DNT/GPC are
honored. The tracker script and public collection endpoint must be reachable, but
the administration dashboard stays private. Use a dedicated game website ID, not
one shared with the personal website.

## Full interior
The continuous 44-minute original dive, rather than only the edited highlights, revealed a long main circuit and another forward cabin penetration that ends in the open circular shaft. This release adds distinct lower and upper chambers and separates the forward route and open cylinder from the enclosed air chamber. Use Ship map inside to see the illustrative game route. See [full-interior review](FULL-INTERIOR-REVIEW.md) for timecoded observations and limits; none of the layout is a surveyed navigation map.

## Arcade air challenge
Choose twenty minutes of real-time exploration (the default) or a ten-minute challenge, each representing a 60-minute simulated dive. Explore, complete the 18 journal and holiday goals, or reach the open-water surface. Expired time ends the dive. Start another dive to reset the clock and discoveries. The enclosed air pocket does not restore arcade time. The game is not a real dive-planning or safety simulator. See [Air challenge](AIR-CHALLENGE.md).

### Marine-life update

This edition offers 20 minutes of exploration or a 10-minute challenge and adds animated wildlife, species-specific spatial sounds, and improved exterior rendering. See [Marine life and visual quality](MARINE-LIFE.md) for details and tests.

## Marine acoustics
Species-specific humpback whale and bottlenose dolphin hydrophone recordings, credited to [NOAA Fisheries](assets/audio/CREDITS.md), play spatially during rare wildlife encounters. The public game hosts the clips locally; there are no extra external calls during play. Sound can be toggled in the HUD. No music track is included.

## License

Original source code (JavaScript, HTML, CSS, Python generation scripts, and tests) is released under the [MIT License](LICENSE). This license applies to code only. The original dive footage, textures, visual art, 3D models and other media are not licensed under MIT; see [asset rights and third-party notices](ASSET-LICENSE.md). Vendored Three.js retains its own MIT copyright and license notice. NOAA wildlife recordings retain their original public-domain status and attribution.
