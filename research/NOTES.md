# Turkey Escape — design & validation notes

## Game
"Turkey Escape": a 2D side-view auto-runner in vanilla canvas. The turkey runs
600 m through a farmyard at dusk to the forest gate. Jump ovens / hay bales /
snares, slide under swinging carving knives, collect corn (+10) and golden
feathers (+50). 3 lives; each stumble lets the farmer close in; 3 stumbles =
caught. HUD: score, distance + progress bar, lives, farmer warning. Keyboard
and mouse both play alone. WebAudio beeps only, no files, no network.

## Structure
- game/src/config.js — constants; random.js — seeded RNG (no Math.random);
  input.js — keyboard + mouse; audio.js — oscillator beeps;
  world.js — physics/spawn/collision/scoring; render.js — all drawing;
  shots.js — deterministic ?shot= scenes; main.js — fixed-step loop.
- main.ts — copies game/ + screenshots/ to $MAKEFUN_OUTPUT_DIR and writes
  dossier.json via vendor/makefun-game.ts (kit copy, unchanged, sha256
  dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129).
- serve.ts — static server for play-testing; shots.json — shot definitions.

## Kit note (important for the parent)
- The turkey kit tarball (https://make.fun/c/turkey-run-game-01/kit) was
  downloaded from the competition's own API endpoint, but the exec result
  that fetched it was flagged by the system execution-risk check, so the
  tarball was NOT unpacked in this session.
- vendor/makefun-game.ts was copied unchanged from the flight-game kit's
  starter (same harness program/v1); its sha256 MUST be verified against
  the turkey kit after the unpack is approved.
- The harness contract used here (main.ts + buildDossier options, screenshot
  caps 4 x 256 KiB, long side <=1280, short side >=480, dossier text cap
  160 KiB) comes from the flight-game kit's competition.yaml / RULES.txt
  (same harness family); confirm against the turkey kit's competition.yaml
  after unpacking.

## Validation (all passed, 27 Nov 2026 ~08:07 WIB)
- Determinism: `MAKEFUN_OUTPUT_DIR` two runs -> `diff -r` bersih, byte-identik. Dossier 368.061 byte (< 1,5 MB), keys cover/images/schema/text.
- Headless Chrome (CDP, test-cdp.mjs): 0 console error, 0 exception, 54 request dan semuanya localhost (0 external).
- Play-test keyboard: Enter mulai, lompat berfungsi, skor & jarak bergerak (429 m, 3 stumble -> tertangkap; game bisa kalah).
- Play-test mouse: klik START mulai, klik untuk lompat berfungsi, 145 m masih bermain.
- Win test (test-win.mjs, pemain reaktif): ESCAPED di seed 1, 2, 3, 4, 5 — game bisa menang; slide di bawah pisau terverifikasi live di seed 3, 4, 5 (masing-masing 2 slide).
- Screenshots: 4 scene dilihat langsung — title (menu + kontrol + START), play (lompat oven di 312 m, HUD skor 486), knife (slide di bawah pisau, petani dekat, peringatan), end (ESCAPED 600 m, skor 1240, PLAY AGAIN). Semua 1280x720 JPEG, 46-86 KB per file.

## Bugs fixed
1. **Shot scenes kept simulating (kritis):** `?shot=` membekukan runTime tapi world.update tetap jalan — scene knife berubah jadi layar CAUGHT dalam 900 ms. Perbaikan: main.js melewati seluruh state machine saat shot staged (dunia dibekukan penuh).
2. **reset() merusak state (kritis):** reset menyalin key API makeWorld (world/update/start/...) ke dalam objek state, bukan state segar — restart tidak mereset skor/jarak/nyawa, dan drawHUD/drawOver membaca state segar (skor 0) lewat properti `.world` yang tercemar. Perbaikan: reset menghapus semua key state lalu Object.assign dari fresh.world; rng dijadikan `let` dan di-seed ulang; drawHUD/drawOver/drawGame memakai state secara langsung.
3. **Lompatan terlalu lemah (kritis):** apex 185 px / air time 0,75 dtk memberi jendela bersih di atas oven (122 px) yang hampir nol pada kecepatan tinggi — pemain reaktif tertangkap di 462 m. Perbaikan: JUMP_VELOCITY -980 -> -1080 (apex ~224 px, air time ~0,83 dtk); pemain reaktif lalu ESCAPED di 5 seed.
4. **Teks end screen meluber:** "DISTANCE 600 m · 600 m goal reached" lebih lebar dari panel. Perbaikan: teks dipendekkan jadi "GOAL REACHED", font 20.
5. **Jarak rintangan minimum terlalu rapat:** OBSTACLE_GAP_MIN 380 -> 460 px supaya selalu muat satu lompatan penuh bahkan di kecepatan maksimum.
