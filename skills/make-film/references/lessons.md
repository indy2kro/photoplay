# Lessons from 25 films

Photoplay was taken from a real project: one family, 25 trips, films of one to five minutes. These things went wrong there, or were asked for by the people who watched. Read it before the first film.

## What people wanted
- **More of the photos.** The first try was a little game with a few photos in it. The answer: more like a film, more photos, more wow. An effect serves the photo, never the other way round.
- **Not for three-year-olds.** Family film does not mean kindergarten. Dry humour works for all ages.
- **Highlights first.** List the highlights and the best photo of each one, then write jokes. A scene without a highlight or a very good joke goes.
- **Not always a talking animal.** The fourth narrator in a row is no longer funny. Map, diary, catalogue, letters: change the form from film to film.
- **In the order of the trip.** Jumping back to an earlier place for a punchline confuses everybody who was there.
- **Time to read.** The first version of every text was too fast. The minimum in the check comes from real viewers. If somebody still says "too fast", raise `readingTime` for all films and do not repair single lines.
- **Tap anywhere to pause**, and the music pauses too.
- **Nothing may wait for the viewer.** A free painting game confused people because it had no end. Every effect has a clear goal, shows how many taps are left, and finishes by itself.

## How to work with the user
- Three stops: the story, the plan with its photos, the finished film. At first there was no plan to look at, and weak photos, wrong facts and half-visible number plates came up when everything was built. Reviewed on paper first, the same faults cost minutes. Long questionnaires and forms for tagging people were rejected. Short questions in plain text got good answers.
- "Continue with the others, I will look at the end" is an order: then choose by yourself, collect the questions, and mark the films as waiting for approval.
- A wish for one film is often a wish for all. Ask once, then write it into `photoplay.config.json` or `CLAUDE.md`.
- After a comment, look for the same fault in every scene and every film.

## Photos
| Trap | What to do |
|---|---|
| Portrait photo looks squeezed | `r` = its real width / height, `.75` for most phones |
| Two cameras, two clocks | Compare one moment that both took. A camera often still has the time of home |
| Same file name in two folders | Use the number from `index.json`, never the name |
| The contact sheet is too small | Strangers' children, name tags and number plates show only in the original. Look at wide photos in full size |
| Guessed positions | Always worse than `grid`. It takes seconds |
| Cutout is poor | Plain photo, no `fg`. A bad edge spoils the whole scene |
| 3000 photos | `overview` first, find the story, then the `best` sheets for those parts only |
| `film_photos` runs again | A repair made on the result (`lift`) is gone: write the call into a comment in the film file and run it again. `blur` is remembered |
| Small writing nobody noticed | House numbers, street signs, number plates of parked cars, the hotel on a cap. Look for them in the original while planning, and write them under `hide` in the plan |
| A blur over the edge of a cutout | A bright rim around the person. Keep the area inside the outline |
| Something was blurred in the photo | The cutout in front of it is a second copy. Use `blur`, which changes all copies, and look at the finished scene |
| More photos arrive later | The numbers change, and with them crops and scenes. Get everything first |

## Scenes
| Trap | What to do |
|---|---|
| Word missing on phones | Give it an `m` position, also with `side` |
| Word beside the person instead of behind | That is what `side` does. Leave it out, add `word.d`, and keep the `keep` box low |
| Word unreadable on a pale photo | Move it, or put it into the colour band above the photo with `tuck: .05` |
| Drawing hidden by the cutout on phones | `front: 1` |
| Short word becomes huge in another language | A smaller size for that language in `scenes` of the translation |
| Group on the end card sits too low and covers the credits, sideways phones first | The cutout has an empty border. Crop the file to its edges, and `tight` = its real width / height |
| Button text in a language is longer and touches the word | `stay: 1` on the word together with its own position (`d` for wide windows, `m` for phones: without one the word is hidden), or its own `m` position in `scenes` of the translation |
| Black scene, no error | An effect overwrote a field that belongs to the player: `a`, `b`, `el`, `c`, `w`, `F`, `K` |
| Fits on the computer, not on the phone | Both sheets, every time |

## Words
- Two short lines. The first says what is there, the second turns it. If it needs three, the photo is wrong.
- The narrator is serious and wrong. Exaggeration kills the joke.
- One big word, not a sentence.
- "One of them" is fine when you do not know who.
- Translate the joke, not the words. A line may say something else if that is funnier there.
- Names and places with every accent, in every language.

## Technique
- Test in small steps: the scene, then the film, then everything once. A full test after each small change wastes most of the time.
- Code for one film goes into its own effect and its own styles (`.t-<id>`). A change in the shared part means testing all films again.
- A green check does not know what is beautiful. Every fault that the user found was one that the check could not see, or did not test yet. If it could, add it.
- Keep `work/<id>/masters`: with them a film can be changed years later, even when the originals are on a disk in a drawer. Thumbnails and sheets can go.
- An effect that cuts pieces out of a photo looks right on the computer where it was made, and shows another part of the photo on a phone. Compare the scene with the photo at two sizes.
- Never change `slugs.json`. Links in old chats still work after years.
- A photo that was taken out of a film is still on the server until somebody deletes the file there.

## Before "finished"
Run the `review-film` skill, with fresh eyes if possible. In the real project this step found a better photo, a cut-off hand or a joke without its picture in nearly every film. On the example film "My First Guests", all automatic checks were green, and the reviewer still found a word over a face, half a face at the edge of the phone, a counter that was wrong by one, and a missing highlight.
