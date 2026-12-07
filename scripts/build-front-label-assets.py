"""Rebuild SVG artwork from Anvisa's published Anexo XVII PDF (PyMuPDF).

Usage: python scripts/build-front-label-assets.py path/to/anexo-xvii.pdf
The source hash is pinned to prevent silently using different artwork.
"""
import hashlib
import sys
from pathlib import Path
from xml.etree import ElementTree as ET

import pymupdf

SOURCE_SHA256 = "e182742d81c58f1ed12e441ab3cc2e62a88495f3d6758fedb3db9866631744b5"
SVG = "http://www.w3.org/2000/svg"
XLINK = "http://www.w3.org/1999/xlink"
ET.register_namespace("", SVG)


def tag(name):
    return f"{{{SVG}}}{name}"


def generate(source):
    assert hashlib.sha256(source.read_bytes()).hexdigest() == SOURCE_SHA256
    with pymupdf.open(source) as doc:
        root = ET.fromstring(doc[1].get_svg_image(text_as_path=True))
    glyphs = {node.get("id"): node for node in root[0] if node.tag == tag("path")}
    layer = root[1]
    blocks = [
        (147.230835, list(layer[42])[:4] + list(layer[35:42])),
        (192.73413, [layer[17][0]] + list(layer[18:35])),
        (238.237, [layer[0][2]] + list(layer[1:17])),
        (283.74054, [layer[42][4]] + list(layer[43:48])),
    ]
    width, height, gap, margin, stroke = 109.313, 40.993, 4.51, 6.69, 2.255
    output = Path(__file__).resolve().parents[1] / "public" / "front-label"
    output.mkdir(parents=True, exist_ok=True)
    for mask in range(1, 8):
        indexes = [0] + [i for i in range(1, 4) if mask & (1 << (i - 1))]
        for orientation in ("vertical", "horizontal"):
            horizontal = orientation == "horizontal"
            columns, rows = (len(indexes), 1) if horizontal else (1, len(indexes))
            w = columns * width + (columns - 1) * gap + 2 * margin
            h = rows * height + (rows - 1) * gap + 2 * margin
            svg = ET.Element(tag("svg"), {"viewBox": f"0 0 {w:.4f} {h:.4f}", "width": f"{w:.4f}pt", "height": f"{h:.4f}pt"})
            ET.SubElement(svg, tag("rect"), {"x": str(stroke / 2), "y": str(stroke / 2), "width": str(w - stroke), "height": str(h - stroke), "rx": "8.89", "fill": "#ffffff", "stroke": "#000000", "stroke-width": str(stroke)})
            for position, index in enumerate(indexes):
                y, nodes = blocks[index]
                dx = margin + (position * (width + gap) if horizontal else 0) - 31.7155
                dy = margin + (0 if horizontal else position * (height + gap)) - y
                group = ET.SubElement(svg, tag("g"), {"transform": f"translate({dx:.6f} {dy:.6f})"})
                for node in nodes:
                    attrs = {k: v for k, v in node.attrib.items() if k in ("d", "transform", "fill", "fill-rule")}
                    if node.tag == tag("use"):
                        attrs["d"] = glyphs[node.get(f"{{{XLINK}}}href")[1:]].get("d")
                    else:
                        assert node.tag == tag("path")
                    attrs["fill"] = "#ffffff" if attrs.get("fill") == "#ffffff" else "#000000"
                    ET.SubElement(group, tag("path"), attrs)
            ET.ElementTree(svg).write(output / f"{mask}-{orientation}.svg", encoding="utf-8", xml_declaration=True)


if __name__ == "__main__":
    generate(Path(sys.argv[1]))
