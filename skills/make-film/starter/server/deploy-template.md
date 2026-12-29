# How to put the films online

Last build: {{DATE}}. {{SIZE}}. Address in the settings: {{BASE}}

You do not have to. `npm run movie -- <film>` makes a video file that you can send in any chat. Put the site online if you want the version that people can play with.

## The addresses
{{URLS}}

{{WHO}} The addresses of the films stay the same after every build (`slugs.json` keeps them, so do not delete that file).

**"Unlisted" is not "secret".** Anybody who has a link can open it and pass it on. For photos that must stay private, give the film a password (`locked: true` in the film file, `docs/sharing.md`), use a host with a password, or send the video file only.

## What to upload
Only what is **inside** `{{OUT}}`. It is a plain static website, it needs no program on the server.

Never upload `photos`, `inbox`, `work`, `trips` or the whole project.

| Where | How |
|---|---|
| **Cloudflare Pages (free), the easy way** | `npm run online`, or say "put my films online" to Claude. It signs in, uploads, sets the address and tests it |
| Netlify (free for a few visitors) | Drag the folder `{{OUT}}` onto their page. Put the address you get into `baseUrl` in `photoplay.config.json`, build again and upload again: link previews need the real address |
| Web space of a hosting company | `npm run online -- connect`, once, then `npm run online -- yes ...`. Or `npm run online -- zip` for the file manager of the host. Or copy the content of the folder with your FTP program |
| Your own server (Apache or nginx) | The same, and the end of this page |
| A NAS at home | `npm run online -- yes "Z:/web/films" http://nas.local/films/` |

All of them, step by step: `docs/online.md`.

GitHub Pages works too, but there the photos sit in a repository. Check who can see it.

## What to copy since the last upload
{{SINCE}}

After uploading, `npm run live` checks that every file arrived, and `npm run uploaded` remembers this build, so that next time only the new files are listed.

## Check after uploading
1. Open a film on a phone, press Start, check picture and sound.
2. {{BLANK}}
3. Send yourself a link in a chat, to see the preview picture.

{{SERVER}}
