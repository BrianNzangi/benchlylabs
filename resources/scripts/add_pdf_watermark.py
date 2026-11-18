import argparse
import json
import math
from pathlib import Path

import pikepdf

from pdf_text_overlay import compose, ensure_overlay_resources, pdf_literal, pdf_number, text_width, visual_to_page_matrix


ASCENT = 0.718
DESCENT = -0.207


def rotated_bounds(width: float, font_size: int, angle: int) -> tuple[float, float, float, float]:
    radians = math.radians(angle)
    cosine, sine = math.cos(radians), math.sin(radians)
    points = [(x * cosine - y * sine, x * sine + y * cosine) for x in (0, width) for y in (DESCENT * font_size, ASCENT * font_size)]
    xs, ys = [point[0] for point in points], [point[1] for point in points]
    return min(xs), min(ys), max(xs), max(ys)


def fitted_placement(page: pikepdf.Page, position: str, text: str, requested_size: int, minimum_size: int, angle: int, margin: float) -> dict:
    page_matrix, visible_width, visible_height, source_rotation = visual_to_page_matrix(page)
    for font_size in range(requested_size, minimum_size - 1, -1):
        width = text_width(text, font_size)
        min_x, min_y, max_x, max_y = rotated_bounds(width, font_size, angle)
        rotated_width, rotated_height = max_x - min_x, max_y - min_y
        if rotated_width > visible_width - 2 * margin or rotated_height > visible_height - 2 * margin:
            continue
        if position == "center":
            box_x, box_y = (visible_width - rotated_width) / 2, (visible_height - rotated_height) / 2
        else:
            vertical, horizontal = position.split("-")
            box_x = {"left": margin, "center": (visible_width - rotated_width) / 2, "right": visible_width - margin - rotated_width}[horizontal]
            box_y = margin if vertical == "bottom" else visible_height - margin - rotated_height
        origin_x, origin_y = box_x - min_x, box_y - min_y
        radians = math.radians(angle)
        visual_matrix = (math.cos(radians), math.sin(radians), -math.sin(radians), math.cos(radians), origin_x, origin_y)
        return {
            "matrix": compose(page_matrix, visual_matrix), "visible_x": round(box_x, 3), "visible_y": round(box_y, 3),
            "visible_width": round(visible_width, 3), "visible_height": round(visible_height, 3), "text_width": round(width, 3),
            "rotated_width": round(rotated_width, 3), "rotated_height": round(rotated_height, 3), "source_rotation": source_rotation,
            "watermark_rotation": angle, "requested_font_size": requested_size, "effective_font_size": font_size,
        }
    raise ValueError("Watermark text cannot be placed safely")


def add_watermark(arguments: argparse.Namespace) -> dict:
    pages = [int(value) for value in arguments.pages.split(",")]
    text = arguments.text
    if not text or text != text.strip() or len(text) > arguments.max_text_length or any(ord(character) < 32 or ord(character) > 126 for character in text):
        raise ValueError("Invalid watermark text")
    with pikepdf.Pdf.open(arguments.input) as pdf:
        if pdf.is_encrypted:
            raise ValueError("Encrypted PDFs are not supported")
        if not pages or pages != sorted(set(pages)) or pages[0] < 1 or pages[-1] > len(pdf.pages):
            raise ValueError("Invalid page selection")
        placements = []
        for page_number in pages:
            page = pdf.pages[page_number - 1]
            geometry = fitted_placement(page, arguments.position, text, arguments.font_size, arguments.minimum_font_size, arguments.rotation, arguments.margin)
            ensure_overlay_resources(pdf, page, "BLWatermark", "BLWatermarkState", arguments.opacity)
            matrix = " ".join(pdf_number(value) for value in geometry["matrix"])
            stream = f"q\n/BLWatermarkState gs\nBT\n/BLWatermark {geometry['effective_font_size']} Tf\n0.35 g\n{matrix} Tm\n{pdf_literal(text)} Tj\nET\nQ\n".encode("ascii")
            page.contents_add(stream, prepend=False)
            placements.append({"page": page_number, "text": text, "opacity": arguments.opacity, **geometry})
        page_count = len(pdf.pages)
        pdf.save(arguments.output, object_stream_mode=pikepdf.ObjectStreamMode.preserve, compress_streams=True)
    return {"page_count": page_count, "watermarked_page_count": len(pages), "placements": placements}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--pages", required=True)
    parser.add_argument("--text", required=True)
    parser.add_argument("--position", required=True, choices=["center", "top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"])
    parser.add_argument("--rotation", required=True, type=int, choices=[-45, 0, 45])
    parser.add_argument("--font-size", required=True, type=int, choices=[24, 36, 48, 60, 72])
    parser.add_argument("--minimum-font-size", required=True, type=int)
    parser.add_argument("--opacity", required=True, type=float, choices=[0.15, 0.25, 0.4, 0.6, 0.8])
    parser.add_argument("--margin", required=True, type=float)
    parser.add_argument("--max-text-length", required=True, type=int)
    arguments = parser.parse_args()
    Path(arguments.manifest).write_text(json.dumps(add_watermark(arguments)), encoding="utf-8")


if __name__ == "__main__":
    main()
