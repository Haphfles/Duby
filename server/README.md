# The meeting place

A small Cloudflare Worker that lets everyone on the island see each other. It passes positions between browsers, and remembers each gull's name, nest, chips and furniture. A gull is known only by a random key kept in its own browser.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/haphfles/Duby/tree/main/server)

1. Press the button, sign in to Cloudflare and GitHub, and deploy. The free plan is enough to start.
2. Copy the address it gives you, such as `https://duby.your-name.workers.dev`.
3. In the `index.html` of the island, find `<meta name="islands" content="">` and put the address between the quotes.

Only the sites listed under `SITES` in `wrangler.jsonc` can join. Thirty gulls fit on one island; after that a second one opens.

To run it on your own computer: `npm install`, then `npm run dev`.
