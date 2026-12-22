# GCR Rush — Golf Course Road (Gurgaon) 3D Model & Driving Game

Interactive Three.js 3D model of **Golf Course Road → AIT Chowk → Golf Course Extension Road → Dayma Road → Ireo Grand Arch** (Gurgaon / Gurugram), paired with a driveable black Thar racing game (`GCR Rush`).

## Play Live

Once GitHub Pages finishes deploying:
- **GCR Rush (Golf Course Rd → Grand Arch):** `./` (`index.html` / `golfcourse.html`)
- **CyberHub scene:** `./cyberhub.html`

## Project Structure

- `gcr2_template.html` — main Three.js scene template (core Golf Course Road corridor)
- `route_block.js` — extended route geometry (AIT Chowk, GCR South/SPR, Dayma Rd, landmarks)
- `grandarch_block.js` — detailed Ireo Grand Arch model
- `game_models.js` — player Thar & NPC vehicle 3D models
- `game_core.js` — driving physics, traffic, jumps, horn, checkpoints, race logic
- `game_ui.js` — menu, HUD, minimap, touch controls, audio, leaderboard (uses localStorage fallback outside Claude Artifacts)
- `build_gcr2.py` — compiles everything into standalone `golfcourse.html`
- `route2_survey_notes.md` — survey measurements and iteration progress log
- `*.json` / `*_data.js` — OSM-derived footprints, roads, trees, and sector data

## Build

```bash
python3 build_gcr2.py && cp golfcourse.html index.html
```

Requires only Python 3 (stdlib). The built HTML loads Three.js r128 from cdnjs.
