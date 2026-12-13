# Patch Notes v30.0.0 (2026-12-13)
- Entrance scene regenerated: single small solid smartphone flat on counter in front of worker chest, crisp edges/green lion screen; oversized faded v29 phone + stray center phone removed. Hotspot .fc-phone left:9% top:64% width:11% height:10%; zoom origin 15% 68%. Cache-bust ?v=30. 61 items intact.

# Patch Notes v29.0.0 (2026-12-13)
- PHONE BRANDING ONLY (v25 flow/features kept): branded icons assets/icon-{fit,center,music,merch,browser,photos,settings}.png (real lion logo for Fit; green/black Untamed style for the rest).
- 4 WALLPAPERS from logo pack: assets/wallpaper-{lion-green,text-black,gym,flame-lion}.jpg; Settings app inside phone picks + persists (localStorage untamedPhoneWallpaper), manager's office still linked inside Settings.
- UNTAMED MUSIC: renamed/rebranded music page, search+play wraps the video player inside (no outside branding except player itself).
- UNTAMED FITNESS CENTER app: membership card (untamedMember name/since, Guest fallback), placeholder hours (KG sets real), Book training -> Fit splash, merch shortcut.
- Brand = UNTAMED; "Untamed Fit" only for the Fit app. Cache-bust ?v=26. 61 items intact.

# Patch Notes v25.0.0 (2026-12-13)
- MEMBERSHIP DESK on first merch entry: new GTA scene assets/membership-desk.jpg, paper signup/login/guest, card+keychain handoff animation, localStorage member, header chip, logout in office. Never blocks shopping.
- MUSIC framework: UNTAMED_PLAYLIST commented slots in app.js, assets/music/README-MUSIC.md, ad-1.mp3 every 3 songs silent-if-missing, 🔊 toggle, office on/off+volume(0.25)+prev/next, first-tap autoplay only, no tracks shipped.
- MANAGER'S OFFICE settings: assets/managers-office.jpg, gear button hover spin/pop, theme+tint/music/account/font inside; floating 🎨 retired.
- LOGO PACK: crops + transparent wordmarks in ../logo-pack + ../untamed-logo-pack.zip; wordmark/lion overlays in store (pointer-events none).
- 61 items intact. Cache-bust ?v=24.

# Patch Notes v23.0.0 (2026-12-13)
- BLUE ENTRANCE CARD PAGE DELETED. New GTA fitness-center scene: curved front counter, workers/computers, phone on counter (tap = pick up phone -> Fit app, zoom), gym behind, UNTAMED MERCH store back-right (tap = zoom in). Promotions = themed button/panel bottom-left.
- Fitting Rooms neon cursive ON back wall, black oval plaque DELETED.
- Square hover boxes GONE: shaped green polygon outlines trace sections, pop+brightness, invisible until hover.
- Theme switcher 🎨: Untamed Green / Blue / Christmas / Halloween / Gold, whole app + optional scene tint, remembered.
- 61 items intact. Cache-bust ?v=23. New asset assets/fitness-center-entrance.jpg.

# Patch Notes

## v22.0.0 (2026-12-13)
- KG GETS EVERYTHING BALL HARD GOT (v36+v37+v38), GREEN:
  address autocomplete (free Photon, no key, pick fills
  street/city/state/ZIP), white-item glitch fix, full-window
  cover scenes (no black bars), Whole Store button top by Grid,
  "Full store" renamed "Untamed Printify", bottom rail gone ->
  one centered Store Sections picker (hover previews scene,
  counts, Coming Soon), menu header black bar with GREEN neon
  letters + real lion logo by the X, Aa font cycler (remembered),
  sections button un-overlapped, UNTAMED PRO SHOP neon green title.
- HUSTLEBUILDER FILE-TREE HOVER, GREEN: lists hover/selected like
  Builder's file tree (gradient + neon glow + slow 2.2s pulse),
  green with silver/white sheen, black text, slight pop.
- Buttons pop/grow neon green on hover; scrollbars themed green
  neon (never plain); tooltips themed (no plain gray box);
  neon cursive green "Fitting Rooms" sign over the real stalls.
- 61 items intact. Cache-bust ?v=22.

## v21.0.0 (2026-12-13)
- KEYS PASTE-ONCE FOREVER: Setup page now saves keys OUTSIDE the
  app folder (~/.untamed-merch/.env), so unzipping a new version never
  wipes them. Server loads that file first, app-folder .env as
  fallback. Paste once, present forever; values never shown.

## v20.0.0 (2026-12-13)
- SETUP PAGE, NO FILE EDITING: app creates .env itself with all
  lines ready; open /setup on localhost, paste Printify token +
  Stripe key in boxes, hit Save — app writes .env. Localhost only,
  saved key values never shown.

## v19.0.0 (2026-12-13)
- SEAMLESS IN-APP CHECKOUT (Derrick approved ASAP): buyers pay by
  card inside the app (Stripe Checkout), server resolves each item
  to its exact Printify product/variant, calculates real shipping,
  and after payment places the Printify order + sends to production
  in the background. Buyer never leaves the app / never sees
  Printify. Address form at the counter, confirmation banner on
  return, cart clears only when paid.
- SAFETY GATE: ENABLE_LIVE_ORDERS=false by default and Stripe test
  keys always hold — paid orders recorded as paid_test_hold, NOT
  sent to Printify. Live orders need ENABLE_LIVE_ORDERS=true AND a
  sk_live_ key. Idempotent verify/webhook: never double-orders.
- Unpublished items (not live on Printify) return a plain 422 list
  instead of guessing. Sequential Printify checklist kept as
  backup. No keys in frontend/GitHub; .orders.json gitignored.

## v18.0.0 (2026-12-13)
- PRODUCT COUNT AT TOP: grid header shows total products
  (e.g. "· 62 products"); department menus already show their
  item count. Count updates live when API catalog loads.

## v17.0.0 (2026-12-13)
- KEVIN'S ITEMS BACK: 19 products not on the website yet restored
  (women's Lion leggings/shorts/hoodie/tanks/crop tops/sports bra,
  Started From the Bottom backpack, phone case, 2 caps, QR sticker
  sheet, Lemon shorts, Keep it P cropped hoodie) on top of the
  current website 42 = 61 total. Their Printify links open once
  Kevin publishes them on the store.

## v16.0.0 (2026-12-13)
- WEIGHT BENCH (Kevin): proper weight bench with loaded barbell
  racked beside the weight platform, lil weight-room corner.
- COUNTER SIGN: neon now reads Untamed Fit (no fitting-room sign
  without a real fitting room in view); counter people/items kept.
- CATALOG = CURRENT WEBSITE: all 42 products from
  untamed-fitness-training.printify.me (2 pages) with real
  names/prices/images/links — new Lion thermal/joggers/polo/
  windbreaker line in, stale items out. Departments strict.
- Shop-picker prefers Pop-Up store over Etsy; /api/shops check page.

## v15.0.0 (2026-12-12)
- LOGO CURTAINS (Derrick): Untamed roaring lion head printed centered
  on each green fitting room curtain, branded-store style.
  Everything else from v14 unchanged.

## v14.0.0 (2026-12-12)
- REAL FITTING ROOMS as an extra section (Derrick/Kevin): right wall
  now has green neon UNTAMED FIT + Fitting Rooms signs directly over
  real stalls with green curtains, mirror, bench and Untamed hoodies
  on hooks — sign sits over the actual fitting room it labels.
  Tap the fitting rooms = camera zooms to the stalls and the try-on
  menu opens (🚪 FITTING ROOMS · TRY IT ON) — pick an item and it
  lands on the character, like trying it on in the fitting room.
- Weight platform + lifter in Untamed gear kept (v13). Note: the
  scene edit replaced the small back-wall jewelry case visual with
  the fitting stalls — Jewelry dept/menu/glass-case close-up still
  work from the department rail. Includes v13 + v12 (Printify API).

## v13.0.0 (2026-12-12)
- WEIGHT PLATFORM IN THE STORE (Kevin's call): the big jewelry glass
  case bottom-right is GONE from prime floor space. In its place: a
  little weight-room lifting platform — black rubber mat with green
  trim, barbell, dumbbell rack, kettlebells, weight plates — with a
  Black lifter working out (dumbbell curls) wearing Untamed gear sold
  in the store depicted on him: black lion tank + black Untamed shorts.
  Tap the platform = 🏋️ TRAINING walk-up → Jackets & Activewear menu.
- JEWELRY MOVED ELSEWHERE: smaller slim glass jewelry case tucked by
  the back-right wall; tap it = 💎 JEWELRY walk-up, same glass-case
  close-up scene/menu as before. Jewelry dept unchanged.
- NO FITTING ROOMS: the "Fitting Rooms" neon (upper right) is removed,
  replaced with a green UNTAMED FIT neon sign.
- Same room/lion wall logo/tees wall/center racks + shopper/hats/kids
  corner, GTA V PS5 animated-but-somewhat-realistic style, no white
  character. Hotspots + section zoom origins remapped to the new
  layout (jewelry case, training platform, long-sleeve center rack).
  Note: the scene edit took out the right-wall checkout counter/
  cashier visual — checkout still runs from the Cart button into the
  counter scene, unchanged. Includes everything from v12 (Printify
  API server) — first version combining both.

## v12.0.0 (2026-12-12)
- PRINTIFY API SERVER: zero-dependency Node `server.js` reads
  PRINTIFY_API_TOKEN from local `.env` only (never committed;
  `.env.example` + `.gitignore` included). `GET /api/catalog`
  fetches shops/products live and strict-auto-categorizes
  (shorts→Bottoms etc.); `POST /api/order/calculate` does DRAFT
  shipping/total calculation only — never creates/sends an order.
  App tries live catalog first, silently falls back to catalog.js
  on GitHub Pages/file://. Startup banner shows port 9689.
  HOW-TO has Derrick's paste-token steps.

## v11.0.0 (2026-12-12)
- BLACK MAIN CHARACTER (Derrick: white GTA-looking man in first store
  view — "we can't use him"): store-scene main shopper replaced with a
  Black man, dark brown skin, short black hair, green/black color-block
  Untamed top + black pants, EXACT same center position/pose/scale,
  back to camera so try-on overlays still land. Far-right cashier now
  a Black woman in black/green hoodie. Counter scene: Black man cashier
  + Black woman customer, same positions. Section scenes already had
  Black main character (green/black) — verified, unchanged.
- Same room/layout/logos/products, GTA V PS5 animated-but-somewhat-
  realistic style, not photoreal. Scenes 2048x1152.
- All features kept: splash, transitions/zooms, 20 departments,
  strict categorization, 42 real product images, try-on, grid,
  jewelry case, cart + sequential Printify checkout.


## v10.0.0 (2026-12-12)
- SEQUENTIAL PRINTIFY CHECKOUT (Derrick: multi-item cart only pulled up
  one item, Printify cart was empty): counter now walks the buyer
  Item 1 of N with a checklist + progress bar. "Start checkout" opens
  item 1's Printify page in a new tab and shows a big reminder overlay
  in-app (exact size/color/qty, step-by-step, copy-to-clipboard button);
  tapping "Added ✓" checks it off and automatically opens the next
  item's tab, until all N are in Printify's cart, then one final
  "tap their cart icon to pay" step. Per-item Open/Added buttons,
  optional "open all tabs at once" (with popup-blocker warning), and
  checklist progress saved on-device (resets when the cart changes).
- RESEARCH NOTE: Printify Pop-Up stores expose no public cart /
  add-to-cart URL parameters and no customer cart API, and Printify
  pages cannot be framed or overlaid cross-origin — so the app cannot
  pre-fill Printify's cart or draw on their page. This sequence is the
  closest seamless flow; payment still completes once on Printify,
  nothing is charged in the app.
- Verified headless 1920x855 with a 3-item cart (both apps): Item 1 of
  3 checklist + reminder, Start opens item 1 tab + overlay with specs,
  Added x3 opens items 2 and 3 in sequence, all-done state + pay step,
  zero page errors.


## v9.0.0 — 2026-12-12 (Bully B)
- GTA SPLASH FIX (Derrick: splash looked polygon, not GTA style): new
  gym-interior.jpg in GTA V PS5 animated-but-somewhat-realistic game
  style matching the store scenes — same panoramic Fitness Center
  walk-in layout (apparel racks left, dumbbells/treadmills/benches
  center, people training/shopping right), blue polygon lion replaced
  by a big glowing GREEN roaring lion head + UNTAMED FITNESS CENTER
  sign, green/black/white theme, green neon. Splash ring/particles/
  title/bar recolored blue -> green to match. Timings unchanged
  (5.1s initial / 4.8s store entry / ~6.5s cap), splash still removed
  from DOM, no service worker, no redirect.
- REAL PRODUCT IMAGES ON ALL 42: every catalog.js image is now that
  product's real Printify mockup from its product page og:image
  (images-api.printify.com / Printify CDN) — grid, try-on, detail and
  cart show the actual digitized product like Ball Hard, no more
  lion logo on every item. All 42 image URLs verified loading
  (one S3 mockup that 403s even on Printify's own page swapped to its
  working CloudFront twin).
- STRICT DEPARTMENTS: every product carries an explicit "dept"
  matching its Printify type — Bottoms 18 (shorts/joggers/leggings/
  sweatpants), Tees 9 (tee/tank/polo/crop/baby tee), Hoodies 5,
  Long Sleeve 3, Beanies & Hats 2, Jackets & Activewear 2, Bags 1,
  Phone Cases 1, Stationery 1. app.js catOf() uses dept when present
  and auto-categorizes new products by strict type keywords
  (25/25 rule tests pass). Dept label shows on grid cards + menu info.

## v8.0.0 — 2026-12-12 (Bully B)
- PERFECT-STOREFRONT FIRST VIEW: whole-store scene regenerated from
  Derrick's Ball Hard perfect storefront screenshot — same eye-level
  room, dark paneled walls, ceiling spotlights, patterned carpet,
  left tees wall, right folded-hoodie shelves, caps/bags shelf and
  center racks, shopper from behind center-foreground — replicated
  BIGGER with more stuff (kids & pets plush corner lower-left, hats
  wall + Fitting Rooms neon upper-right, checkout counter + cashier
  far right, glass jewelry case bottom-right), fully re-themed
  Untamed green/black/white with a big glowing lion head + UNTAMED
  wall logo dead-center where the torch logo sat. GTA V PS5
  animated-realistic game-art style, not photoreal. No screenshot UI,
  no orange/fire/Ball Hard marks. store-scene.jpg 2048x1152.
- Hotspots + section zoom origins remapped to the new room zones
  (tees wall, lion sign = All Merch, hoodie racks, hats shelves,
  long-sleeve rack, bags/home shelf, kids corner, counter, jewelry
  case). All Merch try-on now lands on the center shopper (torso/head
  coords added; All Merch zoom holds at 1.0 so try-on stays aligned);
  jewelry/accessories still land on the glass-case scene.
- KEPT ALL FEATURES: transitions/zooms, 20-department categories list,
  try-on previews, grid view, jewelry case, cart + counter checkout.
  Section/counter/gym scenes verified consistent green/black (blue
  splash final) GTA-style and left as-is so try-on positions hold.
  Catalog (42 products) untouched. NOT published live yet — awaiting
  Derrick/KG approval.

## v7.0.0 — 2026-12-12 (Bully B)
- GTA V GAME-ART SCENES (Derrick's call: scenes had gone photorealistic):
  all store scenes restyled to stylized 3D video-game render art like a
  GTA V clothing-store interior — animated-but-realistic game people,
  not real-photo. Whole-store scene rebuilt from Derrick's Ball Hard
  screenshot store: same dark paneled walls, spotlights, glowing logo
  center back wall, racks/shelves both sides, patterned carpet and NPC
  shoppers, replicated BIGGER for Untamed in green/black/white lion
  theme with more stuff (tees wall, hoodies under the sign, hats,
  Fitting Rooms, center racks/tables, jewelry case, counter, kids
  corner) in the same department zones, so hotspots/try-on line up
  exactly as before. Section/counter scenes keep their layouts,
  camera angles, character positions and signage. Files: store-scene, section-apparel-scene,
  section-accessories-scene, section-home-scene (apparel scene, as
  before), section-kids-pets-scene + jewelry-case-scene (accessories
  scene, as before), counter-scene — all 2048x1152 (16:9).
- Gym/splash interior (gym-interior.jpg) restyled to the same game-art
  look, blue splash artwork/colors and panoramic pan layout kept as-is
  (KG's blue is final; splash timings untouched).
- Catalog (42 products, v6) included as-is. NOT published live yet —
  awaiting Derrick/KG approval.

## v6.0.0 — 2026-12-12 (Bully B)
- Catalog expanded to 42 products (catalog.js) from
  untamed-fitness-training.printify.me pages 1-2: added backpack, women's
  leggings/shorts/hoodie/tanks/tee/crop/sports bra/luxe leggings, phone
  case, two caps, lemon biker shorts (x2 listings), QR sticker sheet and
  Keep it P cropped hoodie, with real names/prices/product URLs verified
  live. Mockup image URLs are mostly not exposed to text fetch, so items
  show the lion logo fallback (one real mockup captured: Luxe Leggings)
  until a live-browser refresh fills images-api.printify.com mockups.
- Everything else unchanged from v5.0.0. NOT published live yet.

## v5.0.0 — 2026-12-12 (Bully B)
- GTA-STYLE UNTAMED PRO SHOP: Ball Hard Merch v20 store system ported over,
  Untamed themed green/black/white with the lion logo. Merch door now opens
  the in-app shop (no Printify iframe — Printify blocks framing; payment
  still finishes on Printify from the counter, nothing charged in-app).
- Whole-store entrance scene (generated from Ball Hard scene + Untamed Fit
  lion logo): character entering, tops wall, UNTAMED sign, hoodies, neon
  Fitting Rooms, hats, jewelry glass case, counter. Tap a section =
  highlight glow, camera zooms in, department close-up page + GTA menu
  (right-side card, lion logo in corner); ← Whole store zooms back out.
- 20 departments (all Printify kinds): Tees, Hoodies, Long Sleeve, Bottoms,
  Shoes, Jackets & Activewear, Dresses & Swim, Socks, Beanies & Hats,
  Jewelry, Accessories, Keychains & Pins, Bags, Phone Cases, Drinkware,
  Home & Living, Stationery, Kids, Pets, All Merch. Empty = Coming Soon.
- Catalog snapshot (catalog.js): ALL 24 products live on
  untamed-fitness-training.printify.me with real names/prices/product URLs/
  descriptions (verified 2026-12-12). Product mockup image URLs were not
  exposed to the text fetch, so items show the lion logo until a live-browser
  refresh fills in images-api.printify.com mockups (noted in catalog.js).
- Try-on: switching menu items animates the item onto the character
  (torso/head), jewelry/accessories onto the glass counter with price tag,
  bottoms/home/other as big preview. Item info shows price + shipping
  (calculated at Printify) + description; detail popup + Buy on Printify.
- Cart + counter: Add to Cart (size/color/qty + optional details saved
  on-device only), cart drawer with totals, GTA checkout counter scene with
  order summary and per-item Finish & pay on Printify links. Grid view kept
  as fallback. Section scenes: apparel + accessories generated Untamed;
  jewelry-case = accessories scene, home/kids-pets reuse section scenes
  until dedicated art is made.
- KEPT: blue splash final (KG) with +3s timings (5.1s initial / 4.8s store
  entry / ~6.5s cap), Fitness Center entrance (phone + merch door + promo),
  Fit app page placeholder, no service worker, no redirect, safe-area,
  manifest standalone. NOT published live yet — awaiting Derrick/KG approval.

## v4.0.0 (2026-12-12)
- Splash minimum display +3 seconds (initial 5.1s, store entry 4.8s, hard cap ~6.5s) so the animation reads longer, per Derrick.

## v3.0.0 — 2026-12-12 (Bully B)
- Animated fitness-center loading splash (Derrick's walk-in vision, step 1 of
  the in-game store idea — see hustle-brain/in-game-store-vision.md).
- New panoramic blue gym/store interior art (`assets/gym-interior.jpg`): lion
  sign, apparel racks/shelves, dumbbells, treadmills, people working out and
  shopping. Slow first-person left-right pan, like scanning the room after
  walking through the door.
- Spinning ring loader with Untamed logo + rising blue energy particles.
- Splash shows on initial load AND every store entry (merch door + Fit page
  store button; door swings first, then splash covers the store load).
- Fades when the store iframe loads (min ~1.8–2.1s so the animation reads,
  hard cap ~3.5s), always removed from DOM. No service worker, no redirect.
- Respects prefers-reduced-motion. Everything else unchanged.

## v2.0.0 — 2026-12-12 (Bully B)
- BLUE splash/logo is final (KG's choice); red mockup not used.
- Splash shows immediately (~3s, blue logo) — fixes black-screen wait.
- Store loads in iframe behind splash; merch door goes straight to store view.
- Fallback 'Enter the Store' gate only if iframe hasn't loaded in ~6s.
- Blue theme accents throughout Fitness Center.


## v1.0.0 — 2026-12-12 (Bully B)
First rebuild of Untamed Merch as a web app / PWA from Derrick's master workflow
+ original icons/logo assets.
- Splash screen with logo shows immediately (~2.6s, fade, removed from DOM) —
  black-screen fix; HTML splash only, no iOS startup images, no service worker.
- Untamed Fitness Center entrance (dark crimson merch theme): phone-on-bench
  zoom → Untamed Fit app page (placeholder link); merch door animation →
  Printify store fullscreen iframe (loads immediately behind splash, no redirect).
- Promotion section placeholder; safe-area padding; manifest standalone/portrait;
  icons 192/512 + apple-touch 180 + favicon; HOW-TO-RUN guide included.
- Verified locally (screenshots: splash, entrance, both paths).
- Found root cause of blank store: Printify `frame-ancestors 'self'` blocks
  iframing. Merch door → store gate → Enter the Store (real store URL).

## v25.0.0
Phone flow: bigger counter phone, grab/POV scenes, phone OS apps (Fit/Music/Browser/Merch/Photos/Settings), expand fullscreen.
