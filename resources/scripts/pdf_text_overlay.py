import math

import pikepdf


HELVETICA_WIDTHS = {
    " ": 278, "!": 278, '"': 355, "#": 556, "$": 556, "%": 889, "&": 667, "'": 191,
    "(": 333, ")": 333, "*": 389, "+": 584, ",": 278, "-": 333, ".": 278, "/": 278,
    **{str(number): 556 for number in range(10)},
    ":": 278, ";": 278, "<": 584, "=": 584, ">": 584, "?": 556, "@": 1015,
    "A": 667, "B": 667, "C": 722, "D": 722, "E": 667, "F": 611, "G": 778, "H": 722,
    "I": 278, "J": 500, "K": 667, "L": 556, "M": 833, "N": 722, "O": 778, "P": 667,
    "Q": 778, "R": 722, "S": 667, "T": 611, "U": 722, "V": 667, "W": 944, "X": 667,
    "Y": 667, "Z": 611, "[": 278, "\\": 278, "]": 278, "^": 469, "_": 556, "`": 333,
    "a": 556, "b": 556, "c": 500, "d": 556, "e": 556, "f": 278, "g": 556, "h": 556,
    "i": 222, "j": 222, "k": 500, "l": 222, "m": 833, "n": 556, "o": 556, "p": 556,
    "q": 556, "r": 333, "s": 500, "t": 278, "u": 556, "v": 500, "w": 722, "x": 500,
    "y": 500, "z": 500, "{": 334, "|": 260, "}": 334, "~": 584,
}


def text_width(text: str, font_size: int) -> float:
    try:
        return sum(HELVETICA_WIDTHS[character] for character in text) * font_size / 1000
    except KeyError as exception:
        raise ValueError("Only printable ASCII watermark text is supported") from exception


def visible_geometry(page: pikepdf.Page) -> tuple[float, float, float, float, int, float, float]:
    left, bottom, right, top = [float(value) for value in page.cropbox]
    raw_width = right - left
    raw_height = top - bottom
    rotation = int(page.obj.get("/Rotate", 0)) % 360
    if rotation not in (0, 90, 180, 270) or raw_width <= 0 or raw_height <= 0:
        raise ValueError("Unsupported page geometry")
    visible_width, visible_height = (raw_height, raw_width) if rotation in (90, 270) else (raw_width, raw_height)
    return left, bottom, raw_width, raw_height, rotation, visible_width, visible_height


def compose(left_matrix: tuple[float, ...], right_matrix: tuple[float, ...]) -> tuple[float, ...]:
    a, b, c, d, e, f = left_matrix
    g, h, i, j, k, l = right_matrix
    return (a * g + c * h, b * g + d * h, a * i + c * j, b * i + d * j, a * k + c * l + e, b * k + d * l + f)


def visual_to_page_matrix(page: pikepdf.Page) -> tuple[tuple[float, ...], float, float, int]:
    left, bottom, raw_width, raw_height, rotation, visible_width, visible_height = visible_geometry(page)
    matrix = {
        0: (1, 0, 0, 1, left, bottom),
        90: (0, 1, -1, 0, left + raw_width, bottom),
        180: (-1, 0, 0, -1, left + raw_width, bottom + raw_height),
        270: (0, -1, 1, 0, left, bottom + raw_height),
    }[rotation]
    return matrix, visible_width, visible_height, rotation


def pdf_number(value: float) -> str:
    if not math.isfinite(value):
        raise ValueError("Invalid page geometry")
    return f"{value:.4f}".rstrip("0").rstrip(".")


def pdf_literal(text: str) -> str:
    text.encode("ascii")
    return "(" + text.replace("\\", "\\\\").replace("(", "\\(").replace(")", "\\)") + ")"


def ensure_overlay_resources(pdf: pikepdf.Pdf, page: pikepdf.Page, font_name: str, state_name: str | None = None, opacity: float | None = None) -> None:
    resources = page.obj.get("/Resources", pikepdf.Dictionary())
    if "/Resources" not in page.obj:
        page.obj["/Resources"] = resources
    fonts = resources.get("/Font", pikepdf.Dictionary())
    if "/Font" not in resources:
        resources["/Font"] = fonts
    if f"/{font_name}" not in fonts:
        fonts[f"/{font_name}"] = pdf.make_indirect(pikepdf.Dictionary(Type=pikepdf.Name("/Font"), Subtype=pikepdf.Name("/Type1"), BaseFont=pikepdf.Name("/Helvetica"), Encoding=pikepdf.Name("/WinAnsiEncoding")))
    if state_name is not None and opacity is not None:
        states = resources.get("/ExtGState", pikepdf.Dictionary())
        if "/ExtGState" not in resources:
            resources["/ExtGState"] = states
        states[f"/{state_name}"] = pdf.make_indirect(pikepdf.Dictionary(Type=pikepdf.Name("/ExtGState"), ca=opacity, CA=opacity))
