---
name: change-film
description: Use when somebody wants to change a film made with Photoplay, such as "the text is too fast", "remove that photo", "my head is cut off", "another joke here", "different music", "add German", "make it shorter", or asks for the video file again, a phone version, or how to put the films online. Only in a folder with photoplay.config.json.
---

# Change a film

| They want | Change |
|---|---|
| Text, order, time, position, colour | `src/films/<id>.mjs` (fields: `docs/film-reference.md`) |
| The text in another language | `src/words/<language>/<id>.mjs`. The line of the film file is the key: change it in both |
| A new language | Its code in `languages` in `photoplay.config.json`, one file per film in `src/words/<language>/`, `npm run cover -- <id>`. A language that is not in `src/engine/ui.mjs` needs an entry there |
| A photo gone | Swap it, or delete its scene. Search the file for the number in `p`, `b`, `c`, and in `see` of the star map. The story around it must still make sense |
| A person gone everywhere | Every scene of every film. Look at the pictures, do not search for the name only |
| Other music | `npm run music -- <id> song.mp3 [start] [seconds]`, or `src/music/<id>.py` |
| More photos | `trips/<id>.json`, then `npm run photos -- <id>`. The numbers of the photos can change: compare `work/<id>/index.json` before and after |
| Words of the buttons, the front page | `site` in `photoplay.config.json`, or `src/engine/ui.mjs` |
| "Made with Photoplay" gone | `"madeWith": false` in `photoplay.config.json` |
| The address of the site, or another host | `baseUrl` and `server` (`static`, `apache`, `nginx`, `netlify`, `cloudflare`) in `photoplay.config.json`, then build |
| Everything is too fast | `readingTime` in `photoplay.config.json`, not single lines |
| Another default language | The order of `languages`, and `writtenIn` = the language the film files are written in. Then `npm run cover -- <id>` for every film. Only to open in the visitor's language: `openInVisitorsLanguage` |
| An effect or a look that does not exist yet | `src/engine/own.js`, `src/styles/own.css`, never `film.js` or `film.css` |
| The newest player and tools | "Update" below |
| Other settings | `docs/settings.md` |

1. Look for the same fault in the other scenes and films too, and correct it there.
2. Change it. A longer line needs more time: `say` does that by itself, `subs` does not.
3. `npm run build`, then `npm run check -- <id>:<scene>+<scene>` and `npm run look -- <id> phone changed`, `desktop changed` (at the same time). View the pictures.
4. Then plain `npm run check`. It tests only what the change can have broken. More than a few words or one photo changed, or something in the player: run the `review-film` skill too.
5. Make the video again if they have one: `npm run movie -- <id>` (and `phone`).
6. Say what changed. If the film is online, `DEPLOY.md` lists what to upload **and what to delete there**: a removed photo stays reachable until its file is deleted.

## Update
A project has its own copy of the player, tools and tests; `.photoplay.json` says of which version. When the plugin is newer (`version` in its `.claude-plugin/plugin.json`), say so and offer it, but not in the middle of other work:
1. `node <folder of this plugin>/skills/make-film/scripts/start.mjs <folder of the project> --update`. Films, words, settings, fonts, `own.js` and `own.css` stay.
2. Files that were changed by hand are kept and listed, with the new version in `build/update`. Compare each and carry over what is new, or move the change to `own.js` / `own.css`.
3. `npm run setup`, `npm run build`, `npm run check`, and view a few scenes: finished films must look as before.

A wish that holds for all films ("never show the hotel") goes into `photoplay.config.json`, under `privacy` or `tone`.

Never change or delete `slugs.json`: links that were sent would stop working. Never touch the original photos. Never upload anything yourself.
