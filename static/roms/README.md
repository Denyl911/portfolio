# ROMs — drop files here

The Games app loads these files at runtime:

| File                    | Game        |
| ----------------------- | ----------- |
| `Pokemon-Red_Version.gb`| Pokémon     |
| `Tetris.gb`             | Tetris      |
| `Super_Mario_Land.gb`   | Super Mario |

Rules:

1. Only Game Boy (`.gb`) / Game Boy Color (`.gbc`) files work (binjgb core).
2. Filenames must match `rom` in `src/lib/os/apps/games/catalog.ts`
   (rename the file or edit the catalog — no code changes needed).
3. If a file is missing, the app shows a "ROM missing" card with these
   instructions instead of crashing.
