## The server
Any host for static files works as it is, nothing has to be set up. The pages already ask search engines to stay away.

`server` in `photoplay.config.json` can make this better for your host: `"apache"` (most shared web hosting), `"nginx"`, `"netlify"` or `"cloudflare"`. Then build again.
