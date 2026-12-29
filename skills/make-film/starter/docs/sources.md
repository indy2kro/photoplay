# Where the photos and notes come from

One small file per trip, `trips/<id>.json`, says where to look. Local and remote can be mixed.

```json
{
  "photos": ["D:/Photos/2025/Rome", "https://www.dropbox.com/scl/fo/abc123/xyz?rlkey=...&dl=0"],
  "notes": ["D:/Documents/rome-plan.md", "inbox/rome/facts.md"],
  "from": "2025-06-01",
  "to": "2025-06-08"
}
```

`from` and `to` are optional: only photos taken on these days are used. That makes it possible to give a whole camera roll.

`npm run photos -- <id>` collects and sorts everything. Local folders are read where they are and never changed. Remote things are copied to `inbox/<id>/` once; `--again` copies them again, `--list` shows the sources. The files in `trips/` and `inbox/` stay out of git, because share links are private.

## Photos
| Where they are | What to write | Notes |
|---|---|---|
| A folder, a camera card, a network drive | The path | Subfolders are included |
| **Google Drive, Dropbox, OneDrive, iCloud with their desktop app** | The path of the synced folder | The best way for big trips. Make the folder "available offline" first |
| **Dropbox link** | The share link of a folder or file | Fetched as one zip. "Anyone with the link" must be able to view |
| **Google Drive link** | The share link of a folder or file | "Anyone with the link". Google limits how much a link may give: for more than about 100 photos use the desktop app or rclone |
| **A cloud account, without a link** | `rclone:gdrive:Photos/Rome` | Needs [rclone](https://rclone.org), set up once by you with `rclone config`. Works with Google Drive, Dropbox, OneDrive and many others, also for thousands of photos |
| Google Photos, iCloud album | Download the album, or use Google Takeout, then give the folder | These albums cannot be read by a program. The dates and places in Takeout's `.json` files are used |
| Any web address of a photo or a zip | The address | |

JPEG, HEIC, PNG, WebP and TIFF. Videos are skipped. Files that cannot be read are left out and listed at the end.

If some files of a Google Drive link do not arrive, the last line says `NOT COMPLETE`. Run the same command again later: it fetches only the missing ones. Do that before choosing photos, because their numbers change when more arrive.

**Claude connectors and photos:** a connector for Google Drive or Dropbox hands over files one at a time and through the conversation. That is fine for finding the right folder or a handful of pictures, but not for hundreds. Use the desktop app, a link or rclone for the photos, and the connector for the notes.

## Notes
Everything that says what happened: a plan, a diary, a list of places, a calendar. Paths and links work as above (`.md`, `.txt`, `.pdf`, `.docx`, `.ics`, `.gpx` and others).

- **Through a connector:** with Google Drive, Dropbox, Notion, Google Calendar or Gmail connected to Claude, say "the plan is in my Google Drive". Claude looks for the place and the dates, reads what is about this trip, and writes a short summary to `inbox/<id>/facts.md`, without booking codes, prices or addresses.
- **From the photos themselves:** date, place (GPS) and captions are collected in `work/<id>/days.md`.
- **From you:** three sentences are often worth more than the whole plan. What was the best moment? What went wrong? What do you still laugh about?

A plan says what was planned. Claude asks before it tells something the photos do not show.

## Dates
In this order: the camera, Google Takeout, the file name (`2025-06-01 14.30.00.jpg`, `IMG_20250601_143000.jpg`), the date of the file. The end of `days.md` says how many came from where. Scanned photos have the date of the scan: put the real one into the file name, also for years like 1969.
