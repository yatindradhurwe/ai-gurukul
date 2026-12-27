"""Printed papers. The built-in PDF fonts have no Devanagari letters, so papers are in English for now."""

import io
from datetime import date

import qrcode
from fastapi import Response
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen.canvas import Canvas
from reportlab.platypus import Paragraph, Table, TableStyle

from app.config import get_settings

W, H = A4


def response(data: bytes, name: str) -> Response:
    return Response(data, media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="{name}.pdf"', "Cache-Control": "no-store"})


def _fit(c: Canvas, text: str, x: float, y: float, width: float, font: str, size: float) -> None:
    while c.stringWidth(text, font, size) > width and size > 6:
        size -= 0.5
    c.setFont(font, size)
    c.drawString(x, y, text)


def slips(school: str, cards: list[dict]) -> bytes:
    """Eight cards to an A4 page, with cut lines."""
    buf = io.BytesIO()
    c = Canvas(buf, pagesize=A4)
    c.setTitle("Sign-in slips")
    cw, ch = W / 2, H / 4
    for i, s in enumerate(cards):
        if i and i % 8 == 0:
            c.showPage()
        x, y = (i % 2) * cw, H - (i % 8 // 2 + 1) * ch
        c.setDash(2, 3)
        c.setStrokeColor(colors.grey)
        c.rect(x, y, cw, ch)
        c.setDash()
        left, top = x + 8 * mm, y + ch - 10 * mm
        c.setFillColor(colors.HexColor("#3730A3"))
        _fit(c, school, left, top, cw - 16 * mm, "Helvetica-Bold", 11)
        c.setFillColor(colors.black)
        _fit(c, s["name"], left, top - 8 * mm, 52 * mm, "Helvetica-Bold", 12)
        lines = [("Class", s["class"] or "-"), ("School code", s["schoolCode"]), ("Student ID", s["loginId"]),
                 ("First password", s["tempPassword"])]
        for n, (k, v) in enumerate(lines):
            yy = top - (19 + n * 9) * mm
            c.setFont("Helvetica", 7)
            c.drawString(left, yy + 4 * mm, k)
            _fit(c, v, left, yy, 52 * mm, "Courier-Bold", 10)
        img = io.BytesIO()
        # The token sits after "#", so browsers never send it to a server or write it in a log.
        qrcode.make(f"{get_settings().web_url}/login#qr={s['qrToken']}", box_size=4, border=2).save(img)
        img.seek(0)
        c.drawImage(ImageReader(img), x + cw - 38 * mm, y + 16 * mm, 32 * mm, 32 * mm)
        c.setFont("Helvetica", 6.5)
        c.drawString(left, y + 5 * mm, "Keep this safe. You will choose a new password the first time you sign in.")
    c.save()
    return buf.getvalue()


def _head(c: Canvas, school: dict, title: str, number: str = "") -> float:
    c.setFillColor(colors.HexColor("#3730A3"))
    c.setFont("Helvetica-Bold", 18)
    c.drawCentredString(W / 2, H - 25 * mm, school["name"])
    c.setFillColor(colors.black)
    c.setFont("Helvetica", 9)
    c.drawCentredString(W / 2, H - 31 * mm, " · ".join(x for x in (school["address"], school["district"], school["board"]) if x))
    c.line(20 * mm, H - 35 * mm, W - 20 * mm, H - 35 * mm)
    c.setFont("Helvetica-Bold", 14)
    c.drawCentredString(W / 2, H - 45 * mm, title)
    if number:
        c.setFont("Helvetica", 9)
        c.drawRightString(W - 20 * mm, H - 51 * mm, f"No. {number}")
    return H - 58 * mm


def _table(c: Canvas, rows: list[list], widths: list[float], y: float, header: bool = False) -> float:
    cell = ParagraphStyle("cell", fontName="Helvetica", fontSize=9.5, leading=12)
    bold = ParagraphStyle("bold", parent=cell, fontName="Helvetica-Bold")

    def p(v, strong):
        safe = str(v).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        return Paragraph(safe, bold if strong else cell)

    t = Table([[p(v, (header and r == 0) or (not header and n == 0)) for n, v in enumerate(row)] for r, row in enumerate(rows)],
              colWidths=widths)
    t.setStyle(TableStyle([("GRID", (0, 0), (-1, -1), 0.4, colors.grey), ("VALIGN", (0, 0), (-1, -1), "MIDDLE")]))
    _, h = t.wrapOn(c, W, H)
    t.drawOn(c, 20 * mm, y - h)
    return y - h


def _signs(c: Canvas, *names: str) -> None:
    c.setFont("Helvetica", 9)
    step = (W - 40 * mm) / len(names)
    for i, n in enumerate(names):
        c.drawCentredString(20 * mm + step * (i + 0.5), 28 * mm, n)


def transfer_certificate(school: dict, number: str, issued_on: date, rows: list[tuple[str, str]]) -> bytes:
    buf = io.BytesIO()
    c = Canvas(buf, pagesize=A4)
    c.setTitle(f"Transfer certificate {number}")
    y = _head(c, school, "TRANSFER CERTIFICATE", number)
    _table(c, [[f"{i}. {k}", v] for i, (k, v) in enumerate(rows, 1)], [70 * mm, 100 * mm], y)
    c.setFont("Helvetica", 9)
    c.drawString(20 * mm, 45 * mm, f"Date of issue: {issued_on:%d %B %Y}")
    _signs(c, "Prepared by", "Checked by", "Principal")
    c.save()
    return buf.getvalue()


def report_card(school: dict, card: dict) -> bytes:
    buf = io.BytesIO()
    c = Canvas(buf, pagesize=A4)
    c.setTitle(f"Report card {card['name']}")
    y = _head(c, school, f"REPORT CARD · {card['term']} · {card['year']}")
    y = _table(c, [["Student", card["name"]], ["Class and roll no.", card["class"]], ["Admission no.", card["number"]],
                   ["Date of birth", card["dob"]], ["Attendance", card["attendance"]]], [50 * mm, 120 * mm], y) - 8 * mm
    y = _table(c, [["Subject", "Marks", "Out of", "%", "Grade"], *card["rows"]],
               [70 * mm, 25 * mm, 25 * mm, 25 * mm, 25 * mm], y, header=True) - 8 * mm
    if card["remarks"]:
        _table(c, [["Remarks", card["remarks"]]], [50 * mm, 120 * mm], y)
    _signs(c, "Class teacher", "Parent", "Principal")
    c.save()
    return buf.getvalue()
