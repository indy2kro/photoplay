# Working on Photoplay

Ideas, faults and pull requests are welcome.

## Never put private things here
No photos of people, no trip notes, no share links, no addresses of real films, also not in issues and screenshots. Show a fault with the example films, or describe it. The only photos in this repository are the NASA ones in `skills/make-film/example/photos`.

## Where things are
| | |
|---|---|
| `skills/*/SKILL.md` | What Claude does. Change this for a different way of working |
| `skills/make-film/starter` | Copied into the folder of every user: player (`src/engine`), pages, photo tools and tests (`scripts`) |
| `skills/make-film/example` | Laid over the starter by `--example`: two films, their photos, drawings and music |
| `docs`, `README.md` | For people |

## Try a change
```bash
node skills/make-film/scripts/start.mjs my-films --example
cd my-films
npm run setup
npm run example
npm run check
node ../tests/plan.mjs .
node ../tests/online.mjs .
node ../tests/server.mjs .
node ../tests/sharing.mjs .
node ../tests/lock.mjs .
```
`my-films` is ignored by git. It is a copy: carry a change that works back into `starter` or `example`. The first test is for the plan of a film. The last two test the share button, link previews and the search setting, and a film with a password. The two in the middle test `npm run online`: with a stand-in for Cloudflare, without an account, and with a folder, FTP and SSH on your computer (the last two only if rclone is installed). When you raise the version of wrangler in `scripts/online.mjs`, try it with a real account too: login, yes, yes again, off. For the skills: `claude --plugin-dir .` starts Claude Code with this folder as the plugin, and `claude plugin validate .` checks it.

GitHub runs the same on Linux for every pull request. Windows and macOS run on demand, before a new version and when something depends on the system (files, programs, paths): on GitHub under Actions, "test", "Run workflow", with your branch, or `gh workflow run test.yml --ref <branch>`. After a merge to `main` it publishes the example films at https://indy2kro.github.io/photoplay/.

## Rules
- It must work on Windows, macOS and Linux: no shell commands in scripts, paths through `path`, programs without a shell.
- Photos stay on the computer of the user. No paid service, no image generator, no request from the finished pages to anywhere.
- Originals are only read. The build deletes only files it made.
- A new field, setting or command goes into `docs/film-reference.md`, `docs/settings.md` or `CLAUDE.md` of the starter, in the same change.
- A fault that a test could have caught gets a test.
- New fonts, photos and music need an open licence and a line in `CREDITS.md`.
- Pull requests of Dependabot: the tests do not download from Google Drive. For a new version of `gdown`, try `npm run photos` with a shared folder first.
