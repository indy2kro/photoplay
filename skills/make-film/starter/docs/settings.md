# Settings

All in `photoplay.config.json`. Everything has a default that works, and Claude changes it for you if you ask. After a change: `npm run build`.

| Setting | Default | Choices |
|---|---|---|
| `languages` | `["en"]` | One or more language codes. **The first one is the default**: film files are written in it, and it has the plain address. `["es", "en"]` = Spanish, with English as a second language. With one language there is no language switch |
| `writtenIn` | the first language | The language the film files are written in, if it is not the first one. `"languages": ["ro", "en"], "writtenIn": "en"` = visitors see Romanian first, but the texts in `src/films` are English and `src/words/ro` has the Romanian. The easy way to change the default language later |
| `openInVisitorsLanguage` | `false` | `true` = the first visit opens in the language of the browser, if the site has it. `false` = always the first language, until somebody switches. A choice is remembered in both cases |
| `readingTime` | `1` | How long lines stay up. `1.3` = 30% longer, good for children, for older people, and for films in a language that is not everybody's first |
| `people` | `[]` | Who is in the films, spelled right: `["Ana", "João (8)"]` |
| `tone` | `"warm and a little funny"` | Your own words: `"calm, no jokes"`, `"very silly"` |
| `privacy.namesInFilms` | `"first names"` | `"none"`, `"nicknames"`, or your own rule |
| `privacy.neverShow` | `[]` | `["the house", "Grandpa in swimming trunks", "car plates"]` |
| `privacy.photosOfOtherPeoplesChildren` | `"ask"` | `"never"`, `"allowed"` |
| `madeWith` | `true` | `false` removes the small line "Made with Photoplay" |
| `site` | `{}` | Texts per language: `{ "en": { "title": "The Lopez Trips", "head": ["Our trips.", "The films."], "about": "...", "foot": "..." } }`, and any other word of `src/engine/ui.mjs`. `flag`: an `<svg>` that stands before the letters of that language on the language switch |

## Going online
| Setting | Default | Choices |
|---|---|---|
| `baseUrl` | `http://localhost:4321/` | The address of the site, with `/` at the end. A folder is fine: `https://example.org/films/` |
| `server` | `"static"` | `"apache"` (most shared hosting: adds an `.htaccess`), `"nginx"` (its configuration appears in `DEPLOY.md`), `"netlify"`, `"cloudflare"` (add a `_headers` file) |
| `serverRoot` | `""` | The web root on your own server, such as `/var/www/example.org` (used if empty). A folder in `baseUrl` is added to it. Only for the texts in `DEPLOY.md` |
| `landing` | `"root"` | `"root"` = the front page with all films is at the main address. `"hidden"` = the main address is blank, and the front page has a long address like the films. The films then have no "All films" button, so who gets one film does not find the others |
| `outputDir` | `"site"` | Another folder for the finished website, for example one that is synced to the host. The build never touches files there that it did not make |

### The easy way: `npm run online`
A free account at Cloudflare, without a bank card. Say "put my films online" to Claude, or:

| | |
|---|---|
| `npm run online` | Shows which films would be public, and where. Uploads nothing |
| `npm run online -- login` | Once. A page of Cloudflare opens in the browser: sign up or sign in there. Photoplay does not see the password, and may only change your Pages websites |
| `npm run online -- yes our-trips` | The first time. The address becomes `https://our-trips.pages.dev/`, or a similar one if somebody has it. Everybody who gets a link reads this name, so better no family name |
| `npm run online -- yes` | Later: brings the website up to date. The earlier upload is deleted and removed addresses are closed, so a removed photo is really gone there |
| `npm run online -- off`, then `off yes` | Deletes the website. Links that were sent stop working |

Free accounts take 20,000 files (about 80 films) of up to 25 MB. `online.json` remembers the website: keep it. An address of your own: add it at Cloudflare (your Pages project, "Custom domains"), put it into `baseUrl`, and `npm run online -- yes`.

### Only for some people
Without more, everybody who has a link can open it. Cloudflare can ask for an email address first, and let in only those on your list (free for up to 50 people). It is set up by hand: in the dashboard under "Workers & Pages", your project, Settings, "Enable access policy", then [these steps](https://developers.cloudflare.com/pages/platform/known-issues/#enable-access-on-your-pagesdev-domain), so that the main address is protected too and not only the previews. Put the email addresses of your people into the policy. Try it in a private browser window: the film must not open. Links then have no preview picture in chats. For the most private films, send only the video.

## Languages
Buttons and menus are ready in English, German, French, Spanish, Italian, Portuguese, Dutch, Polish and Romanian. `pt-br` uses the words of `pt`. For another language, Claude adds an entry to `src/engine/ui.mjs`.

Latin, Greek, Cyrillic and Vietnamese letters work: choose the languages first, then `npm run font` fetches the letters for them, and says if a font does not have them. Languages written from right to left (Arabic, Hebrew), and Chinese, Japanese and Korean, do not work yet.

## Viewers with different needs
Films have alt texts, can be used with the keyboard, pause at a tap, respect "reduce motion", and show every word as text, so nothing depends on hearing. The video file cannot do these things: send the link too if somebody needs them.
