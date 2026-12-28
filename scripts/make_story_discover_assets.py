#!/usr/bin/env python3
"""Compose selected Web Story covers from actual mobile example captures."""
import argparse
import hashlib
import json
from pathlib import Path
import re
import tempfile
from PIL import Image, ImageDraw, ImageOps, ImageFilter

CAPTURES = ("input-390.png", "result-390.png")
SIZES = {"discover-cover.png": (1080, 1440), "discover-preview.png": (1200, 675),
         "discover-landscape.png": (960, 720), "discover-square.png": (720, 720)}


def digest(file):
    return hashlib.sha256(file.read_bytes()).hexdigest()


def capture(file):
    if file.stat().st_size > 2 * 1024 * 1024:
        raise ValueError(f"Oversized capture: {file}")
    with Image.open(file) as im:
        if im.format != "PNG" or not 0 < im.width <= 390 or not 0 < im.height <= 2400:
            raise ValueError(f"Expected a real mobile PNG: {file}")
        return im.convert("RGB")


def background(size, slug):
    seed = hashlib.sha256(slug.encode()).digest()
    tint = (36 + seed[0] % 36, 60 + seed[1] % 46, 76 + seed[2] % 53)
    bg = Image.new("RGB", (32, 32))
    bg.putdata([tuple(round(12 + (c - 12) * (0.2 + 0.8 * (x + y) / 62)) for c in tint)
                for y in range(32) for x in range(32)])
    return bg.resize(size, Image.Resampling.BICUBIC)


def place(canvas, picture, box):
    x, y, w, h = box
    shot = ImageOps.contain(picture, (w - 32, h - 32), Image.Resampling.LANCZOS)
    left, top = x + (w - shot.width) // 2, y + (h - shot.height) // 2
    frame = (left - 12, top - 12, left + shot.width + 12, top + shot.height + 12)
    shade = Image.new("RGBA", canvas.size)
    ImageDraw.Draw(shade).rounded_rectangle((frame[0], frame[1] + 13, frame[2], frame[3] + 13), radius=22, fill=(0, 0, 0, 150))
    shadow = shade.filter(ImageFilter.GaussianBlur(17))
    canvas.paste(shadow, (0, 0), shadow)
    ImageDraw.Draw(canvas).rounded_rectangle(frame, radius=22, fill=(238, 244, 248), outline=(174, 196, 210), width=2)
    canvas.paste(shot, (left, top))


def write_png(image, dest):
    image.save(dest, optimize=True)
    if dest.stat().st_size > 2 * 1024 * 1024:
        image.quantize(colors=256, method=Image.Quantize.MEDIANCUT).save(dest, optimize=True)
    if dest.stat().st_size > 2 * 1024 * 1024:
        raise ValueError(f"Image exceeds story size budget: {dest}")


def generate(directory, slug):
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        raise ValueError("Invalid story slug")
    first, result = (capture(directory / name) for name in CAPTURES)
    card = background(SIZES["discover-cover.png"], slug)
    # Preserve the complete actual UI. Use two views if the screenshots are short.
    if result.height >= result.width * 1.3:
        place(card, result, (72, 72, 936, 1296))
    else:
        place(card, first, (72, 72, 936, 620))
        place(card, result, (72, 748, 936, 620))
    wide = background(SIZES["discover-preview.png"], slug)
    place(wide, first, (40, 42, 542, 591))
    place(wide, result, (618, 42, 542, 591))
    write_png(card, directory / "discover-cover.png")
    write_png(wide, directory / "discover-preview.png")
    # AMP landscape and square posters use their own official aspect ratios.
    landscape = background(SIZES["discover-landscape.png"], slug)
    place(landscape, first, (24, 36, 444, 648))
    place(landscape, result, (492, 36, 444, 648))
    write_png(landscape, directory / "discover-landscape.png")
    square = background(SIZES["discover-square.png"], slug)
    place(square, result, (36, 36, 648, 648))
    write_png(square, directory / "discover-square.png")
    manifest = {"version": 1,
                "captures": {name: digest(directory / name) for name in CAPTURES},
                "assets": {name: digest(directory / name) for name in SIZES}}
    (directory / "discover-media.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"Discover media ready: {slug} (1080x1440 portrait, 1200x675 Discover preview, 960x720 AMP landscape, 720x720 square)")


def self_test():
    with tempfile.TemporaryDirectory() as tmp:
        directory = Path(tmp)
        for name in CAPTURES:
            im = Image.new("RGB", (390, 620 if name.startswith("result") else 360), "#f4f7fa")
            ImageDraw.Draw(im).rectangle((24, 24, 360, 300), fill="#123456")
            im.save(directory / name)
        generate(directory, "fixture")
        before = (directory / "discover-media.json").read_bytes()
        generate(directory, "fixture")
        assert before == (directory / "discover-media.json").read_bytes()
        for name, size in SIZES.items():
            with Image.open(directory / name) as im:
                im.load()
                assert im.size == size
        (directory / CAPTURES[0]).unlink()
        try:
            generate(directory, "fixture")
        except FileNotFoundError:
            print("PASS Discover media sizes, determinism and missing-capture rejection")
        else:
            raise AssertionError("Missing capture accepted")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--slug")
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        self_test()
    elif args.slug and re.fullmatch(r"[a-z0-9-]+", args.slug):
        generate(Path("assets/story") / args.slug, args.slug)
    else:
        parser.error("Specify --slug=<selected-tool> or --self-test")
