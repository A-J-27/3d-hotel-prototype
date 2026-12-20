# Alba House — 3D Hotel Prototype

An interactive, fictional 3D hotel study. Explore a six-level boutique hotel floor by floor — from the parking level to the rooftop pool — and step inside a sample guest room.

## Highlights

- Interactive 3D building rendered with Three.js (orbit, zoom, floor selection)
- Floor-by-floor exploration and sample room layouts
- Illustrative 3D interior room view
- Keyboard shortcuts (`1`–`6` floors, `B` building, `Esc` back, `+` / `−` zoom)
- Responsive layout with self-hosted fonts and no build step

## Run locally

This is a static site with ES modules, so serve the folder over HTTP:

```bash
cd hotel-explorer
python3 -m http.server 4173
```

Then open <http://127.0.0.1:4173>.

## Structure

```
index.html        Page shell and UI
css/styles.css    Styling
js/               Application, 3D scene, data and interior modules
vendor/           Three.js, OrbitControls and self-hosted fonts
```

## Disclaimer

Alba House is not a real property. Floor plans, room counts, dimensions, furniture, room types, availability and accessibility details are illustrative sample content, not verified. No booking, payment, sign-in, live availability or real pricing is included.
