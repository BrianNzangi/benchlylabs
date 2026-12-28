from __future__ import annotations

import json
from pathlib import Path

from document_font import TrueTypeFace

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "resources/js/lib/pdf-font-metrics.json"

FAMILIES = {
    "inter": {
        "regular": "public/fonts/google/inter/Inter-Regular.ttf",
        "bold": "public/fonts/google/inter/Inter-Bold.ttf",
        "italic": "public/fonts/google/inter/Inter-Italic.ttf",
        "bold_italic": "public/fonts/google/inter/Inter-BoldItalic.ttf",
    },
    "lora": {
        "regular": "public/fonts/google/lora/Lora-Regular.ttf",
        "bold": "public/fonts/google/lora/Lora-Bold.ttf",
        "italic": "public/fonts/google/lora/Lora-Italic.ttf",
        "bold_italic": "public/fonts/google/lora/Lora-BoldItalic.ttf",
    },
    "jetbrains-mono": {
        "regular": "public/fonts/google/jetbrains-mono/JetBrainsMono-Regular.ttf",
        "bold": "public/fonts/google/jetbrains-mono/JetBrainsMono-Bold.ttf",
        "italic": "public/fonts/google/jetbrains-mono/JetBrainsMono-Italic.ttf",
        "bold_italic": "public/fonts/google/jetbrains-mono/JetBrainsMono-BoldItalic.ttf",
    },
}

PUNCTUATION = "\u2013\u2014\u2018\u2019\u201a\u201c\u201d\u201e\u2020\u2021\u2022\u2026\u2030\u2039\u203a\u20ac\u2122"


def charset() -> list[str]:
    chars: list[str] = []
    for start, end in ((0x20, 0x7E), (0xA0, 0x24F)):
        for code in range(start, end + 1):
            chars.append(chr(code))
    chars.extend(PUNCTUATION)
    return list(dict.fromkeys(chars))


def main() -> None:
    metrics: dict[str, dict[str, dict[str, int]]] = {}
    for family, styles in FAMILIES.items():
        metrics[family] = {}
        for style, relative in styles.items():
            face = TrueTypeFace(str(ROOT / relative))
            widths: dict[str, int] = {}
            for character in charset():
                if face.glyph_id(character) is not None:
                    widths[character] = face.width(character)
            metrics[family][style] = widths

    OUTPUT.write_text(json.dumps(metrics, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Wrote {OUTPUT} ({OUTPUT.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
