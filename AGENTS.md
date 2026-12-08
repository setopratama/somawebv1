# AGENTS.md

## What this is
Landing page Somatech (software house). Static SPA, deploy ke Cloudflare Pages, domain `somatechno.com` (sudah di Cloudflare).

## Tech stack
- **Vue 3 + TypeScript** (`<script setup lang="ts">`), bundler **Vite**
- **TresJS** (`@tresjs/core`) + `three` untuk scene 3D. TresJS = Three.js untuk **Vue**; jangan campur React / React Three Fiber.
- **Tailwind CSS v4** via `@tailwindcss/vite`; theme di `src/style.css` (`@theme`), bukan `tailwind.config.js`
- **Wrangler** untuk deploy ke Cloudflare Pages

## Structure
- `index.html` — entry Vite
- `src/main.ts` — mount app
- `src/components/BrainIntro.vue` — layar intro sebelum situs: otak tampak atas berupa jaringan titik-garis (connecting dots, tanpa outline), 6 region (kiri/kanan × frontal/parietal/occipital) → skill saat hover/tap/focus. Saat dibuka: **loading 3 dtk** (`LOAD`) — dot mulai tersebar acak di layar lalu terbang lurus berkumpul membentuk otak, bar hijau 0→100% + teks berkedip (`intro.loading` di content.ts); UI intro baru muncul setelah selesai (reduced-motion: dilewati). Tombol Enter → transisi masuk: dot otak mencar ke segala arah (keluar dari pusat otak, makin cepat; garis memudar duluan (0,8 dtk), dot memudar di `SCATTER` = 1,5 dtk), lalu situs fade-in (`fly-in`). Reduced-motion = langsung masuk. URL dengan hash (`/#service`) melewati intro.
- `src/brain.ts` — generator jaringan otak (seeded, deterministik): sampling node dalam bentuk hemisfer dengan tepi lepas, link ke tetangga terdekat, klasifikasi node ke lobus. Ubah seed/`MIN`/`k` untuk variasi. Hover = node terdekat dari kursor. Render di canvas 2D (`BrainIntro.vue`) dengan **impuls saraf**: node terdekat dari pointer (`FIRE_RADIUS`) "menembak", sinyal merambat per langkah (BFS lewat `ADJ`, `STEP` ms/hop, `MAX_DEPTH`), node/garis yang dilewati menyala lime lalu meredup (`FADE`), titik sinyal putih bergerak di garis. Node tidak berpindah saat idle (hanya saat loading/scatter); sinyal tidak menyeberang garis tengah. Pointer = satu titik; callout tetap SVG overlay.
- `src/content.ts` — **semua teks/link landing page** (edit konten di sini, bukan di komponen)
- `src/App.vue` — layout: grid blueprint + `NoiseGlitch` (fixed, di belakang) + section
- `src/components/` — `SiteHeader`, `HeroSection` (+ `RoboticCore` 3D), `AboutSection`, `ServiceSection`, `CaseStudySection`, `SiteFooter`; primitif UI `SectionLabel`, `CtaButton`
- `src/style.css` — Tailwind + theme (warna `ink`, `paper`, `fog`, `lime`, `lime2`; font Plus Jakarta Sans)
- `public/assets/img/` — gambar statis, diakses lewat `/assets/img/...`
- `wrangler.toml` — config Pages (`pages_build_output_dir = "dist"`)
- `legacy/` — situs PHP lama, **referensi konten saja**, tidak di-build/deploy. Di-exclude dari scan Tailwind.

## Commands
- `npm install`
- `npm run dev` — dev server (http://localhost:5173)
- `npm run build` — type-check (`vue-tsc`) + build ke `dist/`
- `npm run deploy` — build lalu `wrangler pages deploy` (perlu `npx wrangler login` sekali)
- Custom domain `somatechno.com` dihubungkan di dashboard Cloudflare Pages → project `somatechno` → Custom domains.

## UI/UX concept
- Software house **futuristik, robotic, grafis industrial**.
- Background gelap (`ink`), aksen `lime`. Elemen industrial: grid/blueprint lines, panel bersudut, label teknis monospace, garis hazard.
- **Noise + glitch** (`NoiseGlitch.vue`, canvas 2D): film grain beranimasi + burst glitch acak (irisan horizontal RGB, scanline) tiap 2,5–6 detik. Judul hero pakai utility `glitch-text` (RGB split periodik). Atur konstanta di atas file.
- Utility industrial di `src/style.css`: `bg-blueprint`, `clip-panel` (sudut terpotong), `hazard` (garis peringatan). Label mono `[01] // ...`.

## Conventions
- Satu section = satu komponen di `src/components/`.
- Komponen TresJS hanya boleh dipakai di dalam `<TresCanvas>`; animasi via `useLoop().onBeforeRender`.
- Hormati `prefers-reduced-motion` untuk animasi/partikel.
- Konten **Bahasa Inggris** (`lang="en"`) — software house, audiens internasional.
- Font Plus Jakarta Sans (jangan kembali ke Manrope).

## Gotchas
- Bundle JS ~860 kB (three.js). Kalau perlu, lazy-load scene 3D dengan `defineAsyncComponent`.
- `npm` memblokir install script `esbuild` dan `workerd` (warning `install-scripts`). Build & deploy jalan; kalau `wrangler pages dev` error, jalankan `npm install-scripts approve workerd esbuild`.
- Gambar `herosection_01.png` tidak ada (di live juga tidak); hero diganti objek 3D `RoboticCore`.
- Link `href: '#'` di `content.ts` (case study, sosial media, legal) sengaja disembunyikan sampai URL asli diisi.
- Email `Hey@somatech.com` beda domain dengan `somatechno.com` — belum dikonfirmasi.
- Project Cloudflare Pages `somatechno` sudah dibuat (production branch `main`) → `https://somatechno.pages.dev`. Wrangler 4.17x mencoba mendelegasikan Pages ke Workers; project dibuat dengan `--force` sekali saja — deploy berikutnya cukup `npm run deploy` tanpa `--force`.
- Belum ada test, lint, atau CI.
