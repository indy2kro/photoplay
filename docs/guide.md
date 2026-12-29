# Guide

## Before the first film
**Choose one trip.** A long weekend with 100 photos is better for a start than the big journey with 3000.

**Think of three sentences**: the best moment, what went wrong, what you still laugh about. This makes a bigger difference than any plan, because photos show what people looked at and not what was funny.

## What to say
| When | For example |
|---|---|
| Start | "Make a film of our trip to Rome. Photos: D:/Photos/Rome" |
| Photos in the cloud | "The photos are here: https://www.dropbox.com/scl/fo/..." or "they are in my synced Google Drive, under Trips/Rome" |
| Only some days of a camera roll | "Use my whole camera folder, but only 1 to 8 June" |
| Notes in an app | "The plan is in Notion, the page is called Rome 2025" (with the connector switched on in Claude) |
| A wish for the style | "No talking animals please, something calm" or "tell it from the view of the rental car" |
| Facts | "On photo 12 it is Ana who fell into the fountain, and she thinks it is funny" |
| The plan | "Scene 4 with the other photo", "that joke is not funny, leave it out", "yes, make it" |
| Changes | "The text at the bridge is too fast", "a better photo for the market", "shorter" |
| Languages | "Also in Spanish, for my parents" |
| The video | "Give me the video, upright, for the phone" |
| Settings | "The films should be in Portuguese first, and in English", "everything a bit slower, for Grandma" |
| A second look | "Review the film before I send it" |
| Online | "Put my films online", "Bring the website up to date", "Take it offline", "Only for the family", "Put them on my web hosting", "Copy them to my NAS" |

## What a first evening looks like
> **You:** Make a film of our week in Lisbon. The photos are in D:/Photos/Lisbon.
>
> **Claude:** I will make a folder `our-films` here and install the tools in it, about 2 GB. Who is in your group, and is there anything that must never be shown?
>
> **You:** Ana, Rui and Tia Rosa. Never show our street.
>
> **Claude:** 412 photos, 6 days, 88 good moments. Three ways to tell it: *1.* a travel diary, a safe choice. *2.* the city's tram 28 tells it, and thinks you came only for the tram. *3.* a menu: every day is a dish. I would take the second, you are on that tram four times. Here is a sheet with the 18 photos I would use. Who is on photo 7? Did it really rain on Thursday?
>
> **You:** The tram. 7 is Rui, and yes, it rained. Not photo 12.
>
> **Claude:** The plan is ready: `our-films/work/lisbon/plan/index.html`. 14 scenes, each with its photo and its lines. One question: in scene 5 the tram says you missed it twice. Is that true?
>
> **You:** Three times! And take the other photo of the bridge.
>
> **Claude:** Both are changed, the page is new. Shall I make the film like this?
>
> **You:** Yes.
>
> **Claude** works for a while: cuts people out, draws a tram, writes the music and the lines, tests, reviews. Then: `movies/lisbon.mp4` and http://localhost:4321/. What should change?
>
> **You:** The rain joke is too fast. And also in Portuguese, for Tia Rosa.

Everything else is changes of this kind, for as long as you like. You can stop and go on another day: say "go on with the Lisbon film".

## The styles
Claude suggests three that fit your trip. You can also ask for one:

| Classic | With a frame | With a narrator |
|---|---|---|
| Highlight reel | Field guide | Somebody from the place who saw everything and understood half of it: |
| Travel diary | Hotel or restaurant review | a cat, a ferry, a snowman, |
| The route, with a map | Museum guide | the rental car, |
| Then and now | Packing list, menu, paint card | the Moon |
| A letter | Silent film, saga, heist | |

The two example films show how far apart the same photos can end up:

| | "My First Guests" | "Eight Days in July" |
|---|---|---|
| Told by | The Moon, who never had visitors before | The travellers |
| Running thing | A guest counter in the corner | The date in the corner |
| First line at the ladder | "And then somebody was at the door." | "Four days on the road." |
| Special | A footprint that you can try to sweep away | A map of "the part of the trip that fits on a map" |
| Length | Two minutes | A minute and a half |

## Your folder
```
our-films/
  photoplay.config.json   people, languages, tone, privacy, "madeWith"
  trips/rome.json         where the photos and notes of one trip are
  trips/rome.plan.json    what the film will be, scene by scene, before it is made
  src/films/rome.mjs      the film: photos, words, times
  src/words/pt/rome.mjs   its text in another language
  movies/rome.mp4         the video
  site/                   the website, ready to upload
  work/, inbox/           working copies, never upload
```
`photos/`, `trips/`, `inbox/`, `work/` and `movies/` stay out of git. If you keep the folder on GitHub, make the repository **private** all the same: the film texts have names in them, and `slugs.json` has the addresses of your films.

Originals can stay where they are. Once a film is finished, `inbox/` can go. Keep `work/<trip>/masters` if you may want to change the film later.

## Putting it online
**A chat is enough for most people:** send the video from `movies/`. No website, no account.

For the version with buttons and maps, say **"Put my films online"**. You need a free account at Cloudflare, a large company that hosts websites; no bank card.
1. Claude shows which films would be public, and asks for a name for the address, such as `our-trips`.
2. A page of Cloudflare opens in your browser. Sign up or sign in there. Claude does not see your password.
3. Claude asks once more, uploads, and tests the result. You get a link such as `https://our-trips.pages.dev/`.

Everybody who has the link can open it and pass it on. Search engines are asked to stay away. Before you send it around, ask the friends who can be seen, and think twice about children. "Only for the family" is possible too: people then need an email address from your list.

"Bring the website up to date" replaces the old version, "Take it offline" deletes it.

You have web hosting, a server or a NAS already? "Put my films on my web hosting". [Which one fits me?](../skills/make-film/starter/docs/online.md) compares them all.

## Posting it
Say **"Make something for Instagram"** or "Write a post about it". Claude picks the best scenes for a short video, upright or 4:5, and writes the text. You post it yourself. Every film also has a share button in the bar at the bottom. What fits where, and what to think about first, above all with children: [Sharing a film](../skills/make-film/starter/docs/sharing.md).

Search engines are asked to stay away. If you *want* to be found, for example with a travel blog, say "Let Google find my films".

## New versions
In Claude Code: `/plugin marketplace update photoplay`. That renews what Claude knows. Your folder keeps the player it has, so finished films do not change behind your back. To get the new player and tools there too, say **"Update my Photoplay folder"**. Your films, texts, settings and own effects stay, and Claude checks the films afterwards.

To remove Photoplay: `/plugin uninstall photoplay@photoplay`. Your folder with the films stays and works without it: `npm run preview`.

## Good to know
- **Names.** Claude does not recognise people. It asks for names only where the story needs them.
- **Children.** Tell Claude what is all right. The setting `photosOfOtherPeoplesChildren` is "ask" at first.
- **Sound.** Browsers allow music only after a tap: that is why every film has a Start button. The video starts with music.
- **Old photos.** Scans have the date of the scan. Put the real date into the file name: `1987-07-14 beach.jpg`.
- **Two cameras** often disagree about the time. Say "my camera was an hour off".

## When something does not work
| | |
|---|---|
| Claude does not know Photoplay after the installation | `/reload-plugins`, or start Claude Code again |
| "Stopped at: photo tools" during setup | Python 3.12 or newer is missing, or there is no space left. Installing [uv](https://docs.astral.sh/uv) solves most Python problems |
| "has no photos in it. Is the link shared ..." | Open the link in a private browser window. If you have to sign in, others cannot use it either |
| Photos from a synced folder are missing | They are only in the cloud. In the desktop app: "always keep on this device" |
| All photos have the same date | They were copied without their data. Get them again from the phone or Takeout, or tell Claude the days |
| A link preview shows no picture in the chat | `baseUrl` in `photoplay.config.json` is not the real address yet |
| Nothing moves in the film | "Reduce motion" is switched on in the system. The film respects it. The video always moves |
