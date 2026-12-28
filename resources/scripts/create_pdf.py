from __future__ import annotations

import argparse
import json
import math
import os
import tempfile
import unicodedata
from pathlib import Path

import pikepdf
from PIL import Image, ImageOps

from document_font import TrueTypeError, TrueTypeFace, embed_face, encode_text
from pdf_text_overlay import HELVETICA_WIDTHS, pdf_number

PAGE_SIZES = {
    "a4": (595.276, 841.89),
    "letter": (612.0, 792.0),
}

FONT_CATALOG: dict[str, dict] = {}
FONT_FACES: dict[str, dict[str, TrueTypeFace]] = {}

ELEMENT_TYPES = {
    "text", "date", "time", "highlight", "blackout",
    "rectangle", "ellipse", "line", "check", "image",
}

TEXT_TYPES = {"text", "date", "time"}
MAX_IMAGE_PIXELS = 40_000_000
FALLBACK_WIDTH = 556.0
ELLIPSE_KAPPA = 0.5522847498307936


def load_font_catalog(path: str) -> None:
    global FONT_CATALOG, FONT_FACES
    catalog = json.loads(Path(path).read_text(encoding="utf-8"))
    if not isinstance(catalog, dict):
        raise ValueError("Invalid font catalog")
    FONT_CATALOG = catalog
    FONT_FACES = {}
    for family, info in catalog.items():
        if not isinstance(info, dict):
            raise ValueError("Invalid font catalog")
        styles = info.get("styles")
        if not isinstance(styles, dict):
            raise ValueError("Invalid font catalog")
        if info.get("embedded"):
            FONT_FACES[family] = {style: TrueTypeFace(str(styles[style])) for style in ("regular", "bold", "italic", "bold_italic")}


def text_style(element: dict) -> str:
    return "bold_italic" if element.get("bold") and element.get("italic") else "bold" if element.get("bold") else "italic" if element.get("italic") else "regular"


def text_face(element: dict) -> TrueTypeFace | None:
    family = element.get("fontFamily", "helvetica")
    if family not in FONT_CATALOG:
        raise ValueError("Invalid font family")
    if not FONT_CATALOG[family].get("embedded"):
        return None
    return FONT_FACES[family][text_style(element)]


def text_width(text: str, font_size: float, face: TrueTypeFace | None = None) -> float:
    if face is not None:
        return face.text_width(text, font_size)
    total = 0.0
    for character in text:
        if character == "\t":
            total += HELVETICA_WIDTHS[" "] * 4
            continue
        width = HELVETICA_WIDTHS.get(character)
        if width is None:
            decomposed = unicodedata.normalize("NFKD", character)
            base = decomposed[0] if decomposed else ""
            width = HELVETICA_WIDTHS.get(base, FALLBACK_WIDTH)
        total += width
    return total * font_size / 1000


def wrap_text(text: str, font_size: float, max_width: float, face: TrueTypeFace | None = None) -> list[str]:
    lines: list[str] = []
    for paragraph in text.split("\n"):
        if paragraph == "":
            lines.append("")
            continue

        current = ""
        for word in paragraph.split(" "):
            candidate = word if current == "" else current + " " + word
            if text_width(candidate, font_size, face) <= max_width:
                current = candidate
                continue

            if current != "":
                lines.append(current)

            while text_width(word, font_size, face) > max_width and len(word) > 1:
                cut = max(1, int(len(word) * max_width / max(text_width(word, font_size, face), 1)))
                while cut > 1 and text_width(word[:cut], font_size, face) > max_width:
                    cut -= 1
                lines.append(word[:cut])
                word = word[cut:]

            current = word

        if current != "" or not lines or lines[-1] != "":
            lines.append(current)

    return lines


def pdf_literal(text: str) -> bytes:
    escaped = text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)")
    return b"(" + escaped.encode("cp1252") + b")"


def rgb(color: str) -> tuple[float, float, float]:
    value = color.lstrip("#")
    return tuple(int(value[index:index + 2], 16) / 255 for index in (0, 2, 4))


def color_command(color: str, stroke: bool) -> bytes:
    red, green, blue = rgb(color)
    operator = b"RG" if stroke else b"rg"
    return f"{pdf_number(red)} {pdf_number(green)} {pdf_number(blue)} ".encode("ascii") + operator + b"\n"


def number(value: object, name: str) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)):
        raise ValueError(f"Invalid {name}")
    result = float(value)
    if not math.isfinite(result):
        raise ValueError(f"Invalid {name}")
    return result


def ensure_text(value: object, max_length: int) -> str:
    if not isinstance(value, str):
        raise ValueError("Invalid text element")
    if value == "" or len(value) > max_length:
        raise ValueError("Invalid text element")
    return value


def page_fonts(pdf: pikepdf.Pdf, used_glyphs: dict[tuple[str, str], dict[int, str]]) -> tuple[dict[str, str], pikepdf.Dictionary]:
    fonts = pikepdf.Dictionary()
    names: dict[str, str] = {}
    index = 1
    base14 = FONT_CATALOG.get("helvetica", {}).get("styles", {})
    for style, base_font in base14.items():
        name = f"F{index}"
        fonts[pikepdf.Name("/" + name)] = pdf.make_indirect(
            pikepdf.Dictionary(
                Type=pikepdf.Name("/Font"),
                Subtype=pikepdf.Name("/Type1"),
                BaseFont=pikepdf.Name(base_font),
                Encoding=pikepdf.Name("/WinAnsiEncoding"),
            )
        )
        names[f"helvetica:{style}"] = name
        index += 1

    for (family, style), used in used_glyphs.items():
        if not used:
            continue
        face = FONT_FACES[family][style]
        name = f"E{index}"
        label = str(FONT_CATALOG[family].get("label", family)).replace(" ", "")
        base_name = f"{label}-{style.replace('_', '')}"
        fonts[pikepdf.Name("/" + name)] = pdf.make_indirect(embed_face(pdf, face, base_name, used))
        names[f"{family}:{style}"] = name
        index += 1

    return names, fonts


def opacity_state(pdf: pikepdf.Pdf, states: dict[str, pikepdf.Object], opacity: float) -> str:
    name = f"GS{len(states) + 1}"
    states[name] = pdf.make_indirect(
        pikepdf.Dictionary(Type=pikepdf.Name("/ExtGState"), ca=round(opacity, 4), CA=round(opacity, 4))
    )
    return f"/{name} gs\n"


def box(element: dict, page_height: float) -> tuple[float, float, float, float]:
    x = number(element.get("x"), "x")
    y = number(element.get("y"), "y")
    width = number(element.get("width"), "width")
    height = number(element.get("height"), "height")
    return x, page_height - y - height, width, height


def render_text(element: dict, page_height: float, names: dict[str, str], opacity: str, max_text_length: int) -> bytes:
    text = ensure_text(element.get("text"), max_text_length)
    font_size = number(element.get("fontSize"), "fontSize")
    if font_size < 6 or font_size > 96:
        raise ValueError("Invalid font size")
    line_height = number(element.get("lineHeight"), "lineHeight")
    if line_height < 1 or line_height > 2:
        raise ValueError("Invalid line height")

    family = element.get("fontFamily", "helvetica")
    if family not in FONT_CATALOG:
        raise ValueError("Invalid font family")

    style = "bold_italic" if element.get("bold") and element.get("italic") else "bold" if element.get("bold") else "italic" if element.get("italic") else "regular"
    if element.get("bold") not in (True, False) or element.get("italic") not in (True, False):
        raise ValueError("Invalid text style")

    align = element.get("align", "left")
    if align not in ("left", "center", "right"):
        raise ValueError("Invalid text alignment")

    color = element.get("color", "#111827")
    if not isinstance(color, str):
        raise ValueError("Invalid text color")

    x, y, width, height = box(element, page_height)
    if width <= 0 or height <= 0:
        raise ValueError("Invalid text box")

    face = text_face(element)
    lines = wrap_text(text, font_size, width, face)
    baseline_offset = font_size * 0.8
    line_step = font_size * line_height
    max_lines = max(1, int(height / max(line_step, 1)))

    commands = [b"q\n", f"{pdf_number(x)} {pdf_number(y)} {pdf_number(width)} {pdf_number(height)} re W n\n".encode("ascii"), opacity.encode("ascii")]
    for index, line in enumerate(lines[:max_lines]):
        line_width = text_width(line, font_size, face)
        offset = 0.0
        if align == "center":
            offset = (width - line_width) / 2
        elif align == "right":
            offset = width - line_width

        line_y = y + height - baseline_offset - (index * line_step)
        if face is None:
            text_command = pdf_literal(line) + b" Tj\n"
        else:
            hex_codes, _ = encode_text(face, line)
            text_command = f"<{hex_codes}> Tj\n".encode("ascii")
        commands.append(
            b"BT\n"
            + f"/{names[f'{family}:{style}']} {pdf_number(font_size)} Tf\n".encode("ascii")
            + color_command(color, False)
            + f"1 0 0 1 {pdf_number(x + offset)} {pdf_number(line_y)} Tm\n".encode("ascii")
            + text_command
            + b"ET\n"
        )
    commands.append(b"Q\n")

    return b"".join(commands)


def render_rectangle(element: dict, page_height: float, opacity: str) -> bytes:
    x, y, width, height = box(element, page_height)
    if width <= 0 or height <= 0:
        raise ValueError("Invalid rectangle")

    commands = [b"q\n", opacity.encode("ascii")]
    fill = element.get("fill", "none")
    stroke = element.get("stroke", "none")
    stroke_width = number(element.get("strokeWidth", 2), "strokeWidth")
    if stroke_width < 0 or stroke_width > 12:
        raise ValueError("Invalid stroke width")

    if isinstance(fill, str) and fill != "none":
        commands.append(color_command(fill, False))
        commands.append(f"{pdf_number(x)} {pdf_number(y)} {pdf_number(width)} {pdf_number(height)} re f\n".encode("ascii"))
    if isinstance(stroke, str) and stroke != "none":
        commands.append(color_command(stroke, True))
        commands.append(f"{pdf_number(stroke_width)} w\n".encode("ascii"))
        commands.append(f"{pdf_number(x)} {pdf_number(y)} {pdf_number(width)} {pdf_number(height)} re S\n".encode("ascii"))
    commands.append(b"Q\n")

    return b"".join(commands)


def render_ellipse(element: dict, page_height: float, opacity: str) -> bytes:
    x, y, width, height = box(element, page_height)
    if width <= 0 or height <= 0:
        raise ValueError("Invalid ellipse")

    center_x = x + width / 2
    center_y = y + height / 2
    radius_x = width / 2
    radius_y = height / 2
    kappa_x = radius_x * ELLIPSE_KAPPA
    kappa_y = radius_y * ELLIPSE_KAPPA
    path = (
        f"{pdf_number(center_x + radius_x)} {pdf_number(center_y)} m\n"
        f"{pdf_number(center_x + radius_x)} {pdf_number(center_y + kappa_y)} "
        f"{pdf_number(center_x + kappa_x)} {pdf_number(center_y + radius_y)} "
        f"{pdf_number(center_x)} {pdf_number(center_y + radius_y)} c\n"
        f"{pdf_number(center_x - kappa_x)} {pdf_number(center_y + radius_y)} "
        f"{pdf_number(center_x - radius_x)} {pdf_number(center_y + kappa_y)} "
        f"{pdf_number(center_x - radius_x)} {pdf_number(center_y)} c\n"
        f"{pdf_number(center_x - radius_x)} {pdf_number(center_y - kappa_y)} "
        f"{pdf_number(center_x - kappa_x)} {pdf_number(center_y - radius_y)} "
        f"{pdf_number(center_x)} {pdf_number(center_y - radius_y)} c\n"
        f"{pdf_number(center_x + kappa_x)} {pdf_number(center_y - radius_y)} "
        f"{pdf_number(center_x + radius_x)} {pdf_number(center_y - kappa_y)} "
        f"{pdf_number(center_x + radius_x)} {pdf_number(center_y)} c\n"
    ).encode("ascii")

    commands = [b"q\n", opacity.encode("ascii")]
    fill = element.get("fill", "none")
    stroke = element.get("stroke", "none")
    stroke_width = number(element.get("strokeWidth", 2), "strokeWidth")
    if stroke_width < 0 or stroke_width > 12:
        raise ValueError("Invalid stroke width")

    if isinstance(fill, str) and fill != "none":
        commands.append(color_command(fill, False))
        commands.append(path + b"f\n")
    if isinstance(stroke, str) and stroke != "none":
        commands.append(color_command(stroke, True))
        commands.append(f"{pdf_number(stroke_width)} w\n".encode("ascii"))
        commands.append(path + b"S\n")
    commands.append(b"Q\n")

    return b"".join(commands)


def render_line(element: dict, page_height: float, opacity: str) -> bytes:
    x, y, width, height = box(element, page_height)
    stroke = element.get("stroke", "#111827")
    if not isinstance(stroke, str) or stroke == "none":
        raise ValueError("Invalid line color")
    stroke_width = number(element.get("strokeWidth", 2), "strokeWidth")
    if stroke_width < 0.5 or stroke_width > 12:
        raise ValueError("Invalid stroke width")

    return b"".join([
        b"q\n",
        opacity.encode("ascii"),
        color_command(stroke, True),
        f"{pdf_number(stroke_width)} w\n1 J 1 j\n".encode("ascii"),
        f"{pdf_number(x)} {pdf_number(y + height)} m {pdf_number(x + width)} {pdf_number(y)} l S\n".encode("ascii"),
        b"Q\n",
    ])


def render_check(element: dict, page_height: float, opacity: str) -> bytes:
    x, y, width, height = box(element, page_height)
    if width <= 0 or height <= 0:
        raise ValueError("Invalid checkmark")

    stroke = element.get("stroke", "#16a34a")
    if not isinstance(stroke, str) or stroke == "none":
        raise ValueError("Invalid checkmark color")
    stroke_width = number(element.get("strokeWidth", 3), "strokeWidth")
    if stroke_width < 0.5 or stroke_width > 12:
        raise ValueError("Invalid stroke width")

    points = [
        (x + width * 0.18, y + height * 0.45),
        (x + width * 0.40, y + height * 0.20),
        (x + width * 0.82, y + height * 0.75),
    ]
    path = f"{pdf_number(points[0][0])} {pdf_number(points[0][1])} m "
    path += " ".join(f"{pdf_number(point[0])} {pdf_number(point[1])} l" for point in points[1:])
    path += " S\n"

    return b"".join([
        b"q\n",
        opacity.encode("ascii"),
        color_command(stroke, True),
        f"{pdf_number(stroke_width)} w\n1 J 1 j\n".encode("ascii"),
        path.encode("ascii"),
        b"Q\n",
    ])


def render_fill(element: dict, page_height: float, opacity: str, color: str) -> bytes:
    x, y, width, height = box(element, page_height)
    if width <= 0 or height <= 0:
        raise ValueError("Invalid annotation")

    return b"".join([
        b"q\n",
        opacity.encode("ascii"),
        color_command(color, False),
        f"{pdf_number(x)} {pdf_number(y)} {pdf_number(width)} {pdf_number(height)} re f\n".encode("ascii"),
        b"Q\n",
    ])


def normalize_image(path: str) -> str:
    if not os.path.isfile(path):
        raise ValueError("Missing image")

    Image.MAX_IMAGE_PIXELS = MAX_IMAGE_PIXELS
    with Image.open(path) as image:
        image.seek(0)
        image = ImageOps.exif_transpose(image)
        if image.width * image.height > MAX_IMAGE_PIXELS:
            raise ValueError("Image is too large")
        rgba = image.convert("RGBA")
        background = Image.new("RGB", rgba.size, (255, 255, 255))
        background.paste(rgba, mask=rgba.split()[-1])
        normalized = background
        descriptor, target = tempfile.mkstemp(suffix=".jpg")
        os.close(descriptor)
        normalized.save(target, "JPEG", quality=90, optimize=True)

    return target


def embed_jpeg(pdf: pikepdf.Pdf, path: str) -> pikepdf.Stream:
    data = Path(path).read_bytes()
    with Image.open(path) as image:
        width, height = image.size

    stream = pikepdf.Stream(pdf, data)
    stream["/Type"] = pikepdf.Name("/XObject")
    stream["/Subtype"] = pikepdf.Name("/Image")
    stream["/Width"] = width
    stream["/Height"] = height
    stream["/ColorSpace"] = pikepdf.Name("/DeviceRGB")
    stream["/BitsPerComponent"] = 8
    stream["/Filter"] = pikepdf.Name("/DCTDecode")

    return pdf.make_indirect(stream)


def render_image(
    element: dict,
    page_height: float,
    opacity: str,
    images: list[pikepdf.Stream],
    xobjects: pikepdf.Dictionary,
    page_index: int,
) -> bytes:
    index = element.get("image")
    if not isinstance(index, int) or isinstance(index, bool) or index < 0 or index >= len(images):
        raise ValueError("Invalid image reference")

    x, y, width, height = box(element, page_height)
    if width <= 0 or height <= 0:
        raise ValueError("Invalid image box")

    name = f"Im{page_index}_{index}"
    xobjects[pikepdf.Name("/" + name)] = images[index]

    return b"".join([
        b"q\n",
        opacity.encode("ascii"),
        f"{pdf_number(width)} 0 0 {pdf_number(height)} {pdf_number(x)} {pdf_number(y)} cm\n".encode("ascii"),
        f"/{name} Do\n".encode("ascii"),
        b"Q\n",
    ])


def build(arguments: argparse.Namespace) -> dict:
    document = json.loads(Path(arguments.document).read_text(encoding="utf-8"))
    if not isinstance(document, dict):
        raise ValueError("Invalid document")

    page_size = document.get("pageSize")
    orientation = document.get("orientation")
    if page_size not in PAGE_SIZES or orientation not in ("portrait", "landscape"):
        raise ValueError("Invalid page configuration")

    portrait_width, portrait_height = PAGE_SIZES[page_size]
    page_width, page_height = (portrait_height, portrait_width) if orientation == "landscape" else (portrait_width, portrait_height)

    pages = document.get("pages")
    if not isinstance(pages, list) or not pages or len(pages) > arguments.max_pages:
        raise ValueError("Invalid page count")

    total_elements = sum(len(page.get("elements", [])) for page in pages if isinstance(page, dict))
    if total_elements > arguments.max_elements:
        raise ValueError("Invalid element count")

    normalized_images: list[str] = []
    try:
        for path in arguments.image:
            normalized_images.append(normalize_image(path))

        pdf = pikepdf.new()
        images = [embed_jpeg(pdf, path) for path in normalized_images]
        element_count = 0
        image_count = 0
        for page_index, page in enumerate(pages):
            if not isinstance(page, dict) or not isinstance(page.get("elements"), list):
                raise ValueError("Invalid page")

            used_glyphs: dict[tuple[str, str], dict[int, str]] = {}
            for element in page["elements"]:
                if not isinstance(element, dict) or element.get("type") not in TEXT_TYPES:
                    continue
                face = text_face(element)
                if face is None:
                    continue
                key = (element.get("fontFamily", "helvetica"), text_style(element))
                glyphs = used_glyphs.setdefault(key, {})
                element_text = ensure_text(element.get("text"), arguments.max_text_length)
                width_value = number(element.get("width"), "width")
                for line in wrap_text(element_text, number(element.get("fontSize"), "fontSize"), width_value, face):
                    _, pairs = encode_text(face, line)
                    for glyph, character in pairs:
                        glyphs[glyph] = character

            names, fonts = page_fonts(pdf, used_glyphs)
            states: dict[str, pikepdf.Object] = {}
            xobjects = pikepdf.Dictionary()
            commands: list[bytes] = []

            for element in page["elements"]:
                if not isinstance(element, dict) or element.get("type") not in ELEMENT_TYPES:
                    raise ValueError("Invalid element")

                opacity = number(element.get("opacity", 1), "opacity")
                if opacity < 0.05 or opacity > 1:
                    raise ValueError("Invalid opacity")
                state = opacity_state(pdf, states, opacity)
                element_type = element["type"]
                element_count += 1

                if element_type in TEXT_TYPES:
                    commands.append(render_text(element, page_height, names, state, arguments.max_text_length))
                elif element_type in ("rectangle", "ellipse"):
                    renderer = render_rectangle if element_type == "rectangle" else render_ellipse
                    commands.append(renderer(element, page_height, state))
                elif element_type == "line":
                    commands.append(render_line(element, page_height, state))
                elif element_type == "check":
                    commands.append(render_check(element, page_height, state))
                elif element_type == "highlight":
                    commands.append(render_fill(element, page_height, state, "#fde047"))
                elif element_type == "blackout":
                    commands.append(render_fill(element, page_height, state, "#000000"))
                elif element_type == "image":
                    commands.append(render_image(element, page_height, state, images, xobjects, page_index))
                    image_count += 1

            resources = pikepdf.Dictionary()
            resources["/Font"] = pdf.make_indirect(fonts)
            if states:
                state_dictionary = pikepdf.Dictionary()
                for name, value in states.items():
                    state_dictionary[pikepdf.Name("/" + name)] = value
                resources["/ExtGState"] = pdf.make_indirect(state_dictionary)
            if len(xobjects) > 0:
                resources["/XObject"] = pdf.make_indirect(xobjects)

            page_object = pdf.add_blank_page(page_size=(page_width, page_height))
            page_object.obj["/Resources"] = resources
            page_object.contents_add(pikepdf.Stream(pdf, b"".join(commands)), prepend=False)

        pdf.save(arguments.output, compress_streams=True)
    finally:
        for path in normalized_images:
            try:
                os.unlink(path)
            except OSError:
                pass

    return {
        "page_count": len(pages),
        "element_count": element_count,
        "image_count": image_count,
    }


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--document", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--font-catalog", required=True)
    parser.add_argument("--image", action="append", default=[])
    parser.add_argument("--max-pages", required=True, type=int)
    parser.add_argument("--max-elements", required=True, type=int)
    parser.add_argument("--max-text-length", required=True, type=int)
    arguments = parser.parse_args()

    try:
        load_font_catalog(arguments.font_catalog)
        Path(arguments.manifest).write_text(json.dumps(build(arguments)), encoding="utf-8")
    except TrueTypeError as error:
        message = str(error)
        if message.startswith("Unsupported character"):
            message = "This font does not support one or more characters in your document."
        Path(arguments.manifest).write_text(json.dumps({"error": {"message": message}}), encoding="utf-8")
        raise SystemExit(1)


if __name__ == "__main__":
    main()
