# Test Checklist — v24.0.0

- [ ] Fresh browser/incognito: entrance → tap merch store → membership desk scene (worker, papers, lion wall), paper form on the desk
- [ ] Sign up with name/email/password + confirm (mismatch = paper error); 👁️ eye shows/hides BOTH password fields → card flips/slides in with YOUR name + lion, keychain rips out below → Enter the store works, header shows 🦁 your name
- [ ] Reload: merch entry goes straight in (no desk nag); ⚙ office → Account shows you → Log out → next store entry shows desk again
- [ ] Log in tab: email+password, 👁️ eye, Forgot password link explains reset; wrong password = paper error; right one = card hand-back animation, then walking-in slow zoom/pan over the whole fitness center/store, then shopping (tap walk-in to skip); Continue as Guest always gets in, header shows 👋 Guest
- [ ] ⚙ gear (bottom-right, spins/pops on hover) opens manager's office scene; theme colors + tint switch whole app and stick after reload
- [ ] Office music: on/off, volume slider, ⏮ ▶️ ⏭ — with no MP3s it says "No tracks yet" and nothing errors; 🔊 toggle flips on/off
- [ ] (Optional, KG) Drop an MP3 in assets/music/ + list it in app.js UNTAMED_PLAYLIST → plays after first tap, low volume; ad-1.mp3 after 3 songs if present
- [ ] Aa font cycler in office changes menu font; account + logout in office work
- [ ] Store scene: small UNTAMED wordmark top-left + lion badge bottom-right, sections still tap/hover normally (overlays never block)
- [ ] Entrance scene, phone → Fit app, Promotions, sections picker, fitting rooms, grid, cart, checkout still work; 61 products
- [ ] untamed-logo-pack.zip opens: wordmarks transparent, lion crops + logos inside
