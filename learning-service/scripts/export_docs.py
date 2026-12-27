"""Write openapi.json, docs/api.md and docs/database.md from the code.

    python scripts/export_docs.py           after changing an endpoint or a table
    python scripts/export_docs.py --check   fails when the files are out of date (CI runs this)
"""

import json
import sys
from pathlib import Path

from sqlalchemy.dialects import postgresql

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.db import Base  # noqa: E402
from app.main import app  # noqa: E402


def cell(text: str) -> str:
    return " ".join(text.split()).replace("|", "\\|")


def type_name(p: dict) -> str:
    if "$ref" in p:
        return p["$ref"].split("/")[-1]
    if "anyOf" in p:
        return " or ".join(type_name(x) for x in p["anyOf"])
    if p.get("type") == "array":
        return f"{type_name(p.get('items', {}))}[]"
    return p.get("title") or p.get("type") or "any"


def content(x: dict) -> str:
    kinds = list(x.get("content", {}).values())
    return type_name(kinds[0].get("schema", {})) if kinds else ""


def api(spec: dict) -> str:
    out = ["# API", "", "Made by `scripts/export_docs.py`. Do not edit by hand. Field lists are in `openapi.json` and at `/docs`.", "",
           "| Method | Path | Query | Body | Answer | What it does |", "|---|---|---|---|---|---|"]
    for path, methods in spec["paths"].items():
        for method, op in methods.items():
            ok = next(r for code, r in op["responses"].items() if code.startswith("2"))
            query = ", ".join(p["name"] for p in op.get("parameters", []) if p["in"] == "query")
            what = (op.get("description") or op.get("summary", "")).split("\n\n")[0]
            out.append(f"| {method.upper()} | `{path}` | {query} | {content(op.get('requestBody', {}))} | {content(ok)} | {cell(what)} |")
    return "\n".join(out) + "\n"


def database() -> str:
    out = ["# Database", "", "Made by `scripts/export_docs.py`. Do not edit by hand. The source is the models file; changes go through Alembic.", ""]
    for t in sorted(Base.metadata.tables.values(), key=lambda t: t.name):
        out += [f"## {t.name}", ""]
        for m in Base.registry.mappers:
            doc = m.class_.__dict__.get("__doc__")
            if m.local_table is t and doc and not doc.startswith(f"{m.class_.__name__}("):
                out += [cell(doc), ""]
        out += ["| Column | Type | Notes |", "|---|---|---|"]
        for c in t.columns:
            notes = [n for n, on in (("primary key", c.primary_key), ("may be empty", c.nullable), ("unique", c.unique)) if on]
            notes += [f"points to {f.target_fullname}" for f in c.foreign_keys]
            out.append(f"| {c.name} | {c.type.compile(dialect=postgresql.dialect())} | {', '.join(notes)} |")
        out.append("")
    return "\n".join(out).rstrip() + "\n"


spec = app.openapi()
files = {"openapi.json": json.dumps(spec, indent=1, ensure_ascii=False, sort_keys=True) + "\n", "docs/api.md": api(spec), "docs/database.md": database()}
if "--check" in sys.argv:
    if old := [f for f, text in files.items() if not (ROOT / f).exists() or (ROOT / f).read_text(encoding="utf-8") != text]:
        sys.exit(f"Out of date: {', '.join(old)}. Run: python scripts/export_docs.py")
else:
    (ROOT / "docs").mkdir(exist_ok=True)
    for f, text in files.items():
        (ROOT / f).write_text(text, encoding="utf-8", newline="\n")
