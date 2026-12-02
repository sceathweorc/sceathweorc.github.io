"""Turn grml's Excalidraw export into the mascot frame the site serves.

    python3 scripts/build-mascot.py

Needs Pillow and a Chromium on PATH. The output in public/mascot/ is
committed, so building the site never needs either.

The export is a photographed can (an embedded PNG), Bagworm's line art, and a
hammer and a wrench that are emoji in a text element. Served as SVG the tools
would be drawn by whatever emoji font the visitor has, or not at all, so the
whole drawing is rasterized once here. The near-black background rectangle
Excalidraw adds is dropped first, so the frame is transparent like the
Smiduweorc mascot frames and sits on every palette.

Two frames come out. Bagworm's line art is Excalidraw's light grey, which
vanishes on the light palettes, so the second frame redraws it in black. The
can is a photograph and the tools are emoji, so neither changes.
"""

import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from PIL import Image

SOURCE = Path("art/bagworm_hammer.svg")
# Excalidraw's default stroke colour on its dark canvas, used for every line
# of the drawing, and the black its light canvas uses instead.
LINE_GREY = "#d3d3d3"
LINE_BLACK = "#1e1e1e"
FRAMES = {
	Path("public/mascot/bagworm_hammer.webp"): LINE_GREY,
	Path("public/mascot/bagworm_hammer_ink.webp"): LINE_BLACK,
}
# The drawing is three and a half times taller than it is wide, and the site
# never shows it wider than about 160 CSS px. 400 covers a 2x screen with room.
WIDTH_PX = 400
SCALE = 2
BACKGROUND = re.compile(r'<rect x="0" y="0" width="[\d.]+" height="[\d.]+" fill="#121212"></rect>')


def render(chromium: str, svg: str, width: float, height: float) -> Image.Image:
	with tempfile.TemporaryDirectory() as tmp:
		page = Path(tmp) / "frame.svg"
		shot = Path(tmp) / "frame.png"
		page.write_text(svg, encoding="utf-8")
		subprocess.run(
			[
				chromium,
				"--headless",
				"--disable-gpu",
				"--hide-scrollbars",
				"--default-background-color=00000000",
				f"--force-device-scale-factor={SCALE}",
				f"--window-size={round(width)},{round(height)}",
				f"--screenshot={shot}",
				page.as_uri(),
			],
			check=True,
			capture_output=True,
			timeout=60,
		)
		return Image.open(shot).convert("RGBA")


def main() -> None:
	chromium = shutil.which("chromium") or shutil.which("chromium-browser") or shutil.which("google-chrome")
	if chromium is None:
		sys.exit("build-mascot: no chromium, chromium-browser or google-chrome on PATH")

	svg = SOURCE.read_text(encoding="utf-8")
	if len(BACKGROUND.findall(svg)) != 1:
		sys.exit(f"build-mascot: expected one background rect in {SOURCE}; did the export change?")
	if f'"{LINE_GREY}"' not in svg:
		sys.exit(f"build-mascot: no {LINE_GREY} lines in {SOURCE}; did the export change?")
	svg = BACKGROUND.sub("", svg)
	width, height = (float(v) for v in re.search(r'viewBox="0 0 ([\d.]+) ([\d.]+)"', svg).groups())

	# Both frames are cropped to the grey one's box, so they stay registered
	# on the can and swapping one for the other never shifts the drawing.
	box = None
	for target, line in FRAMES.items():
		image = render(chromium, svg.replace(f'"{LINE_GREY}"', f'"{line}"'), width, height)
		box = box or image.getbbox()
		if box is None:
			sys.exit("build-mascot: the render came out empty")
		image = image.crop(box)
		image = image.resize((WIDTH_PX, round(image.height * WIDTH_PX / image.width)), Image.LANCZOS)
		target.parent.mkdir(parents=True, exist_ok=True)
		image.save(target, "WEBP", quality=90, method=6)
		print(f"{target}: {image.width}x{image.height}")


if __name__ == "__main__":
	main()
