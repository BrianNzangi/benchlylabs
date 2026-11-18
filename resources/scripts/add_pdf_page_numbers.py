import argparse
import json
from pathlib import Path

import pikepdf
from pdf_text_overlay import ensure_overlay_resources, pdf_literal, pdf_number, text_width, visible_geometry


def display_text(format_name: str, current: int, total: int) -> str:
    return {
        "number": f"{current}",
        "page-number": f"Page {current}",
        "number-of-total": f"{current} of {total}",
        "page-number-of-total": f"Page {current} of {total}",
    }[format_name]


def placement(page: pikepdf.Page, position: str, text: str, font_size: int, margin: float) -> dict:
    left, bottom, raw_width, raw_height, rotation, visible_width, visible_height = visible_geometry(page)
    width = text_width(text, font_size)
    if visible_width < width + 2 * margin or visible_height < font_size + 2 * margin:
        raise ValueError("Page numbers cannot be placed safely")

    horizontal, vertical = position.split("-")[1], position.split("-")[0]
    visible_x = {"left": margin, "center": (visible_width - width) / 2, "right": visible_width - margin - width}[horizontal]
    visible_y = margin if vertical == "bottom" else visible_height - margin - font_size

    if rotation == 0:
        matrix = (1, 0, 0, 1, left + visible_x, bottom + visible_y)
    elif rotation == 90:
        matrix = (0, 1, -1, 0, left + raw_width - visible_y, bottom + visible_x)
    elif rotation == 180:
        matrix = (-1, 0, 0, -1, left + raw_width - visible_x, bottom + raw_height - visible_y)
    else:
        matrix = (0, -1, 1, 0, left + visible_y, bottom + raw_height - visible_x)

    return {
        "matrix": matrix,
        "visible_x": round(visible_x, 3),
        "visible_y": round(visible_y, 3),
        "visible_width": round(visible_width, 3),
        "visible_height": round(visible_height, 3),
        "text_width": round(width, 3),
        "rotation": rotation,
    }


def add_numbers(arguments: argparse.Namespace) -> dict:
    pages = [int(value) for value in arguments.pages.split(",")]
    with pikepdf.Pdf.open(arguments.input) as pdf:
        if pdf.is_encrypted:
            raise ValueError("Encrypted PDFs are not supported")
        if not pages or pages != sorted(set(pages)) or pages[0] < 1 or pages[-1] > len(pdf.pages):
            raise ValueError("Invalid page selection")

        placements = []
        total = len(pages)
        for sequence, page_number in enumerate(pages):
            page = pdf.pages[page_number - 1]
            text = display_text(arguments.format, arguments.start + sequence, total)
            geometry = placement(page, arguments.position, text, arguments.font_size, arguments.margin)
            ensure_overlay_resources(pdf, page, "BLPageNumbers")
            matrix = " ".join(pdf_number(value) for value in geometry["matrix"])
            stream = f"q\nBT\n/BLPageNumbers {arguments.font_size} Tf\n0 g\n{matrix} Tm\n{pdf_literal(text)} Tj\nET\nQ\n".encode("ascii")
            page.contents_add(stream, prepend=False)
            placements.append({"page": page_number, "text": text, **geometry})

        page_count = len(pdf.pages)
        pdf.save(arguments.output, object_stream_mode=pikepdf.ObjectStreamMode.preserve, compress_streams=True)

    return {"page_count": page_count, "numbered_page_count": len(pages), "placements": placements}


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--pages", required=True)
    parser.add_argument("--start", required=True, type=int)
    parser.add_argument("--format", required=True, choices=["number", "page-number", "number-of-total", "page-number-of-total"])
    parser.add_argument("--position", required=True, choices=["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"])
    parser.add_argument("--font-size", required=True, type=int, choices=[8, 10, 12, 14, 16])
    parser.add_argument("--margin", required=True, type=float)
    arguments = parser.parse_args()
    result = add_numbers(arguments)
    Path(arguments.manifest).write_text(json.dumps(result), encoding="utf-8")


if __name__ == "__main__":
    main()
