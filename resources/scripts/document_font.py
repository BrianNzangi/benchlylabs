"""TrueType text metrics and embedding for business document PDFs.

The renderer embeds the bundled DejaVu Sans faces as Type0/CIDFontType2 fonts
with Identity-H encoding. Characters are addressed by glyph id, widths come
from Pillow's font metrics, and a /ToUnicode CMap keeps the PDF text
selectable and searchable.

Only the OpenType tables the renderer needs are parsed, so no extra Python
dependency is required.
"""

from __future__ import annotations

import struct
from pathlib import Path

import pikepdf
from PIL import ImageFont

FONT_UNIT_SCALE = 1000.0


class TrueTypeError(ValueError):
    """Raised when a font cannot be parsed or does not cover the text."""


class TrueTypeFace:
    def __init__(self, path: str) -> None:
        self.path = path
        data = Path(path).read_bytes()
        self.data = data
        tables = self._tables(data)
        self.head = tables.get("head")
        self.hhea = tables.get("hhea")
        self.cmap_offset = tables.get("cmap")
        self.os2 = tables.get("OS/2")

        if self.head is None or self.hhea is None or self.cmap_offset is None:
            raise TrueTypeError("Unsupported font file")

        self.units_per_em = self._u16(self.head, 18)
        if self.units_per_em <= 0:
            raise TrueTypeError("Unsupported font file")

        self.ascender = self._i16(self.hhea, 4)
        self.descender = self._i16(self.hhea, 6)
        self.x_min = self._i16(self.head, 36)
        self.y_min = self._i16(self.head, 38)
        self.x_max = self._i16(self.head, 40)
        self.y_max = self._i16(self.head, 42)
        self.cap_height = self._i16(self.os2, 88) if self.os2 is not None and len(self.os2) >= 90 else self.ascender

        self._pillow = ImageFont.truetype(str(path), size=int(FONT_UNIT_SCALE))
        self._cmap = self._parse_cmap(self.cmap_offset)
        self._glyph_cache: dict[str, int | None] = {}

    # ------------------------------------------------------------------ tables

    @staticmethod
    def _tables(data: bytes) -> dict[str, bytes]:
        if len(data) < 12:
            raise TrueTypeError("Unsupported font file")

        count = struct.unpack_from(">H", data, 4)[0]
        tables: dict[str, bytes] = {}
        for index in range(count):
            base = 12 + index * 16
            if base + 16 > len(data):
                raise TrueTypeError("Unsupported font file")

            tag = data[base : base + 4].decode("latin-1")
            offset, length = struct.unpack_from(">II", data, base + 8)
            if offset + length > len(data):
                raise TrueTypeError("Unsupported font file")

            tables[tag] = data[offset : offset + length]

        return tables

    @staticmethod
    def _u16(data: bytes, offset: int = 0) -> int:
        return struct.unpack_from(">H", data, offset)[0]

    @staticmethod
    def _i16(data: bytes, offset: int = 0) -> int:
        return struct.unpack_from(">h", data, offset)[0]

    def _parse_cmap(self, cmap: bytes) -> dict:
        count = self._u16(cmap, 2)
        best: tuple[int, int, int, int] | None = None

        for index in range(count):
            base = 4 + index * 8
            platform, encoding, offset = struct.unpack_from(">HHI", cmap, base)
            if offset + 2 > len(cmap):
                continue

            fmt = self._u16(cmap, offset)
            if fmt not in (4, 12):
                continue

            rank = 0
            if (platform, encoding) in ((3, 10), (0, 4)):
                rank = 3
            elif (platform, encoding) in ((3, 1), (0, 3), (0, 0)):
                rank = 2 if fmt == 4 else 1

            if rank > 0 and (best is None or rank > best[0]):
                best = (rank, fmt, offset, platform)

        if best is None:
            raise TrueTypeError("Unsupported font file")

        _, fmt, offset, _ = best

        return self._parse_format4(cmap, offset) if fmt == 4 else self._parse_format12(cmap, offset)

    def _parse_format4(self, cmap: bytes, offset: int) -> dict:
        segment_count = self._u16(cmap, offset + 6) // 2
        ends = offset + 14
        starts = ends + segment_count * 2 + 2
        deltas = starts + segment_count * 2
        range_offsets = deltas + segment_count * 2

        segments = []
        for index in range(segment_count):
            end = self._u16(cmap, ends + index * 2)
            start = self._u16(cmap, starts + index * 2)
            delta = self._i16(cmap, deltas + index * 2)
            range_offset = self._u16(cmap, range_offsets + index * 2)
            segments.append((start, end, delta, range_offset, range_offsets + index * 2))

        return {"format": 4, "segments": segments, "cmap": cmap}

    def _parse_format12(self, cmap: bytes, offset: int) -> dict:
        group_count = struct.unpack_from(">I", cmap, offset + 12)[0]
        groups = []
        for index in range(group_count):
            base = offset + 16 + index * 12
            start, end, glyph = struct.unpack_from(">III", cmap, base)
            groups.append((start, end, glyph))

        return {"format": 12, "groups": groups}

    # ------------------------------------------------------------------- glyphs

    def glyph_id(self, character: str) -> int | None:
        if character in self._glyph_cache:
            return self._glyph_cache[character]

        code = ord(character)
        glyph: int | None = None

        if self._cmap["format"] == 12:
            groups = self._cmap["groups"]
            low, high = 0, len(groups) - 1
            while low <= high:
                middle = (low + high) // 2
                start, end, first_glyph = groups[middle]
                if code < start:
                    high = middle - 1
                elif code > end:
                    low = middle + 1
                else:
                    glyph = first_glyph + (code - start)
                    break
        else:
            cmap = self._cmap["cmap"]
            for start, end, delta, range_offset, range_position in self._cmap["segments"]:
                if code < start or code > end:
                    continue

                if range_offset == 0:
                    glyph = (code + delta) & 0xFFFF
                    break

                glyph_position = range_position + range_offset + (code - start) * 2
                if glyph_position + 2 > len(cmap):
                    break

                raw = self._u16(cmap, glyph_position)
                glyph = 0 if raw == 0 else (raw + delta) & 0xFFFF
                break

        if glyph == 0:
            glyph = None

        self._glyph_cache[character] = glyph

        return glyph

    def width(self, character: str) -> int:
        """Advance width in 1/1000 em units."""

        return int(round(self._pillow.getlength(character)))

    def text_width(self, text: str, size: float) -> float:
        return sum(self.width(character) for character in text) * size / FONT_UNIT_SCALE

    def metrics(self) -> dict[str, float]:
        return {
            "ascent": self.ascender * FONT_UNIT_SCALE / self.units_per_em,
            "descent": self.descender * FONT_UNIT_SCALE / self.units_per_em,
            "cap_height": self.cap_height * FONT_UNIT_SCALE / self.units_per_em,
            "bbox": [
                self.x_min * FONT_UNIT_SCALE / self.units_per_em,
                self.y_min * FONT_UNIT_SCALE / self.units_per_em,
                self.x_max * FONT_UNIT_SCALE / self.units_per_em,
                self.y_max * FONT_UNIT_SCALE / self.units_per_em,
            ],
        }


def encode_text(face: TrueTypeFace, text: str) -> tuple[str, list[tuple[int, str]]]:
    """Return a hex glyph string plus the glyph/character pairs it uses."""

    codes: list[str] = []
    used: dict[int, str] = {}

    for character in text:
        glyph = face.glyph_id(character)
        if glyph is None:
            raise TrueTypeError(f"Unsupported character U+{ord(character):04X}")

        codes.append(f"{glyph:04X}")
        used[glyph] = character

    return "".join(codes), sorted(used.items())


def _to_unicode_cmap(pairs: list[tuple[int, str]]) -> bytes:
    lines = [
        "/CIDInit /ProcSet findresource begin",
        "12 dict begin",
        "begincmap",
        "/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def",
        "/CMapName /Adobe-Identity-UCS def",
        "/CMapType 2 def",
        "1 begincodespacerange",
        "<0000> <FFFF>",
        "endcodespacerange",
    ]

    for start in range(0, len(pairs), 100):
        chunk = pairs[start : start + 100]
        lines.append(f"{len(chunk)} beginbfchar")
        for glyph, character in chunk:
            unicode_hex = "".join(f"{unit:04X}" for unit in _utf16_units(character))
            lines.append(f"<{glyph:04X}> <{unicode_hex}>")
        lines.append("endbfchar")

    lines.extend([
        "endcmap",
        "CMapName currentdict /CMap defineresource pop",
        "end",
        "end",
    ])

    return "\n".join(lines).encode("ascii")


def _utf16_units(character: str) -> list[int]:
    encoded = character.encode("utf-16-be")
    return [struct.unpack_from(">H", encoded, offset)[0] for offset in range(0, len(encoded), 2)]


def embed_face(pdf: pikepdf.Pdf, face: TrueTypeFace, base_name: str, used: dict[int, str]) -> pikepdf.Object:
    metrics = face.metrics()
    glyph_ids = sorted(used)

    widths = pikepdf.Array()
    for glyph in glyph_ids:
        widths.append(glyph)
        widths.append(pikepdf.Array([face.width(used[glyph])]))

    font_file = pikepdf.Stream(pdf, face.data)
    font_file["/Length1"] = len(face.data)
    font_file = pdf.make_indirect(font_file)

    descriptor = pdf.make_indirect(pikepdf.Dictionary(
        Type=pikepdf.Name("/FontDescriptor"),
        FontName=pikepdf.Name("/" + base_name),
        Flags=32,
        FontBBox=pikepdf.Array([round(value, 2) for value in metrics["bbox"]]),
        ItalicAngle=0,
        Ascent=round(metrics["ascent"], 2),
        Descent=round(metrics["descent"], 2),
        CapHeight=round(metrics["cap_height"], 2),
        StemV=80,
        FontFile2=font_file,
    ))

    descendant = pdf.make_indirect(pikepdf.Dictionary(
        Type=pikepdf.Name("/Font"),
        Subtype=pikepdf.Name("/CIDFontType2"),
        BaseFont=pikepdf.Name("/" + base_name),
        CIDSystemInfo=pikepdf.Dictionary(
            Registry=pikepdf.String("Adobe"),
            Ordering=pikepdf.String("Identity"),
            Supplement=0,
        ),
        FontDescriptor=descriptor,
        W=widths,
        CIDToGIDMap=pikepdf.Name("/Identity"),
        DW=1000,
    ))

    to_unicode = pdf.make_indirect(pikepdf.Stream(
        pdf,
        _to_unicode_cmap(sorted(used.items())),
    ))

    return pdf.make_indirect(pikepdf.Dictionary(
        Type=pikepdf.Name("/Font"),
        Subtype=pikepdf.Name("/Type0"),
        BaseFont=pikepdf.Name("/" + base_name),
        Encoding=pikepdf.Name("/Identity-H"),
        DescendantFonts=pikepdf.Array([descendant]),
        ToUnicode=to_unicode,
    ))


