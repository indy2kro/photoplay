## Cloudflare Pages
`npm run online` shows what would be public, `npm run online -- login` signs in, `npm run online -- yes` uploads what changed, deletes the earlier upload and tests the result. `npm run online -- off` takes everything offline.

By hand: create a Pages project with "Direct upload" and drag the folder `{{OUT}}` onto it (up to 1,000 files, about four films). Put the address you get into `baseUrl`, build again, and upload again. Cloudflare keeps every earlier upload at an address of its own: delete those under "Deployments", or a photo you removed can still be opened there. At the main address Cloudflare may show a removed file for up to one week more; `npm run online -- yes` prevents that, an upload by hand does not.
