---
name: review-film
description: Use before the plan of a Photoplay film is shown to the user, before a film is shown to somebody, called finished or put online, and when somebody asks to review, test, check or proofread a film, asks "is it ready", or changed the player, styles or scripts. Only in a folder with photoplay.config.json.
---

# Review a film

The one who made a film no longer sees it. This is a second look with fresh eyes, by somebody who tries to find faults and does not explain them away. It ends with a list of findings, not with praise.

**Who reviews:** if you can start a subagent, give it this file, the film's id and the project folder, and nothing about what you think of the film. If you made the film and cannot, start from the pictures again, not from your memory of the plan. The reviewer changes no source file (`src`, `scripts`, `assets`, `photos`, settings). The commands below write to `site`, `work` and `movies`; that is fine.

## A plan, before the film is made
Only when there is no film yet: `trips/<id>.plan.json`. Then this part and section 3 are the whole review.
1. `npm run plan -- <id>`, and look at the page: `work/<id>/plan/index.html`. What it lists under "Still to look at" is where you start.
2. Open **every photo of the plan in large**, the file itself (`file` in `work/<id>/index.json`), not only the sheet. Sharp? Faces whole, in the light, eyes open? Large enough on a phone, where an upright cut of a wide photo is all that is left? Room for the big word beside or above the heads?
3. Look for what must be hidden and is not in the plan: number plates, house numbers, street signs, name tags, screens, company or hotel names on clothes, strangers' children.
4. Go through the `best` sheets: a better photo of the same moment, a highlight that is missing, two scenes that show the same.
5. Lines: does the photo show what the line says? Is each proof really one? Does the second line turn the first? Read them one after the other: the same joke twice, a story that stops in the middle, more than one idea in a scene?
6. Is one scene special, one quiet, and does the end belong to the beginning?

Report as in section 5. The user sees the plan when no **Must** is open.

## 1. The machine part
```bash
npm run build
npm run check -- <id>              # all languages of the film
npm run look -- <id> desktop       # and phone, and <id>/<language>: at the same time
npm run movie -- <id> --quick      # if a video is wanted; also makes work/<id>/sheets/movie_<...>.jpg
```
- "0 checks to run" is fine: nothing changed since they passed. `-- <id> --all` runs them again.
- Simple buttons are tested by `check`. Effects that need holding, dragging or searching have their own test (`docs/film-reference.md`, "Effects"), which needs `npm run preview` in the background.
- "All clear" is where the review starts, not where it ends.

## 2. Look at every picture
Open the sheets of **both** screens and every language. They show one or two moments per scene. So also make larger pictures of every scene with a word or a drawing near a person: `npm run look -- <id> phone scene,scene`, two or three scenes at a time (more get too small to judge). Each call overwrites `look_<screen>_part.jpg`: look before the next one. `laptop` and `sideways` show two more shapes; a word that just misses a face on one screen hits it on another.

| Look for | Typical fault |
|---|---|
| Faces | A word, a label or a button on a face. A head cut off on the other screen size. Closed eyes, a full mouth, an unhappy look |
| Cutouts | Missing hands, hair or feet. A stranger's arm left over. Hard edges on a pale background |
| Words | Unreadable on this background. Too large in one language because the word is short. Hidden behind the person so that nobody can guess it |
| Lines | A subtitle over something important. A joke whose photo does not show it. The same joke twice |
| Things that were hidden | A blurred face or number plate that is still sharp in the cutout in front, or in another scene with the same photo |
| Small signs | House numbers, street names, number plates in the background, the name of a hotel or company on a cap: large on a television. Look at the photo, not at the sheet |
| End card | The people cover the credits on a phone held sideways: `npm run look -- <id> sideways end` |
| Drawings | Under a subtitle, in front of a person, a face cut by the edge of the screen (a cut body is often on purpose) |
| Counters, numbers | The count in the corner against what the photo shows. Who took the picture is there too |
| Buttons, icons | Hard to see on a pale end card |
| Photos | A blurred one, although `work/<id>/sheets/best_*` has a sharp one of the same moment. A highlight that is missing. Two nearly equal ones |
| Video | The movie sheet: black frames, half-faded pictures at the end, a line that talks about a button, because the video has none |
| Map | Names over each other, a star in the sea, a star at a home or a hotel |

## 3. Is it true, is it kind, is it private?
Go through all texts of the film file, also `alt`, `card`, `places` and the other languages.
The facts are in the notes that `trips/<id>.json` lists, in `inbox/<id>/facts.md`, `work/<id>/days.md` and the answers of the user.
- **As agreed:** is it the film the user said yes to, `trips/<id>.plan.approved.json`, if there is one? `npm run plan -- <id>` lists where the plan was changed since. Compare the film itself with the approved plan too: other photos or lines are named in the report.
- **True:** for each claim, which photo or which answer of the user shows it? A number from general knowledge needs a source in `CREDITS.md`, or it goes. A plan is not enough. Names, places and dates spelled right, with all accents?
- **Kind:** would the person in the picture laugh too? Nothing on bodies, looks, fear, tears, or a child who looks silly.
- **Private:** no booking codes, prices, addresses, hotel names with dates, licence plates, name tags, documents or screens that can be read in a photo. Strangers' children? `neverShow` and the other wishes in `photoplay.config.json`?
- **Translations:** does the joke work in that language, or is it only correct?

## 4. If code changed
Changes in `src/engine`, `src/styles`, `src/pages` or `scripts` touch every film: `npm run check -- --all`, and the sheets of one other film. If Claude Code offers the skills `code-review` and `security-review` and the folder is a git repository, run both on the changes.

## 5. Report
| | |
|---|---|
| **Must** | Wrong, unkind, private, unreadable, broken, a face that is covered or cut |
| **Should** | A better photo exists, a missing highlight, a covered main thing, a weak joke, too long |
| **Could** | Taste |

One line each: scene, screen, what is wrong, what would fix it. Then one sentence: ready or not. Say what nobody has checked: how the music sounds, a real phone, a real television.

The maker fixes every **Must**, decides on the rest, and has the changed scenes looked at once more. A film with an open **Must** is not finished, and the user hears about it.
