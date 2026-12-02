# Vitamin Energy homepage redesign

Two working homepage concepts for the VitaminEnergy.com redesign.

- **Live preview:** https://marvellousubani.github.io/vitamin-energy-redesign/
- **Concept A, pick your flavor:** `/a/`
- **Concept B, the seven-hour day:** `/b/`

These are design mockups, not the live store. Checkout, email signup and account links are switched off.

## What is in here

| Path | What it is |
| --- | --- |
| `index.html` | Chooser page that links to both concepts |
| `a/index.html` | Concept A. Flavor leads. Pick a flavor and the page and the 3D bottle recolor |
| `b/index.html` | Concept B. Benefit leads. Follows one shot from 7 AM to 2 PM |
| `assets/bottle.js` | The 3D bottle (three.js). Geometry and label are generated in code, so there are no model or image files to load |
| `assets/data.js` | Flavors, review counts and price. In the Shopify build this comes from the store |
| `assets/vendor/` | three.js, self-hosted |
| `assets/fonts/` | Variable fonts, self-hosted |

## Taken from the live site

Product and flavor names, review counts, the $29.95 12-pack price, free shipping over $59, the clinical trial results, the guarantee, the FAQ, the retailer list and the Extra Strength lines.

## Stand-ins

- The bottle label is placeholder art drawn to a canvas. The real label drops in as one texture image.
- The logo is set in type.
- Flavors without a visible price on the live homepage assume $29.95.

## Run locally

Any static server works:

```
python3 -m http.server 8000
```

Then open http://localhost:8000/
