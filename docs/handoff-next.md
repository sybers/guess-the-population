# Handoff — after historical mode

Historical mode is playable from 1950 to the current year. Two follow-ups were decided during its design and left out on purpose. Read `data/README.md` first: it explains how years, maps and populations are built.

## 1. Decade decorations

Small objects and effects around the globe that evoke the decade of the selected year (for example a rotary phone and a sepia grain for the 1950s, neon for the 1980s). They change while the year wheel turns.

- Hook: `useGameStore().year` changes on every notch the wheel settles on, before the year's data has loaded. A decoration layer can follow it directly.
- Constraints: one asset set per decade (1950s to 2020s), each with a licence that allows reuse; a performance budget next to the WebGL globe; nothing when `prefers-reduced-motion` is set.
- Prototype first, as a throwaway, to check that it reads well at phone width.

## 2. Year in the URL

Today the selected year lives in memory, like the number of rounds; reloading returns to the latest year.

Options discussed: `/` for the latest year and `/1980` for a fixed one, which would need `vue-router` and prerendering one page per year (`vite-ssg` instead of `vite-ssg/single-page`), so each year gets its own title and share preview.

## Open items from historical mode

- Ten flag changes in `data/flags.json` have no sourced date; they start on the first 1 July the new flag is attested (see `data/README.md`).
- Populations perimeter: Cameroon in 1960 is counted with the British Cameroons that joined it in 1961; such gaps were accepted.
