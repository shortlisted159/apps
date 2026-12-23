# Apps

Five small web apps. Each folder is one app and one Vercel project, with no build step.

| | What it does | Live |
|---|---|---|
| [Birth Star](birth-star/) | The light from the day you were born is still travelling. Find the last star it reached. | [open](https://birth-star-iota.vercel.app) |
| [Keyprint](keyprint/) | Nobody types the way you do. Type a line and it gets cut into a vinyl record. | [open](https://keyprint-six.vercel.app) |
| [Horizon](horizon/) | The view from a ship beside a black hole. | [open](https://horizon-bice-iota.vercel.app) |
| [UPI QR designer](qr-designer/) | A payment card for your counter that still scans. | [open](https://qr-designer-omega.vercel.app) |
| [Grain](grain/) | The personality test for people who hate personality tests. | [open](https://grain-mocha-nu.vercel.app) |

![Birth Star](docs/birth-star.jpg)
![Horizon](docs/horizon.jpg)

Six more, including an option trading simulator and a Chrome extension, are in [shortlisted159/portfolio](https://github.com/shortlisted159/portfolio).

## Working on these
- Vercel's Root Directory for each project is the app's folder, so `docs/` is never deployed
- `share.jpg` in each folder is the 1200x630 picture shown when the link is shared
- `downloads-shim.js` makes Save work as a normal browser download
- Each app keeps its own colours and type on purpose
