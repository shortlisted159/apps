# Apps

Sixteen small web apps. Each folder is one app with its own address and its own Vercel project, and no build step.

| | What it does | Live |
|---|---|---|
| [Birth Star](birth-star/) | The light from the day you were born is still travelling. Find the last star it reached. | [open](https://birth-star-iota.vercel.app) |
| [Keyprint](keyprint/) | Nobody types the way you do. Type a line and it gets cut into a vinyl record. | [open](https://keyprint-six.vercel.app) |
| [Horizon](horizon/) | The view from a ship beside a black hole. | [open](https://horizon-bice-iota.vercel.app) |
| [UPI QR designer](qr-designer/) | A payment card for your counter that still scans. | [open](https://qr-designer-omega.vercel.app) |
| [Grain](grain/) | The personality test for people who hate personality tests. | [open](https://grain-mocha-nu.vercel.app) |
| [Gym Buddy](gym-buddy/) | Workouts you follow one move at a time, a log for every set, and Indian meals. For one person or two. | [open](https://two-lane-gym.vercel.app) |
| [Expiry Day](expiry-day/) | A trading terminal for one option week, with pretend money. | [open](https://expiry-day.vercel.app) |
| [Axiom](axiom/) | Mental maths games on an old calculator. | [open](https://play-axiom.vercel.app) |
| [Polymath](polymath/) | A card catalogue of ideas, a long read behind each one, and a card on anything you ask for. | [open](https://polymath-cards.vercel.app) |
| [Morsel](morsel/) | Eight questions on a picnic blanket, each with the reason. | [open](https://play-morsel.vercel.app) |
| [Barb](barb/) | A red pen for posts that sound like a chatbot. | [open](https://ask-barb.vercel.app) |
| [Dry Run](dry-run/) | See which refunds an agent would have paid by mistake. | [open](https://dry-run-agent.vercel.app) |
| [Second Listen](second-listen/) | Find the moment a voice agent call went wrong. | [open](https://second-listen-calls.vercel.app) |
| [Rally](rally/) | Your camera checks your table tennis strokes. | [open](https://play-rally.vercel.app) |
| [Tally](tally/) | Six habits on a chalkboard, and a dog who notices. | [open](https://tally-biscuit.vercel.app) |
| [Shop](shop/) | What is for sale, and what is free. | [open](https://sanjukta-shop.vercel.app) |

![Birth Star](docs/birth-star.jpg)
![Horizon](docs/horizon.jpg)

![Expiry Day](docs/expiry-day.jpg)
![Polymath](docs/polymath.jpg)

The supply chain game is at [play-knock-on.vercel.app](https://play-knock-on.vercel.app), and the site that links to all of these is in [shortlisted159/portfolio](https://github.com/shortlisted159/portfolio).

## Working on these
- Vercel's Root Directory for each project is the app's folder, so `docs/` is never deployed
- Axiom, Gym Buddy, Morsel, Polymath and Tally can be added to a phone's home screen, and work with no signal (`sw.js`, `manifest.webmanifest`)
- `share.jpg` in each folder is the 1200x630 picture shown when the link is shared
- `downloads-shim.js` makes Save work as a normal browser download
- Each app keeps its own colours and type on purpose
- Ten of these used to be folders inside the portfolio. `carry.html` lets someone who used the old link bring their saved progress with them. It passes between two tabs on their own device
- `tests/walk.py` opens every screen at 390, 820 and 1366 pixels wide and reports text that is cut off, overlapping, faint or small. The workout plans, the trading rules, Barb's notes and the Polymath cards have a `test.js` in their folder

## The shared backend
A few apps need two phones to talk, so they share one small backend called Relay. It is a Cloudflare Worker with Durable Objects, and the code is in [portfolio/operator](https://github.com/shortlisted159/portfolio/tree/main/operator#relay). `relay.js` here is the browser half.

- **Axiom**: a live race for two, and tables for the day
- **Expiry Day**: one shared market each week, with a table
- **Tally**: two phones kept in step, locked in the browser so the server cannot read the days
- **Visits**: these apps count how often they are opened and used. A number per day, with no cookies, no ids and nothing about who. Barb, Dry Run, Grain and Gym Buddy do not count anything

`tests/live.py`, `tests/pair.py` and `tests/sweep.py` check it in a real browser.
