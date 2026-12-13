# Untamed Merch App v23.0.0

KG's Untamed Fitness store as an installable web app (PWA), rebuilt from Derrick's
Untamed Merch PWA Master Workflow. Splash screen with logo first (no black screen),
then the **Untamed Fitness Center** entrance:

- 📱 **Pick up the phone** on the bench → zoom into the phone → Untamed Fit app page
  (link placeholder — drop the real Fit app link in `index.html`, search "PLACEHOLDER").
- 🚪 **Walk in the merch door** → door opens → GTA green-lion splash → GTA-style
  **Untamed Pro Shop** (green/black/white lion theme): whole-store scene,
  tap a section to zoom into its department page + menu, try items on,
  add to cart, checkout at the counter (payment finishes on Printify:
  https://untamed-fitness-training.printify.me/). Catalog snapshot in
  `catalog.js` (42 live products, each with its real Printify mockup image and strict department).
- 🔥 Promotion section placeholder on the entrance (edit text in `index.html`).

Master workflow rules kept: HTML splash (no iOS startup images), **no service
worker**, **no redirect**, store iframe loads immediately behind the splash,
splash removed from the DOM after fade (tap-blocking fix), safe-area padding,
manifest standalone/portrait.

## Run it
Open `HOW-TO-RUN-THIS-APP.html` — beginner steps for phone, computer, and
publishing free on GitHub Pages. Old live PWA:
https://untamedmerchapp.github.io/untamed-merch-app/

No build step, no npm — plain HTML/CSS/JS. Works as static files or GitHub Pages.

## ⚠️ Printify iframe block (found 2026-12-12)
iframe loading behind the splash (workflow architecture) but the merch door opens
to a store gate page whose **Enter the Store** button goes to the real store.
If Printify ever allows framing again, delete the `#storeGate` section in
`index.html` to restore the fullscreen in-app store.

v2: blue splash final; store iframe primary, gate is fallback only.
v3: animated fitness-center splash — panoramic gym/store interior with slow
first-person pan, spinning ring loader with Untamed logo, energy particles;
shows on load and every store entry, fades on iframe load, removed from DOM.
