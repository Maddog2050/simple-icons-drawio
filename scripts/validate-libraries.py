"""Check the generated draw.io libraries and their embedded shapes."""

import base64
import json
from pathlib import Path
from urllib.parse import unquote
import xml.etree.ElementTree as ET
import zlib


def read_library(path):
    root = ET.parse(path).getroot()
    entries = json.loads(root.text)
    if root.tag != "mxlibrary" or not entries:
        raise ValueError(f"Invalid or empty library in {path}")
    return entries


full = read_library("simple-icons.xml")
for entry in full:
    compressed = base64.b64decode(entry["xml"], validate=True)
    graph = ET.fromstring(unquote(zlib.decompress(compressed, -15).decode()))
    cell = graph.find(".//mxCell[@vertex='1']")
    geometry = cell.find("mxGeometry")
    if (entry["w"], entry["h"], geometry.get("width"), geometry.get("height")) != (
        64, 64, "64", "64"
    ):
        raise ValueError(f"Unexpected dimensions for {entry['title']}")
    image = cell.attrib["style"].split("image=data:image/svg+xml,")[1].split(";")[0]
    svg = ET.fromstring(base64.b64decode(image, validate=True))
    if svg.tag != "{http://www.w3.org/2000/svg}svg":
        raise ValueError(f"Invalid SVG for {entry['title']}")

files = list(Path("dist/partials").glob("*.xml"))
partials = [entry for path in files for entry in read_library(path)]
if sorted(full, key=json.dumps) != sorted(partials, key=json.dumps):
    raise ValueError("Partial libraries do not match the full library")
print(f"Validated {len(full)} icons across {len(files)} partial libraries")
