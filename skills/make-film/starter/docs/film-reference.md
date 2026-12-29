# Film file reference

One film is one file, `src/films/<id>.mjs`. Text is written in the first language of `photoplay.config.json`. The player is `src/engine/film.js`. Finished films to copy from: `moon.mjs` (narrator, tap moment) and `apollo.mjs` (diary, star map), in the `example/src/films` folder of the skill, or here after `start.mjs --example`.

- [Top of the file](#top-of-the-file)
- [The plan](#the-plan)
- [Picture names](#picture-names)
- [Scenes](#scenes)
- [Effects](#effects)
- [The star map](#the-star-map)
- [Languages](#languages)
- [Drawings, music, fonts](#drawings-music-fonts)
- [Build, look, check](#build-look-check)

## Top of the file
| Field | Meaning |
|---|---|
| `id` | Short name, a-z and 0-9. Also the folder in `work/` and `assets/`, and the start of the address |
| `title` | Two short lines |
| `pageTitle`, `description`, `kicker`, `length` | Browser title, text of the link preview, small line on the cover, line under the button |
| `masters` | `work/<id>/masters` |
| `music` | `file`, `start` (.25 for music made here), `loop` (the exact seconds that `npm run music` prints) |
| `cover` | `assets/<id>/cover.jpg`, made by `npm run cover` |
| `theme` | `display` and `text` fonts, `ink` (dark background), `sub` (subtitles), `paper`, `dark`, `accent` (end card), and `look` |
| `theme.look` | `word` and `pop` (big word and its shadow), `btn`, `btnText`, `h1: [phone, wide]` size of the title, `weight` of the text font, `cover: [css of the picture, of the title, of the line]`, `poster` (`d1`), `icon` (`e1`), `iconBg` |
| `card` | Poster on the front page: `place`, `when`, `date` (sorts and groups by year), `by`, `bg`, `fg`, `title` (CSS), `art` = list of [picture, CSS]. Drawn, no people |
| `places` | The star map, optional |
| `locked` | `true` = the film opens only with its password, `...#p=<password>`, and is not on the front page. [How it works](sharing.md#a-film-with-a-password) |
| `scenes` | `timed([ ... ])` |

## The plan
Before a film is made, `trips/<id>.plan.json` says what it will be. `npm run plan -- <id>` makes a page of it, `work/<id>/plan/index.html`, to open in a browser: every scene with its photo, the second choice, the words and how we know that they are true. It stays on this computer and is never part of the website.

```json
{
  "title": "Rain in Rome", "when": "June 2025",
  "idea": "Two sentences: who tells it, and what is funny about it.",
  "look": "Colours, letters, music.",
  "ask": ["Did it really rain on Thursday?"],
  "scenes": [
    { "id": "cover", "drawing": "An umbrella in front of the Colosseum", "word": "Rain in Rome" },
    { "id": "bridge", "photo": 12, "other": [14, 15], "word": { "en": "Sunny", "it": "Sole" },
      "say": { "en": ["The forecast said sun.", "It did not say where."], "it": ["Le previsioni dicevano sole.", "Non dicevano dove."] },
      "proof": "photo 12: everybody is wet", "hide": "number plate, left", "special": true }
  ]
}
```

| Field of a scene | Meaning |
|---|---|
| `photo` | The number of the photo, or a list. Or `drawing`: what will be drawn. A scene needs one of them |
| `other` | Photos of the same moment that could be used instead, a list |
| `word`, `say` | The big word, and the lines as a list. Plain text is in the language of the film file; with several languages, one entry for each |
| `proof` | Which photo, note or answer shows that the lines are true |
| `hide`, `note` | What must be made unreadable, and anything else to know |
| `special` | `true` for the moment people will talk about |
| `sharp` | `true` when you looked at the photo in large and it is sharp enough, although the tool says it may be blurred |
| `any_order` | `true` when this scene is out of the order of the days on purpose |

It stops when a photo does not exist. It points out a photo that is used twice or may be blurred, a scene without proof, days out of order, and missing languages. After the user said yes, `npm run plan -- <id> approved` keeps that plan as `trips/<id>.plan.approved.json`; from then on the page and the command list every scene, photo, word and line that is different from it. Crops from `work/<id>/crops.json` are shown, all other repairs come later.

## Picture names
The number is the photo's `n` in `work/<id>/index.json`, also printed on the sheets.

| Name | What | Made by |
|---|---|---|
| `p12` | The whole photo, graded | `npm run py -- film_photos <id> 12,13` (commas) |
| `c12`, `b12` | People cut out, and the photo with the people painted over | `npm run py -- film_layers <id> 12 13` (spaces) |
| `c12` | A thing cut out (a tower, a boat). Overwrites `c12` | `npm run py -- film_props <id> 12 13` |
| `e1`, `e2` ... | Drawings, transparent | `src/art/<id>.mjs` |
| `d1`, `d2` ... | Drawn full pictures, such as the poster | `src/art/<id>.mjs` |
| `g12`, `h12` | The photo as an engraving: lines only, and with a thin wash of colour | `npm run py -- engrave <id> 12` |

Optional, by hand: `work/<id>/crops.json` `{"77": [x0, y0, x1, y1]}` (fractions), `tilt.json` `{"81": -1.6}` (degrees, turned before the crop), `erase.json` `{"34": [[[x, y], ...]]}` (areas to leave out of a cutout, in pixels of the photo scaled to 1800 on its long side). Then run `film_photos` again, and `film_layers` if the photo has a cutout.

**Hide something:** `blur <id> <n> <radius> x0,y0,x1,y1` (strangers, number plates, readable names; fractions of the photo as it is after the crop). It blurs `p12`, `c12` and `b12`, and is remembered in `work/<id>/blur.json`, so later runs of the tools hide the same areas again. After a new crop or tilt, measure the areas again.

Repairs, after `film_photos` and again each time it ran: `lift <id> <n> <strength>` (dark photos), `engrave <id> <n>` (an engraving of a photo).

Look at every cutout. Strangers behind the family, missing hands and hair are the usual faults. Then use `bg: 'p12'` and no `fg`.

## Scenes
Each scene has a `type`, a unique `id` and `dur` (seconds, at least). Positions are fractions of the photo, 0 to 1, from the top left. `d` is for wide screens, `m` for upright ones. Measure with `npm run py -- grid <id> <name> <columns> p12,c12`.

### `shot`: one photo
```js
{ type: 'shot', id: 'hello', dur: 8, x: .6, r: 1216 / 1124, bg: 'p8', fg: 'c8', alt: 'An astronaut stands on the grey ground',
  tint: '#23242c', keep: { d: [.36, 0, .72, .62], m: [.34, 0, .74, .64] },
  cam: { d: [[.53, .3, 1.08], [.53, .3, 1]], m: [[.54, .3, 1.05], [.54, .3, 1]] },
  word: { t: 'Hello', at: .8, d: [.24, .26, 17], m: [.54, .7, 24] },
  tag: ['Guests: 2'], say: ['I said hello.', 'He kept his helmet on.'] },
```
| Field | Meaning |
|---|---|
| `r` | Width / height of the photo. Left out = 4:3. Any other shape needs its number, or the photo is stretched |
| `bg`, `fg` | The photo, and an optional cutout in front. The big word stands between them |
| `alt` | What the picture shows, one sentence. Required |
| `keep` | [left, top, right, bottom] that must stay on the screen: heads, hands, the joke |
| `cam` | [x, y, zoom] at the start and at the end |
| `tint`, `side` | Colour beside a narrow photo on wide screens, and where the photo stands (`l`, `r`). The word fills the other side |
| `word` | `t` text, `at` second, `d` / `m` = [x, y, size in % of the photo width]. `on: [2, .3]` = .3 s after the second line starts. `max` limits the height, `tuck` moves it down behind the upper edge of the photo |
| `say` | One to three lines. Each gets its reading time, and the scene gets longer if needed. A number in the list = "not before this second" |
| `tag` | A small label in the corner: a date, or a count `['Guests: 0', 'Guests: 1']` that changes at `tagOn: [2, .3]` |
| `cast` | Drawings that slide in: `n`, `d` / `m` [left, top, width], `from` [x, y] offset, `at` [start, end] or `on`, `flip`, `rot`, `pop: 1` (appears on the spot), `front: 1` (before the cutout), `box: [0, 0, 1.8, 1]` (may stand beside the photo) |
| `x` | Seconds of dissolve from the scene before. `cut: 1` = no fading |
| `ease` | `'in'`, or [from, to] = part of the scene in which the camera moves |
| `big: 1`, `dark: 1`, `hard: 1` | A sharper photo for close zooms. Dark text for a pale picture. A stronger shade behind the lines, for bright ground |

### Other types
| Type | What |
|---|---|
| `duo`, `triptych` | Two, or three to four photos beside each other: `items: [{ img, alt, x }]`, `turns` = when each gets attention |
| `same` | Photos of one spot that change while a button is tapped: `items`, `turns`, `flip` |
| `posters` | Pictures slammed onto a `wall`: `items`, `turns`, `settle`, `ratio` |
| `places` | Quick cuts with a name behind each building |
| `climb` | Photos above each other, joined by ladders, for hikes and stairs |
| `chart` | An old map that fills in |
| `window`, `mosaic` | Openings: a look through a window, a mosaic that falls apart |
| `end` | The last scene: `word`, `group` (cutout cropped to its edges, `tight` = width / height of that file; with an empty border the people sit too low and cover the credits), `crowd` (drawings), `credits`, `small`, `small_word`, `phone_word`, `clear` = room for the word |

The exact fields of a type stand where it is built, in `src/engine/film.js` and `extras.js`.

**Something that no type or effect does:** write it in `src/engine/own.js`, and its styles in `src/styles/own.css`. An update of Photoplay never touches these two. Do not change `film.js`, `extras.js` or `film.css`: they come with the plugin, and a changed file no longer gets its updates. `data` in a film file is free data for such an effect. A film whose styles are all in `own.css` has `theme.own: { weight, upper, second }` instead of `theme.look`: weight of the title font, title in capitals, size of the second title line (1 = as large as the first).

## Effects
`fx` on a `shot`. Effects with a button share these fields: `tap` (label), `more` (label after the first tap, `#` = how many are left), `show` (second the button appears), `go` (when it happens by itself), `spot: { d, m }` (place on the screen). **A film never waits for a tap**, and the video has none.

| `fx` | What happens |
|---|---|
| `press` | The picture jumps when tapped. The simplest one |
| `count`, `news`, `iris`, `flip`, `blink`, `eyes` | Without a button: numbered coins, a spinning front page, a closing circle, a turned photo, eyelids, eyes in the dark |
| `push`, `spring`, `fall` | Something falls, bends, or drops its letters |
| `sweep` | One photo is painted over another |
| `lantern` | The visitor lights a dark photo until something is found |
| `launch` | Hold the button, then it takes off |
| `sun`, `dial` | Move the light, turn the clock to night |
| `score`, `pack`, `dress`, `hug` | Give points, pack things, hang coats, pull a picture up |
| `mud`, `flood`, `bricks`, `paint` | Bubbles, rising water, a photo made of bricks, a painted egg |

Extras: `note` or `notes: [{ html, cls, d, m, on, off }]` puts a card on the photo (`cls`: `chip` paint card, `sign` road sign, `reel` chapter title, `print` label, `greet` postcard). `gauge`, `ruler` and `glide` are in `extras.js`.

Tests for single effects, with the address of a film: `node scripts/tap_check.mjs <id>`, `lantern_check`, `launch_check`, `hands_check` (`dial`, `dress`), `hold_check` (`paint`, `hug`), `touch_check` (`bricks`, `sun`, `mud`), `score_check`.

## The star map
A film with `places` gets a map button. Each star shows its photos, and "Watch this bit" goes to the scene.

1. A star needs a scene in the film and a place that is certain. **Round the coordinates to the town or the sight. Never a home or a hotel.**
2. Add the film to `src/maps/areas.json` (fields: top of `scripts/atlas.mjs`), then `npm run map -- <id>`.
3. In the film file: `import land from '../maps/<id>-land.mjs'` and `places: { land, title, hello, hint, me, look, stars, home, props, names }`.

| Field | Meaning |
|---|---|
| `title`, `hello`, `hint` | Title, first words on the card, the line below |
| `me` | A small drawing that walks from star to star |
| `look` | `sea`, `land` (list of colours), `near` (neighbours), `ink`, `way` (route) |
| `stars` | In the order of the trip: `{ name, at: [lat, lon], see: ['scene', ...], via: [[lat, lon], ...] }` |
| `home` | Points of the route after the last star |
| `props` | `[kind, lat, lon, size]`: `peak snow mesa tree cactus ice fuji whale steam gate palm castle temple mill light rocket boat sail hay church hill falls brick dome arena spires reed olive bridge bison` |
| `names` | Seas and regions: `[text, lat, lon, size]` |

The film goes from star to star without jumping back, and the stars follow the dates of the photos. The check tests both.

## Languages
`languages` in `photoplay.config.json`, the first is the one of the film files and has the plain address. Others live one folder deeper (`/de/`) and get a language switch.

`src/words/<language>/<id>.mjs` exports `{ texts, same, scenes, fix }`: `texts` = text of the film file to translation, for every text including `alt`; `same` = texts that stay; `scenes: { id: { ... } }` = changes to a scene in this language, for example a smaller word; `fix` = a function for the rest. A missing text stops the build and is listed. Times fit themselves.

Drawings with lettering: `say({ en: 'Home', de: 'Zuhause' })` and their names as the last argument of `draw`, then `node src/art/<id>.mjs --lang de`. Buttons and menus: `src/engine/ui.mjs` has English, Romanian, German, French, Spanish and Italian.

## Drawings, music, fonts
- `src/art/<id>.mjs` uses `scripts/draw.mjs`: SVG or HTML in, pictures out, with a sheet `work/<id>/sheets/art.jpg`.
- `src/music/<id>.py` uses `scripts/synth.py`: `pluck`, `flute`, `bell`, `thump`, `tick`, and `Mix` with `line` and `put`. Then `npm run music -- <id>`.
- `npm run font -- "Name" 400 [italic]` adds a font from Fontsource and its licence to `CREDITS.md`.

## Build, look, check
- `npm run build` makes only what is different and names the scenes that may look different. `-- --all` starts from nothing.
- `npm run look -- <id>[/language] [desktop|phone|sideways|laptop] [scene,scene | changed]`.
- `npm run check [-- <id> | <id>/de | <id>:<scene>+<scene> | --list | --all]` remembers what passed and tests only what a change can have broken. New code for one film belongs in its own effect or scene type, and new styles under `.t-<id>`: then other films are not tested again.
- `npm run movie -- <id>[/language] [desktop|phone|post] [--short] [--quick]` writes `movies/<id>.mp4`. `post` is 4:5 and names scenes that do not fit this shape. `--short` shows only the scenes in `short: ['cover', 'tower', 'end']` of the film file: 30 to 60 seconds, starting with `cover`, best photos and best joke, no line that needs a scene that is left out. Sounds of single effects are not in the video.

What the check enforces:
- A line stays at least 2.8 s, or 1.4 s + 0.36 s per word.
- `keep` areas, big words and lines stay inside the screen at 8 sizes, and labels do not cover them.
- Under 3 MB before Start, under 10 MB for a film, no outside requests, alt text everywhere.
- A tap pauses film and music. No hidden photo data, no local paths, `noindex` on every page (unless `search` is `true`).
