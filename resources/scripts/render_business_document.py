"""Render an invoice, receipt or quotation into a native PDF.

The renderer is intentionally dumb about business rules: PHP has already
validated the document, calculated the authoritative totals and resolved every
label and amount into display strings. This script performs typography,
pagination and PDF construction only.

Usage:
    python render_business_document.py --document model.json --output out.pdf \
        --manifest manifest.json --font-regular DejaVuSans.ttf \
        --font-bold DejaVuSans-Bold.ttf --max-pages 20 \
        [--logo logo.jpg]

Exit codes:
    0  PDF written and manifest describes the result
    1  manifest contains {"error": {"code": ..., "message": ...}}
"""

from __future__ import annotations

import argparse
import json
import os
import re
import tempfile
from pathlib import Path

import pikepdf
from PIL import Image, ImageOps

from document_font import TrueTypeError, TrueTypeFace, embed_face, encode_text
from pdf_text_overlay import pdf_number

PAGE_SIZES = {
    "a4": (595.276, 841.89),
    "letter": (612.0, 792.0),
}

HEX_COLOR = re.compile(r"\A#[0-9a-fA-F]{6}\z")
LINE_ASCENT = 0.78
LINE_HEIGHT = 1.36
MAX_TEXT = 6000
MAX_ROWS = 200
MAX_PAGES = 40


class ModelError(ValueError):
    pass


def number(value: object, minimum: float, maximum: float, label: str) -> float:
    if not isinstance(value, (int, float)) or isinstance(value, bool):
        raise ModelError(f"Invalid {label}")

    result = float(value)
    if result != result or result in (float("inf"), float("-inf")) or result < minimum or result > maximum:
        raise ModelError(f"Invalid {label}")

    return result


def text(value: object, maximum: int = MAX_TEXT, allow_empty: bool = True) -> str:
    if not isinstance(value, str) or len(value) > maximum:
        raise ModelError("Invalid text")

    value = value.replace("\r\n", "\n").replace("\r", "\n")
    if not allow_empty and value.strip() == "":
        raise ModelError("Invalid text")

    return value


def color(value: object) -> str:
    if not isinstance(value, str) or HEX_COLOR.match(value) is None:
        raise ModelError("Invalid colour")

    return value.lower()


def color_operator(value: str, stroke: bool = False) -> str:
    red, green, blue = (int(value[index : index + 2], 16) / 255 for index in (1, 3, 5))
    operator = "RG" if stroke else "rg"

    return f"{pdf_number(red)} {pdf_number(green)} {pdf_number(blue)} {operator}"


class FontBook:
    def __init__(self, regular_path: str, bold_path: str) -> None:
        self.faces = {
            "regular": TrueTypeFace(regular_path),
            "bold": TrueTypeFace(bold_path),
        }

    def face(self, bold: bool) -> TrueTypeFace:
        return self.faces["bold" if bold else "regular"]

    def width(self, value: str, size: float, bold: bool = False) -> float:
        return self.face(bold).text_width(value, size)

    def wrap(self, value: str, size: float, maximum_width: float, bold: bool = False) -> list[str]:
        face = self.face(bold)
        lines: list[str] = []
        safe_width = max(1.0, maximum_width)

        for paragraph in value.split("\n"):
            if paragraph.strip() == "":
                lines.append("")
                continue

            current = ""
            for word in paragraph.split(" "):
                candidate = word if current == "" else current + " " + word
                if face.text_width(candidate, size) <= safe_width:
                    current = candidate
                    continue

                if current != "":
                    lines.append(current)

                while face.text_width(word, size) > safe_width and len(word) > 1:
                    cut = max(1, int(len(word) * safe_width / max(face.text_width(word, size), 1)))
                    while cut > 1 and face.text_width(word[:cut], size) > safe_width:
                        cut -= 1
                    lines.append(word[:cut])
                    word = word[cut:]

                current = word

            lines.append(current)

        return lines or [""]

    def truncate(self, value: str, size: float, maximum_width: float, bold: bool = False) -> str:
        if self.width(value, size, bold) <= maximum_width:
            return value

        ellipsis = "…"
        available = maximum_width - self.width(ellipsis, size, bold)
        if available <= 0:
            return ellipsis

        low, high = 0, len(value)
        while low < high:
            middle = (low + high + 1) // 2
            if self.width(value[:middle], size, bold) <= available:
                low = middle
            else:
                high = middle - 1

        return value[:low].rstrip() + ellipsis


class Renderer:
    def __init__(self, model: dict, fonts: FontBook, logo: dict | None) -> None:
        page = model.get("page")
        if not isinstance(page, dict):
            raise ModelError("Invalid page")

        size_id = page.get("size")
        if size_id not in PAGE_SIZES:
            raise ModelError("Invalid page size")

        configured_width, configured_height = PAGE_SIZES[size_id]
        self.page_width = number(page.get("width", configured_width), 200, 2000, "page width")
        self.page_height = number(page.get("height", configured_height), 200, 2000, "page height")
        if abs(self.page_width - configured_width) > 1 or abs(self.page_height - configured_height) > 1:
            raise ModelError("Invalid page size")

        template = model.get("template")
        if not isinstance(template, dict):
            raise ModelError("Invalid template")

        margins = template.get("margins")
        typography = template.get("typography")
        table = template.get("table")
        if not isinstance(margins, dict) or not isinstance(typography, dict) or not isinstance(table, dict):
            raise ModelError("Invalid template")

        self.margins = {
            key: number(margins.get(key), 0, 200, "margin") for key in ("top", "right", "bottom", "left")
        }
        self.type = {
            key: number(typography.get(key), 6, 60, "font size")
            for key in ("title", "heading", "body", "small")
        }
        self.row_padding = number(table.get("rowPadding"), 1, 20, "row padding")
        self.accent = color(template.get("accentColor"))
        self.text_color = color(template.get("textColor"))
        self.muted = color(template.get("mutedColor"))
        self.rule_color = color(template.get("ruleColor"))
        self.show_page_numbers = bool(template.get("showPageNumbers", True))
        self.template_id = str(template.get("id", ""))
        self.is_signature = self.template_id == "standard"

        if self.margins["left"] + self.margins["right"] > self.page_width - 150:
            raise ModelError("Invalid margins")

        self.fonts = fonts
        self.logo = logo
        self.content_left = self.margins["left"]
        self.content_right = self.page_width - self.margins["right"]
        self.content_width = self.content_right - self.content_left
        self.content_bottom = self.margins["bottom"] + 16

        self.title = text(model.get("title"), 40, allow_empty=False)
        self.document_number = model.get("documentNumber") if isinstance(model.get("documentNumber"), dict) else {}
        self.meta = self._rows(model.get("meta"))
        self.business = self._block(model.get("business"))
        self.customer = self._block(model.get("customer"))
        self.items = self._items(model.get("items"))
        self.totals = self._totals(model.get("totals"))
        self.sections = self._sections(model.get("sections"))
        self.acceptance = model.get("acceptance")
        self.business_name = self.business["name"]

        self.pages: list[dict] = []
        self.page: dict | None = None
        self.y = 0.0
        self.items_open = False

    # ------------------------------------------------------------- validation

    def _rows(self, value: object) -> list[dict]:
        if value is None:
            return []
        if not isinstance(value, list) or len(value) > 40:
            raise ModelError("Invalid rows")

        rows = []
        for row in value:
            if not isinstance(row, dict):
                raise ModelError("Invalid rows")
            rows.append({"label": text(row.get("label"), 80), "value": text(row.get("value"), 120)})

        return rows

    def _block(self, value: object) -> dict:
        if not isinstance(value, dict):
            raise ModelError("Invalid party")

        lines = value.get("lines")
        if not isinstance(lines, list) or len(lines) > 12:
            raise ModelError("Invalid party")

        label = value.get("label")
        if label is not None:
            label = text(label, 40)

        return {
            "label": label,
            "name": text(value.get("name"), 160),
            "lines": [text(line, 200) for line in lines],
        }

    def _items(self, value: object) -> dict:
        if not isinstance(value, dict):
            raise ModelError("Invalid items")

        rows = value.get("rows")
        if not isinstance(rows, list) or not (1 <= len(rows) <= MAX_ROWS):
            raise ModelError("Invalid items")

        prepared = []
        for row in rows:
            if not isinstance(row, dict):
                raise ModelError("Invalid item")

            prepared.append({
                "description": text(row.get("description"), 2000, allow_empty=False),
                "quantity": text(row.get("quantity"), 40),
                "unit": text(row["unit"], 40) if row.get("unit") is not None else None,
                "unitPrice": text(row.get("unitPrice"), 60),
                "discount": text(row["discount"], 60) if row.get("discount") is not None else None,
                "tax": text(row["tax"], 40) if row.get("tax") is not None else None,
                "total": text(row.get("total"), 60),
            })

        return {
            "showUnit": bool(value.get("showUnit")),
            "showDiscount": bool(value.get("showDiscount")),
            "showTax": bool(value.get("showTax")),
            "rows": prepared,
        }

    def _totals(self, value: object) -> dict:
        if not isinstance(value, dict):
            raise ModelError("Invalid totals")

        rows = value.get("rows")
        balance = value.get("balanceRows")
        if not isinstance(rows, list) or not isinstance(balance, list) or len(rows) > 30 or len(balance) > 10:
            raise ModelError("Invalid totals")

        return {
            "rows": self._total_rows(rows),
            "balanceRows": self._total_rows(balance),
        }

    def _total_rows(self, value: list) -> list[dict]:
        rows = []
        for row in value:
            if not isinstance(row, dict):
                raise ModelError("Invalid totals")
            rows.append({
                "label": text(row.get("label"), 80),
                "value": text(row.get("value"), 80),
                "emphasis": bool(row.get("emphasis")),
            })

        return rows

    def _sections(self, value: object) -> list[dict]:
        if value is None:
            return []
        if not isinstance(value, list) or len(value) > 20:
            raise ModelError("Invalid sections")

        sections = []
        for section in value:
            if not isinstance(section, dict):
                raise ModelError("Invalid sections")
            sections.append({
                "title": text(section.get("title"), 80, allow_empty=False),
                "body": text(section.get("body"), MAX_TEXT, allow_empty=False),
            })

        return sections

    # ------------------------------------------------------------------ pages

    def _new_page(self, kind: str) -> None:
        if len(self.pages) >= MAX_PAGES:
            raise ModelError("Too many pages")

        page = {"kind": kind, "ops": []}
        self.pages.append(page)
        self.page = page
        self.y = self.page_height - self.margins["top"]
        self._header(kind)
        if self.items_open:
            self._items_header()

    def _ensure(self, height: float) -> None:
        if self.y - height < self.content_bottom:
            self._new_page("continuation")

    # ------------------------------------------------------------------- ops

    def _op_text(self, value: str, x: float, baseline: float, size: float, bold: bool, fill: str) -> None:
        if value == "":
            return
        self.page["ops"].append(("text", value, x, baseline, size, bold, fill))

    def _aligned(self, value: str, size: float, bold: bool, fill: str, left: float, right: float, y_top: float, align: str) -> None:
        width = self.fonts.width(value, size, bold)
        if align == "right":
            x = right - width
        elif align == "center":
            x = left + (right - left - width) / 2
        else:
            x = left

        self._op_text(value, x, y_top - size * LINE_ASCENT, size, bold, fill)

    def _rule(self, y: float) -> None:
        self.page["ops"].append(("line", self.content_left, y, self.content_right, y, self.rule_color, 0.6))

    def _line_height(self, size: float) -> float:
        return size * LINE_HEIGHT

    # ---------------------------------------------------------------- header

    def _signature_header(self) -> None:
        top = self.page_height - self.margins["top"]
        left = self.content_left
        right = self.content_right
        width = self.content_width
        right_width = min(214.0, width * 0.36)
        right_left = right - right_width
        left_width = max(120.0, right_left - left - 30.0)
        small = self.type["small"]
        body = self.type["body"]
        ops_start = len(self.page["ops"])

        if self.logo is not None:
            logo_width = self.logo["width"]
            logo_height = self.logo["height"]
            self.page["ops"].append(("image", left, top - logo_height, logo_width, logo_height))
            recipient_top = top - logo_height - 58
        else:
            name_size = self.type["heading"] + 4
            self._op_text(
                self.fonts.truncate(self.business["name"], name_size, left_width, bold=True),
                left, top - name_size * LINE_ASCENT, name_size, True, self.accent,
            )
            recipient_top = top - name_size * LINE_HEIGHT - 32

        recipient_top = max(recipient_top, top - 148)
        label = (self.customer["label"] or "Customer").upper()
        self._op_text(label, left, recipient_top - small * LINE_ASCENT, small, True, self.text_color)
        cursor_left = recipient_top - small * LINE_HEIGHT - 4

        if self.customer["name"]:
            name_size = body + 2
            for line in self.fonts.wrap(self.customer["name"], name_size, left_width, bold=True):
                self._op_text(line, left, cursor_left - name_size * LINE_ASCENT, name_size, True, self.text_color)
                cursor_left -= name_size * LINE_HEIGHT

        for line in self.customer["lines"]:
            for wrapped in self.fonts.wrap(line, small, left_width):
                self._op_text(wrapped, left, cursor_left - small * LINE_ASCENT, small, False, self.muted)
                cursor_left -= small * LINE_HEIGHT

        right_cursor = top
        company_name = self.business["name"].strip()
        if company_name:
            for line in self.fonts.wrap(company_name.upper(), small, right_width, bold=True):
                self._aligned(line, small, True, self.text_color, right_left, right, right_cursor, "right")
                right_cursor -= small * LINE_HEIGHT

        for line in self.business["lines"]:
            for wrapped in self.fonts.wrap(line, small, right_width):
                self._aligned(wrapped, small, False, self.muted, right_left, right, right_cursor, "right")
                right_cursor -= small * LINE_HEIGHT

        right_cursor -= 25
        title_size = max(18.0, self.type["title"] - 2)
        self._aligned(self.title.capitalize(), title_size, True, self.text_color, right_left, right, right_cursor, "right")
        right_cursor -= title_size * LINE_HEIGHT + 4

        number_value = self.document_number.get("value")
        if isinstance(number_value, str) and number_value != "":
            self._aligned(self.title + " NO.", small, True, self.muted, right_left, right, right_cursor, "right")
            right_cursor -= small * LINE_HEIGHT
            self._aligned(number_value, body + 0.5, True, self.text_color, right_left, right, right_cursor, "right")
            right_cursor -= (body + 0.5) * LINE_HEIGHT + 6

        for row in self.meta:
            self._aligned(row["label"].upper(), small, True, self.muted, right_left, right, right_cursor, "right")
            right_cursor -= small * LINE_HEIGHT
            self._aligned(row["value"], body, False, self.text_color, right_left, right, right_cursor, "right")
            right_cursor -= body * LINE_HEIGHT + 4

        header_bottom = max(72.0, min(cursor_left, right_cursor) - 26)
        self.page["ops"].insert(ops_start, ("rect", 0.0, header_bottom, self.page_width, self.page_height - header_bottom, "#f5f5f7"))
        self.page["ops"].append(("line", 0.0, header_bottom, self.page_width, header_bottom, self.rule_color, 0.6))
        self.y = header_bottom - 26

    def _header(self, kind: str) -> None:
        if self.is_signature and kind == "first":
            self._signature_header()
            return

        top = self.page_height - self.margins["top"]
        right_width = min(220.0, self.content_width * 0.44)
        right_left = self.content_right - right_width
        left_right = right_left - 20
        text_left = self.content_left
        text_top = top
        left_height = 0.0

        if kind == "first" and self.logo is not None:
            logo_width = self.logo["width"]
            logo_height = self.logo["height"]
            self.page["ops"].append(("image", self.content_left, top - logo_height, logo_width, logo_height))
            text_top = top - logo_height - 8
            left_height = logo_height + 8

        available_left = max(120.0, left_right - text_left)

        if kind == "first":
            name_size = self.type["heading"] + 2
            cursor = text_top

            for line in self.fonts.wrap(self.business["name"], name_size, available_left, bold=True):
                self._op_text(line, text_left, cursor - name_size * LINE_ASCENT, name_size, True, self.accent)
                cursor -= name_size * LINE_HEIGHT

            for line in self.business["lines"]:
                for wrapped in self.fonts.wrap(line, self.type["small"], available_left):
                    self._op_text(wrapped, text_left, cursor - self.type["small"] * LINE_ASCENT, self.type["small"], False, self.muted)
                    cursor -= self.type["small"] * LINE_HEIGHT

            left_height = max(left_height, top - cursor)

            title_size = self.type["title"]
            self._aligned(
                self.fonts.truncate(self.title, title_size, right_width, bold=True),
                title_size, True, self.accent, right_left, self.content_right, top, "right",
            )
            right_cursor = top - title_size * LINE_HEIGHT

            number_value = self.document_number.get("value")
            if isinstance(number_value, str) and number_value != "":
                number_size = self.type["body"] + 1
                self._aligned(
                    self.fonts.truncate(number_value, number_size, right_width, bold=True),
                    number_size, True, self.text_color, right_left, self.content_right, right_cursor, "right",
                )
                right_cursor -= number_size * LINE_HEIGHT

            for row in self.meta:
                combined = row["label"] + ": " + row["value"]
                size = self.type["small"]
                self._aligned(
                    self.fonts.truncate(combined, size, right_width),
                    size, False, self.muted, right_left, self.content_right, right_cursor, "right",
                )
                right_cursor -= size * LINE_HEIGHT

            block_height = max(left_height, top - right_cursor)
        else:
            size = self.type["small"]
            self._op_text(self.business["name"], self.content_left, top - size * LINE_ASCENT, size, True, self.accent)
            continuation = f"{self.title} · {self.document_number.get('value', '')}".strip(" ·")
            self._aligned(
                self.fonts.truncate(continuation, size, right_width),
                size, False, self.muted, right_left, self.content_right, top, "right",
            )
            block_height = size * LINE_HEIGHT

        rule_y = top - block_height - 8
        self._rule(rule_y)
        self.y = rule_y - 18

    # ---------------------------------------------------------------- parties

    def _parties(self) -> None:
        customer = self.customer
        label = customer["label"] or "Customer"
        name_size = self.type["body"] + 1
        small = self.type["small"]
        lines = [customer["name"], *customer["lines"]] if customer["name"] != "" else customer["lines"]

        height = small * LINE_HEIGHT + name_size * LINE_HEIGHT + len(lines) * small * LINE_HEIGHT + 10
        self._ensure(height)

        self._op_text(label.upper(), self.content_left, self.y - small * LINE_ASCENT, small, True, self.muted)
        self.y -= small * LINE_HEIGHT

        for index, line in enumerate(lines):
            bold = index == 0 and customer["name"] != ""
            size = name_size if bold else small
            fill = self.text_color if bold else self.muted
            self._op_text(line, self.content_left, self.y - size * LINE_ASCENT, size, bold, fill)
            self.y -= size * LINE_HEIGHT

        self.y -= 12

    # ------------------------------------------------------------------ items

    def _columns(self) -> list[dict]:
        available = self.content_width
        if self.is_signature:
            keys = [("quantity", 0.12, "Qty"), ("unitPrice", 0.17, "Rate"), ("total", 0.17, "Amount")]
        else:
            keys = [("quantity", 0.09, "Qty"), ("unitPrice", 0.17, "Unit price")]
            if self.items["showDiscount"]:
                keys.append(("discount", 0.13, "Discount"))
            if self.items["showTax"]:
                keys.append(("tax", 0.09, "Tax"))
            keys.append(("total", 0.17, "Amount"))

        numeric_width = sum(ratio for _, ratio, _ in keys) * available
        description_width = max(110.0, available - numeric_width)

        columns = [{"key": "description", "width": description_width, "x": self.content_left, "label": "Description"}]
        cursor = self.content_left + description_width
        for key, ratio, label in keys:
            width = max(38.0, ratio * available)
            columns.append({"key": key, "width": width, "x": cursor, "label": label})
            cursor += width

        return columns

    def _items_header(self) -> None:
        columns = self._columns()
        size = self.type["small"]

        if self.is_signature:
            self.y -= 2
            for column in columns:
                align = "left" if column["key"] == "description" else "right"
                self._aligned(column["label"].upper(), size, True, self.muted, column["x"], column["x"] + column["width"], self.y, align)

            self.y -= size * LINE_HEIGHT + 8
            self._rule(self.y)
            self.y -= 6
            return

        self._rule(self.y)
        self.y -= 4

        for column in columns:
            align = "left" if column["key"] == "description" else "right"
            self._aligned(column["label"].upper(), size, True, self.muted, column["x"], column["x"] + column["width"], self.y, align)

        self.y -= size * LINE_HEIGHT + 3
        self._rule(self.y)
        self.y -= 2

    def _items_table(self) -> None:
        self.items_open = True
        self._items_header()

        size = self.type["body"]
        line_height = self._line_height(size)
        columns = self._columns()
        description_column = columns[0]

        for row in self.items["rows"]:
            self._item_row(row, description_column, columns, size, line_height)

        self.y -= 10
        self.items_open = False

    def _item_row(self, row: dict, description_column: dict, columns: list[dict], size: float, line_height: float) -> None:
        padding = self.row_padding
        remaining = self.fonts.wrap(row["description"], size, description_column["width"] - 4)
        quantity_lines = [row["quantity"]]
        if row["unit"]:
            quantity_lines.append(row["unit"])

        first_chunk = True
        while remaining:
            minimum_lines = 2 if (first_chunk and row["unit"] and self.items["showUnit"]) else 1
            available = self.y - self.content_bottom - padding * 2
            maximum_lines = int(available // max(line_height, 1))
            if maximum_lines < minimum_lines:
                self._new_page("continuation")
                continue

            take = min(len(remaining), maximum_lines)
            chunk = remaining[:take]
            remaining = remaining[take:]
            row_height = max(len(chunk), minimum_lines) * line_height + padding * 2

            if not first_chunk:
                self._rule(self.y)

            baseline = self.y - padding - size * LINE_ASCENT
            for line in chunk:
                self._op_text(line, description_column["x"], baseline, size, False, self.text_color)
                baseline -= line_height

            if first_chunk:
                for column in columns[1:]:
                    value = row["quantity"] if column["key"] == "quantity" else row[column["key"]] or ""
                    self._aligned(value, size, False, self.text_color, column["x"], column["x"] + column["width"], self.y - padding, "right")

                if row["unit"] and self.items["showUnit"]:
                    unit_size = self.type["small"]
                    quantity_column = columns[1]
                    self._aligned(row["unit"], unit_size, False, self.muted, quantity_column["x"], quantity_column["x"] + quantity_column["width"], self.y - padding - line_height, "right")

            self.y -= row_height
            self._rule(self.y)
            first_chunk = False

            if remaining:
                self._new_page("continuation")

    # ----------------------------------------------------------------- totals

    def _totals_block(self) -> None:
        rows = self.totals["rows"]
        balance = self.totals["balanceRows"]
        width = min(232.0 if self.is_signature else 260.0, self.content_width)
        left = self.content_right - width

        if self.is_signature:
            height = len(rows) * (self._line_height(self.type["body"]) + 2) + len(balance) * self._line_height(self.type["body"]) + 24
            self._ensure(height)
            for row in rows:
                if row["emphasis"]:
                    self._rule(self.y + 4)
                    self.y -= 6
                    size = self.type["body"] + 4
                    fill = self.accent
                    label = row["label"].upper()
                    bold = True
                else:
                    size = max(7.5, self.type["body"] - 0.5)
                    fill = self.muted
                    label = row["label"]
                    bold = False

                self._aligned(label, size, bold, fill, left, left + width - 90, self.y, "left")
                self._aligned(row["value"], size, bold, fill, left, left + width, self.y, "right")
                self.y -= max(size * LINE_HEIGHT, self.type["body"] * LINE_HEIGHT) + 2

            if balance:
                self.y -= 8
                for row in balance:
                    bold = row["emphasis"]
                    fill = self.accent if bold else self.muted
                    size = self.type["body"] + (1 if bold else 0)
                    self._aligned(row["label"], size, bold, fill, left, left + width - 90, self.y, "left")
                    self._aligned(row["value"], size, bold, fill, left, left + width, self.y, "right")
                    self.y -= self._line_height(self.type["body"])

            self.y -= 14
            return

        height = len(rows) * self._line_height(self.type["body"]) + 10
        if balance:
            height += len(balance) * self._line_height(self.type["body"]) + 8

        self._ensure(height)

        for row in rows:
            size = self.type["body"] + (1 if row["emphasis"] else 0)
            if row["emphasis"]:
                self._rule(self.y + 3)
                self.y -= 3

            bold = row["emphasis"]
            fill = self.text_color
            self._aligned(row["label"], size, bold, fill, left, left + width - 90, self.y, "left")
            self._aligned(row["value"], size, bold, fill, left, left + width, self.y, "right")
            self.y -= self._line_height(self.type["body"])

        if balance:
            self.y -= 8
            for row in balance:
                bold = row["emphasis"]
                fill = self.text_color if bold else self.muted
                size = self.type["body"] + (1 if bold else 0)
                self._aligned(row["label"], size, bold, fill, left, left + width - 90, self.y, "left")
                self._aligned(row["value"], size, bold, fill, left, left + width, self.y, "right")
                self.y -= self._line_height(self.type["body"])

        self.y -= 12

    # --------------------------------------------------------------- sections

    def _sections_block(self) -> None:
        for section in self.sections:
            title_size = self.type["small"] + 0.5
            self._ensure(title_size * LINE_HEIGHT + self.type["body"] * LINE_HEIGHT + 14)

            self._op_text(section["title"], self.content_left, self.y - title_size * LINE_ASCENT, title_size, True, self.accent)
            self.y -= title_size * LINE_HEIGHT

            for line in self.fonts.wrap(section["body"], self.type["body"], self.content_width):
                self._ensure(self._line_height(self.type["body"]))
                self._op_text(line, self.content_left, self.y - self.type["body"] * LINE_ASCENT, self.type["body"], False, self.text_color)
                self.y -= self._line_height(self.type["body"])

            self.y -= 10

    def _acceptance_block(self) -> None:
        if not isinstance(self.acceptance, dict):
            return

        statement = text(self.acceptance.get("statement"), 1000, allow_empty=False)
        signature = text(self.acceptance.get("signatureLabel"), 80, allow_empty=False)
        show_date = bool(self.acceptance.get("showDate", True))
        title_size = self.type["small"] + 0.5
        lines = self.fonts.wrap(statement, self.type["body"], self.content_width)

        height = title_size * LINE_HEIGHT + len(lines) * self._line_height(self.type["body"]) + 60
        self._ensure(height)

        self._op_text("Acceptance", self.content_left, self.y - title_size * LINE_ASCENT, title_size, True, self.accent)
        self.y -= title_size * LINE_HEIGHT

        for line in lines:
            self._op_text(line, self.content_left, self.y - self.type["body"] * LINE_ASCENT, self.type["body"], False, self.text_color)
            self.y -= self._line_height(self.type["body"])

        self.y -= 30
        signature_width = (self.content_width - 24) / (2 if show_date else 1)
        baseline = self.y
        self.page["ops"].append(("line", self.content_left, baseline, self.content_left + signature_width, baseline, self.muted, 0.6))
        if show_date:
            date_left = self.content_left + signature_width + 24
            self.page["ops"].append(("line", date_left, baseline, date_left + signature_width, baseline, self.muted, 0.6))

        label_size = self.type["small"]
        self._op_text(signature, self.content_left, baseline - label_size * LINE_ASCENT - 4, label_size, False, self.muted)
        if show_date:
            self._op_text("Date", date_left, baseline - label_size * LINE_ASCENT - 4, label_size, False, self.muted)

        self.y = baseline - label_size * LINE_HEIGHT - 10

    # ------------------------------------------------------------------ build

    def render(self) -> None:
        self._new_page("first")
        if not self.is_signature:
            self._parties()
        self._items_table()
        self._totals_block()
        self._sections_block()
        self._acceptance_block()

    def add_footer(self, page: dict, index: int) -> None:
        baseline = self.margins["bottom"] / 2
        size = self.type["small"] - 0.5
        self.page = page
        self._op_text(self.business_name, self.content_left, baseline, size, False, self.muted)
        if self.show_page_numbers:
            value = f"Page {index} of {len(self.pages)}"
            self._aligned(value, size, False, self.muted, self.content_left, self.content_right, baseline + size * LINE_ASCENT, "right")


def normalize_logo(path: str, maximum_pixels: int) -> tuple[str, int, int]:
    with Image.open(path) as image:
        image = ImageOps.exif_transpose(image)
        if image.mode not in ("RGB", "RGBA", "L", "LA", "P"):
            raise ModelError("Unsupported logo")

        width, height = image.size
        if width < 1 or height < 1 or width * height > maximum_pixels:
            raise ModelError("Unsupported logo")

        if image.mode in ("RGBA", "LA", "P"):
            image = image.convert("RGBA")
            background = Image.new("RGB", image.size, (255, 255, 255))
            background.paste(image, mask=image.split()[-1])
            image = background
        else:
            image = image.convert("RGB")

        descriptor, temporary_path = tempfile.mkstemp(suffix=".jpg")
        os.close(descriptor)
        image.save(temporary_path, "JPEG", quality=92, optimize=True)

    return temporary_path, width, height


def embed_jpeg(pdf: pikepdf.Pdf, path: str) -> pikepdf.Object:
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


def build(arguments: argparse.Namespace) -> dict:
    document = json.loads(Path(arguments.document).read_text(encoding="utf-8"))
    if not isinstance(document, dict):
        raise ModelError("Invalid document")

    fonts = FontBook(arguments.font_regular, arguments.font_bold)

    logo_path = arguments.logo
    logo = None
    temporary_logo = None
    if isinstance(logo_path, str) and logo_path != "":
        temporary_logo, logo_width, logo_height = normalize_logo(logo_path, arguments.max_logo_pixels)
        maximum_width = arguments.logo_max_width
        maximum_height = arguments.logo_max_height
        scale = min(maximum_width / logo_width, maximum_height / logo_height, 1.0)
        logo = {"width": logo_width * scale, "height": logo_height * scale}

    try:
        renderer = Renderer(document, fonts, logo)
        renderer.render()

        if len(renderer.pages) > arguments.max_pages:
            raise ModelError("Too many pages")

        for index, page in enumerate(renderer.pages, start=1):
            renderer.add_footer(page, index)

        used = {"regular": {}, "bold": {}}
        encoded_pages: list[list[tuple]] = []

        for page in renderer.pages:
            encoded = []
            for op in page["ops"]:
                if op[0] == "text":
                    _, value, x, baseline, size, bold, fill = op
                    hex_text, pairs = encode_text(fonts.face(bold), value)
                    for glyph, character in pairs:
                        used["bold" if bold else "regular"][glyph] = character
                    encoded.append(("text", hex_text, x, baseline, size, bold, fill))
                else:
                    encoded.append(op)
            encoded_pages.append(encoded)

        pdf = pikepdf.new()
        resources = pikepdf.Dictionary()

        regular_name = re.sub(r"[^A-Za-z0-9]", "", Path(arguments.font_regular).stem) or "DocumentFont"
        bold_name = re.sub(r"[^A-Za-z0-9]", "", Path(arguments.font_bold).stem) or f"{regular_name}Bold"
        font_objects = pikepdf.Dictionary()
        if used["regular"]:
            font_objects[pikepdf.Name("/F1")] = embed_face(pdf, fonts.faces["regular"], regular_name, used["regular"])
        if used["bold"]:
            font_objects[pikepdf.Name("/F2")] = embed_face(pdf, fonts.faces["bold"], bold_name, used["bold"])

        resources["/Font"] = pdf.make_indirect(font_objects)

        if logo is not None and temporary_logo is not None:
            resources["/XObject"] = pdf.make_indirect(pikepdf.Dictionary(Im1=embed_jpeg(pdf, temporary_logo)))

        resources = pdf.make_indirect(resources)

        for index, page in enumerate(encoded_pages, start=1):
            commands: list[bytes] = []

            for op in page:
                if op[0] == "text":
                    _, hex_text, x, baseline, size, bold, fill = op
                    resource = "F2" if bold else "F1"
                    commands.append(
                        f"q {color_operator(fill)} BT /{resource} {pdf_number(size)} Tf "
                        f"{pdf_number(x)} {pdf_number(baseline)} Td <{hex_text}> Tj ET Q\n".encode("ascii")
                    )
                elif op[0] == "line":
                    _, x1, y1, x2, y2, stroke, width = op
                    commands.append(
                        f"q {color_operator(stroke, stroke=True)} {pdf_number(width)} w "
                        f"{pdf_number(x1)} {pdf_number(y1)} m {pdf_number(x2)} {pdf_number(y2)} l S Q\n".encode("ascii")
                    )
                elif op[0] == "rect":
                    _, x, y, width, height, fill = op
                    commands.append(
                        f"q {color_operator(fill)} {pdf_number(x)} {pdf_number(y)} {pdf_number(width)} {pdf_number(height)} re f Q\n".encode("ascii")
                    )
                elif op[0] == "image":
                    _, x, y, width, height = op
                    commands.append(
                        f"q {pdf_number(width)} 0 0 {pdf_number(height)} {pdf_number(x)} {pdf_number(y)} cm /Im1 Do Q\n".encode("ascii")
                    )

            page_object = pdf.add_blank_page(page_size=(renderer.page_width, renderer.page_height))
            page_object.obj["/Resources"] = resources
            page_object.contents_add(pikepdf.Stream(pdf, b"".join(commands)), prepend=False)

        pdf.save(arguments.output, compress_streams=True)

        return {
            "page_count": len(renderer.pages),
            "item_count": len(renderer.items["rows"]),
            "section_count": len(renderer.sections),
            "has_logo": logo is not None,
            "paper_size": document["page"]["size"],
            "title": renderer.title,
        }
    finally:
        if temporary_logo is not None:
            Path(temporary_logo).unlink(missing_ok=True)


def write_manifest(path: str, payload: dict) -> None:
    Path(path).write_text(json.dumps(payload), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--document", required=True)
    parser.add_argument("--output", required=True)
    parser.add_argument("--manifest", required=True)
    parser.add_argument("--font-regular", required=True)
    parser.add_argument("--font-bold", required=True)
    parser.add_argument("--max-pages", type=int, default=20)
    parser.add_argument("--max-logo-pixels", type=int, default=16_000_000)
    parser.add_argument("--logo-max-width", type=float, default=150)
    parser.add_argument("--logo-max-height", type=float, default=54)
    parser.add_argument("--logo", default="")
    arguments = parser.parse_args()

    try:
        result = build(arguments)
    except TrueTypeError:
        write_manifest(arguments.manifest, {"error": {
            "code": "unsupported_character",
            "message": "Some characters in this document are not supported by the PDF font.",
        }})
        raise SystemExit(1)
    except ModelError as exception:
        code = "too_many_pages" if str(exception) == "Too many pages" else "invalid_model"
        message = (
            "This document is too long to export. Shorten the notes or terms and try again."
            if code == "too_many_pages"
            else "This document could not be rendered. Check the values and try again."
        )
        write_manifest(arguments.manifest, {"error": {"code": code, "message": message}})
        raise SystemExit(1)
    except Exception:
        write_manifest(arguments.manifest, {"error": {
            "code": "render_failed",
            "message": "We couldn't create this document. Please try again.",
        }})
        raise SystemExit(1)

    write_manifest(arguments.manifest, result)


if __name__ == "__main__":
    main()
