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
| `share` | `true` | `false` removes the share button of the films |
| `search` | `false` | `true` = Google and others may show every film and photo to anybody. Read ["Search engines"](sharing.md#search-engines) first |
| `outputDir` | `"site"` | Another folder for the finished website, for example one that is synced to the host. The build never touches files there that it did not make |

Which place fits you, and how to get there: [`online.md`](online.md). Posting films on Instagram and others: [`sharing.md`](sharing.md).

## Languages
Buttons and menus are ready in English, German, French, Spanish, Italian, Portuguese, Dutch, Polish and Romanian. `pt-br` uses the words of `pt`. For another language, Claude adds an entry to `src/engine/ui.mjs`.

Latin, Greek, Cyrillic and Vietnamese letters work: choose the languages first, then `npm run font` fetches the letters for them, and says if a font does not have them. Languages written from right to left (Arabic, Hebrew), and Chinese, Japanese and Korean, do not work yet.

## Viewers with different needs
Films have alt texts, can be used with the keyboard, pause at a tap, respect "reduce motion", and show every word as text, so nothing depends on hearing. The video file cannot do these things: send the link too if somebody needs them.
