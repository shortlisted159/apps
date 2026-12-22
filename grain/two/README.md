# Grain for Two

`index.html` + `two.js` build a guide for two people from two links' worth of scores. Nothing is stored on a server: scores travel after the `#`.

- `content.js`: every word. 16 topics, each written three ways (you differ, both high, both low).
- `config.js`: the selling switch. Empty `checkout` means the whole guide is free.
- `codec.js`: scores and first name to a short code and back. Shared with `../index.html`.
- `lib.js`: made by `build-lib.py` from `../index.html`. Do not edit by hand.
- `../api/unlock.js`: checks a Gumroad licence key.

## Start charging
1. Make a product on Gumroad, turn on "Generate a unique license key per sale", price it at $12.
2. In Vercel, open the Grain project, Settings, Environment Variables, and add `GUMROAD_PRODUCT_ID`. Redeploy.
3. Put the product's link in `config.js` as `checkout` and push.
