# GHUB Launchpad

Live at https://hubongiwa.io (GitHub Pages, custom domain set by the `CNAME` file).

Front end for the GHUB token launchpad on GIWA (currently GIWA Sepolia testnet).
Wallet, network switching and contract calls are mocked; all numbers are sample data.

## Pages

- `index.html`: home and sale discovery
- `sale.html`: buy, claim and refund
- `create.html`: launch wizard for teams

## How it runs

Plain static files, no build step. `support.js` is the small runtime that turns
each page's template and logic into a working page. Background maze images and
the favicon are in `assets/`.

Preview locally with any static server, for example `python3 -m http.server`,
then open http://localhost:8000.

## Deploy

Hosted on GitHub Pages from `main` (root): https://zicodev02.github.io/ghub/
Every push to `main` republishes in a minute or two. All paths are relative so
the site works under the `/ghub/` subpath. `.nojekyll` skips Jekyll processing.
