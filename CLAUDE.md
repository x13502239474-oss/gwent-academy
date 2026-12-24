# Project Rules

Run `bash scripts/check.sh` to verify changes. CI runs the exact same script on every PR.

## What you cannot see from the code

- This app targets GitHub Pages subpath hosting (`VITE_BASE` defaults to `./`), so keep all asset, manifest, and Service Worker paths relative; root-absolute `/assets/...` paths break in production.
- Rules strictly follow classic Witcher 3: Wild Hunt Gwent (including Hearts of Stone & Blood and Wine); do not mix standalone competitive Gwent mechanics.
- Keep `localStorage` (`gwent_academy_state_v1`) and IndexedDB (`gwent_academy_db`) schemas backwards-compatible, because there is no backend database.
- Do not modify `scripts/check.sh`, `.claude/hooks/`, `.claude/settings.json`, or `tests/acceptance/` to bypass a failing check.
