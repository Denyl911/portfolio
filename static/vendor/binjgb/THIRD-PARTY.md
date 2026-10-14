# Third-party: binjgb

- **What**: `binjgb.js` + `binjgb.wasm` — Game Boy / Game Boy Color emulator
  compiled to WebAssembly.
- **Upstream**: https://github.com/binji/binjgb
- **Pinned**: `docs/binjgb.js` as of commit `4fd2ad0` (2026-05-13).
  To update, re-download `docs/binjgb.js` + `docs/binjgb.wasm` from the same
  upstream commit and keep both files in sync.
- **License**: MIT (see https://github.com/binji/binjgb/blob/main/LICENSE).
- **Usage here**: loaded at runtime by `src/lib/os/apps/games/emulator.ts`
  (dynamic `<script>` + explicit `locateFile`). Never bundled, never
  downloaded before the Games app opens.
