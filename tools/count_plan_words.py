#!/usr/bin/env python3
"""Count lexical words in MASTER_DESIGN_PLAN.md, excluding markup and validation metadata.

The body count keeps visible Markdown link labels and table content, while dropping
fenced code, URLs, citation IDs, Markdown table separators, and the final validation
block. Standard-library only; run from the repository root:

    python tools/count_plan_words.py
"""
from __future__ import annotations

import re
from pathlib import Path

PLAN = Path(__file__).resolve().parents[1] / "MASTER_DESIGN_PLAN.md"
VALIDATION_HEADING = "\n## Document validation (excluded from body word count)\n"


def count_plan_words(text: str) -> int:
    # Exclude the self-referential validation block so its count remains stable.
    if VALIDATION_HEADING in text:
        text = text.split(VALIDATION_HEADING, 1)[0]

    # Code is useful specification but is not prose for the requested word minimum.
    text = re.sub(r"```.*?```", " ", text, flags=re.DOTALL)

    # Keep visible link labels; remove the destination URL.
    text = re.sub(r"\[([^\]]+)\]\((?:[^()]|\([^()]*\))*\)", r"\1", text)
    text = re.sub(r"https?://\S+", " ", text)

    # Remove compact source citations and Markdown table-rule rows.
    text = re.sub(r"\[(?:S|M|C|R|V|T|A|D|BR|TC|G|K|N|O|P)-?\d+(?:[–-]\d+)?\]", " ", text)
    text = re.sub(
        r"^\s*\|?\s*:?-{3,}:?\s*(?:\|\s*:?-{3,}:?\s*)+$",
        " ",
        text,
        flags=re.MULTILINE,
    )

    # Markdown punctuation is formatting, not a lexical word. Count tokens that
    # contain at least one Unicode letter; standalone numeric values are not words.
    text = re.sub(r"[#>*`|~_=]+", " ", text)
    tokens = re.findall(r"(?u)\b[\w]+(?:[’'-][\w]+)*\b", text)
    return sum(any(character.isalpha() for character in token) for token in tokens)


if __name__ == "__main__":
    contents = PLAN.read_text(encoding="utf-8")
    print(f"{count_plan_words(contents):,} lexical words (code/URLs/citations/markup excluded)")
