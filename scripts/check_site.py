#!/usr/bin/env python3
"""Check local HTML references, JSON data, and Python syntax without dependencies."""

from __future__ import annotations

import ast
import json
import sys
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urlsplit

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", ".venv", "node_modules", "__pycache__"}


def project_files(suffix: str) -> list[Path]:
    return [
        path
        for path in ROOT.rglob(f"*{suffix}")
        if not any(part in SKIP_DIRS for part in path.relative_to(ROOT).parts)
    ]


class HtmlReferences(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.references: list[str] = []
        self.anchors: set[str] = set()

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        for name in ("id", "name"):
            if values.get(name):
                self.anchors.add(values[name] or "")
        for name in ("href", "src", "poster", "data-src"):
            value = values.get(name)
            if value:
                self.references.append(value)

    handle_startendtag = handle_starttag


def check_html_links(errors: list[str]) -> int:
    pages = project_files(".html")
    parsed: dict[Path, HtmlReferences] = {}
    for page in pages:
        parser = HtmlReferences()
        try:
            parser.feed(page.read_text(encoding="utf-8"))
            parser.close()
        except (OSError, UnicodeError) as error:
            errors.append(f"{page.relative_to(ROOT)}: cannot read HTML ({error})")
            continue
        parsed[page] = parser

    checked = 0
    for page, parser in parsed.items():
        for reference in parser.references:
            target = urlsplit(reference.strip())
            if target.scheme or target.netloc:
                continue

            path_part = unquote(target.path)
            destination = (ROOT / page.parent / path_part).resolve() if path_part else page
            if path_part.startswith("/"):
                destination = (ROOT / path_part.lstrip("/")).resolve()
            if destination.is_dir():
                destination /= "index.html"
            checked += 1
            try:
                destination.relative_to(ROOT)
            except ValueError:
                errors.append(f"{page.relative_to(ROOT)}: reference escapes project: {reference}")
                continue
            if not destination.is_file():
                errors.append(f"{page.relative_to(ROOT)}: missing target: {reference}")
                continue

            if target.fragment and destination.suffix.lower() == ".html":
                target_page = destination.resolve()
                target_parser = parsed.get(target_page)
                if target_parser and unquote(target.fragment) not in target_parser.anchors:
                    errors.append(f"{page.relative_to(ROOT)}: missing anchor: {reference}")
    print(f"HTML: checked {checked} local references across {len(parsed)} pages")
    return checked


def check_json(errors: list[str]) -> int:
    files = project_files(".json")
    for path in files:
        try:
            json.loads(path.read_text(encoding="utf-8"))
        except (OSError, UnicodeError, json.JSONDecodeError) as error:
            errors.append(f"{path.relative_to(ROOT)}: invalid JSON ({error})")
    print(f"JSON: parsed {len(files)} files")
    return len(files)


def check_python(errors: list[str]) -> int:
    files = project_files(".py")
    for path in files:
        try:
            ast.parse(path.read_text(encoding="utf-8"), filename=str(path.relative_to(ROOT)))
        except (OSError, UnicodeError, SyntaxError) as error:
            errors.append(f"{path.relative_to(ROOT)}: invalid Python syntax ({error})")
    print(f"Python: parsed {len(files)} files")
    return len(files)


def main() -> int:
    errors: list[str] = []
    html_count = check_html_links(errors)
    json_count = check_json(errors)
    python_count = check_python(errors)
    if not html_count or not json_count or not python_count:
        errors.append("expected HTML, JSON, and Python files to check")
    if errors:
        print("\nSite checks failed:", file=sys.stderr)
        for error in errors:
            print(f"- {error}", file=sys.stderr)
        return 1
    print("Site checks passed")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
