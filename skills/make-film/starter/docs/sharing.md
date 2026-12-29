# Sharing a film

Say it to Claude: "something for Instagram", "write a post about it". Claude makes the video and the text, **you** post them. Photoplay never logs in to your accounts.

| Where | What to send | Command |
|---|---|---|
| WhatsApp, Signal, Telegram, email | The upright video, or the link if the films are online | `npm run movie -- <film> phone` |
| Instagram or Facebook story, reel, TikTok, YouTube Shorts | The short upright video | `npm run movie -- <film> phone --short` |
| A post on Instagram | The 4:5 video: it fills more of the screen than a wide one | `npm run movie -- <film> post --short` |
| A post on Facebook | The link, or the 4:5 video | |
| YouTube, television | The wide video | `npm run movie -- <film>` |

- **`--short`** shows only the scenes named in `short` in the film file. Claude picks them. 30 to 60 seconds is right for people who scroll.
- **A link in the text of an Instagram post cannot be tapped.** Put it into the profile, or on a story with the link sticker.
- **Many people watch without sound.** That is fine: the lines are in the picture.
- **Music:** what Photoplay composes belongs to nobody else. If you chose a song of your own, a network can mute or block the video.

## The link
A link in a chat or a post shows a picture, the title and one sentence. All of that is made with the film, and there is no photo of a person in it unless you chose one for the poster. After a change, networks keep the old picture for a while. Facebook looks again when you enter the address in its [Sharing Debugger](https://developers.facebook.com/tools/debug/). Previews only work when the films are really online, not with `localhost`.

Every film has a **share button** in the bar at the bottom, beside the one for the sound. On a phone it opens the usual menu, elsewhere it copies the link. It needs an address with https. `"share": false` in `photoplay.config.json` removes it. Without the button people can still copy the address.

## Before you post
A post is not a family chat: strangers see it, it can be copied, and deleting it does not bring the copies back.
- Ask everybody who can be seen. For children, ask both parents, and think about whether the child will like it in ten years. A cut without the children is often just as nice: say so to Claude.
- Post after you are home again, not while the house is empty.
- No surnames, school, home or hotel in the text.
- The link leads to the whole film, and with `"landing": "root"` from there to all your films. For a public post `"landing": "hidden"` is better: then there is no way from one film to the others.

## Search engines
**Off by default:** every page asks Google and others to stay away. Links work all the same, and so do the previews.

`"search": true` in `photoplay.config.json` turns it around, for people who want to be found, such as a travel blog. Then:
- the request to stay away is gone, also from the settings for the server. With nginx you must copy the new settings from `DEPLOY.md` to the server yourself
- every page names its own address and its other languages, and there is a `sitemap.xml` for [Google Search Console](https://search.google.com/search-console)
- **strangers find all films and all photos in them**, also in the picture search. There is no choice per film, so take out what is not for everybody first
- it needs `"landing": "root"`

It is a door that closes slowly: after `false` and a new upload, it can take weeks until a search engine forgets the pages. Its own removal tool is faster. Being allowed in does not mean being on top: a clear title and `description` in the film file help most.
