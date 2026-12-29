"""The plan of a film as a page to look through and approve, before anything is made. Usage: npm run plan -- <id> [approved]
Reads trips/<id>.plan.json (docs/film-reference.md, "The plan"), writes work/<id>/plan/index.html. Local only: it is never part of the website.
"approved" keeps the plan as the user said yes to it (trips/<id>.plan.approved.json). From then on the page lists what is different."""
import json, shutil, sys
from html import escape
from pathlib import Path
import pillow_heif
from PIL import Image, ImageOps
from common import film_id, index, options, work as folder
pillow_heif.register_heif_opener()

CSS = """body{font:17px/1.45 system-ui,sans-serif;margin:0 auto;max-width:1280px;padding:28px;background:#f6f4ef;color:#222}h1{margin:0}h2{margin:0 0 6px;font-size:26px}h2 i{font-size:16px;color:#6b6455;font-weight:400}
section{display:grid;grid-template-columns:34px minmax(0,1.25fr) minmax(0,1fr) 170px;gap:18px;padding:18px 0;border-top:1px solid #cfc9bb;align-items:start}.n{font-weight:700;color:#6b6455}figure{margin:0 0 6px;display:inline-block;max-width:100%}img{max-width:100%;max-height:430px;display:block;border-radius:6px}figcaption,small,.alt b{font-size:13px;color:#6b6455}
.alt b{display:block}p{margin:0 0 8px}.say{font-size:19px}.more{color:#555}.why{font-size:14px;color:#7a5a10}.hide{font-size:14px;color:#a02c1c}.star{display:inline-block;background:#ffd45c;border-radius:6px;padding:1px 8px;font-size:14px;margin:0 0 6px}.draw{background:#e4dfd2;border-radius:6px;padding:50px 20px;text-align:center;color:#5d5647}.box{padding:14px 20px;border-radius:6px;margin:14px 0}.box ul{margin:0;padding-left:20px}.ask{background:#fff3c4}.look{background:#f7dcd5}
@media(max-width:800px){body{padding:16px}section{grid-template-columns:1fr;gap:8px}}"""


def main():
    if len(sys.argv) not in (2, 3) or sys.argv[2:] not in ([], ["approved"]):
        sys.exit("Usage: npm run plan -- <id> [approved]")
    id = film_id(sys.argv[1]); work = folder(id); file = Path("trips") / f"{id}.plan.json"
    if not file.exists():
        sys.exit(f'{file.as_posix()} is missing. How to write it: docs/film-reference.md, "The plan"')
    if not (work / "index.json").exists():
        sys.exit(f"The photos are not sorted yet. Run: npm run photos -- {id}")
    try:
        plan = json.loads(file.read_text(encoding="utf-8-sig"))
    except json.JSONDecodeError as e:
        sys.exit(f"{file.as_posix()} is not valid JSON: line {e.lineno}: {e.msg}")
    scenes = plan.get("scenes") or sys.exit(f"{file.as_posix()} has no scenes")
    conf = json.loads(Path("photoplay.config.json").read_text(encoding="utf-8-sig")); langs = conf.get("languages") or ["en"]; first = conf.get("writtenIn") or langs[0]
    order = [first, *(l for l in langs if l != first)]; photos = {r["n"]: r for r in index(work)}; crops = options(work, "crops")
    wrong, look, used, last = [], [], {}, None

    def numbers(v, where):
        v = v if isinstance(v, list) else [] if v in (None, "") else [v]
        for n in v:
            if not isinstance(n, int) or n not in photos:
                wrong.append(f"{where}: there is no photo {n} in work/{id}/index.json")
        return [n for n in v if isinstance(n, int) and n in photos]

    def text(v, lang):  # plain text is in the language of the film file, { "en": ..., "de": ... } has all of them
        v = v.get(lang) if isinstance(v, dict) else v if lang == first else None
        return [str(x) for x in v if isinstance(x, str)] if isinstance(v, list) else [v] if v else []

    final, out, before = work / "plan", work / "plan.new", work / "plan.old"  # the page of the last run stays whole until the new one is ready
    for d in (out, before):
        shutil.rmtree(d, ignore_errors=True)
    out.mkdir(parents=True, exist_ok=True)

    def picture(n, size):
        name = f"p{n}-{size}.jpg"
        if not (out / name).exists():
            r = photos[n]; im = Image.open(r["file"] if Path(r["file"]).exists() else r["thumb"])  # the originals can be on a disk in a drawer
            im.draft("RGB", (size * 2, size * 2)); im = ImageOps.exif_transpose(im).convert("RGB")
            if c := crops.get(str(n)):
                im = im.crop((int(im.width * c[0]), int(im.height * c[1]), int(im.width * c[2]), int(im.height * c[3])))
            im.thumbnail((size, size), Image.LANCZOS); im.save(out / name, quality=84)
        return f'<figure><img src="{name}" loading="lazy" alt="Photo {n}"><figcaption>{n} · {escape(photos[n]["time"][:16].replace("T", " "))}</figcaption></figure>'

    rows = []
    for i, s in enumerate(scenes, 1):
        name = s.get("id") or f"scene {i}"; main_, other = numbers(s.get("photo"), name), numbers(s.get("other"), name); lines = {l: text(s.get("say"), l) for l in order}; words = {l: text(s.get("word"), l) for l in order}
        if not main_ and not s.get("drawing"):
            wrong.append(f'{name}: no "photo" and no "drawing"')
        for n in main_:
            if n in used:
                look.append(f"{name}: photo {n} is in {used[n]} already")
            used.setdefault(n, name)
            if photos[n].get("soft") and not s.get("sharp"):
                look.append(f"{name}: photo {n} may be blurred. Is there a sharper one of the same moment?")
        if main_ and not s.get("any_order"):
            day = min(photos[n]["time"][:10] for n in main_)
            if last and day < last[0]:
                look.append(f"{name}: {day} comes after {last[1]} ({last[0]}). A film follows the trip")
            last = max(last or (day, name), (day, name), key=lambda x: x[0])
        if any(lines.values()) and not s.get("proof"):
            look.append(f"{name}: no proof. Which photo or answer shows that this is true?")
        look += [f"{name}: nothing in {l} yet" for l in order if (any(lines.values()) and not lines[l]) or (any(words.values()) and not words[l])]
        title = f'<h2>{escape(" ".join(words[first]))} <i>{escape(" · ".join(" ".join(words[l]) for l in order[1:] if words[l]))}</i></h2>' if any(words.values()) else ""
        big = "".join(picture(n, 760) for n in main_) + (f'<div class="draw">{escape(s["drawing"])}</div>' if s.get("drawing") else "")
        said = "".join(f'<p lang="{escape(l)}" class="{"say" if l == first else "more"}">{"<br>".join(map(escape, lines[l]))}</p>' for l in order if lines[l])
        notes = "".join(f'<p class="{c}">{t}: {escape(str(s[k]))}</p>' for k, c, t in (("proof", "why", "How we know"), ("hide", "hide", "To hide"), ("note", "more", "Note")) if s.get(k))
        small = f'<b>Instead?</b>{"".join(picture(n, 240) for n in other)}' if other else ""
        rows.append(f'<section><div class="n">{i}</div><div>{big}</div><div>{"<span class=star>The special moment</span>" if s.get("special") else ""}{title}{said}{notes}<small>{escape(name)}</small></div><div class="alt">{small}</div></section>')
    if wrong:
        shutil.rmtree(out, ignore_errors=True)
        sys.exit("The plan has mistakes:\n- " + "\n- ".join(wrong))
    if not any(s.get("special") for s in scenes):
        look.append('no scene is marked "special": what will people talk about?')
    yes, differ = Path("trips") / f"{id}.plan.approved.json", []
    if sys.argv[2:]:
        shutil.copyfile(file, yes)
    elif yes.exists():  # what the user said yes to, against the plan as it is now
        was, now = ({s.get("id") or f"scene {i}": s for i, s in enumerate(p.get("scenes") or [], 1)} for p in (json.loads(yes.read_text(encoding="utf-8-sig")), plan))
        differ = [f"{n}: new scene" for n in now if n not in was] + [f"{n}: scene is gone" for n in was if n not in now]
        differ += [f"{n}: {k} was {json.dumps(was[n].get(k), ensure_ascii=False)}" for n in now if n in was for k in ("photo", "drawing", "word", "say") if was[n].get(k) != now[n].get(k)]
        if [n for n in was if n in now] != [n for n in now if n in was]:
            differ.append("the scenes are in another order")
    box = lambda kind, head, items: f'<div class="box {kind}"><b>{head}</b><ul>{"".join(f"<li>{escape(x)}</li>" for x in items)}</ul></div>' if items else ""
    title, about = escape(plan.get("title") or id), "<br>".join(escape(plan[k]) for k in ("idea", "look") if plan.get(k))
    (out / "index.html").write_text(f'<!doctype html><html lang="{escape(first)}"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>{title}: plan</title><style>{CSS}</style><h1>{title}</h1><p>{escape(plan.get("when") or "")} · {len(scenes)} scenes</p><p>{about}</p>{box("ask", "Questions for you", plan.get("ask") or [])}{box("look", "Different from the approved plan", differ)}{box("look", "Still to look at", look)}{"".join(rows)}</html>\n', encoding="utf-8")
    if final.exists():
        final.rename(before)
    out.rename(final); shutil.rmtree(before, ignore_errors=True)
    print(f"{len(scenes)} scenes, {len(used)} photos: {(final / 'index.html').resolve()}" + (f"\nKept as approved: {yes.as_posix()}" if sys.argv[2:] else "") + ("\nDifferent from the approved plan:\n- " + "\n- ".join(differ) if differ else "") + ("\nStill to look at:\n- " + "\n- ".join(look) if look else ""))


if __name__ == "__main__":
    main()
