# Tally

Six marks on a kitchen chalkboard every day. Get all six and Biscuit the dog earns a biscuit.

**Open:** https://tally-biscuit.vercel.app

![Tally on a computer and a phone](../docs/tally.jpg)

- Steps, table tennis, calories, clean eating, protein and budget. Rename any of them
- Biscuit grows up as you go, and spends biscuits on hats
- Runs, a month of charts, a calendar where any past day can be fixed, and notes you can search
- Three biscuits buy a day off that saves your run
- Save a copy of your days, or load one on another phone
- Link two phones with a code and mark a day on either

Your days live in your browser. If you link a second phone, a copy goes to a server, but it is locked on your phone first (AES-GCM, with a key made from the code) and the server never gets the key. You can delete that copy at any time. The linking is in `relay.js`. `biscuit.js` draws the dog, `app.js` is the rest.
