# Apps

Small web apps, each deployed as its own Vercel project. Vercel's Root Directory for each project is the app's folder.

| Folder | App |
|---|---|
| `grain/` | Grain: a field guide to you |
| `keyprint/` | Keyprint |
| `horizon/` | Horizon |
| `birth-star/` | Your birth star |
| `qr-designer/` | QR Designer |

Each folder is self-contained. These began as Claude artifacts; `downloads-shim.js` in a folder turns the artifact-only Save feature into a normal browser download.

Each folder also has `share.jpg` (1200x630), the picture shown when the link is shared. QR Designer keeps its two libraries in `qr-designer/vendor/`.
