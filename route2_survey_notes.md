# Extension to Ireo Grand Arch: survey notes (model frame: x across/east, z along/south, metres)

Data: `osm2/*.osm` (OSM API map download) converted by `south2_frame.py` into `south2_frame.json`.
Lat/lon helpers are in `ll.py`. `satstrip.py` renders Esri satellite (box or straightened strip) into `sat2/`.

## Route (Google driving route, ~3.7 km past the current model end)
Golf Course Rd (Raghvendra Marg) south → right onto Golf Course Ext Rd / Southern Peripheral Rd (west)
→ left onto Dayma Rd (south) → left onto Archview Dr (east) → Grand Arch gate.

- **Current model end:** ZMAX=2300, which is inside AIT Chowk. Cut segment 1 back to about z 2272.
- **AIT Chowk (Sector 54):** a signalised roundabout. Island centre about (12, 2312), island radius about 26, ring outer about 38.
  - The metro crosses the west half of the island.
  - Two depot-branch viaducts curve west: about (0,2262)→(-110,2288) and (-35,2420)→(-110,2300).
- **Segment A, Golf Course Road south:** a straight line from about (-12.1, 2316.6) to (-396, 3558.7). Direction (-0.2953, 0.9554); +t points west.
  - Cross-section in t, measured from the median line:
    - East footpath -30..-27
    - East service road -27..-21
    - Hedge separator -21..-16.5
    - SB carriageway, 3 lanes: -16.5..-5.5
    - Central median with T-piers, viaduct above: -5.5..+5.5
    - NB carriageway, 3 lanes: +5.5..+17
    - Separator +17..+21
    - West service road +21..+27
    - Footpath +27..+30
  - The viaduct leaves x 12.5 at z ~2300 and curves onto the median line by about (-37, 2400).
  - Sector 55-56 station: s ≈ 870–960. It is a wide white barrel roof spanning t -27..+33, with stair wings over both sides.
  - Tail tracks run to s ≈ 1230.
  - Frontage: Sector 55 plotted houses (east), Sector 56 (west), DoubleTree by Hilton at (-396, 3280).
- **GCR/GCER junction:** signalised, around (-390, 3575). There is a police booth.
  - High-tension pylons stand near (-425,3545), (-345,3540), (-395,3610), (-330,3615).
  - A substation lies to the south.
- **Segment B, Extension Road west:** centre from (-400, 3586) to (-800, 3590).
  - North carriageway z 3572–3583, tree/hedge median with railing 3583–3590, south carriageway 3590–3601.
  - South verge is unpaved with a mesh fence.
  - Tall glass tower about (-755, 3705).
- **Segment C, Dayma Rd:** centre polyline (-818,3600) → (-834,3667) → (-895,3910) → (-922,4036) → (-1005,4462) → (-1040,4642).
  - 3+3 lanes with a broad tree median.
  - Village housing on the west side; Grand Hyatt node at (-840, 4011) on the east side.
- **Segment D, Archview Dr:** centre polyline (-1040,4642) → (-600,4630.5) → (-100,4601.5) → (90,4592).
  - North service road about z 4568–4574.
  - North carriageway 4578–4588.
  - Frangipani + hedge median 4588–4600.
  - South carriageway 4600–4610.
  - Yellow/black kerbs.
  - Magnum Towers (glass offices) on the north side around x -450..-350.

## Ireo Grand Arch (bases traced on satellite)
- **The Arch:**
  - West leg x 72–92, east leg x 120–141, depth about 30 m, base around z 4360–4390.
  - About 32 floors in total; the opening is about 28 m wide up to about floor 26, with a 6-floor bridge on top.
  - Blue glass balconies with white slab bands and white end walls.
- **Towers, about 30–32 floors:**
  - NE (168–200, 4268–4307)
  - W (-72…-28, 4395–4430)
  - Centre-left pair (12–58 to 4512, 28–63 to 4436)
  - Centre-right (115–160, 4460–4487)
  - B (172–209, 4457–4500)
- **Mid-rise blocks, about 10 floors:**
  - A (85–147, 4505–4536)
  - J (-57–0, 4487–4537)
  - F (-100…-62, 4480–4542)
- **Other site features:**
  - Club (153–190, 4324–4357) with pools at (137–159, 4312–4324)
  - Tennis courts (-30–10, 4295–4335)
  - Curved yellow-roof block (161–210, 4503–4529)
  - Central green (63–121, 4408–4477), on the axis to the Arch
- **Gate:** on Archview Dr at about (55, 4560), with an IREO CITY sign, red heart logo and a hedge frontage.

## Plan for the build
- Add a polyline corridor builder (bands by t-offset) and use it for segments A–D.
- Add a geometry-merge mode in `prism()` so hundreds of houses don't explode the draw-call count.
- Use OSM buildings within about 170 m of the route (170 found), plus large buildings traced from `sat2/cd_g.png`, all with the existing detail kits.
- Detect trees from satellite.
- Model these individually: AIT roundabout, viaduct and station, DoubleTree, junction signals and pylons, Grand Hyatt, Magnum Towers, and the full Grand Arch complex.

## Progress log (loop iteration 1)
- Built: `build_route.py` → `route.json` (segments, 231 OSM + traced buildings, gaps, trees).
- `route_block.js`:
  - Polyline corridor builder with profiles A–D.
  - Junctions, AIT roundabout, viaduct + depot branches, station, pylons and substation.
  - Plot frontages, poster walls, premium frontages.
  - Grand Hyatt (photo-based) and DoubleTree.
- `grandarch_block.js`: the Arch, towers B/C/D/F/G1/G2, mid-rise blocks A/H/J, club, pools, courts, green, drives, gates.
- Template changes:
  - MERGE mode and floor slabs.
  - Metric UVs plus procedural textures (plaster, stone, window, roof).
  - Painted equirect env map (fixes the midday glass).
  - ACES tone mapping, leaf-card trees with branches, cloud dome, dry grass.
  - ReNew recoloured; Discovery shop added.
- Builds after each change: `python3 build_route.py` (only when the route data changes), then `python3 build_gcr2.py`. Preview via `.claude/launch.json` "gcr-model".

## Next
1. Street View accuracy at z 1300–2272:
   - Vatika Atrium: the 2022 pano shows tan stone; recheck against 2026 imagery.
   - Also check Ocus, Vatika Towers, La Lagune, Time Centre, Vipul, Centrum, Orchid, Suncity BT.
2. New route colours:
   - Segment A frontages.
   - T1 glass tower on SPR.
   - Magnum Towers.
   - Archview south towers.
   - DoubleTree facade from photos.
3. Grand Arch refinements:
   - Tower B lobby and entrance details.
   - Clubhouse detail.
   - Varied balconies.
   - Drone-photo comparison.
4. Performance: about 13M triangles, mostly hedges and trees. Consider thinning the medians.
5. Traffic on the new route; hollow-interior walk-through check.

## Progress log (loop iteration 2)
- Street View accuracy, original stretch:
  - Vatika Atrium rebuilt: curved blue-glass south tower with HDFC, tan sandstone north block, grey glass connector.
  - La Lagune whitened to 0xe9e3d6.
  - Checked OK: Ocus, One Horizon, Camellias, South Point, Palm Springs, Paras.
- New route:
  - Segment A first-row buildings are now `shopBlock`: 4–5 floor ACP and glass blocks with shop fascias (cached sign textures).
  - Ad boards on the viaduct piers.
  - SPR: T1 is now a 36-floor slim glass tower; the residential towers are finished beige-grey (`resB`).
  - Grand Hyatt rebuilt from photos: bronze frame grid, central slot, red monument sign.
  - PREMIUM frontages (stone pillars + railing + drive opening) at Grand Hyatt, DoubleTree and the Archview towers.
- Grand Arch: water channel with jets, cascade, basement ramps, EV chargers, cycle stand, swings.
- Performance:
  - Low-poly trunks and twigs.
  - Static batching after `flushPools` (4,783 meshes merged into 156).
  - Draw calls about 1,100 (were 3,200); triangles about 6.9M (were 13M).
- Hollow check passed: Arch leg, route house and Camellias interiors are closed.

## Next
1. `sign()` creates a unique material per sign. Convert to cached textures or an atlas to cut more draw calls.
2. Accuracy:
   - Vipul, Centrum, Orchid, Suncity BT, Time Centre (from a gap in the trees).
   - Archview south towers and Magnum Towers colours.
   - DoubleTree facade photos.
3. Grand Arch: compare with a drone photo; tower letters and heights; clubhouse refinement.
4. Traffic on the new route (cars, autos, the Dayma jam).

## Progress log (loop iteration 3)
- `sign()` packs into shared 2048px atlases (`SATL`).
- Instanced traffic system `instTraffic()` now serves both stretches (segment 1 lanes + route lanes, Dayma northbound jam, parked cars on service lanes).
- Car paints cached by colour; identical Lambert materials merge in the static batch. Draw calls: about 480 (drive), about 650 (Arch), about 720 (Dayma).
- Street View checks:
  - Matching: Orchid, Centrum spire, Suncity BT and the station stair (OK); Vipul and Time Centre hidden by trees.
  - Archview south: three cream 33–35 floor towers (`cream` style, stepped crowns), grey glass office, HT pylon line on the south belt.
  - Magnum: six slim glass towers of 8–22 floors.

## Next
1. Grand Arch:
   - Compare with drone/aerial photos (tower count, heights, letters, colour of the Arch glass).
   - Lobby interiors visible through glass; Tower B extra detail.
2. DoubleTree facade from photos (dark blue glass, timber soffit).
3. GTA feel: road surface detail near the camera (cracks, oil, tyre marks), puddles, litter on the verges, stray dogs or cows (Gurgaon), street vendors at Ghata.
4. Remaining accuracy: Time Centre and Vipul from other angles; Sector 56 side of GCR south.

## Progress log (loop iteration 4)
- Grand Arch vs aerial photos:
  - Tower glass is now blue-grey (`gTower` 0x52708e).
  - The central green is a leaf-shaped lawn in a stone plaza, with palms in square planters and maroon/red beds.
  - Removed the water channel I had invented.
- DoubleTree rebuilt: stone podium, dark blue glass curtain tower, timber soffit band, rooftop pool, sign.
- Street life: 56 dogs (standing / lying), 9 cows on the B/C verges, 8 vendor carts with umbrellas, chai stalls with blue tarps, litter on the shoulders, dirt mounds.

## Next
1. GTA polish:
   - Better car models (rounded cabin, lights).
   - Lamp heads that light at golden hour.
   - Window lights at dusk.
   - Better cow and dog shapes.
2. Close-up detail on the Grand Arch Arch: recessed balcony bays and a lighter inner glass on the bridge; check the top crown band against photos.
3. Sector 56 (west) side of GCR south: verify the frontage against Street View (construction site, blue hoarding, glass building).
4. AIT Chowk: verify the island details and signals against Street View.

## Progress log (loop iteration 5)
- `instTraffic` cars: tapered body/hood, sloped glasshouse (`cabG`), bumpers, head/tail lights, number plates.
- Golden hour:
  - Glazing gets an emissive lit-window map (`litTex`, intensity 0.55 at golden hour, 0 at midday).
  - Lamp heads turn warm.
- Palms: drooping textured frond cards (`FROND_G`/`FROND_T`) with alpha shadows; 13 fronds per crown.
- AIT Chowk north approach compared with Street View: layout OK.

## Next
1. Arch detail:
   - Ground-floor lobby interiors visible through the glass (reception desk, lights).
   - Balcony glass on the bridge.
   - Ireo logo on the crown.
2. GCR south, west side (Sector 56): construction site with blue hoarding and a glass commercial building at about s 450 (Street View).
3. Road markings at junctions: yellow box, left-turn arrows on Dayma/Archview; bus stops on Archview (blue roofs at x≈5).
4. Rain gutters / streaks on the older houses; water tanks are already on roofs.

## Progress log (loop iteration 6)
- Arch lobbies: projecting see-through glazed boxes (3.2 m deep).
  - Inside: marble floor, reception desk, IREO back wall, lift doors, sofas, plant, glowing ceiling panels, chandelier.
  - Porte-cochere canopy across the drop-off drive.
- SITE56 (GCR south west side, s 418–482):
  - Blue corrugated SAFETY FIRST hoarding with a black gate.
  - 5-floor concrete frame with scaffolding, rebar, material piles.
  - OSM buildings inside it skipped.
- Junctions:
  - Yellow box criss-cross at GCR/SPR.
  - L/S/R lane arrows on the A, B and C approaches along the route.
- Archview: two blue-roof bus shelters opposite the Grand Arch gate (x≈5).
- Fix: `M.line` / `M.yellowPaint` now have polygonOffset -4. Paint was hidden under the junction pads' polygonOffset.

## Next
1. Archview frontages east of the Grand Arch gate (towards Intellion Park): check against Street View.
2. GCER/SPR north side between the junction and Dayma: check the frontage (wall vs open land).
3. Overall GTA look:
   - Depth-of-field-free, but stronger atmosphere (heat haze / fog tint near the horizon).
   - Better sun-shadow resolution near the camera (cascade-like: shrink the shadow camera when low).
4. Grand Arch: tower crown lettering check; clubhouse glass and pool deck umbrellas.

## Progress log (loop iteration 7)
- `instPeople()`: instanced people (torso, head, hair, legs, arms; leg/arm swing for walkers).
  - About 320 on the segment 1 footpaths and about 600 on the route footpaths.
  - Station crowd, bus-stop people, people at vendor carts, Grand Arch gate guards.
- Adaptive sun shadow frustum: ±80 m below 12 m camera height, ±130 m below 40 m, ±200 m above.
- Street View: SPR north side between the junction and Dayma is an unpaved verge with open scrub, no wall. Profile B updated (`scrub()` edge). Archview east of the gate is OK.
- Grand Arch: timber pool deck, umbrellas, loungers, side tables.

## Next
1. Pedestrian polish: people under the Arch / in the central green; joggers.
2. Dayma Rd west side (village houses), Street View check: colours, shops.
3. Night mode? (A third time of day with street lights; the user asked for midday plus golden hour.)
4. Look for z-fighting or flicker spots (asphalt overlaps at junction pads vs segment strips).

## Progress log (loop iteration 8)
- Dayma Rd west side near Archview is Ireo Grand View High Street, not village houses (Street View).
  - 3-floor block: terracotta steel posts, beams and pergola; glass shopfronts; white upper band; shop signs; name sign.
  - In front: a palm strip, a premium railing frontage, and an 11 kV gantry with a transformer.
  - OSM houses inside the block skipped (`HSP.poly`).
- Grand Arch residents (`GA_PEOPLE`, 58): joggers on the loop, the green, the Arch court, the club, kids at the play area.
- Junction pads raised to y 0.031 (they were 0.024–0.026 against strips at 0.022) to stop asphalt flicker.

## Next
1. The east side of Dayma Rd (Ascott, the residential towers south of Archview): check against Street View.
2. GCR south: the Sector 55 commercial row's colours vs Street View at a second point (s ≈ 250).
3. Graphics:
   - Subtle ground ambient occlusion: dark gradient planes under cars, trees, buildings.
   - Heat-haze tint near the horizon.

## Progress log (loop iteration 9)
- Contact-shadow AO blobs:
  - A soft radial-gradient plane under every tree (`treeAO` pool) and under every instanced car and auto.
  - No shadow casting or receiving; polygonOffset -5.
- Street View checks:
  - Dayma Rd east side, south of Archview (segment C2): a green bar railing on a yellow-black kerb, with trees behind. Added `greenRail()` as the C2 east edge.
  - GCR south east side at OSM bus_stop "Sector 55/56" (-71.9, 2578): a shelter with a green roof and a PRIME DEVELOPMENTS header. Added the shelter (roof, header sign, glass back, bench) plus 7 waiting people (`BUS_PEOPLE`).
- Verified in the browser (screenshots): C2 railing and kerb, bus shelter, people.

## Next
1. Viaduct alignment around s 200–300 on segment A (portal piers east of the SB carriageway?): Street View check.
2. Time Centre / Vipul from a non-tree-blocked angle.
3. Heat-haze tint near the horizon at midday.
4. Grand Arch: crown lettering, inner soffit lighting at golden hour.

## Progress log (loop iteration 10)
- Rapid Metro depot connectors re-traced from OSM; this replaces the two guessed Bezier branches.
  - Sources: ways 486368159 + 1183378528 (west) and 392109914 + 1183378529 (east).
  - OSM's main line runs about 5 m west of our median line, so connector points shift 5 m east, ramped in over the junction.
  - **West connector:** single-track deck beside the main viaduct over the NB inner lane, carried on hammerhead cap extensions on the main piers. Merges at s ≈ 470.
  - **East connector:** crosses the AIT ring west side, swings out over the east footpath and service road (t ≈ -30 at s 84), then over the SB carriageway (t -16 at s 208, -9 at s 270) and merges at s ≈ 460.
    - Carried on portal frames straddling the SB carriageway / service road. This matches the Street View "piers east of SB" observation.
  - Both run west to the depot at x ≈ -290 with an end abutment.
  - Piers are skipped on the ring and the west arm road.
- Verified from the air (junction, merge) and at street level (east footpath, NB carriageway, west arm).
- The console `PLANE1` error is stale: line 1605 is a comment in the current build.

## Next
1. Time Centre / Vipul from a non-tree-blocked angle.
2. Heat-haze tint near the horizon at midday.
3. Grand Arch: crown lettering, inner soffit lighting at golden hour.
4. Rapid Metro depot (yard sheds) west of AIT: only visible from a distance; low priority.

## Progress log (loop iteration 11)
- Grand Arch opening, reworked from photos (Google Images: Ahuja Residences, Property in Gurgaon, Ireo Projects renders).
  - **Inner faces:** keep the pale stone, now with a grid of tall dark windows (white sill and head), 5 bays per floor per face.
  - **Balconies:** a stack of cantilevered balconies at the green-side (north) corner of each inner face.
    - 9.5 m long, projecting 2.4 m into the opening.
    - White slabs, white end fins at both ends, frameless glass rails, full-height sliding glass behind.
    - Floors 1–23.
  - **Soffit:** now white (was stone).
  - **Hung box:** a two-storey box (12 m deep) hung under the bridge across the full opening width, with two window rows on both long faces. This replaces the small recessed panel.
  - **Downlights:** `M.lamp` dots in the soffit and under the hung box.
- `sign()` now shrinks text to fit the 1024 px canvas (`fillText` maxWidth). The crown sign was clipped to "O THE GRAND AR"; this also fixes any other overflowing signs.
- The `GAV.front` preset was inside Tower A's view line, so it moved to the central green.

## Next
1. Grand Arch outer faces: corner balcony stacks on the outer sides (photo 2 shows stacked trays at the leg corners)? Needs a check.
2. Time Centre / Vipul from a non-tree-blocked angle.
3. Heat-haze tint near the horizon at midday.
4. South of the Arch: the empty field through the opening. Check what is really there (Sector 58/59) and add it.

## Progress log (loop iteration 12)
- North of the Grand Arch (the view through the opening was an empty field). Esri imagery (`sat2/ga_north*.png`) shows:
  - keekar scrub woodland along the Ghata nala (algae-green water), a duckweed pond and the Ghata bundh lobe;
  - an HT line on lattice towers;
  - dirt tracks, a barbed-wire fence line and whitewashed plot walls on the open land to the east;
  - labour-quarter sheds at the north edge.
- `ganorth.py`: samples tree positions from the satellite canopy, written to `ganorth_data.js` and injected by `build_gcr2.py` at `/*__GANORTH__*/`.
  - Canopy test: brightness < 70, g−r > 12, g−b > 20, 5×5 fraction > 0.55, Poisson spacing 6–8 m.
  - Result: 1,324 trees and 1,400 bushes, kept out of the Grand Arch compound (x −122..232, z > 4236), the nala and the ponds.
- route_block.js (after the Ghata substation):
  - **Ground:** a procedural scrubland decal (khaki grass, dark leaf litter under each canopy), feathered at the edges and cut away over the compound.
  - **Water:** a variable-width nala and lobe (mud bank, dark water, patchy scum), duckweed ponds, and reeds along the banks.
  - **HT line:** 7 lattice towers (angle towers at the bends) with 4 sagging conductors.
  - **Tracks and boundaries:** 6 dirt tracks, an RCC-post barbed-wire fence, and 2 whitewashed plot walls (wallTex: posters, stains, tags).
  - **Sheds:** 16 labour-quarter sheds with tin or tarp roofs held down with tyres.
- Verified: the aerial view from above the Arch, the woodland interior, the nala bank and the pylon at ground level. About 740–910 draw calls, 7.65 M triangles.

## Next
1. Ghata village houses (x < −150, z 3800–4250): dense 2–4 storey brick and plaster houses, visible from the Arch top.
2. Time Centre / Vipul from a non-tree-blocked angle.
3. Heat-haze tint near the horizon at midday.
4. Grand Arch outer-corner balcony stacks: check against photos.

## Progress log (loop iteration 13)
- Ghata urban village, labour colony and scattered houses north of the woodland (`sat2/ghata_all.png`, x −340..520, z 3380..4260).
  - OSM has only 18 footprints here, so plots come from `ghata.py`.
- `ghata.py` → `ghata_data.js` (injected at `/*__GHATA__*/`):
  - **Dense village:** traced outline, rotated lane grid (−0.33 rad), plots about 8.4 × 11.2 m with jitter; a 3.4 m lane every third plot, 4 % gaps.
    - A plot is built wherever the imagery isn't vegetation.
    - Floors: 2–5 (weights 20 / 40 / 30 / 10).
    - The tin rows on the colony's east side (COL2) are single-storey.
  - **Labour colony:** back-to-back one-room tenements in rows along (0.387, 0.922), matched to the imagery; 1,322 rooms, 12 % with two floors.
  - **Scattered houses (SW):** built only where a grey, white or tarp roof is visible.
  - Total: 1,350 houses, plus plots dropped where a woodland tree stands.
- JS (route_block.js, after the nala), all instanced closed boxes:
  - Per-floor facade textures (1–5 floors): slab bands, grilled windows with frames, ground-floor shutters and doors, AC units, balcony grilles, damp band, rain streaks, painted shop names.
  - Colour tints per house.
  - Roof kit: roof slab, parapets (some low), black water tanks, stair rooms, blue tarps, rebar stubs, dish antennas.
  - Colony: one-room bodies with door and window texture, tin-sheet roofs (grey, white, blue, rust) with tyres.
  - Dusty concrete lane ground under the village and colony outlines.
- Verified: an aerial view over the village, lane level inside the village, and the colony from above. About 840 draw calls, 8 M triangles.

## Next
1. Village life: people, motorbikes, cows and handcarts in the lanes; cables strung between houses.
2. Time Centre / Vipul from a non-tree-blocked angle.
3. Heat-haze tint near the horizon at midday.
4. Grand Arch outer-corner balcony stacks: check against photos.

## Progress log (loop iteration 14)
- Grand Arch residential towers (B, C, D, F, G1, G2), checked against photos (Google Images: Diwan Realty balcony shot, Ireo renders).
  - **Railings:** the frameless glass rails rendered as thick dark-navy bars wherever their back faces reflected the dark lower env.
    - `rail` is now clear glass: 0xd3e9ec, opacity 0.24, envMapIntensity 0.28, depthWrite off.
    - The Arch's balcony and curtain rails use the same material.
  - **End walls:** were plain white with one slot window per floor. Now cream (0xf1e6d2) with an irregular pattern of small punched windows (about one per 4.6 m per floor, 22 % skipped, jittered size and position), matching the "perforated" end walls in the photos.
- Verified: tower B and C close-up from the east, and the tower group from the north-east.

## Next
1. Village life: people, motorbikes, cows and handcarts in the Ghata lanes; cables strung between houses.
2. Midday heat haze: horizon tint.
3. Grand Arch mid-rise blocks A, H, J: check the jaali panels and white cube balconies against the "Grrow Property" photo.

## Progress log (loop iteration 15)
- Graphics pass (GTA-like grounding and atmosphere):
  - **Asphalt** (`T.asphalt`) darkened from #8f8e89 to #74736e, with extra wear blotches; it rendered near-white at midday under ACES.
    - GCR south's pale surface is the concrete carriageway and is deliberate.
  - **Midday NCR haze:** fog 0xd3d4cd at density 0.00165 (was 0xcbd5dc at 0.0014); sky horizon 0xdcdcd4, mid 0xa6c2dc.
  - **Grade per time of day:** canvas CSS filter contrast 1.07 / saturate 1.10 at midday, 1.09 / 1.16 at golden hour; vignette 58 % → 0.32.
  - **Building contact shadows:**
    - `footAO()` in `prism()` (ground-standing, h > 2.6), `banded()`, `officeTower()` and `detailed()`, de-duplicated by centroid.
    - Each footprint edge gets a 2.2 m unlit gradient apron (alpha 0.62 → 0), merged into one mesh drawn before `flushPools`. About 5,300 edges.
    - Instanced village houses get an `AOF_G`/`AOF_M` frame (unit-square hole, apron 0.2 × size); `flushPools` treats `AOF_M` like `AO_M` (no shadows, renderOrder 1).
  - Debug note: the gradient textures work. At alpha 0.46 the apron was simply too faint, so it was raised to 0.62.
- Verified: GCR south, Archview, the segment 1 underpass (darker asphalt), village base contact shadows, and Grand Arch tower bases.

## Next
1. Village life: people, motorbikes, cows and handcarts in the Ghata lanes; cables strung between houses.
2. Grand Arch mid-rise blocks A, H, J: check against photos.
3. Glass windows in segment 1 office facades show odd grey diagonal "reflection" patches up close (`T.win`?): check.

## Progress log (loop iteration 16)
- Odd hatched window patches near AIT (−160, 2440): not a bug. That camera sits inside the 12-floor resTower's footprint (OSM −155, 2443), and the patches are window boxes seen from behind the wall. Exterior views are clean.
- Ghata village life (added to the street-life block; rejection-sampled in the lanes against a 16 m house hash grid):
  - 640 people standing in the lanes, plus people at colony doorways (719 in all, `GH_PEOPLE`).
  - 140 parked motorbikes and scooters (body, seat, two wheels, handlebar, headlamp) aligned to the nearest wall.
  - 22 cows, 40 dogs, 12 handcarts, plastic chairs and charpais.
  - 90 RCC electric poles (crossarm, meter box). Each feeds up to 6 nearby houses with sagging service cables, plus pole-to-pole double lines (one LineSegments draw).
- Facade variety: 3 texture variants per floor count (15 textures); painted shop names only on 30 %, from 10 names.
- Verified at lane level and from rooftop height. About 860 draw calls.

## Next
1. Grand Arch mid-rise blocks A, H, J: check against photos.
2. Segment D (Archview to the Grand Arch gates): Street View re-check of the frontage colours and textures.
3. Golden-hour check of the whole route after the haze and grade changes.

## Progress log (loop iteration 17)
- Grand Arch mid-rise blocks A, J, H, reworked from photos (Google Images: Grrow Property, 100acress, Right Solutions). The photos show white cubic masses with an irregular scatter of mixed-size windows and two-storey white boxes cantilevered out of the faces.
  - **Windows:** per bay and floor, a random type, with ±0.45 m jitter:
    - small square 1.1 × 1.1 (25 %)
    - tall slot 1.2 × 2.2 (25 %)
    - wide strip 2.4 × 1.3 (15 %)
    - full-height 2.8 × 2.6 (10 %, always on the ground floor)
    - blank (15 %)
    - grey jaali screen (10 %)
  - 28 % of windows sit in deep (0.45 m) projecting white frames; the rest get sills.
  - **Cantilevered cubes:** about one per 22 m of face, 4–7 m wide, two floors tall, projecting 1.6–2.2 m, with a big front window and side windows. Windows are skipped where a cube sits.
  - **Roof slab:** the cantilevered slab's underside is now white; it showed the brown roof material from below.
- Verified: Tower A front from the green, and Tower H/J from the north-west at height.

## Next
1. Segment D (Archview to the Grand Arch gates): Street View re-check of the frontage colours and textures.
2. Golden-hour check of the whole route after the haze and grade changes.
3. Grand Arch clubhouse and pool: check against photos.

## Progress log (loop iteration 18)
- Archview Dr (segment D), Street View Apr 2026 at s 150, 450 and 750.
  - **North side west of the Grand Arch:** not a hedge separator, service road and boundary wall. It is:
    - a yellow-black kerb, then a wide open verge of dry grass and dirt;
    - a line of green-painted MS posts (some braced, no mesh);
    - a huge informal two-wheeler parking area (around s 250–650), plus parked cars;
    - tarp shanties (around s 700) and a concrete pole line with many wires;
    - trees, and a dark grey IREO hoarding along the vacant Ireo plot at the west end;
    - glass offices beyond.
  - **South side:** the median hedge with trees, then the westbound carriageway, the white Max Estates hoarding, the HT pylon line (already modelled) and tall cream residential towers. Not changed this time.
- Implementation:
  - In `buildSeg`, `DNC` (s of x = −120) restricts D's outer north bands (`sep`, `svc`, `foot`, `belt`), the hedge, the service lane dashes, footpath furniture and the wall to s > DNC.
  - The new `archNorth(pl, 0, DNC)` builds:
    - dirt and patchy grass ground, the kerb, posts with braces;
    - about 1,200 nose-in bikes in 4 rows plus 70 scattered;
    - 46 angled parked cars with AO;
    - 7 tarp shanties on bamboo poles;
    - RCC poles every 38 m with 3 sagging wires, trees;
    - an IREO hoarding 330 m long, with "ireo" logo panels and posts.
- Verified: north side at s 150 (hoarding, posts, cars), the parking at s 450, and the drive view east.

## Next
1. Archview south side: the white Max Estates hoarding with logo panels, and the brick sales-gallery building, at s ≈ 400–500.
2. Golden-hour check of the whole route after the haze and grade changes.
3. Grand Arch clubhouse and pool: check against photos.

## Progress log (loop iteration 19)
- Archview Dr south side, Street View Apr 2026 at s 300, 450, 600 and 900:
  - s 300: a scrubby verge, then a green iron railing and the tall cream towers (TRACED). Close enough; left as is.
  - s 430–600: the long white Max Estates site hoarding (navy MAX logo panels) behind a dirt car park; a red-and-white P sign; a red-brick sales gallery just west of it.
  - s 600: a side entrance to a residential tower complex. The towers at s 622 / t 89 and s 809 / t 88 are about 30 storeys; the model had 9 and 12.
  - s 900: a railed garden island, an "ireo" sign, the Discovery store, a tall tower. Not changed.
- Implementation (route_block.js):
  - `DS0`/`DS1` (430–600) cut D's outer south bands, hedge, service lane dashes, footpath furniture and wall.
  - `maxFront()` builds the kerb, dirt lot with grass edges, 34 parked cars, the hoarding (3 m logo-panel texture plus posts), the P sign, and the brick sales gallery (brick texture, glass front, roof slab, timber pergola).
  - The parked-car builder is now the shared `parkCar()`, used by `archNorth` too.
  - `FOVR` floor overrides set the two OSM towers to 30 and 32 floors (resTower).
- Verified: s 600 looking south (tower, pylon, lot, hoarding) and from the north carriageway across the median at s 450.

## Next
1. Golden-hour check of the whole route after the haze and grade changes.
2. Grand Arch clubhouse and pool: check against photos.
3. Archview s 900 south: the railed garden island and the Discovery store (check the existing model).

## Progress log (loop iteration 20)
- Golden-hour pass over AIT, GCR south, the SPR junction, Dayma, Archview and the Grand Arch aerial: warm grade, haze, lit windows, no artefacts. No changes needed.
- Grand Arch clubhouse and pool, reworked from photos (Realistic Realtors, Mappls, IREO Projects, an aerial with a green roof) and the satellite footprint (153–190 × 4324–4357, pools west of it):
  - **Clubhouse:** blue-green glass curtain wall (0x3e7376) with a drum-like rounded west end toward the pool (rrect, r 12), white slab bands, vertical mullions every 1.6 m, and transom lines.
  - **Roof:** a garden (lawn, potted shrubs, low planting), a glass parapet, a stair/lift head and a timber pergola.
  - **Pool area:**
    - L-shaped pools (135–146 × 4310–4320, 146–160 × 4314–4326) with tiled coping;
    - a planted island with a frangipani in the long pool;
    - stone deck with a timber strip;
    - 16 loungers with cushions and 6 umbrellas (white / navy) with side tables;
    - a low glass pool café pavilion with tables.
  - Fix: a lam lawn on a `prism` roof must be DoubleSide; the triangulated top can face down.
- Verified: eye level across the pool, and an aerial from the south-west.

## Next
1. Archview s 900 south: the railed garden island and the Discovery store (check the existing model).
2. The Grand Arch tennis courts and play area: check against the satellite.
3. Night mode? Not requested; skip unless spare time.

## Progress log (loop iteration 21)
- Archview south at s ≈ 840–990 (by the Grand Arch end), from Street View plus satellite (`sat2/arch_s900*.png`).
  - The OSM "beige 6-floor" 86 × 65 m footprint is a cluster of low warehouse / showroom sheds (sand roofs, almost no shadow). It is now 2 floors via `FOVR`.
  - **Frontage** (s 840–990): a green MS railing (`greenRail`, now with a `dir` parameter so the trees stand behind it) instead of the plastered wall.
  - **`discoveryFront()`:** a dark IREO boundary-wall sign at the lot entrance, a dirt lot with 8 parked cars, and the DISCOVERY store (dark fascia with gold serif letters, glass shopfront, canopy).
- Bug fix: the `FOVR` floor overrides from iteration 19 never ran. An inline comment put on the same line swallowed the loop. The match radius was also cut from 14 m to 3 m: the wide radius had bumped two neighbouring houses to 32 floors.
  - Verified per building: s 622 → 30, s 809 → 32, s 927 → 2, the houses keep 4 and 2.
- Verified: s 900 looking south (railing, low block, Discovery, tower), s 600 (30-floor tower), and the north carriageway view of the 32-floor tower.

## Next
1. Grand Arch tennis courts and play area: check against the satellite.
2. Segment C (SPR → Dayma) frontage: re-check against Street View, like D.
3. The Grand Arch frontage itself (gate to gate, x −112..234): kerb, railing and IREO CITY sign, Street View re-check.

## Progress log (loop iteration 22)
- Grand Arch frontage on Archview (x −110..232), Street View Apr 2026 at x −60, 25 and 110.
  - **Boundary wall:** not a white wall with a black MS railing. It is a low (about 1.3 m) grey stone-block wall: light grey blocks with staggered charcoal panels, a pale coping and darker pillars.
  - **Planting:** dense perimeter trees and shrubs behind the wall screen the mid-rise blocks. Now two rows of trees (scale 1.3–2.0, about 4–6 m spacing) plus a shrub line.
  - **Verge:** no service road in front of the Grand Arch, just a dirt verge with a hedge strip at the kerb.
    - D north `svc` is now dirt for s > DNC, with no lane dashes.
    - A green chain-link fence (`meshFence`) runs along the kerb from x 70 to 232.
  - **IREO CITY letters:** white "ireoCITY" with the red ♥ pin, standing on the roof of the dark-framed bus shelter in front of the gate. The north Archview shelter is now dark grey, with a grey panel and an "ireo" logo. The old stone-plinth sign was removed.
- Verified: the bus stop with the roof letters, the wall and fence at x 110, the frontage at x −60.

## Next
1. Grand Arch tennis courts and play area: check against the satellite.
2. Segment C (SPR → Dayma) frontage: Street View re-check.
3. Grand Arch Gate 1: check the gate itself (boom barrier, guard cabin, sliding gate) in Street View.

## Progress log (loop iteration 23)
- Grand Arch gates, checked against Street View, OSM and satellite (`sat2/ga_west*.png`):
  - **East gate (x ≈ 49–60):** OSM service roads enter here. Correct as modelled.
  - **West gate:** wrongly at x −10 (Street View shows continuous wall and planting there). OSM's service road enters at x −65, and the satellite shows the drive running between Towers H and J at x −66..−58. Moved to gx −62.3:
    - wall gap −65.8..−58.8, plus the guard cabin, boom and drive;
    - `build_route.py` gap moved, `route.json` regenerated (same counts: 231 buildings, 76 gaps, 62 stubs);
    - the gate guard moved too.
  - **Tower H** footprint trimmed to x −100..−67.5 (satellite); it overlapped the drive by about 5 m.
  - The frontage service road behind the fence (OSM, z ≈ 4555–4573) matches the paved footpath band; left as is.
- Tennis courts: the satellite confirms the blue courts at x −30..10, z 4295–4335. No change.
- Verified: an aerial over the west gate (drive between H and J, gate in the stone wall) and the eye-level view through the gate.

## Next
1. Segment C (SPR → Dayma) frontage: Street View re-check, like D.
2. Segment B (SPR west of the junction) frontage: Street View re-check.
3. Performance check: draw calls and triangles after the latest additions; trim if over about 1,000 calls.

## Grand Arch detail standard (the bar for every important society; user, 2026-11-23)
What makes the Grand Arch read as "real" (apply this checklist to each landmark):
1. **Footprint and position from satellite** (`satstrip.py` crop at 2 px/m), cross-checked with OSM; entrances and drives where OSM and satellite put them.
2. **Massing from photos:** cantilevers, setbacks, rounded ends, bridges, crowns. Floor count counted on Street View.
3. **Facade system modelled, not painted:** slab bands per floor, mullions, real window openings (varied sizes where the building has them), balconies with slabs, rails and doors behind, AC units, planters.
4. **Materials true to colour:** glass tint per building, cream / stone / white plaster, punched-window spines, jaali screens.
5. **Ground floor:** lobby glazing, canopy or porte-cochère, signage with the real name.
6. **Roof:** parapet, services, roof garden, pergola, crown lettering.
7. **Grounds:** boundary wall type from Street View, gates with cabin and boom, drives, landscaping, pools and amenities, people.
8. **Closed and solid:** solid cores, floor slabs, no see-through faces.
9. **Checked from every angle:** street level from the route, mid-height, aerial, and golden hour.

## Progress log (loop iteration 24): Mahindra Luminare, Sector 59
- Identified on Google Maps: south of Archview, the three tall towers at x ≈ −385, −290, −199 are Mahindra Luminare (pins "Mahindra Luminare" and "Mahindra Lifespaces").
  - West of them is Elevate by Conscient & Hines; north of Archview are Magnum Towers / Magnum Global Park and Ireo Campus.
- Photos (Manchanda, Housing, Hunt Vastu, Mahindra Lifespaces) show:
  - about 33-storey slab towers with cream walls, full-height sliding glazing and cream stone jaali strips;
  - continuous wrap-around balconies (white slab edge, frameless glass rail, steel cap);
  - a dark bronze full-height spine on the long faces rising past the roof, and a bronze crown frame;
  - a cream stone portal with "Luminare" lettering and a dark steel pergola beam over the drive.
- `luminareTower(obb, 33)` replaces the generic OSM / traced towers (2 OSM + 1 TRACED):
  - core prism with a metric-UV facade texture (7 m × 3.15 m tile: glass doors, windows, jaali);
  - full slab every floor, so it is closed from every angle;
  - glass-rail ring and steel cap per floor; bronze spines; bronze crown band; roof kit;
  - glazed stilt lobby and a canopy toward Archview.
- `luminarePortal()`: stone pylons, steel pergola with fins, "Luminare / by Mahindra Lifespaces", flank walls, and a gap in the Archview south wall.
  - Grounds: paver drive to the three lobbies, lawn, about 50 trees, a pool with deck and loungers (satellite), a hedge line and lamp posts.
- Verified: street level at the portal, mid-height, an aerial of all three towers, and inside the grounds. About 645 draw calls.

## Next (one building at a time, popular societies and offices, incl. the Golf Course Road segment 1 surroundings)
1. Magnum Towers / Magnum Global Park (north of Archview).
2. Elevate by Conscient & Hines (the cream towers south of Archview, west).
3. Grand Hyatt Gurgaon (Dayma).
4. Then the GCR segment 1 landmarks: DLF Camellias, One Horizon Center, Two Horizon, South Point Mall, Palm Springs, Paras, Ocus, Orchid, Suncity, etc.
5. Dayma Rd east frontage (paused): dirt verge and vendors at s 450, ireo hoarding at s 750.

## Progress log (loop iteration 25): Magnum Towers + Magnum Global Park, Sector 58
- Sources: Google Maps pins, photos (myHQ, JLL, CoFynd, magnumglobalpark.com), satellite (`sat2/magnum*.png`), Street View Apr 2026 from Archview at x −455 and −520.
- Findings:
  - **Magnum Towers 1 & 2:** about 11–12-storey blue reflective glass offices with white vertical frame piers. Axis Bank / ICICI at the base.
  - **Entrance:** a clipped hedge with blue "MAGNUM TOWERS" letters, and a tenant directory pylon (Safeguard Global, CIANS, Co-Offiz, Pentax Medical, AkzoNobel…).
  - **Magnum Global Park:** two taller grey-blue towers (22–24 floors) on a podium wrapped in horizontal grey louvres.
  - **Archview frontage in front of Magnum:** a landscaped verge (lawn, clipped hedge bands, palms, flowering shrubs) and a nose-in parking row. Not the open dirt verge with bike parking (that is west of here).
- New `officeGlass(cx, cz, u, L, D, F, op)` (reusable for every glass office):
  - reflective curtain wall; spandrel band and closed slab every floor;
  - silver mullion grid every 1.5 m; white frame piers every ~13 m, with an optional tall frame fin;
  - white parapet crown and roof plant;
  - lobby on the face toward `op.toward`: canopy, columns, glazing, name sign, retail sign band.
- `magnumComplex()` replaces the 3 traced boxes:
  - MT1 (40 × 30, 11 floors, rotated 37°) and MT2 (98 × 36, 12 floors);
  - Global Park towers (34 × 38 × 22 and 58 × 28 × 24) plus a 16 m louvred podium;
  - paved forecourt, hedge letters, directory pylon, flagpoles.
- `magnumFront()` covers Archview north s ≈ 507–637; `archNorth()` now skips that range (dirt, posts, bikes, cars, trees).
- Verified: street level at the entrance (letters, directory, Axis Bank), the frontage drive view, and an aerial of the complex.

## Next
1. Elevate by Conscient & Hines (the cream towers south of Archview, west of Luminare; TRACED 'cream' × 3).
2. Grand Hyatt Gurgaon (Dayma).
3. GCR segment 1 landmarks: DLF Camellias, One Horizon Center, South Point Mall, etc.
4. Dayma Rd east frontage (paused).

## Progress log (loop iteration 26): Elevate by Conscient & Hines, Sector 59
- Google Maps pin at about 28.4090, 77.1052. Photos (Hines, Conscient, Housing, Apartment in Gurgaon) and satellite (`sat2/elevate*.png`):
  - five slender ~35-storey white towers: a white pier-and-slab grid with grey glass and a dark recessed vertical slot down each face;
  - stacked corner balconies with glass rails and roof planting;
  - a terracotta / red sandstone clubhouse with an arcade, and a long pool;
  - a terracotta boundary wall with "ENTRY" and "elevate · soulful living" lettering behind planters;
  - Street View s 300: a scrubby verge and a green MS railing along Archview.
- The satellite roofs lean about 40–50 m north of the bases (tall-building parallax). Bases placed about 35 m south of the roofs:
  - (−730, 4750), (−706, 4708), (−637, 4722), (−640, 4790), (−688, 4838), each about 32–42 × 34–40 m.
- `elevateTower()`:
  - core with a metric-UV white grid facade (8 × 3.2 m tile), a slab every floor (closed);
  - dark slots on all 4 faces (rising 4 m above the roof);
  - L-shaped corner balconies with 2 glass rails each, every floor;
  - white crown band, roof planting and services.
- `elevateComplex()`: terracotta clubhouse (arcade, glazing, roof lawn), lawns, palms and trees, pool with deck, a paver walk. It replaces the 3 traced cream boxes.
- `elevateWall()`: a terracotta ENTRY / elevate wall with a hedge in front. Archview south s ≈ 247–407 gets `greenRail` instead of the plastered wall.
- Verified: street level from Archview (railing, terracotta wall, towers with slots and balconies) and an aerial of all five towers.

## Next
1. Grand Hyatt Gurgaon (Dayma, `hyatt` style): check against photos.
2. Ascott IREO City (Archview west end).
3. GCR segment 1 landmarks: DLF Camellias, One Horizon Center, South Point Mall, etc.
4. Dayma Rd east frontage (paused).

## Progress log (loop iteration 27): Grand Hyatt Gurgaon (Dayma)
- Photos (Booking, Tripadvisor, Hyatt, Expedia):
  - a slender slab with a deep faceted champagne-bronze window grid and a recessed central slot;
  - a dark two-floor mechanical / refuge band about a quarter of the way up;
  - a podium with horizontal grey louvres and a red GRAND | HYATT monument sign.
- The existing model (an earlier iteration) already had the bronze frame grid per bay and floor, the slot, the cantilevered podium roof, the red sign, the fountain and palms.
  - Added the dark band (floors 7–8) and podium louvres (0.7 m pitch).
- The Esri tile here looks older (construction around the Hyatt Residences site), so the tower position was not changed.
  - Grand Hyatt Residences (IREO, red crown in renders) needs a Street View check before modelling. TRACED resB at x −700..−612 may be them.
- Verified: an aerial from the north-west (band, grid, slot, louvred podium).

## Next
1. GCR segment 1 landmarks, one at a time: One Horizon Center → DLF Camellias → South Point Mall → DLF Magnolias / Aralias → Palm Springs → Suncity → Paras Twin Towers.
2. Ascott IREO City (Archview west end).
3. Grand Hyatt Residences: Street View check from Dayma.
4. Dayma Rd east frontage (paused).

## Progress log (loop iteration 28): One Horizon Center + Two Horizon Center (GCR segment 1)
- Photos (DLF, Hines, JLL, Ramsa): both towers are dark glossy, near-mirror blue-green glass with a fine grid. Tenant marks at the crowns:
  - One Horizon: ORACLE (red), GSK (orange), AkzoNobel (blue);
  - Two Horizon: DLF at the left and SAMSUNG at the right of the curved crown.
- The model already had:
  - One Horizon: the lens-plan tapered tower, floor bands and transoms, crown, double-height lobby with canopy, the west podium block, Horizon Plaza stairs and letters, Gate 3.
  - Two Horizon: podium, colonnade, crescent tower, helipad.
- Changes:
  - new dark reflective glass `OHG` / `OHG2` (metalness 0.5, roughness 0.05, env 1.0) replaces the light matte `M.glassBlue` on both towers;
  - One Horizon mullions thinner (0.07 × 0.16) and dark (0x34424c);
  - crown signage added on the road-facing (east) faces.
- Verified: an aerial of both towers, the road view under the Rapid Metro, and close views of both crowns.

## Next
1. DLF The Camellias: check against photos (facade bays already modelled).
2. South Point Mall.
3. DLF Magnolias / Aralias, Palm Springs, Suncity, Paras Twin Towers.
4. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 29): DLF The Camellias (GCR segment 1)
- Photos (DLF, Instagram, Triverse, Wegrow) show:
  - warm beige sandstone walls (not white) and beige stone jaali screens;
  - glazed balcony stacks with glass rails;
  - dark slate / charcoal sloped mansard crowns along the roofline;
  - no black vertical stripes. The deep slots between tower masses read as warm shadow.
- The model already had (earlier sessions): 9 towers (5 along the road, 4 on the golf arm, rounded east end with a rooftop infinity pool), a bay-by-bay facade (W windows, J jaali, B balconies, S slots), stepped jaali crowns and a podium.
- Changes:
  - Camellias-only palette: `M.camW` 0xdccdb3 (walls, fins, frames, bands), `M.camW2` (podium and parapet), `M.camSlot` 0x6e6457 (warm shadow, was 0x34332f black), jaali tinted beige.
  - New slate mansard crown (taper 0.9, 3.4 m) on every tower segment.
- Verified: an aerial from the south-west (beige towers, slate crowns) and the road view through the trees.

## Next
1. South Point Mall (GCR).
2. DLF Magnolias / Aralias, Palm Springs, Suncity, Paras Twin Towers.
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 30): South Point Mall (GCR segment 1, west side, z 320–485)
- Photos (Tripadvisor, CoFynd, Justdial, 99acres) show:
  - the tenant blocks are turquoise-teal glass in a white grid;
  - the pointed blue-glass tower carries prominent white diagonal X-bracing, a big white SOUTH POINT panel with the blue diamond logo near the top, and tall red / yellow sale banners low down;
  - the ribbed glass rotunda has a wide overhanging saucer roof.
- The model already had: the three tenant blocks with teal stripes, the angular fin screen, the rotunda curtain wall, the tapering wedge, MADONNA / OPEN TAP / LE MARCHE signs, forecourt parking.
- Changes:
  - `SPT` teal glass on all three blocks;
  - X-bracing on both wedge faces, following the taper (`spBrace` pool, 0.35 m members, 8 m bays);
  - a 9.5 m white name panel with logo, plus 2 ad banners;
  - saucer roof r 17.5 with an edge band.
- Verified: the road view from the east carriageway.

## Next
1. DLF Magnolias / Aralias (GCR).
2. Palm Springs, Suncity, Paras Twin Towers, Ocus, Orchid Petals.
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 31): DLF The Belaire (GCR segment 1, east side, z 280–380)
- Photos (DLF, 99acres, Housing, Magicbricks) show:
  - cream slab towers with rounded ends and full-height dark-blue glazing strips on both long faces;
  - teal-glass drum crowns on the rounded ends;
  - a grey granite "THE BELAIRE" monument wall on GCR with bronze letters, fountain spouts into a water trough, bollard lamps and a hedge.
- Changes:
  - The tower call is trimmed to the true slab length (0.4 D inset per end).
  - Wall 0xe8dfcf, trim 0xf7f5f0, glass rails.
  - New `crownGlass` option on the resTower roundEnds crowns, set to `BELG` teal glass.
  - `BELB` blue glazing strips (2.6 m wide, full height) at 30 % and 70 % of each long face.
  - Frontage: granite-textured 18 m monument wall with coping, gold "THE BELAIRE" sign, 4 bronze spouts with translucent jets, a trough with water, lamps, hedge.
- Verified:
  - aerial from the south-west (cream drums, blue strips, teal crowns);
  - road view from the median (the monument reads through the planting);
  - inside the grounds at the base, and mid-height (balcony bands, strips).

## Next
1. Palm Springs, Suncity (+ Suncity Business Tower), Paras Twin Towers.
2. Ocus, Orchid Petals, Genpact, ibis, La Lagune, SMARTWORKS.
3. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
4. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 32): Paras Twin Towers (GCR Sector 54, east side, z 1965–2065)
- Identification:
  - Google Maps puts "Paras Twin Towers", "Paras Buildtech" and "Urban Vault GCR Twin Towers" on one tall tower at frame (102, 2001).
  - Tower A (COWRKS, CoworksFivebelow) is the low glass block on the OSM footprint (centroid 153, 2033). OSM's 18 levels is wrong: Street View and photos show 5 floors plus a white parapet.
- Footprint: the Google Maps building outline, converted to frame coordinates, is a 36 × 34 m block turned about 32° off north.
  - Corners: W (91, 1992.5), N (116, 1970), NE (133, 1990), E (135, 2001.5), S (115, 2019).
  - It has a notch at the east corner: the wing is 27 m deep against 33.7 m for the sail and spine.
  - The spine faces GCR on the south-west face; confirmed by the sign's perspective in Street View from (35, 2010).
- Photos (Paras Buildtech, myHQ, JLL, CIRIL) and Street View (Apr 2026) show:
  - Tower B, 13 floors:
    - a cream stone spine with two columns of small punched windows and a recessed beige stone panel, and PARAS TWIN TOWERS on the parapet;
    - a curved blue-glass sail on the north side, quarter-ellipse in elevation, with white ribs converging at the apex and short tips above it;
    - a blue curtain-wall wing on the south side with a white projecting box frame at the upper floors, wrapping the corner.
  - Gate: a grey granite "PARAS BUILDTECH" monument with a slab roof and pink flower planters, a cream guard booth with a red/white striped awning, a boom barrier, and a red fire-extinguisher stand.
  - Frontage: parked cars and scooters along the service lane edge.
- Changes, gcr2_template.html (the old curtain-plus-torus model is replaced):
  - Tower B is built in a local frame (U along the GCR face, Dv into the plot):
    - spine with a front frame round a recessed stone-coursed panel, 48 punched windows with sills front and back, signs on both faces, roof kit inside parapet walls;
    - sail as a ruled custom BufferGeometry: smooth curved skin, two flat glass caps, slab edges per floor, 12 white ribs (merged into one mesh) with apex tips;
    - wing in reflective glass with slab bands, 1.5 m mullions, white parapet, and the white box frame on both faces;
    - lobby glass in the panel bay, a white canopy on steel posts with a "PARAS TWIN TOWERS - B" fascia, granite steps.
  - New glass `PTG` / `PTGA`: reflective MeshStandard with its own mullion and spandrel map, so texMat leaves it alone. Both are in GLASSES.
  - Tower A: 5-floor reflective glass on the OSM outline, dark frames and floor bands, white parapet with "PARAS TWIN TOWERS - A" (towards the gate) and "cowrks", an angular brown entrance portal on the NW face, palms.
  - Grounds:
    - paver drive from the gate round a fountain island (lawn ring, flowering hedge, basin, white sculpture) to the porch;
    - triangle lawn with hedge border and palms;
    - 14-bay parking court with cars;
    - footpath to Tower A;
    - walking people, a guard at the booth, people at the lobby (`PARAS_PEOPLE`, hooked into updateTraffic).
  - Frontage: cream plinth with a dark-green bar grille and pillars (z 1958–2001), the gate, booth, boom barrier, monument and planters, cars and scooters on the service-lane edge.
  - `PARAS_CLR` keeps satellite trees off the towers, drive, island, lawn, parking and footpath.
  - Removed: the old Paras roofKit and foyer calls and the duplicate EXT label.
- Verified:
  - from the gate (sail, spine sign, booth, barrier, monument);
  - Street View-matching monument close-up;
  - mid-height from the north-west (ribs, apex tips);
  - from the south-south-west (wing box frame);
  - inside the grounds (lobby, triangle lawn, Tower A portal);
  - golden hour from the south-west.
- Known issue: the Suncity Business Tower rectangle (x 52–130, z 2045–2132) clips Tower A's south corner and is a plain box. It is next.

## Next
1. Suncity Business Tower (true footprint; fix the overlap with Paras Tower A), then Orchid Centre / Centrum Plaza at Sector 54 Chowk.
2. Palm Springs Plaza, Paras Downtown Centre, Ocus Technopolis.
3. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
4. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 33): Suncity Business Tower (GCR Sector 54, east side, z 2035–2135)
- Sources:
  - Google Maps footprint (map layer, converted to frame coordinates);
  - Esri satellite: a red fascia line along x ≈ 50 and the long white south-east facade;
  - photos (Suncity Projects, myHQ, CoFynd, Manchanda, estate lion);
  - a 2017 photo sphere at the entrance;
  - the Apr 2026 Street View from the Paras gate (THIRD WAVE COFFEE and the rooftop billboard on the north wing's GCR end).
- Massing:
  - Two 7-storey wings in white ACP panels meet at the east, forming a V that opens to GCR. The inner apex is at (82, 2078.4).
  - The red canopy roofs the V mouth: a grey slab with a red soffit and a sloped red fascia, on white tube columns with ties, struts and X-bracing.
  - Under it is a 4-storey blue-glass atrium with a grey granite porte-cochère.
  - The polygon is shifted 3 m east of Google's to clear the Sector 54 metro stair tower.
- Changes, gcr2_template.html (the old 78 × 87 m box is replaced):
  - The wing polygon and per-edge facades come from an `E(i)` edge helper with outward normals by point-in-polygon:
    - ribbon windows (reflective `SBG` plus 1.5 m mullions) on the long faces;
    - teal ribbon bands on the north wing's GCR end;
    - two columns of square windows on the south wing;
    - ground-floor shopfronts.
  - Signs:
    - north wing: THIRD WAVE COFFEE fascia with a white awning and red pots; a rooftop billboard on a mast with lamps; SUNCITY at the top;
    - north wing V face: red IndusInd / kotak fascia;
    - south wing V face: BUSINESS TOWER (red disc logo, green letters), INDIAN GRILL ROOM board, BIKANERVALA;
    - south wing GCR end: MARUTI SUZUKI ARENA blue fascia.
  - New materials: ACP canvas texture (2.4 × 1.2 m panels), atrium glass `SBA` with a mullion map (so texMat keeps it reflective), `SBG` / `SBT` glass. All are in GLASSES.
  - Forecourt:
    - pavers in the V and along GCR, nose-in parking bays with cars (kept clear of the metro stair);
    - scooters, a hedge edge, two green guard booths with a guard, an IndusInd totem, NO PARKING boards, people walking in.
    - `SUNCITY_PEOPLE` is hooked into updateTraffic.
  - The tree filter (PARAS_CLR) now also clears the Suncity footprint and forecourt.
  - Removed: the old roofKit and label calls.
- Verified:
  - street level in front of the entrance (canopy, columns, bracing, atrium, porte-cochère, booths, people);
  - aerial from the north-west (billboard, THIRD WAVE COFFEE, teal bands, canopy);
  - from the Sector 54 Chowk side (Suzuki showroom, window columns);
  - mid-height and golden hour.
- Paras Tower A no longer clips: the new north wing is about 21 m clear of it.

## Next
1. Orchid Centre and Centrum Plaza (Sector 54 Chowk, west side), then Vipul Plaza (east, behind Paras).
2. Palm Springs Plaza, Paras Downtown Centre, Ocus Technopolis.
3. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
4. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 34): Centrum Plaza + Orchid Centre (GCR Sector 53/54, west side, z 1960–2152)
- Sources:
  - Esri satellite with OSM outlines overlaid;
  - Google Maps pins;
  - photos (myHQ, JLL, CoFynd, HSN, Instagram, Square Yards, 99acres).
- Centrum Plaza:
  - Block: the OSM outline turned 55.7° and widened 8 m to the south-west to match the roof. 6 floors in silver-white reflective glass grid (`CPG`, own map), white parapet with dark merlon squares, thin red stripe, white ground-floor fascia, dark ground-floor glass, tall dark-glass slots on the long faces.
  - South-east end:
    - a gold italic "Centrum plaza" logo, a round window and the emblem;
    - a royal-blue slanted glass panel across the east corner.
  - The cone, based on Esri's white circle at (−74.6, 2026.6):
    - lathe glass skin, drum to 18 m (r 11 → 10), then a straight cone to 48 m and a spire to 54 m;
    - 24 white ribs, rings every 3.6 m (flattened slab rings plus balcony rails with balusters on the drum floors), all merged into one mesh;
    - lobby doors and a canopy facing the plaza.
  - Plaza: checkered pavers from the GCR wall, round planters with flowering shrubs, palms, parking rows, people (`CENTRUM_PEOPLE`).
- Orchid Centre:
  - The old model used the axis-aligned bounding box of a diagonal footprint, an 85 × 110 m slab, which was wrong. It is rebuilt on the simplified convex OSM wedge, turned about 57°.
  - Massing:
    - two-storey colonnade of white round columns under the cantilevered offices (ground floors inset 3.2 m);
    - floors 2–5 in blue-green reflective glass (`OGL`, mullion map) with crisp white floor bands;
    - the top floor set back under a white roof pergola (posts, beam, louvres) carrying ORCHID CENTRE;
    - a white solid north-west end with a blue glass slot and logo.
  - Audi showroom with rings on the Sector 54 corner, a white entrance canopy on the GCR face, a basement ramp with white rails.
  - Forecourt: pavers, parking, orange vendor umbrellas, people (`ORCHID_PEOPLE`).
- Removed: the old blocks, lmFoyer calls, roofKits and EXT labels for both. The tree filter now clears both footprints, the plaza and the ramp.
- Verified:
  - aerial from the north-east;
  - street level from the GCR footpath;
  - mid-height at the cone (ribs, slab rings, merlons, round window, blue panel; it matches the photos);
  - Orchid from the Sector 54 side;
  - golden hour: the cone silhouette against the sunset, as in the HSN photo.

## Next
1. Vipul Plaza (east, behind Paras), Palm Springs Plaza, Paras Downtown Centre, Ocus Technopolis.
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 35): Vipul Plaza (Suncity, Sector 54, north-east of Paras across Suncity Road)
- Sources: the Google Maps search pin and map-layer footprint; photos (Vipul Ltd, myHQ, JLL, HSN, Justdial, PropertyWala).
- The old model was wrong: a blue-green glass slab in a grey-white grid with a glass drum. The real building is beige sandstone with punched windows, and the "drum" on the map is a round fountain court.
- Footprint (frame coordinates), an L-plan:
  - a 94 m slab along Suncity Road, tapering from 20 to 12 m, from F (142.5, 1935) to E (211.9, 1998.7);
  - a 40 m north wing, F/H (152.4, 1926.3) to A (182.8, 1899.4) and B (197.4, 1916.1);
  - the inner corner C is at (175.4, 1937.2).
- Changes, gcr2_template.html (old block and roofKit replaced):
  - 7 floors (3.8 m) in a sandstone panel texture (`ST`).
  - Road faces:
    - square dark punched windows with brown head strips on floors 1–4;
    - a dark-grey glass band with metal louvres on floors 5–6;
    - a maroon granite arcade with shopfront glass and kotak / cafe fascias.
  - Inner and end faces: windows on all floors.
  - The west corner (F) is a 5 × 5 m blue-green glass strip rising 3 m above the roof, with mullions and slab lines. The flanking beige piers carry the large blue italic "Vipul" and a V emblem on both faces.
  - Grounds:
    - road side: a curved drive with yellow/black kerb blocks, palms, hedge and nose-in parking;
    - inner plaza: beige pavers with brown granite strips, an Indian flag on a flagpole, brown raised planters with hedges, and trees in round planters;
    - a round fountain court at the south-east end (the Google circle);
    - people (`VIPUL_PEOPLE`).
  - Tree filter: clears the footprint, the road-side forecourt, the plaza and the fountain.
- Verified: street level at the west corner (matches the Vipul Ltd photo), aerial over the inner plaza, the road-side aerial, golden hour on the sandstone.

## Next
1. Palm Springs Plaza, Paras Downtown Centre, Ocus Technopolis.
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 36): Emaar Palm Springs Plaza (GCR Sector 54, east side, z 670–752)
- Sources:
  - photos (Emaar, CoFynd, myHQ, Manchanda, Hcorealestates, a night shot of the entrance);
  - the Google Maps outline: a narrow, long block parallel to GCR, about 20–24 m by 67 m;
  - the Esri roof (shifted north by the tower's lean);
  - two overlapping OSM outlines (the old model used their bounding box: a 40 × 90 m tower on a 49 × 102 m podium).
- Massing: a 19-storey tower (3.9 m floors, 74 m), 28 × 56 m (x 56–84, z 684–740), long faces toward GCR. It sits on a 3-storey sandstone podium, 42 × 82 m (x 54–96, z 670–752).
- Changes, gcr2_template.html (old block, lmFoyer and roofKit replaced):
  - Tower:
    - deep royal-blue reflective glass (`PSG` with its own spandrel and mullion map) behind slim cream fins (0.24 × 0.55 m every 1.6 m) on both long faces and the north end, up to floor 16;
    - cream corner piers;
    - a plain blue glass crown (floors 17–19) set back 0.6 m above a light band, with "vivo" signs on both long faces.
  - South end: a dark granite spine and two columns of stepped cantilevered glass bays (3 floors each, alternating 1.3 / 2.6 m projection, white edge bands).
  - Podium:
    - sandstone ashlar texture with punched windows and sills on floors 1–2, and a glazed ground floor between sandstone piers;
    - shop fascias: HDFC BANK, EBISU, The Circle.Work, NEEDS, Jeremy Grill;
    - entrance with a glass canopy on posts, the lit "THE PALM SPRING PLAZA" panel, and granite steps.
  - Forecourt: pavers, sandstone planters with palms, nose-in parking, people (`PSP_PEOPLE`).
  - Tree filter: clears the site. The EXT label is replaced by a new one.
- Verified:
  - from under the metro on GCR (fins, stepped bays);
  - the service-road street view (shops, entrance, parking);
  - mid-height from the south-west (spine, stepped bays);
  - north-west at golden hour (fins with blue glass between, reflective crown).
- Fixes during verification:
  - fins slimmed, because at 0.9 m deep they hid the glass from oblique views;
  - crown glass given a map, so it no longer picks up the generic lit-window texture;
  - the stepped bays capped at roof level.

## Next
1. Paras Downtown Centre, Ocus Technopolis.
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 37): Paras Downtown Centre (GCR Sector 53, west side, z 866–899)
- Sources:
  - photos (Justdial, CoFynd, myHQ, JLL, Cityinfo);
  - the Google Maps outline: a fan plan with a straight north-west face and a convex curve facing GCR;
  - the OSM outline: the low front wing wrapped round the curve;
  - the Esri roof (curved, with dark ledge bands).
- Changes, gcr2_template.html (old block, lmFoyer and two-line roofKit removed):
  - Tower:
    - 12 storeys (3.8 m) on the Google fan footprint (`TP`), in blue reflective glass (`PDG`) with a spandrel and mullion map;
    - curved dark-metal ledges at floors 3, 6 and 9 along the curve;
    - a 3.2 m light-grey crown band carrying PARAS DOWNTOWN CENTER, facing GCR;
    - a charcoal spine at the north corner.
  - Front wing (OSM):
    - 4 storeys of pale-teal glass (`TEAL`, own map) with a white coping, a glazed ground floor and a maroon fascia band with "ICICI Bank / Bank of Baroda";
    - the big navy PARAS BUILDTECH panel with the triangle logo;
    - a dark navy entrance cube (PARAS DOWNTOWN CENTER) with the yellow HOTELIVATE sign;
    - a glass canopy on posts.
  - Red ACP block with square windows at the south end.
  - Forecourt: pavers, potted shrubs at the entrance, parking, scooters, people (`PDC_PEOPLE`).
  - Tree filter: clears the site and the forecourt.
- Bug fixed: the old roofKit statement spanned two lines. Removing only the first left a stray `}}`, which threw "Unexpected token" once; both lines are now removed.
- Verified:
  - the street view from GCR (entrance cube, bank fascia);
  - mid-height from the south-east (curved tower, ledges, crown sign, red block, teal wing, PARAS panel; it matches the Cityinfo / Justdial photos);
  - golden hour from the north.

## Next
1. Ocus Technopolis, Central Plaza Mall, Augusta Point.
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 38): Ocus Technopolis (GCR Sector 54, east side, z 1186–1258)
- Sources: photos (Ocus Group, CoFynd, Manchanda, Realistic Realtors, Slotco, NoBroker, MagicBricks) and the Esri roof (a big curved drum convex toward GCR, with a block at the north end).
- The massing was already right: a half-elliptical drum (r 28 × 30, centre (96, 1220)) plus a granite block at x 90–122, z 1188–1205. This iteration brings the detail up to the Grand Arch standard.
- Changes, gcr2_template.html (old block, roofKit pair and foyer replaced):
  - Drum:
    - 8 storeys in reflective blue-green glass (`OCG`, its own map with vertical mullion lines and floor lines);
    - dense silver vertical fins every 1.05 m along the curve (instanced);
    - a metal cornice and roof plant.
  - Ground floor: a canopy band and blue fascia boards with AXIS BANK / DBS / RBL BANK / IDBI BANK / ocus technopolis signs.
  - Block: 10 storeys in grey speckled granite with full-height narrow dark-glass slots (its own map), a rounded north-west corner (rrect) and a metal coping.
  - Crown:
    - a navy curved band round the corner, carrying "ocus";
    - pink-red gradient bands on the west face ("technopolis") and the north face ("ocus technopolis").
  - Grounds:
    - a grey tenant pylon with the navy OCUS head and tenant strips near GCR;
    - grey interlocking pavers with yellow bay lines and green manholes;
    - scooter rows round the drum, car parking, people (`OCUS_PEOPLE`).
  - Tree filter: clears the site and the forecourt.
- Verified:
  - the street view from GCR (fins, bank fascias, scooters, pylon);
  - mid-height from the north-west (granite slots, crown);
  - a close check that the north crown text reads correctly;
  - golden hour from the south-west.
- `node --check` on the built script passes. The "Unexpected token" error still showing in the console is from the iteration-37 load.

## Next
1. Central Plaza Mall, Augusta Point (west, z 846–950).
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 39): Central Plaza Mall (GCR Sector 53, west side, z 910–999)
- Sources:
  - the Google Maps outline (a wedge narrowing south, with a south wing and a stepped GCR frontage);
  - Esri;
  - photos (MagicBricks, Square Yards, 99acres, infoaboutcompanies, YouTube, Plaza Column).
- The old model was a 40 × 92 m box reaching into the service road on the west.
- Changes, gcr2_template.html (old block, foyer and roofKit replaced):
  - Massing: a 12-vertex footprint (`CP`), 5 storeys × 4.4 m in a tan stone panel texture, with a parapet cap, roof plant and an `E(i)` edge helper.
  - GCR frontage:
    - north projecting block: blue glass bays with white slab lines, Domino's and Pizza Hut shopfronts;
    - south projecting block: glass bays, punched windows, a GO GREEN hoarding, and Subway / Chaayos / KWALITY / YouPlus;
    - a recessed red ACP block between them with the white CENTRAL PLAZA panel, the "SPACE AVAILABLE FOR ADVERTISEMENT" billboard, red return walls and FOOD COURT 24 HOURS;
    - red corner piers.
  - Two blue-green glass drums with white ring bands and dome caps on the projecting blocks, rising 4 m above the roof.
  - Other faces: tan stone with punched windows.
    - South-west face: Cloves Dental / Giani / The Usual Cafe / Natak / SBI ATM.
    - South wing: Anytime Fitness and Wow! Momo.
  - Forecourt: a cobble paver texture, car rows, a scooter row in front of the recess, benches, people (`CPM_PEOPLE`).
  - Tree filter: clears the footprint and the forecourt.
- Verified:
  - aerial from the north-east (drums, red CENTRAL PLAZA block; matches the Square Yards view);
  - street level along the arcade;
  - golden hour from the south-east.
- `node --check` on the build passes.

## Next
1. Augusta Point (west, z 830–890; white blade canopies on the roof).
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 40): Augusta Point (GCR Sector 53, west side, z 827–891)
- Sources: photos (JLL, myHQ, Good Earth Infra, HSN, Cityinfo, Manchanda). The Google Maps outline matches the 14-vertex OSM outline: a long sawtooth building from a sharp north-east tip near GCR at (−58.5, 851.6) to a wide south-west end.
- The old model extruded the whole outline to 8 floors of teal curtain wall, with fins and two blade boxes.
- Changes, gcr2_template.html (old block, lmFoyer and roofKit replaced):
  - Tower wing (`T`, 8 storeys × 3.9 m):
    - teal reflective glass (`TG`, own map);
    - dark angled eyebrow ledges at every floor on each face;
    - a beige stone prow at the tip, carrying the W Welldone logo and the red / grey "augusta point" logo on both faces;
    - a perforated white blade roof (34 m) on posts, tilting up toward the tip and overhanging it.
  - Low blocks (`LB`, 5 storeys):
    - teal glass in a brown granite frame grid (spandrels at every floor, piers about every 6 m);
    - a brown parapet with planted hedge edges, roof plant, and a second perforated blade roof.
  - Forecourt toward GCR:
    - pavers, kerbed lawn islands with yellow/black kerb blocks and palms;
    - a blue water feature by the tip (kept clear of the Paras wing);
    - parking and people (`AUG_PEOPLE`).
  - Tree filter: clears the footprint and the forecourt.
- Verified: mid-height from the south-east (prow, ledges, blade; matches the photos), aerial from the north-east (low blocks, planted edges, second blade), street level in the forecourt, golden hour from the north-east.
- `node --check` passes.

## Next
1. A quality pass on the GCR segment 1 north end (Gate 5, SMARTWORKS, Horizon Plaza), or DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
2. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).
3. Vatika Atrium / Vatika Towers (z 1285 / 1600), Time Centre, Saraswati Kunj.

## Progress log (loop iteration 41): Vatika Atrium (GCR Sector 53, west side, z 1244–1347)
- Sources:
  - the OSM outline: two parallel blocks turned about 42° with rounded corners, round a V-shaped court that opens to GCR; Esri confirms the two diagonal slabs;
  - photos (Vatika, MatchOffice, JLL, 99acres, PropertyWala, HSN, Ken Realty, yummraj).
- The old model split the axis-aligned bounding box into two rectangles.
- Changes, gcr2_template.html (old block, roofKit and lmFoyer replaced; EXT label skipped):
  - Tower A (south block `SB`, 6 storeys × 4 m):
    - blue-grey reflective glass (`VG`, own map) with thick projecting silver aluminium bands at every floor wrapping the rounded corner, a deeper top band, and a silver coping;
    - a "vatika" logo frame on posts on the roof, facing GCR;
    - the blue HDFC BANK fascia round the rounded corner, with black planters on white pebbles.
  - North block (`NB`): tan sandstone with long grey-glass ribbon windows (`banded`) and roof plant.
  - Glass atrium at the back of the court, with the SAGA entrance: black steel posts and arch, an amber glass door, the SAGA sign board, planters.
  - Court and parking pavers; a teal tenant pylon (vatika plus 10 tenant names) at the court mouth; car rows; people (`VAT_PEOPLE`).
  - Tree filter: clears both blocks and the forecourts.
- Verified: aerial from the north-east (both blocks, logo frame, atrium, pylon); street level in the court (HDFC fascia and SAGA arch, as in the HSN / yummraj photos); golden hour from the south-east.
- `node --check` passes.

## Next
1. Vatika Towers (east, z ~1600), Time Centre (z ~1858), Saraswati Kunj.
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 42): Vatika Towers (Suncity, Sector 54, east side, z 1513–1618)
- Sources: photos (Vatika Collections, CoFynd, IndiQube, JLL, Realsta, HSN, estate lion). The Google Maps outlines match OSM:
  - "VATIKA TOWER": the diagonal 68 × 37 m footprint;
  - "Vatika Towers": the south rectangle (the low block).
- What was wrong before: a 22 m tower sat on the low-block site, and the diagonal OSM block (179, 1540) was also being drawn by the generic loop as a white 16-floor box. It is now in LM_SKIP.
- Changes, gcr2_template.html (old block, foyer and roofKit replaced; EXT label skipped):
  - Twin slabs in a local frame (U along the long side), stepped: 17 storeys (s 0–36) and 15 storeys (s 30–68).
    - Dark blue-grey reflective glass (`VTG`, own map) with copper-rust vertical fins every 4.5 m on all faces and a dark coping.
    - A bronze crown box on the tall slab carrying the green "vatika" logo, facing GCR and the lawn.
  - Entrance on the south-east face: a dark canopy with VATIKA TOWERS letters, diagonal steel struts, a glass lobby cube and granite steps.
  - Low block (OSM): glass with thick white floor bands and a white roof slab. Its west end is a white blade roof sloping down to the lawn on red columns.
  - Lawn toward GCR: wavy red and green flowering hedge beds, a flagpole with the Indian flag, people (`VTW_PEOPLE`).
  - Tree filter: clears both footprints and the blade.
- Verified: the street view from the lawn; aerial from the south-west (stepped slabs, crown, low block, blade; matches the HSN photo); the entrance canopy close-up (matches Realsta); golden hour.
- `node --check` passes.

## Next
1. Time Centre (z ~1858), Saraswati Kunj, La Lagune check.
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 43): Time Centre (Dhoot / Ninex, Suncity Sector 54, east side, z 1840–1897)
- Sources: the Google Maps place pin (28.43543, 77.10484 → frame (75.5, 1862.7)) and the kite outline, with a 36 m front right on GCR at x ≈ 53; photos (Dhoot Group, Ninex, Cityinfo, Square Yards, MagicBricks, Property4Sure).
- The old model sat about 25 m further east, rotated −0.9 rad, with a white frame and a generic sign.
- Changes, gcr2_template.html (old block replaced):
  - A 5-storey blue reflective glass box (`TCG`, own map) on the kite footprint, with a grey coping and roof plant.
  - A giant beige sandstone portal (own ashlar texture) in front:
    - two piers 13 × 6 m, 26 m tall, and a 4.5 m deep slab;
    - the soffit and the piers' inner faces carry the white triangle space-frame pattern (`SOF`).
  - On the slab front: "TIME CENTRE" in navy serif, and the bold pink NINEX logo with "CREATING VALUE FOR LIFE".
  - A dark inverted-chevron glass panel (ShapeGeometry) at the centre of the front, with light frame edges.
  - Retail: shop glass between sandstone piers; a maroon fascia with AXIS BANK and Pearl HONDA; a dark STARBUCKS COFFEE band on the north-west face.
  - Forecourt: pavers between the GCR wall and the portal, nose-in cars, scooters, people (`TC_PEOPLE`).
  - Tree filter: clears the kite and the forecourt.
- Verified:
  - straight on from the GCR service road (portal, chevron, AXIS BANK);
  - aerial from the north-west (Starbucks side, kite back);
  - golden hour from the metro-deck height (matches the Ninex photo).
- `node --check` passes.

## Next
1. Saraswati Kunj / Sector 53-54 residential frontage, La Lagune check, Suncity township gate.
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Ascott IREO City; Grand Hyatt Residences; Dayma Rd east frontage (paused).

## Progress log (loop iteration 44): Ascott IREO City (Sector 59, SE corner of Dayma Rd × Archview Dr)
- Sources:
  - the Google Maps place pin (28.40830, 77.10289 → frame (−965, 4704));
  - two Street View rays (Archview Dr, Apr 2026);
  - the Esri roof (tall tower with a light crown at x −900..−865);
  - Google outlines (IREO City loop road, low retail blocks);
  - renders and photos (DC Jain, PropTiger, Property in Gurgaon).
- The old model had the traced box [−900, −846, 4692, 4760] as a 9-floor beige "Ascott". A second traced box, [−996, −930, 4700, 4760], covered the IREO City loop road. Both are now skipped in the traced loop.
- Changes, route_block.js (`ascottComplex()`, called with the other complexes before flushMerge):
  - Tower: 23 storeys (3.3 m), x −898..−866, z 4698..4722.
    - Dark blue-grey reflective glass (`AG`, own map) with mullions.
    - Stacked balcony slabs with glass rails on the east third of the north and south faces.
    - Full-height light-grey corner frames.
    - An open two-ring crown frame with ASCOTT letters (north and west).
    - The pink banner on the balconies (Street View).
  - IREO City Central podium: warm glass shopfronts between dark piers under a grey canopy, a terracotta upper level set back, planted terrace edges, and an IREO CITY CENTRAL sign.
  - The Ascott porte-cochère (dark canopy with ASCOTT on steel posts) on the west face, facing the loop road, with palms.
  - The IREO City internal loop road (double-sided asphalt over a paver margin) with a lawn roundabout at its north end; palms along Archview.
  - Two beige 3-storey retail blocks west of the loop road (Esri roofs).
  - People (`ASCOTT_PEOPLE`, hooked into updateTraffic).
- Archview south frontage, s 52–150 on segment D: the plastered poster wall is replaced by the green welded-mesh fence on the lawn strip, as in Street View.
- Verified: the Archview Street View angle (tower massing and balcony stack match), aerial from the north-west (podium, drop-off, loop road), the drop-off at street level, golden hour (ASCOTT crown).
- `node --check` passes.

## Next
1. Grand Hyatt Residences (Dayma; Street View check), Dayma Rd east frontage.
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Saraswati Kunj / Sector 53-54 residential frontage, La Lagune check.

## Progress log (loop iteration 45): Grand Hyatt Residences (IREO, Sector 58, east of Dayma Rd, north of the Grand Hyatt)
- Sources:
  - the Google Maps search pins: Residences at frame (−760, 3800); the hotel at (−828, 4001) matches the modelled Grand Hyatt;
  - three Street View headings from the entry drive on Dayma Rd (Apr 2026);
  - Esri (older tile, construction);
  - renders and photos (DC Jain, 100acress, Realistic Realtors, JLL Homes; news of 5 towers being rebuilt).
- Street View shows:
  - a tall beige-stone-gridded dark-glass tower with a stepped blade crown, north-east of the drive;
  - low cream 3-storey clubhouse / retail blocks along the drive (Romeo Lane);
  - two towers behind still concrete frames with green netting;
  - a landscaped drive with a planted island and cones.
- Changes, route_block.js (traced loop special cases plus `hyattResTower()` / `hyattClub()`):
  - Main tower (traced [−786..−756, 3758..3788]; was a generic 36-floor dark office tower):
    - 33 storeys of dark glass (`HG`, own map) in a beige stone grid: corner piers, paired mid piers, a band every second floor;
    - a stepped stone blade crown around the IREO red crown box and cap;
    - a glass lobby with a stone canopy and a GRAND HYATT RESIDENCES sign.
  - The three traced white 6–7-floor boxes → 3-storey cream clubhouse blocks (glass bands, roof pergolas on posts), with "Romeo Lane" on the drive-side block.
  - Traced resB [−700, 3936] and [−650, 3930] → `constructionTower` (concrete frames, netting, cranes), as in Street View.
  - Entry drive from Dayma Rd: pavers, a kerbed planted island with flowering shrubs, traffic cones.
- Verified: the drive at street level (clubhouse blocks, construction towers and crane; matches Street View), aerial from the north-west, the crown close-up (stepped blades and red crown), golden hour.
- `node --check` passes.

## Next
1. Dayma Rd east frontage (paused: dirt verge with vendors at s ≈ 450; service lane and white wall with ireo hoardings at s ≈ 750).
2. DLF Magnolias / Aralias (north of ZMIN −420; needs segment extension).
3. Saraswati Kunj / Sector 53-54 residential frontage, La Lagune check.

## Progress log (loop iteration 46): Dayma Rd east frontage, Grand Hyatt to Archview (segment C, s 507–990), resumed
- Street View from the east carriageway (Apr 2026), at s 600, 750 and 900:
  - a yellow/black kerb, then a wide dirt verge (about 12 m) with saplings, rubble, green shade-net patches and a pole line with sagging wires;
  - a 6 m service lane with parked cars;
  - the boundary: a grey precast concrete panel wall at the north end, then a long dark hoarding with repeated white "ireo" logos;
  - a small 3-storey cream dhaba at about s 750 with a red signboard, standing in a gap in the hoarding;
  - vacant land behind.
- The model had the generic paved footpath, dirt verge and plastered poster wall (t −27) with route trees behind.
- Changes, route_block.js (`DE0..DE1` = 507..990):
  - The default outer foot and verge bands and the wall runs are removed in that range on the east side (side −1).
  - New `daymaEast()`:
    - kerb at t −16.65;
    - dirt verge t −16.8 to −29;
    - service lane t −29 to −35;
    - dirt strip behind the boundary;
    - precast panel wall (`PCT` texture plus posts) for s 507–700;
    - "ireo" hoarding (`IREOT` texture, a logo every 5.5 m, posts) for s 700–990, with a gap at s 742–752.
  - The SHER-E-PUNJAB DHABA block, with its red board, windows and plastic chairs, faces the road.
  - Verge life: saplings with tree guards, rubble heaps, shade-net patches, a pole line every 32 m with cross-arms and sagging two-wire spans, and parked cars on the service lane.
  - Route trees on the new verge and lane band are skipped. The new strip groups (RT.iq, RT.pcq) are finalised with the others.
- Verified: street level at s 600 (precast wall) and s 750 (dhaba, ireo hoarding, shade net; matches Street View), aerial over the stretch, golden hour heading south (verge, hoarding, poles, parked car, a stray dog).
- `node --check` passes.

## Next
1. DLF Magnolias / Aralias (north of ZMIN −420; needs a GCR segment 1 extension north).
2. Saraswati Kunj / Sector 53-54 residential frontage, La Lagune check.
3. Golf Course Ext Rd (segment A) landmarks between AIT Chowk and Dayma: DoubleTree check, Sector 56/57 frontages.
