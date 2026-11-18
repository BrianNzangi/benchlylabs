from __future__ import annotations

import argparse
import json
import re
import tempfile
from collections import Counter
from pathlib import Path

import pdfplumber
import pikepdf
from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor
from pikepdf import PdfImage


def arguments() -> argparse.Namespace:
    parser = argparse.ArgumentParser()
    parser.add_argument("--input", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--document-type", choices=("native", "image_only", "mixed"), required=True)
    parser.add_argument("--max-pages", type=int, required=True)
    parser.add_argument("--max-images", type=int, required=True)
    return parser.parse_args()


def configure_section(section, width: float, height: float) -> None:
    if width > height:
        section.orientation = WD_ORIENT.LANDSCAPE
    section.page_width = Pt(width)
    section.page_height = Pt(height)
    section.top_margin = Inches(0.55)
    section.bottom_margin = Inches(0.55)
    section.left_margin = Inches(0.6)
    section.right_margin = Inches(0.6)


def shade_cell(cell, fill: str) -> None:
    properties = cell._tc.get_or_add_tcPr()
    shading = OxmlElement("w:shd")
    shading.set(qn("w:fill"), fill)
    properties.append(shading)


def line_style(chars: list[dict], median_size: float, text: str) -> tuple[str | None, float]:
    sizes = [float(char.get("size", 10)) for char in chars if char.get("text", "").strip()]
    average = sum(sizes) / len(sizes) if sizes else median_size
    if len(text) <= 100 and average >= median_size * 1.45:
        return "Heading 1", min(22, average)
    if len(text) <= 120 and average >= median_size * 1.22:
        return "Heading 2", min(17, average)
    if re.match(r"^\s*[•●▪◦*-]\s+", text):
        return "List Bullet", average
    if re.match(r"^\s*\d+[.)]\s+", text):
        return "List Number", average
    return None, average


def add_formatted_line(document: Document, line: dict, median_size: float, page_width: float) -> int:
    text = re.sub(r"(?:\(cid:127\))+", "• ", str(line.get("text", "")).strip())
    if not text:
        return 0
    chars = list(line.get("chars") or [])
    style, _ = line_style(chars, median_size, text)
    paragraph = document.add_paragraph(style=style)
    x0 = float(line.get("x0", 0))
    x1 = float(line.get("x1", page_width))
    center = (x0 + x1) / 2
    if abs(center - page_width / 2) < page_width * 0.08 and len(text) < 120:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    elif x0 > page_width * 0.55:
        paragraph.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    paragraph.paragraph_format.space_after = Pt(3)

    if style in {"List Bullet", "List Number"}:
        clean_text = re.sub(r"^\s*(?:[•●▪◦*-]|\d+[.)])\s*", "", text)
        run = paragraph.add_run(clean_text)
        run.font.name = "Arial"
        run.font.size = Pt(max(8, min(24, median_size)))
        return len(re.sub(r"\s+", "", clean_text))

    if not chars:
        paragraph.add_run(text)
        return len(re.sub(r"\s+", "", text))

    grouped: list[list[dict]] = []
    for char in chars:
        key = (str(char.get("fontname", "")), round(float(char.get("size", median_size)), 1))
        if not grouped or grouped[-1][0]["_key"] != key:
            copied = dict(char)
            copied["_key"] = key
            grouped.append([copied])
        else:
            copied = dict(char)
            copied["_key"] = key
            grouped[-1].append(copied)

    previous_x1: float | None = None
    for group in grouped:
        pieces: list[str] = []
        for char in group:
            x0 = float(char.get("x0", 0))
            size = float(char.get("size", median_size))
            if previous_x1 is not None and x0 - previous_x1 > max(1.25, size * 0.12):
                pieces.append(" ")
            pieces.append(str(char.get("text", "")))
            previous_x1 = float(char.get("x1", x0))
        run_text = "".join(pieces)
        run = paragraph.add_run(run_text)
        font_name = str(group[0].get("fontname", ""))
        lowered = font_name.lower()
        run.bold = "bold" in lowered or "black" in lowered or "demi" in lowered
        run.italic = "italic" in lowered or "oblique" in lowered
        run.font.name = "Arial"
        run.font.size = Pt(max(8, min(24, float(group[0].get("size", median_size)))))
    return len(re.sub(r"\s+", "", text))


def add_table(document: Document, data: list[list[str | None]]) -> int:
    rows = [row for row in data if row and any((cell or "").strip() for cell in row)]
    if not rows:
        return 0
    columns = max(len(row) for row in rows)
    table = document.add_table(rows=len(rows), cols=columns)
    table.style = "Table Grid"
    for row_index, values in enumerate(rows):
        for column_index in range(columns):
            value = (values[column_index] if column_index < len(values) else "") or ""
            cell = table.cell(row_index, column_index)
            cell.text = value.strip()
            if row_index == 0:
                shade_cell(cell, "D9EAF7")
                for run in cell.paragraphs[0].runs:
                    run.bold = True
    document.add_paragraph()
    return sum(len(re.sub(r"\s+", "", (cell or ""))) for row in rows for cell in row)


def inside_table(line: dict, boxes: list[tuple[float, float, float, float]]) -> bool:
    x = (float(line.get("x0", 0)) + float(line.get("x1", 0))) / 2
    y = (float(line.get("top", 0)) + float(line.get("bottom", 0))) / 2
    return any(x0 <= x <= x1 and top <= y <= bottom for x0, top, x1, bottom in boxes)


def extract_images(pdf: pikepdf.Pdf, page_index: int, directory: Path, limit: int) -> list[Path]:
    if limit <= 0:
        return []
    resources = pdf.pages[page_index].obj.get("/Resources", {})
    objects = resources.get("/XObject", {})
    extracted: list[Path] = []
    for name, candidate in objects.items():
        if len(extracted) >= limit or candidate.get("/Subtype") != "/Image":
            continue
        width = int(candidate.get("/Width", 0))
        height = int(candidate.get("/Height", 0))
        if width < 80 or height < 80:
            continue
        prefix = directory / f"page-{page_index + 1}-{len(extracted) + 1}"
        try:
            extracted_path = Path(PdfImage(candidate).extract_to(fileprefix=str(prefix)))
        except Exception:
            continue
        if extracted_path.exists():
            extracted.append(extracted_path)
    return extracted


def main() -> None:
    args = arguments()
    source = Path(args.input).resolve(strict=True)
    output = Path(args.output).resolve()
    manifest = Path(args.manifest).resolve()
    output.parent.mkdir(parents=True, exist_ok=True)

    document = Document()
    document.core_properties.title = "Converted document"
    document.core_properties.author = "Benchly Labs"
    document.core_properties.last_modified_by = "Benchly Labs"
    normal = document.styles["Normal"]
    normal.font.name = "Arial"
    normal.font.size = Pt(10.5)
    for style_name in ("Title", "Heading 1", "Heading 2"):
        style = document.styles[style_name]
        style.font.name = "Arial"
        style.font.color.rgb = RGBColor(0, 0, 0)

    paragraph_count = table_count = image_count = character_count = 0
    with pdfplumber.open(source) as layout_pdf, pikepdf.open(source) as object_pdf, tempfile.TemporaryDirectory(prefix="benchly-word-") as temp:
        if len(layout_pdf.pages) > args.max_pages:
            raise ValueError("page limit exceeded")
        for page_index, page in enumerate(layout_pdf.pages):
            section = document.sections[0] if page_index == 0 else document.add_section(WD_SECTION.NEW_PAGE)
            configure_section(section, float(page.width), float(page.height))
            chars = page.chars
            sizes = [round(float(char.get("size", 10)), 1) for char in chars if char.get("text", "").strip()]
            median_size = Counter(sizes).most_common(1)[0][0] if sizes else 10.5

            found_tables = page.find_tables()
            table_boxes = [tuple(table.bbox) for table in found_tables]
            lines = page.extract_text_lines(layout=False, strip=True, return_chars=True) or []
            content: list[tuple[float, str, object]] = []
            for table in found_tables:
                content.append((float(table.bbox[1]), "table", table.extract()))
            for line in lines:
                if not inside_table(line, table_boxes):
                    content.append((float(line.get("top", 0)), "line", line))
            content.sort(key=lambda item: (item[0], 0 if item[1] == "table" else 1))

            for _, kind, value in content:
                if kind == "table":
                    character_count += add_table(document, value)
                    table_count += 1
                else:
                    character_count += add_formatted_line(document, value, median_size, float(page.width))
                    paragraph_count += 1

            if args.document_type == "native":
                images = extract_images(object_pdf, page_index, Path(temp), args.max_images - image_count)
                for image in images:
                    try:
                        document.add_picture(str(image), width=Inches(min(6.5, max(1.0, page.width / 110))))
                        image_count += 1
                    except Exception:
                        continue

    if character_count < 10:
        raise ValueError("insufficient editable text")
    document.save(output)
    manifest.write_text(json.dumps({
        "paragraph_count": paragraph_count,
        "table_count": table_count,
        "image_count": image_count,
        "character_count": character_count,
    }), encoding="utf-8")


if __name__ == "__main__":
    main()
