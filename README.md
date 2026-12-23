# Apps

Small web apps, each deployed as its own Vercel project. Vercel's Root Directory for each project is the app's folder.

| Folder | App |
|---|---|
| `grain/` | Grain: a field guide to you. A first sketch after 29 answers, a careers section (`work.js`), and Grain for Two (`two/`) |
| `keyprint/` | Keyprint: how you type, drawn and played. Compare two people with a link |
| `horizon/` | Horizon: a black hole traced live in the browser |
| `birth-star/` | Your birth star. Add the next date to a calendar, or send a friend their star |
| `qr-designer/` | QR Designer: UPI and link codes. Colours are darkened inside the code so it scans, and designs are remembered on the device |

Each folder is self-contained. These began as Claude artifacts; `downloads-shim.js` in a folder turns the artifact-only Save feature into a normal browser download.

Each folder also has `share.jpg` (1200x630), the picture shown when the link is shared. QR Designer keeps its two libraries in `qr-designer/vendor/`.
