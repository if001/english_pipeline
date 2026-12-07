#!/usr/bin/env python3
"""Check table cell lengths in Markdown documents.

textlint does not measure the length of table cells. This script checks every
cell in docs/D1 and docs/D2 and reports cells longer than 80 characters.
Cells that contain only an ID, a URL, or inline code are skipped.
"""

from __future__ import annotations

import re
import sys
from pathlib import Path

MAX_LEN = 80
TARGET_DIRS = [Path("docs/D1"), Path("docs/D2")]
SKIP_FILES: set[Path] = set()

ID_RE = re.compile(r"^(?:[A-Z]+-\d+(?:,\s*)?)+$")
URL_RE = re.compile(r"^https?://\S+$")
CODE_RE = re.compile(r"^`[^`]+`$")


def strip_markup(text: str) -> str:
    text = text.replace("**", "").replace("__", "")
    text = re.sub(r"`([^`]*)`", r"\1", text)
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)
    return text.strip()


def is_exempt(cell: str) -> bool:
    stripped = cell.strip()
    if not stripped:
        return True
    if ID_RE.match(stripped) or URL_RE.match(stripped) or CODE_RE.match(stripped):
        return True
    # A cell made only of path-like or ID-like tokens.
    tokens = re.split(r"[\s,、]+", stripped)
    return all(
        re.match(r"^[A-Za-z0-9_./`-]+$", token) or not token for token in tokens
    )


def check_file(path: Path) -> list[str]:
    errors: list[str] = []
    for lineno, line in enumerate(path.read_text(encoding="utf-8").splitlines(), 1):
        if not line.lstrip().startswith("|"):
            continue
        if re.match(r"^\s*\|[\s|:-]+\|\s*$", line):
            continue
        cells = line.strip().strip("|").split("|")
        for index, cell in enumerate(cells, 1):
            text = strip_markup(cell)
            if is_exempt(text):
                continue
            if len(text) > MAX_LEN:
                errors.append(
                    f"{path}:{lineno}: cell {index} is {len(text)} chars "
                    f"(max {MAX_LEN}): {text}"
                )
    return errors


def main() -> int:
    errors: list[str] = []
    for directory in TARGET_DIRS:
        if not directory.exists():
            continue
        for path in sorted(directory.glob("*.md")):
            if path in SKIP_FILES:
                continue
            errors.extend(check_file(path))
    if errors:
        print("\n".join(errors))
        print(f"\n{len(errors)} violation(s)")
        return 1
    print("table-length: 0 violation(s)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
