"""Collects the photos and notes of a trip, then sorts the photos. Usage: npm run photos -- <id> [--again] [--list]
trips/<id>.json says where they are (docs/sources.md): folders, share links of Dropbox and Google Drive, any web address of a file or zip, or rclone:<remote>:<path>.
Folders are read where they are and never changed. Remote things are copied to inbox/<id>/ once; --again copies them again. --list only shows the sources."""
import json, os, re, shutil, subprocess, sys, tempfile, urllib.parse, urllib.request, zipfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from common import NOTE, PHOTO, film_id, trip

MAX_ZIP = 60 * 10 ** 9  # unpacked size at which something is wrong


def clean(name):
    return re.sub(r"[^\w .()\-]+", "_", Path(name.replace("\\", "/")).name).strip(". ") or "file"


def free(folder, name):
    p, n = folder / clean(name), 2
    while p.exists():
        p, n = folder / f"{Path(clean(name)).stem} ({n}){Path(name).suffix}", n + 1
    return p


def unpack(z, to, kinds):
    """Only files of the right kind, each written under cleaned names inside `to`. Folders are kept: two albums can have photos of the same name."""
    got = 0
    with zipfile.ZipFile(z) as f:
        items = [i for i in f.infolist() if not i.is_dir() and Path(i.filename).suffix.lower() in kinds and "__MACOSX" not in i.filename]
        if sum(i.file_size for i in items) > MAX_ZIP:
            raise RuntimeError("the zip is larger than expected when unpacked")
        for i in items:
            d = to.joinpath(*(clean(p) for p in i.filename.replace("\\", "/").split("/")[:-1] if p.strip(". "))); d.mkdir(parents=True, exist_ok=True)
            with f.open(i) as a, open(free(d, i.filename), "wb") as b:
                shutil.copyfileobj(a, b)
            got += 1
    return got


def drive(url, path, d, kinds, got):
    """Google Drive by share link. A folder is listed first, then only the files that are needed come, six at a time. got = the files that came last time, and now. -> how many are missing"""
    import gdown
    if "/folders/" not in path:
        gdown.download(url=url, output=str(d) + os.sep, quiet=True, use_cookies=False, timeout=60, retries=2); return 0
    print("  listing the folder ...", flush=True)
    # Google Docs have no ending in the list. They arrive as .docx: useful as notes, never as photos
    want = [f for f in gdown.download_folder(url=url, output=str(d), quiet=True, use_cookies=False, timeout=60, skip_download=True)
            if Path(f.path).suffix.lower() in kinds | {".zip"} or (not Path(f.path).suffix and ".docx" in kinds)]
    if got:
        print(f"  {len(got)} came last time, now the others", flush=True)
    want = [f for f in want if f.id not in got]

    def one(job):
        k, f = job
        o = d / str(k); o.mkdir()  # an own folder each: the names in a shared folder are not to be trusted
        try:
            gdown.download(id=f.id, output=str(o) + os.sep, quiet=True, use_cookies=False, timeout=60, retries=2)
        except Exception as e:
            return f"{f.path}: {str(e).strip().splitlines()[0] if str(e).strip() else type(e).__name__}"
        if not any(o.iterdir()):
            return f"{f.path}: nothing came"
        got.append(f.id)

    lost = []
    with ThreadPoolExecutor(6) as pool:
        for n, bad in enumerate(pool.map(one, enumerate(want)), 1):
            lost += [bad] if bad else []
            if n % 25 == 0 or n == len(want):
                print(f"  {n} of {len(want)}", flush=True)
    if lost:
        print(f"  {len(lost)} files did not come. Google limits how much a link may give", *lost[:5], sep="\n  ", flush=True)
    return len(lost)


def web(url, to, kinds, got):
    """-> files that came, files that are missing"""
    u = urllib.parse.urlsplit(url)
    if u.scheme not in ("http", "https"):
        raise RuntimeError("only http and https addresses")
    host = u.hostname or ""
    if host.endswith("photos.app.goo.gl") or host.endswith("photos.google.com") or host.endswith("icloud.com"):
        raise RuntimeError("Google Photos and iCloud albums cannot be read by a program. Download the album (or use Google Takeout) and give the folder")
    if host.endswith("drive.google.com") or host.endswith("docs.google.com"):
        with tempfile.TemporaryDirectory() as d:
            lost = drive(url, u.path, Path(d), kinds, got)
            return take(Path(d), to, kinds), lost
    if host.endswith("dropbox.com"):
        q = dict(urllib.parse.parse_qsl(u.query)); q["dl"] = "1"
        url = urllib.parse.urlunsplit(u._replace(query=urllib.parse.urlencode(q)))
    with tempfile.TemporaryDirectory() as d:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}), timeout=120) as r:
            name = r.headers.get_filename() or Path(urllib.parse.unquote(urllib.parse.urlsplit(r.url).path)).name or "download"
            f = Path(d) / clean(name)
            with open(f, "wb") as o:
                shutil.copyfileobj(r, o)
        if zipfile.is_zipfile(f) and f.suffix.lower() not in {".docx", ".xlsx", ".odt"}:
            return unpack(f, to, kinds), 0
        return take(Path(d), to, kinds), 0


def take(d, to, kinds):
    n = 0
    for f in sorted(d.rglob("*")):
        if f.is_file() and f.suffix.lower() in kinds:
            o = to / f.relative_to(d).parent; o.mkdir(parents=True, exist_ok=True); shutil.move(f, free(o, f.name)); n += 1
        elif f.is_file() and zipfile.is_zipfile(f) and f.suffix.lower() == ".zip":
            n += unpack(f, to, kinds)
    return n


def cloud(spec, to, kinds):
    if not shutil.which("rclone"):
        raise RuntimeError("rclone is not installed (https://rclone.org), or `rclone config` was not done yet")
    inc = [a for k in sorted(kinds) for a in ("--include", f"*{k}")]
    subprocess.run(["rclone", "copy", "--ignore-case", "--progress", *inc, "--", spec, str(to)], check=True)
    return sum(f.is_file() for f in to.rglob("*"))


def gather(id, what, kinds, again=False):
    """-> list of folders, how many files are still missing"""
    out, missing = [], 0
    for k, s in enumerate(trip(id).get(what) or [], 1):
        if not re.match(r"(https?:|rclone:)", s):
            p = Path(s).expanduser()
            if not p.exists():
                sys.exit(f"{what}: {p} does not exist. Is the drive connected, or the cloud folder synced?")
            out.append(p); continue
        to, done = Path("inbox") / id / what / str(k), Path("inbox") / id / what / f"{k}.done"
        part = done.with_suffix(".part")  # some files did not come: which ones did
        if again or not done.exists() or done.read_text(encoding="utf-8") != s:
            had = json.loads(part.read_text(encoding="utf-8")) if part.exists() and not again else {}
            got = had.get("got", []) if had.get("from") == s and to.exists() else []
            if not got:
                shutil.rmtree(to, ignore_errors=True)
            to.mkdir(parents=True, exist_ok=True); done.unlink(missing_ok=True)
            print(f"{what}: getting source {k} ...", flush=True)
            try:
                n, lost = (cloud(s[7:], to, kinds), 0) if s.startswith("rclone:") else web(s, to, kinds, got)
            except Exception as e:
                sys.exit(f"{what}: source {k} failed: {e}")
            if lost:
                missing += lost; part.write_text(json.dumps({"from": s, "got": got}), encoding="utf-8")
            n = sum(f.is_file() for f in to.rglob("*"))
            if not n:
                sys.exit(f"{what}: source {k} has no {what} in it. Is the link shared with 'anyone with the link'?")
            if not lost:
                done.write_text(s, encoding="utf-8"); part.unlink(missing_ok=True)
            print(f"{what}: {n} files in {to}")
        out.append(to)
    return out, missing


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    if not args:
        sys.exit(__doc__)
    id = film_id(args[0]); t = trip(id)
    if "--list" in sys.argv:
        for what in ("photos", "notes"):
            print(what + ":", *(t.get(what) or ["none"]), sep="\n  ")
        sys.exit()
    again = "--again" in sys.argv; photos, less = gather(id, "photos", PHOTO | {".json"}, again); notes, fewer = gather(id, "notes", NOTE, again)
    if not photos:
        sys.exit(f"trips/{id}.json names no photos")
    from curate import curate
    curate(id, photos, t.get("from"), t.get("to"))
    files = sorted(f for n in notes for f in ([n] if n.is_file() else n.rglob("*")) if f.is_file() and f.suffix.lower() in NOTE)
    print(f"notes: {len(files)} files", *files[:40], sep="\n  ")
    if less or fewer:
        sys.exit(f"\nNOT COMPLETE: {less} photos and {fewer} notes did not come. Run the same command again later, it fetches only the missing ones. Do that before choosing photos: their numbers change when more arrive. If it never works, use the desktop app of the cloud, see docs/sources.md")
