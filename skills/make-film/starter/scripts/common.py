"""Shared by the Python tools: where things are, a font for labels, what is done to every copy of a photo, ffmpeg."""
import json, math, os, shutil, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

Image.MAX_IMAGE_PIXELS = 300_000_000  # panoramas are large

ROOT = Path(__file__).resolve().parent.parent
os.chdir(ROOT)
os.environ.setdefault("ORT_DISABLE_TELEMETRY", "1")  # onnxruntime (cutouts) would send usage statistics to Microsoft
PHOTO = {".jpg", ".jpeg", ".png", ".heic", ".heif", ".webp", ".tif", ".tiff"}
NOTE = {".md", ".txt", ".pdf", ".docx", ".doc", ".rtf", ".odt", ".html", ".ics", ".gpx", ".kml", ".json", ".csv", ".xlsx"}


def film_id(s):
    if not s or not all(c.isascii() and (c.islower() or c.isdigit()) for c in s):
        sys.exit("The id of a film is one short word in lower case, such as rome")
    return s


def work(s):
    return Path("work") / film_id(s)


def trip(s):
    f = Path("trips") / f"{film_id(s)}.json"
    if not f.exists():
        sys.exit(f"{f} is missing. It says where the photos and the notes are, see docs/sources.md")
    return json.loads(f.read_text(encoding="utf-8"))


def index(w):
    return json.loads((w / "index.json").read_text(encoding="utf-8"))


def label(size):
    return ImageFont.load_default(size)  # comes with Pillow, the same on every computer


def options(w, name):
    """crops.json, tilt.json, blur.json ... in work/<id>: what was decided for single photos"""
    f = w / f"{name}.json"
    return json.loads(f.read_text(encoding="utf-8")) if f.exists() else {}


def level(im, d):
    """Turned by d degrees (counter-clockwise) for a level horizon; the corners are cut off"""
    w, h = im.size; a = abs(math.radians(d)); k = min(w / (w * math.cos(a) + h * math.sin(a)), h / (h * math.cos(a) + w * math.sin(a)))
    im = im.rotate(d, Image.BICUBIC); cw, ch = w * k, h * k
    return im.crop((int((w - cw) / 2) + 1, int((h - ch) / 2) + 1, int((w + cw) / 2) - 1, int((h + ch) / 2) - 1))


def hide(im, areas):
    """Areas [radius, x0, y0, x1, y1] (fractions) become unreadable. A cutout keeps its outline."""
    alpha = im.getchannel("A") if im.mode == "RGBA" else None; im = im.convert("RGB"); W, H = im.size
    for r, x0, y0, x1, y1 in areas:
        m = Image.new("L", im.size, 0); ImageDraw.Draw(m).rectangle((x0 * W, y0 * H, x1 * W, y1 * H), fill=255)
        im.paste(im.filter(ImageFilter.GaussianBlur(r)), (0, 0), m.filter(ImageFilter.GaussianBlur(r * .5)))
    if alpha:
        im.putalpha(alpha)
    return im


def cutter():
    """The model that finds people and things in a photo. It runs on this computer; the first use downloads it (170 MB)"""
    from rembg import new_session
    return new_session("isnet-general-use")


def ffmpeg():
    if f := shutil.which("ffmpeg"):
        return f
    import imageio_ffmpeg
    return imageio_ffmpeg.get_ffmpeg_exe()
