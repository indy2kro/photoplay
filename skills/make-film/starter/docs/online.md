# Going online

## Which one fits me?
| You | Take | Costs | Other people need |
|---|---|---|---|
| want to show the film to family and friends | **the video**: `npm run movie -- <film>`, then send `movies/<film>.mp4` in a chat | nothing | nothing |
| want the version with buttons and maps, and have no website | **Cloudflare**, below | nothing | the link |
| pay for web hosting already (WordPress, cPanel, Plesk ...) | **web hosting**, below | nothing more | the link |
| run a server (VPS) | **your own server**, below | nothing more | the link |
| have a NAS (Synology, QNAP ...) and want to watch at home | **NAS**, below, or just copy the video to it | nothing | to be in your home network |

Say it to Claude in your own words: "put my films on my web hosting", "copy them to the NAS". Claude shows what would be public and asks before every upload. The commands below do the same.

Everybody who has a link can open it and pass it on. The pages ask search engines to stay away, but that is a request, not a lock. Posting on Instagram, Facebook and others: [`sharing.md`](sharing.md). "Only for some people" is at the end.

| Command | |
|---|---|
| `npm run online` | Shows which films would be public, and where. Uploads nothing |
| `npm run online -- yes ...` | The first time with a place, as below. Later just `yes`: copies what is new, deletes what was removed |
| `npm run online -- off`, then `off yes` | Deletes the films there. Other files are never touched |

`online.json` remembers the place: keep it. There is one place at a time.

## A free website: Cloudflare
A free account at Cloudflare, without a bank card. Say "put my films online" to Claude, or:

| | |
|---|---|
| `npm run online` | Shows which films would be public, and where. Uploads nothing |
| `npm run online -- login` | Once. A page of Cloudflare opens in the browser: sign up or sign in there. Photoplay does not see the password, and may only change your Pages websites |
| `npm run online -- yes our-trips` | The first time. The address becomes `https://our-trips.pages.dev/`, or a similar one if somebody has it. Everybody who gets a link reads this name, so better no family name |
| `npm run online -- yes` | Later: brings the website up to date. The earlier upload is deleted and removed addresses are closed, so a removed photo is really gone there |
| `npm run online -- off`, then `off yes` | Deletes the website. Links that were sent stop working |

Free accounts take 20,000 files (about 80 films) of up to 25 MB. `online.json` remembers the website: keep it. An address of your own: add it at Cloudflare (your Pages project, "Custom domains"), put it into `baseUrl`, and `npm run online -- yes`.

## Web hosting
1. The way in, once: open a terminal in this folder and type `npm run online -- connect`. Choose 1. The host's e-mail or control panel has the FTP server, the user name and the password. You type the password there yourself, not in the chat. It stays on this computer, only lightly hidden, as in most FTP programs. This needs [rclone](https://rclone.org), a free program.
2. `"server": "apache"` in `photoplay.config.json`: most hosting uses Apache.
3. `npm run online -- yes photoplay:public_html/films https://example.org/films/`: the folder at the host, and the address that belongs to it. The folder of the website is mostly called `public_html`, `www` or `htdocs`. If your homepage is there, take a new folder in it, such as `films`. Photoplay stops when it would overwrite something.

The connection is always encrypted. A host that only has old FTP without encryption does not work this way: take the zip.

**Without any program:** `npm run online -- zip` makes `build/website.zip`. Upload it in the file manager of the host, into the folder of the website, unpack it there, and delete the zip there. First put your address into `baseUrl`. Later there is also `build/website-changes.zip` with only the new files, and `DEPLOY.md` lists what to delete.

## Your own server
1. `ssh me@example.org` must work with a key.
2. `npm run online -- connect`, choose 2. Or make a connection of your own with `rclone config`.
3. `"server": "nginx"` or `"apache"`, and `serverRoot`, in `photoplay.config.json`.
4. `npm run online -- yes photoplay:/var/www/films.example.org https://films.example.org/`. Your user must be allowed to write in that folder.
5. The settings for nginx or Apache, and for https, are at the end of `DEPLOY.md`. You put them on the server yourself, once. Then `npm run live`.

## NAS
**Only the video:** copy `movies/<film>.mp4` into the video folder of the NAS. The television finds it there.

**The version with buttons and maps, at home:**
1. Switch on the web server of the NAS (Synology: "Web Station", QNAP: "Web Server"). It has a shared folder, mostly `web` or `Web`.
2. Connect that folder as a drive on this computer.
3. `npm run online -- yes "Z:/web/films" http://nas.local/films/`, with your drive and the address of your NAS. On a Mac the drive is in `/Volumes/web`. No other program is needed.

**From outside your home:** do not open the NAS to the internet for this. A NAS with all your private files is a favourite target. Send the video, take Cloudflare for the films, or use the VPN of the NAS for your own family.

## Only for some people
Without more, everybody who has a link can open it.

**The easy way, on every host:** a password for one film, [a film with a password](sharing.md#a-film-with-a-password).

**To say who may come in, and to take it back:** Cloudflare can ask for an email address first, and let in only those on your list (free for up to 50 people). It is set up by hand: in the dashboard under "Workers & Pages", your project, Settings, "Enable access policy", then [these steps](https://developers.cloudflare.com/pages/platform/known-issues/#enable-access-on-your-pagesdev-domain), so that the main address is protected too and not only the previews. Put the email addresses of your people into the policy. Try it in a private browser window: the film must not open. Links then have no preview picture in chats. For the most private films, send only the video.

On Apache or nginx a password for the folder does the same: search for "basic auth" of your server or your hosting panel ("password protected directory"). `npm run online` then cannot check the result, and says so.
