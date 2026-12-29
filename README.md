# Photoplay

**Turns the photos of a trip into a short film.** Not a slideshow: real photos, camera moves, big lettering that stands behind people, a story, music. A [Claude Code](https://claude.com/claude-code) plugin.

**[▶ Watch the example films](https://indy2kro.github.io/photoplay/)**, in English or German, on a computer or a phone.

[![Ten seconds of the example film "My First Guests": the Moon, the Earth, the flag and a footprint, each with one big word](docs/film.webp)](https://indy2kro.github.io/photoplay/t/moon/)

You say: *"Make a film of our week in Rome. The photos are in D:/Photos/Rome, the plan is in my Google Drive."*

You get:
- **a video** (`rome.mp4`), wide for the television or upright for the phone, to send in the family chat
- **a small website** with the same film, where people can pause, tap things and open a map of the trip
- a front page that collects all your films by year

[![Five scenes from each of the two example films](docs/examples.jpg)](https://indy2kro.github.io/photoplay/)

*The two example films, made from the same 15 public domain photos. Above: ["My First Guests"](https://indy2kro.github.io/photoplay/t/moon/), told by the Moon. Below: ["Eight Days in July"](https://indy2kro.github.io/photoplay/t/apollo/), a travel diary.*

A film can also have a map with a star at every highlight. Each star leads to its part of the film:

![The star map of the travel diary, on a computer and on a phone](docs/map.jpg)

## What it is good for
| You have | You could get |
|---|---|
| 800 photos of a holiday that nobody will ever look at | Two minutes that everybody watches to the end |
| A road trip with ten stops | A route film with a map: tap a star, see that place |
| One rainy week in one hotel | Dry hotel reviews, by somebody who was there the whole time |
| Grandparents far away | A letter in pictures, in their language |
| Children who stood in the same spot every summer | "Then and now" |
| A birthday, a goodbye, a team trip | A highlight reel with inside jokes, on a private link |

It is **not** a video editor. It uses photos only and skips video clips. It does not invent pictures: nobody in your film did something they did not do.

## Install
You need [Claude Code](https://claude.com/claude-code), [Node.js 24.2 or newer](https://nodejs.org), Python 3.12 or newer (or [uv](https://docs.astral.sh/uv)), and about 2 GB of disk space. It runs on Windows, macOS and Linux.

In Claude Code:
```
/plugin marketplace add indy2kro/photoplay
/plugin install photoplay@photoplay
```

Then say **"Make a film from my trip photos"**, or **"Show me the Photoplay examples"** if you want to see something first. Claude creates a folder for your films, installs the tools in it, and asks a few questions.

**New to Claude Code?** It is the program in which Claude can work with the files on your computer. It needs a paid Claude plan (Pro is enough to start) or an API account, the free plan does not include it. [Install it](https://code.claude.com/docs/en/setup), open it in an empty folder, type the two lines above, and from then on you only talk to it.

## How it goes
1. **Set up, once.** Who are you, which languages, which tone, what must never be shown.
2. **Point to the photos and notes.** Claude sorts everything by date, groups the ten photos of the same moment, sets the blurred ones aside, and reads what is known about the trip.
3. **You choose the story.** Claude suggests three, of different kinds, with the photos it would use. *It stops here and waits for you.*
4. **You approve the plan.** A page on your computer shows every scene: the photo, another one that would fit, the words, and how Claude knows it is true. Swap a photo, change a line. *It waits here too: nothing is made before you say yes.*
5. **Claude makes the film**: grades the photos, cuts people out, draws, writes the music and the lines, tests it on 8 screen sizes, and has it reviewed with fresh eyes before you see it.
6. **You watch it** and say what to change: "the third joke is too fast", "take out the beach photo", "also in German".

More about each step, an example of a first evening, and what to do when something does not work: [docs/guide.md](docs/guide.md).

## Where photos and notes can be
| | Photos | Notes |
|---|---|---|
| Folder on your computer, camera card, network drive | yes | yes |
| Synced folder of Google Drive, Dropbox, OneDrive, iCloud | yes | yes |
| Share link of Dropbox or Google Drive | yes | yes |
| A cloud account, through [rclone](https://rclone.org) | yes | yes |
| Google Photos | through Google Takeout or a download | |
| Connectors in Claude: Google Drive, Dropbox, Notion, Calendar, Gmail | a handful | yes |
| Your memory | | yes, and it is the best source |

Sources can be mixed. Details: [sources.md](skills/make-film/starter/docs/sources.md).

## Make it yours
English only, one front page and a small credit line are the start. You can choose:
- **Languages**: one or several, and which one is the default. Buttons are ready in nine languages, others can be added. Visitors can switch, or land in the language of their browser.
- **Reading time**: longer for children, older viewers, or a second language.
- **Tone and privacy**: how funny, which names, what is never shown.
- **For whom**: the whole film for the family, a [short upright or 4:5 cut](skills/make-film/starter/docs/sharing.md) for Instagram and others, with a text to post
- **Where it lives**: a video only, a free website at Cloudflare that Claude sets up with you, your web hosting, your own server (Apache or nginx), a NAS at home, Netlify, or any host for static files. [Which one fits me?](skills/make-film/starter/docs/online.md)

All settings: [settings.md](skills/make-film/starter/docs/settings.md).

## Privacy
- **Your originals are never changed.** They are only read.
- **All photo editing happens on your computer.** No photo goes to an image generator, and no paid service is needed.
- **Claude does see photos**: the contact sheets and the scenes it looks at are sent to Claude as part of your conversation, like any picture you paste into it. If that is not all right for a photo, keep it out of the folder.
- **What it runs and downloads**: Node.js and Python scripts on your computer, all readable in this repository. The setup gets their packages from npm and PyPI and a browser from Playwright; the first cutout gets the model that finds people (rembg), and a new font comes from Fontsource. Photos and notes are fetched only from the links and accounts you name. Only if you put films online: the tool of Cloudflare, or rclone for your own server. Usage statistics of the tools are switched off, and nothing reports back to this project.
- Finished pages contain no camera data and no GPS, and ask search engines to stay away, unless you want to be found. The tests check that.
- Booking codes, flight numbers, prices and addresses from your notes are not used.
- Nothing goes online by itself. You send the video, or say "put my films online": Claude shows what would be public and asks first. An unlisted link is not a secret: anybody who gets it can open it. A film can have a password: then its photos, music and texts are encrypted.

## "Made with Photoplay"
The front page and the covers carry this one small line, so that others can find the tool. It claims nothing: your films are yours. To remove it, set `"madeWith": false` in `photoplay.config.json`, or ask Claude to.

## Limits
- A film takes a while and uses a good part of a Claude session. The second one is faster than the first.
- The music is simple and made by a script, or it is a file of yours. A film with a known song should stay private.
- Google Photos and iCloud albums cannot be read by link.
- Cutting people out works well in most photos, not in all. Claude then uses the plain photo.

## What is in here
| | |
|---|---|
| `skills/make-film` | The skill for a new film, with `references/styles.md` (ways to tell a trip) and `references/lessons.md` (what went wrong in 25 real films) |
| `skills/change-film` | The skill for changes, languages, videos and going online |
| `skills/review-film` | The skill that looks for faults before a film counts as finished |
| `skills/make-film/starter` | What is copied into your folder: player, photo tools, tests |
| `skills/make-film/example` | The two example films, with sources |
| `docs/guide.md` | The guide for people |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | How to try a change, and the rules |

To make the examples yourself, without Claude:
```bash
git clone https://github.com/indy2kro/photoplay
cd photoplay
node skills/make-film/scripts/start.mjs my-films --example
cd my-films
npm run setup
npm run example
npm run preview
```

## Licence
[MIT](LICENSE). The films you make are yours: they need no notice and no credit. The fonts have their own open licences, in the `licences` folders of the starter and the example. The example photos are by NASA and in the public domain. NASA has nothing to do with this project.
