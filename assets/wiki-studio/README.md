# Hidden Wikipedia Studio

A secret, unlinked page at **`/wiki-studio.html`** (e.g. `https://electionsimulator2028.au/wiki-studio.html`).
It is a standalone static entry point: it loads none of the main site's CSS/JS, is not linked from any page,
and carries `noindex, nofollow`. All data lives in its own IndexedDB database (`wiki-studio`).

## Files
| File | Purpose |
|---|---|
| `wiki-studio.html` | Entry point (repo root) |
| `australia-irl-data.js` | Built-in IRL dataset: 37 PM terms / 31 PMs, 19 DPMs, parties, states, Dec 2026 baseline, 2025 election + 2026 Farrer presets |
| `studio-core.js` | Config, IndexedDB storage, profiles, undo/redo, country-scoped module/variant registry, Wikipedia API, wikitext parser |
| `templates.js` | The 7 modules + variants (plus Custom Infobox/Table for imports), seat bar, hemicycle, `ElectionMapSlot`, wikitext export. The country infobox mirrors the live "Australia" article (Template:Infobox country) |
| `templates-wpib.js` + `wpib.css` | Federal, state and by-election infoboxes in the main site's sandbox layout; `wpib.css` is the sandbox's own `WPIB_CSS` copied verbatim |
| `templates-pm.js` | PM & Deputy PM list built from the live article's table: one line per table row, extra lines when a deputy changes mid-term, identical neighbouring cells merged (as the sandbox PM list does) |
| `export.js` | Dependency-free 2× PNG export |
| `ui.js` | Vector 2022 / Minerva chrome, inline editing, drag & drop, bottom sheets, pickers, cropper, importer |
| `wiki-studio.test.js` | Dataset integrity + parity with `pm-list.js` colours, `app.js` Farrer figures, isolation checks |

## Secret delete code
Default code: `aus2028`. Change it before deploying:
```
printf '%s' 'your-new-code' | sha256sum
```
then paste the hex into `DELETE_SECRET_HASH` in `studio-core.js`.

## Adding USA / UK later
Set `ready:true` in `WS.countries`, add a data file (`window.WS_US`), and register modules with
`WS.registry.register('US', type, {...})`. Templates are country-scoped, so nothing in the AU modules changes.
