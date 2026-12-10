"""Decode the shipped catalogue and save contact sheets of the approved art."""
from collections import Counter
import hashlib
import json
from pathlib import Path
import subprocess

from PIL import Image, ImageDraw


ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "work/detective-parity"


def decoded_catalogue():
    rows = json.loads(subprocess.check_output(
        ["node", "-e", "console.log(JSON.stringify(require('./deployment/verify-detective-evidence-v1').verify(process.cwd())))"],
        cwd=ROOT, encoding="utf-8"
    ))
    assert Counter(row["caseId"] for row in rows) == {"001": 11, "002": 26, "003": 21}
    decoded = set()
    for row in rows:
        path = ROOT / row["path"]
        assert path.read_bytes() == (ROOT / "campaign-unified-dist" / row["path"]).read_bytes(), row["path"]
        preview = ROOT / "case002-preview-dist" / row["path"]
        if row["caseId"] == "002":
            assert preview.read_bytes() == path.read_bytes(), row["path"]
        else:
            assert not preview.exists(), row["path"]
        with Image.open(path) as image:
            image.load()
            assert (image.format, image.mode, image.size) == ("WEBP", "RGB", (660, 450)), row["path"]
            pixels = hashlib.sha256(image.tobytes()).hexdigest()
            assert pixels not in decoded, "Duplicate decoded artwork " + row["path"]
            decoded.add(pixels)
    return rows


def contact(rows, filename):
    tile_width, tile_height, columns = 284, 218, 4
    canvas = Image.new("RGB", (columns * tile_width, ((len(rows) + columns - 1) // columns) * tile_height), "#201913")
    labels = ImageDraw.Draw(canvas)
    for i, row in enumerate(rows):
        path = ROOT / row["path"]
        x = i % columns * tile_width + 8
        y = i // columns * tile_height + 8
        with Image.open(path) as image:
            image.thumbnail((tile_width - 16, 189), Image.Resampling.LANCZOS)
            canvas.paste(image, (x, y))
        size = f'{path.stat().st_size / 1024:.1f} KiB'
        labels.text((x, y + 194), f'{row["caseId"]}:{row["id"]}  {size}', fill="#f3d9aa")
    canvas.save(OUT / filename, quality=91)


if __name__ == "__main__":
    rows = decoded_catalogue()
    OUT.mkdir(parents=True, exist_ok=True)
    for case in ("002", "003"):
        new = [row for row in rows if row["caseId"] == case and row.get("generator") == "openai-imagegen"]
        assert len(new) == {"002": 18, "003": 13}[case]
        contact(new, f"contact-new-{case}.jpg")
    prior = [row for row in rows if row.get("origin") == "reviewed-scene-detail"]
    assert len(prior) == 15
    contact(prior, "contact-prior-scene-details.jpg")
    print("PASS 58/58 WebPs decoded as RGB 660x450; unique decoded images and exact bytes in both exports")
