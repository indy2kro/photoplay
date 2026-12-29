"""Larger contact sheet for chosen numbers. Usage: npm run py -- pick_sheet <id> <name> 1,2,3"""
import sys
from PIL import Image, ImageDraw
from common import index, label, work as folder
work, name, nums = folder(sys.argv[1]), sys.argv[2], [int(x) for x in sys.argv[3].split(",")]
idx = {r["n"]: r for r in index(work)}
cols, cell = 5, 400
rows = -(-len(nums) // cols)
page = Image.new("RGB", (cols * cell, rows * (cell + 28)), "white")
draw, font = ImageDraw.Draw(page), label(22)
for i, n in enumerate(nums):
    x, y = i % cols * cell, i // cols * (cell + 28)
    im = Image.open(idx[n]["thumb"]); im.thumbnail((cell - 6, cell - 4)); page.paste(im, (x + 3, y + 2))
    draw.text((x + 4, y + cell), f"#{n}", fill="black", font=font)
page.save(work / "sheets" / f"{name}.jpg", quality=86)
