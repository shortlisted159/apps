# Apps

Five small web apps. Each folder is one app and one Vercel project, with no build step.

| | What it does | Live |
|---|---|---|
| [Birth Star](birth-star/) | The light from the day you were born is still travelling. Tonight it reaches a real star. Find yours. | [open](https://birth-star-iota.vercel.app) |
| [Keyprint](keyprint/) | Nobody types the way you do. Type one line, see your rhythm drawn, and hear it as music. | [open](https://keyprint-six.vercel.app) |
| [Horizon](horizon/) | A black hole traced live in the browser. | [open](https://horizon-bice-iota.vercel.app) |
| [UPI QR designer](qr-designer/) | Good-looking QR codes for UPI payments and links that still scan. | [open](https://qr-designer-omega.vercel.app) |
| [Grain](grain/) | The personality test for people who hate personality tests. | [open](https://grain-mocha-nu.vercel.app) |

![Birth Star](docs/birth-star.jpg)
![Horizon](docs/horizon.jpg)

Six more, including an option trading simulator and a Chrome extension, are in [shortlisted159/portfolio](https://github.com/shortlisted159/portfolio).

## Working on these
- Vercel's Root Directory for each project is the app's folder, so `docs/` is never deployed
- `share.jpg` in each folder is the 1200x630 picture shown when the link is shared
- `downloads-shim.js` makes Save work as a normal browser download
- Each app keeps its own colours and type on purpose
