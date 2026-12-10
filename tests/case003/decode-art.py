"""Decode all approved images independently; no generation or modifications."""
from pathlib import Path
import json
from PIL import Image
root=Path(__file__).resolve().parents[2]
review=json.loads((root/"docs/case003/art-review-wave1-final.json").read_text(encoding="utf-8"))
assert len(review["records"])==83
for row in review["records"]:
    with Image.open(root/row["path"]) as im:
        assert (im.format, im.mode, im.size)==("WEBP","RGB",(720,900)),row["id"]
        im.load()
print("83/83 approved WebP images decoded")
