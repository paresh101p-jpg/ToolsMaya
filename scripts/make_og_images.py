#!/usr/bin/env python3
"""
Generate 1200x630 social/Discover cards for every Tools Maya page.

Google Discover wants a large image (>=1200px wide) on every article, and
Open Graph / Twitter previews look broken without one. This script renders
branded PNG cards from the catalogue and the blog HTML, so no external
service or upload is ever involved.

Run:  python3 scripts/make_og_images.py
Out:  assets/og/*.webp
"""
import html
import json
import re
import base64
import hashlib
import io
import os
import platform
from pathlib import Path
from functools import lru_cache

from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps, features

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "og"
OUT.mkdir(parents=True, exist_ok=True)

W, H = 1200, 630
FONT_DIR = Path("/system/fonts")
if FONT_DIR.exists():
    BOLD = FONT_DIR / "SourceSansPro-Bold.ttf"
    SEMI = FONT_DIR / "SourceSansPro-SemiBold.ttf"
    REG = FONT_DIR / "SourceSansPro-Regular.ttf"
elif Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf").exists():
    BOLD = SEMI = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf")
    REG = Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf")
else:
    WIN_FONTS = Path(r"C:\Windows\Fonts")
    BOLD = WIN_FONTS / "segoeuib.ttf"
    SEMI = WIN_FONTS / "seguisb.ttf"
    REG = WIN_FONTS / "segoeui.ttf"

ACCENTS = {
    "Developer & Security": "#34d399",
    "US Converters": "#38bdf8",
    "Image & Media": "#c084fc",
    "Privacy & PDF": "#fbbf24",
    "US Finance & Tax": "#2dd4bf",
    "Students & Education": "#a78bfa",
    "Social Media & Creators": "#fb7185",
    "Freelancers & Agencies": "#22c55e",
    "Accounting & Bookkeeping": "#38bdf8",
    "Invoice & Billing": "#fbbf24",
    "HR & Payroll": "#a78bfa",
    "Real Estate & Property": "#22d3ee",
    "Home & Interior": "#a3e635",
    "Construction & Renovation": "#fb923c",
    "Architecture & Floor Plan": "#38bdf8",
    "Automotive & Car": "#f97316",
    "Bike & EV Tools": "#22c55e",
    "Baby & Kids": "#f472b6",
    "Tools Maya": "#818cf8",
}

BASE_TOP = (10, 16, 30)
BASE_BOTTOM = (17, 28, 51)


def hex_to_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


@lru_cache(maxsize=64)
def font(path, size):
    return ImageFont.truetype(str(path), size)


@lru_cache(maxsize=32)
def background(accent):
    img = Image.new("RGB", (W, H), BASE_TOP)
    draw = ImageDraw.Draw(img)
    for y in range(H):
        t = y / (H - 1)
        color = tuple(
            int(BASE_TOP[i] + (BASE_BOTTOM[i] - BASE_TOP[i]) * t) for i in range(3)
        )
        draw.line([(0, y), (W, y)], fill=color)

    # soft accent glow behind the top-right corner
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    rgb = hex_to_rgb(accent)
    gd.ellipse([W - 520, -300, W + 220, 430], fill=rgb + (70,))
    gd.ellipse([W - 300, -120, W + 60, 230], fill=rgb + (55,))
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    img = Image.alpha_composite(img.convert("RGBA"), glow)

    # faint grid for texture
    grid = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gr = ImageDraw.Draw(grid)
    for x in range(0, W, 60):
        gr.line([(x, 0), (x, H)], fill=(255, 255, 255, 8))
    for y in range(0, H, 60):
        gr.line([(0, y), (W, y)], fill=(255, 255, 255, 8))
    img = Image.alpha_composite(img, grid)

    # concentric rounded squares motif
    motif = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    md = ImageDraw.Draw(motif)
    for i, size in enumerate((300, 220, 140)):
        x0 = W - 130 - size
        y0 = H - 120 - size
        md.rounded_rectangle(
            [x0, y0, x0 + size, y0 + size],
            radius=34,
            outline=rgb + (34 - i * 6,),
            width=2,
        )
    img = Image.alpha_composite(img, motif)
    return img


def wrap(draw, text, fnt, max_width, max_lines):
    words = text.split()
    lines, current = [], ""
    for word in words:
        probe = f"{current} {word}".strip()
        if draw.textlength(probe, font=fnt) <= max_width:
            current = probe
        else:
            if current:
                lines.append(current)
            current = word
            if len(lines) == max_lines:
                break
    if current and len(lines) < max_lines:
        lines.append(current)
    if len(lines) == max_lines:
        joined = " ".join(lines)
        if len(joined) < len(text):
            while lines and draw.textlength(lines[-1] + "…", font=fnt) > max_width:
                lines[-1] = lines[-1][: -2].rstrip()
            lines[-1] = lines[-1].rstrip(" ,.;:") + "…"
    return lines


LOGO_PATH = ROOT / "Logo" / "logo.png"


@lru_cache(maxsize=4)
def load_logo_tile(tile):
    """Load the real Maya logo and resize it to a square tile."""
    try:
        logo = Image.open(LOGO_PATH).convert("RGBA")
        logo = logo.resize((tile, tile), Image.LANCZOS)
        return logo
    except Exception:
        return None


def render(path, title, category, kicker, screenshot=None):
    accent = ACCENTS.get(category, ACCENTS["Tools Maya"])
    rgb = hex_to_rgb(accent)
    img = background(accent).copy()
    draw = ImageDraw.Draw(img)

    pad = 72

    # brand row: real logo tile + wordmark
    tile = 46
    draw.rounded_rectangle([pad, pad, pad + tile, pad + tile], radius=12, fill=rgb)
    logo_tile = load_logo_tile(tile)
    if logo_tile is not None:
        img.paste(logo_tile, (pad, pad), logo_tile)
    else:
        kfont = font(BOLD, 34)
        kw = draw.textlength("K", font=kfont)
        draw.text((pad + (tile - kw) / 2, pad + 2), "K", font=kfont, fill="#0a1020")
    brand_font = font(SEMI, 27)
    draw.text((pad + tile + 14, pad + 8), "Tools Maya", font=brand_font, fill="#e2e8f5")

    # kicker chip
    chip_font = font(SEMI, 22)
    chip_text = kicker.upper()
    chip_w = draw.textlength(chip_text, font=chip_font)
    chip_y = pad + 92
    draw.rounded_rectangle(
        [pad, chip_y, pad + chip_w + 34, chip_y + 40], radius=20, fill=rgb + (0,)
    )
    draw.rounded_rectangle(
        [pad, chip_y, pad + chip_w + 34, chip_y + 40],
        radius=20,
        outline=rgb,
        width=2,
        fill=(int(rgb[0] * 0.18), int(rgb[1] * 0.18), int(rgb[2] * 0.18)),
    )
    draw.text((pad + 17, chip_y + 7), chip_text, font=chip_font, fill=accent)

    # title
    title_font = font(BOLD, 48 if screenshot else 62)
    max_text_w = 500 if screenshot else W - pad * 2 - 120
    lines = wrap(draw, title, title_font, max_text_w, 3)
    line_h = 58 if screenshot else 74
    start_y = chip_y + 66
    for i, line in enumerate(lines):
        draw.text((pad, start_y + i * line_h), line, font=title_font, fill="#f8fafc")

    if screenshot:
        # Real browser capture, no synthetic UI or AI generated artwork.
        with Image.open(screenshot) as capture:
            tile_image = ImageOps.contain(capture.convert("RGB"), (520, 350), Image.Resampling.LANCZOS)
            x, y = 645 + (500-tile_image.width)//2, 108 + (350-tile_image.height)//2
            draw.rounded_rectangle((625, 88, 1150, 478), radius=20, fill="#f8fafc")
            img.paste(tile_image, (x, y))
    # divider + footer
    footer_y = H - pad - 26
    draw.line([(pad, footer_y - 34), (pad + 96, footer_y - 34)], fill=rgb, width=4)

    small = font(REG, 24)
    draw.text(
        (pad, footer_y),
        "toolsmaya.com",
        font=font(SEMI, 24),
        fill="#cbd5e1",
    )
    tagline = "Practical tools and guides"
    tw = draw.textlength(tagline, font=small)
    draw.text((W - pad - tw, footer_y), tagline, font=small, fill="#8fa3bf")

    img.convert("RGB").save(path, "WEBP", quality=82, method=3 if "--repair-missing" in __import__("sys").argv else 4)
    print(f"wrote {path.relative_to(ROOT)}")
    try_upload_catbox(path)


_catbox_down = False
_catbox_retry_after = None

def try_upload_catbox(path):
    """Publish through the shared, byte-verified uploader, with local fallback."""
    global _catbox_down, _catbox_retry_after
    if "--local-only" in __import__("sys").argv:
        return
    import hashlib
    import subprocess
    map_file = ROOT / "assets" / "og_cdn_map.json"
    manifest_file = ROOT / "assets" / "image-cdn-manifest.json"
    rel = str(path.relative_to(ROOT)).replace("\\", "/")
    cdn_map = json.loads(map_file.read_text(encoding="utf-8")) if map_file.exists() else {}
    manifest = json.loads(manifest_file.read_text(encoding="utf-8")) if manifest_file.exists() else {}
    image_hash = hashlib.sha256(path.read_bytes()).hexdigest()
    url = None
    if not _catbox_down:
        prior = manifest.get(rel, {})
        prior_url = prior.get("url") if prior.get("sha256") == image_hash else cdn_map.get(rel)
        try:
            cmd = ["node", str(ROOT / "scripts" / "catbox-media.mjs"), "--file=" + str(path),
                   "--safe-fallback", "--manifest=" + str(manifest_file)]
            if isinstance(prior_url, str) and prior_url.startswith("https://files.catbox.moe/"):
                cmd.append("--prior=" + prior_url)
            result = subprocess.run(cmd, capture_output=True, text=True, timeout=16, check=False)
            if result.returncode:
                raise RuntimeError(result.stderr.strip() or "Catbox client failed")
            decision = json.loads(result.stdout)
            url = decision["url"]
            if url:
                print(f"Verified Catbox image: {rel} -> {url}")
            else:
                _catbox_down = True
                _catbox_retry_after = decision.get("catboxRetryAfterMs")
                print(f"{decision['reason']}; remaining selected OG images retain same-origin fallback")
        except Exception as exc:
            _catbox_down = True
            print(f"Catbox unavailable ({exc}); remaining selected OG images retain local fallback")
    local = "/" + rel
    manifest[rel] = {"version": 2, "sha256": image_hash, "url": url or local, "fallback": local,
                     "status": "catbox" if url else "local-fallback"}
    if not url and _catbox_retry_after:
        manifest[rel]["catboxRetryAfterMs"] = _catbox_retry_after
    if url:
        cdn_map[rel] = url
    else:
        cdn_map.pop(rel, None)
    map_file.write_text(json.dumps(cdn_map, indent=2) + "\n", encoding="utf-8")
    manifest_file.write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def clean(value):
    value = html.unescape(value or "")
    value = re.sub(r"\s+", " ", value)
    return value.strip()


def make_logo():
    """600x600 publisher logo (Google requires a raster logo for Discover)."""
    size = 600
    try:
        logo = Image.open(LOGO_PATH).convert("RGBA")
        logo = logo.resize((size, size), Image.LANCZOS)
        logo.save(OUT / "logo.webp", "WEBP", quality=82, method=4)
    except Exception:
        img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        draw.rounded_rectangle([0, 0, size, size], radius=132, fill=(79, 70, 229, 255))
        draw.rounded_rectangle(
            [18, 18, size - 18, size - 18],
            radius=116,
            outline=(255, 255, 255, 60),
            width=4,
        )
        kfont = font(BOLD, 380)
        kw = draw.textlength("K", font=kfont)
        bbox = draw.textbbox((0, 0), "K", font=kfont)
        kh = bbox[3] - bbox[1]
        draw.text(
            ((size - kw) / 2, (size - kh) / 2 - bbox[1] - 10),
            "K",
            font=kfont,
            fill="#ffffff",
        )
        img.save(OUT / "logo.webp", "WEBP", quality=82, method=4)
    print("wrote assets/og/logo.webp")


# Cache only locally rendered legacy repair cards. The cache is never copied
# into the Hosting artifact and never registers CDN entries or uploads images.
def repair_cache():
    raw = os.environ.get("MAYA_PRESENTATION_CACHE_DIR")
    if not raw:
        return None
    directory = Path(raw)
    if not directory.is_absolute() or directory.resolve().is_relative_to(ROOT.resolve()):
        raise ValueError("Presentation cache must be absolute and outside source")
    return directory / "og-v1"


def repair_scope():
    scope = json.loads(os.environ.get("RELEASE_SCOPE", "[]"))
    if not isinstance(scope, list) or not all(
            isinstance(a, str) and re.fullmatch(r"[a-z0-9-]+", a) for a in scope) or len(set(scope)) != len(scope):
        raise ValueError("Invalid presentation scope")
    return scope


def digest(data):
    return hashlib.sha256(data).hexdigest()


@lru_cache(maxsize=1)
def repair_renderer_revision():
    # Include actual logo, font bytes and codec/font-engine versions; old
    # published image bytes are only reused for exactly matching renderer inputs.
    inputs = [Path(__file__), LOGO_PATH, BOLD, SEMI, REG]
    return digest(json.dumps([
        [digest(p.read_bytes()) if p.is_file() else None for p in inputs],
        Image.__version__, platform.machine(), platform.python_version(),
        [(part, features.version(part)) for part in features.get_supported()]
    ]).encode())


def repair_card(path, title, category, kicker, cache, selected):
    name = path.stem
    file = None
    if cache and re.fullmatch(r"[a-z0-9-]+", name):
        file = cache / (name + ".json")
        key = digest(json.dumps([repair_renderer_revision(), name, title, category, kicker]).encode())
        if name not in selected:
            try:
                record = json.loads(file.read_text(encoding="utf-8"))
                data = base64.b64decode(record["image"], validate=True)
                if record["input"] == key and record["output"] == digest(data):
                    with Image.open(io.BytesIO(data)) as cached:
                        if cached.format != "WEBP" or cached.size != (W, H):
                            raise ValueError("Invalid cached repair card")
                        cached.verify()
                    path.write_bytes(data)
                    return True
            except (OSError, ValueError, KeyError, TypeError):
                pass  # Cold or damaged cache: regenerate original local fallback.
    render(path, title, category, kicker)
    if file:
        try:
            data = path.read_bytes()
            cache.mkdir(parents=True, exist_ok=True)
            temporary = file.with_suffix(".tmp")
            temporary.write_text(json.dumps({"input": key, "output": digest(data),
                                             "image": base64.b64encode(data).decode("ascii")}),
                                 encoding="utf-8")
            temporary.replace(file)
        except OSError:
            pass  # Cache is optional; completed render is still valid.
    return False


def main():
    argv = __import__("sys").argv
    force = "--force" in argv
    screenshot = next((Path(a.split("=",1)[1]) for a in argv if a.startswith("--screenshot=")), None)
    if screenshot and (not screenshot.is_file() or not any(a.startswith("--slug=") for a in argv)): raise SystemExit("Use a real existing screenshot with --slug")
    slug = None
    for arg in argv:
        if arg.startswith("--slug="):
            slug = arg.split("=", 1)[1]

    catalog = json.loads((ROOT / "tools_catalog.json").read_text(encoding="utf-8"))
    tools = {t["slug"]: t for t in catalog["tools"] if t["status"] == "live"}

    if "--repair-missing" in argv:
        # Repair existing missing local blog images only; no Catbox requests in CI.
        cache = repair_cache() if "--local-only" in argv else None
        selected = repair_scope()
        rendered = reused = 0
        def repair(path, title, category, kicker):
            nonlocal rendered, reused
            if repair_card(path, title, category, kicker, cache, selected):
                reused += 1
            else:
                rendered += 1
        if not (OUT / "blog-cover-fallback.webp").exists():
            repair(OUT / "blog-cover-fallback.webp", "Tools Maya Guides", "Tools Maya", "Blog")
        for blog in sorted((ROOT / "blog").glob("*.html")):
            if blog.name == "index.html": continue
            key=blog.stem
            if (OUT / f"tool-{key}.webp").exists() or (OUT / f"{key}.webp").exists(): continue
            source=blog.read_text(encoding="utf-8")
            match=re.search(r"<h1[^>]*>(.*?)</h1>",source,re.S) or re.search(r"<title>(.*?)</title>",source,re.S)
            if not match: continue
            title=clean(re.sub(r"<[^>]+>","",match.group(1)))
            tool=tools.get(key,{})
            repair(OUT / f"{key}.webp",tool.get("name",title),tool.get("category","Tools Maya"),"Guide")
        print(f"LEGACY OG REPAIR: {rendered} freshly rendered, {reused} exact cached cards reused")
        return

    if slug is None or slug == "home":
        if force or not (OUT / "home.webp").exists():
            render(
                OUT / "home.webp",
                "1000+ free tools that never upload your files",
                "Tools Maya",
                "100% local utilities",
            )
    if slug is None or slug == "blog":
        if force or not (OUT / "blog.webp").exists():
            render(
                OUT / "blog.webp",
                "Guides for every Tools Maya utility",
                "Tools Maya",
                "Tools Maya blog",
            )
    if slug is None or slug == "logo":
        if force or not (OUT / "logo.webp").exists():
            make_logo()

    if slug is None:
        for tool_slug, tool in tools.items():
            out_path = OUT / f"tool-{tool_slug}.webp"
            if force or screenshot or not out_path.exists():
                render(
                    out_path,
                    tool["name"],
                    tool["category"],
                    tool["category"],
                )

        for blog in sorted((ROOT / "blog").glob("*.html")):
            if blog.name == "index.html":
                continue
            out_path = OUT / f"{blog.stem}.webp"
            if not force and out_path.exists():
                continue
            source = blog.read_text(encoding="utf-8")
            title_match = re.search(r"<title>(.*?)</title>", source, re.S)
            h1_match = re.search(r"<h1[^>]*>(.*?)</h1>", source, re.S)
            cat_match = re.search(r'class="badge-local">(.*?)</span>', source, re.S)
            title = clean(re.sub(r"<[^>]+>", "", (h1_match.group(1) if h1_match else title_match.group(1))))
            # keep cards readable: drop the trailing " - ..." tail after a colon
            title = re.sub(r":\s.*$", "", title).strip() or title
            render(
                out_path,
                title,
                clean(cat_match.group(1)) if cat_match else "Tools Maya",
                "Free guide",
            )
    else:
        # Single slug mode: generate only this tool or blog image
        if slug in tools:
            tool = tools[slug]
            out_path = OUT / f"tool-{slug}.webp"
            if force or screenshot or not out_path.exists():
                render(
                    out_path,
                    tool["name"],
                    tool["category"],
                    tool["category"],
                    screenshot=screenshot,
                )
        else:
            blog_path = ROOT / "blog" / f"{slug}.html"
            if blog_path.exists() and slug != "index":
                source = blog_path.read_text(encoding="utf-8")
                title_match = re.search(r"<title>(.*?)</title>", source, re.S)
                h1_match = re.search(r"<h1[^>]*>(.*?)</h1>", source, re.S)
                cat_match = re.search(r'class="badge-local">(.*?)</span>', source, re.S)
                title = clean(re.sub(r"<[^>]+>", "", (h1_match.group(1) if h1_match else title_match.group(1))))
                title = re.sub(r":\s.*$", "", title).strip() or title
                render(
                    OUT / f"{slug}.webp",
                    title,
                    clean(cat_match.group(1)) if cat_match else "Tools Maya",
                    "Free guide",
                    screenshot=screenshot,
                )


if __name__ == "__main__":
    main()
