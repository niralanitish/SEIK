import json
import sys
from datetime import datetime
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfgen import canvas
from reportlab.platypus import (
    SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer,
    Flowable, KeepTogether, PageBreak
)
from reportlab.graphics.shapes import Drawing, Line, String, Rect, PolyLine
from reportlab.graphics.barcode.qr import QrCodeWidget


# ============================================================
# SMART VEHICLE EMISSION INSPECTION KIT — FINAL REPORT ENGINE
# ============================================================

PAGE_W, PAGE_H = A4
MARGIN = 16 * mm
TOP_MARGIN = 35 * mm
BOTTOM_MARGIN = 25 * mm
CONTENT_W = PAGE_W - 2 * MARGIN

NAVY = colors.HexColor("#0B2545")
BLUE = colors.HexColor("#13497B")
TEAL = colors.HexColor("#1E7A6F")
GREEN = colors.HexColor("#1E7A45")
RED = colors.HexColor("#A8322D")
AMBER = colors.HexColor("#B8791A")
LIGHT_BG = colors.HexColor("#F4F7FA")
LIGHT_LINE = colors.HexColor("#C9D4DE")
ROW_ALT = colors.HexColor("#EEF2F6")
GREY = colors.HexColor("#4A5B6B")
WHITE = colors.white

STATUS_COLORS = {
    "PROBABLE PASS": GREEN,
    "PROBABLE FAIL": RED,
    "RETEST REQUIRED": AMBER,
}

SENSOR_STATUS_COLORS = {
    "Normal": "#1E7A45",
    "Elevated": "#B8791A",
    "High": "#A8322D",
    "Low": "#B8791A",
}

GENERATED_AT = datetime.now()


def style(name, **kwargs):
    base = dict(
        fontName="Helvetica",
        fontSize=9,
        leading=12,
        textColor=NAVY,
    )
    base.update(kwargs)
    return ParagraphStyle(name, **base)


STY_SECTION = style(
    "section", fontName="Helvetica-Bold", fontSize=10.8,
    leading=13, textColor=NAVY
)
STY_SMALL = style(
    "small", fontSize=7.2, leading=9.5, textColor=GREY
)
STY_TABLE_HEAD = style(
    "table_head", fontName="Helvetica-Bold", fontSize=8.2,
    leading=10, textColor=WHITE, alignment=TA_CENTER
)
STY_TABLE_CENTER = style(
    "table_center", fontSize=8.4, leading=10.5,
    textColor=NAVY, alignment=TA_CENTER
)
STY_TABLE_LEFT = style(
    "table_left", fontSize=8.4, leading=10.5,
    textColor=NAVY, alignment=TA_LEFT
)
STY_REC_NUM = style(
    "rec_num", fontName="Helvetica-Bold", fontSize=8.8,
    textColor=TEAL, alignment=TA_CENTER
)
STY_REC = style(
    "rec", fontSize=8.8, leading=12, textColor=NAVY
)
STY_DR_LABEL = style(
    "dr_label", fontName="Helvetica-Bold", fontSize=7.1,
    leading=10, textColor=GREY
)
STY_DR_VALUE = style(
    "dr_value", fontName="Helvetica-Bold", fontSize=8.5,
    leading=11, textColor=NAVY
)
STY_QR = style(
    "qr", fontName="Helvetica-Oblique", fontSize=6.1,
    leading=8, textColor=GREY, alignment=TA_CENTER
)


def P(text, sty):
    return Paragraph(str(text), sty)


def draw_header_footer(c, page_num, total_pages):
    """Reserved header/footer bands. Body content never enters these zones."""
    # Header
    top = PAGE_H - 8
    c.setFillColor(BLUE)
    c.rect(MARGIN, top, CONTENT_W, 2, fill=1, stroke=0)

    c.setFillColor(TEAL)
    c.setFont("Helvetica-Bold", 7.4)
    c.drawString(MARGIN, top - 13, "SMART VEHICLE EMISSION INSPECTION KIT")

    badge_w, badge_h = 29 * mm, 5.4 * mm
    bx = PAGE_W - MARGIN - badge_w
    by = top - 15
    c.setFillColor(colors.HexColor("#FFF6E8"))
    c.setStrokeColor(AMBER)
    c.roundRect(bx, by, badge_w, badge_h, 2, fill=1, stroke=1)
    c.setFillColor(AMBER)
    c.setFont("Helvetica-Bold", 6.5)
    c.drawCentredString(bx + badge_w / 2, by + 1.8, "PROTOTYPE REPORT")

    c.setFillColor(NAVY)
    c.setFont("Helvetica-Bold", 16)
    c.drawString(MARGIN, top - 32, "SMART VEHICLE EMISSION INSPECTION REPORT")

    c.setFillColor(GREY)
    c.setFont("Helvetica", 8.8)
    c.drawString(MARGIN, top - 44,
                 "Embedded & IoT-Based Vehicle Emission Inspection System")

    c.setFont("Helvetica-Oblique", 7.2)
    c.drawString(
        MARGIN, top - 55,
        "Engineering Project Prototype  |  Inspection Assistance System (Not a Statutory PUC Certificate)"
    )
    c.drawRightString(
        PAGE_W - MARGIN, top - 55, f"PAGE {page_num} OF {total_pages}"
    )

    c.setStrokeColor(NAVY)
    c.setLineWidth(1.0)
    c.line(MARGIN, top - 62, PAGE_W - MARGIN, top - 62)
    c.setStrokeColor(TEAL)
    c.setLineWidth(0.45)
    c.line(MARGIN, top - 64, PAGE_W - MARGIN, top - 64)

    # Footer
    line_y = BOTTOM_MARGIN - 7
    c.setStrokeColor(LIGHT_LINE)
    c.setLineWidth(0.6)
    c.line(MARGIN, line_y, PAGE_W - MARGIN, line_y)

    c.setFillColor(TEAL)
    c.setFont("Helvetica-Bold", 7.3)
    c.drawString(MARGIN, line_y - 10, "Smart Vehicle Emission Inspection System")

    c.setFillColor(GREY)
    c.setFont("Helvetica", 7.1)
    c.drawRightString(PAGE_W - MARGIN, line_y - 10,
                      f"Page {page_num} of {total_pages}")

    c.drawString(MARGIN, line_y - 19, "Prototype / Inspection Assistance Report")
    c.drawRightString(
        PAGE_W - MARGIN, line_y - 19,
        GENERATED_AT.strftime("Generated: %d-%b-%Y %H:%M")
    )

    c.setFont("Helvetica-Oblique", 6.4)
    c.drawCentredString(
        PAGE_W / 2, line_y - 30,
        "This report is intended for prototype inspection assistance and does not constitute a statutory PUC certificate."
    )


class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.states = []

    def showPage(self):
        self.states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        total = len(self.states)
        for state in self.states:
            self.__dict__.update(state)
            draw_header_footer(self, self._pageNumber, total)
            canvas.Canvas.showPage(self)
        canvas.Canvas.save(self)


class SectionHeader(Flowable):
    def __init__(self, title, subtitle=None, width=CONTENT_W):
        super().__init__()
        self.title = title
        self.subtitle = subtitle
        self.width = width
        self.height = 20

    def wrap(self, availWidth, availHeight):
        return self.width, self.height

    def draw(self):
        c = self.canv
        c.setFillColor(TEAL)
        c.rect(0, 3, 3.2, 10, fill=1, stroke=0)

        c.setFillColor(NAVY)
        c.setFont("Helvetica-Bold", 10.7)
        c.drawString(7, 6, self.title)

        if self.subtitle:
            c.setFillColor(GREY)
            c.setFont("Helvetica-Oblique", 7.1)
            c.drawRightString(self.width, 7, self.subtitle)

        c.setStrokeColor(LIGHT_LINE)
        c.setLineWidth(0.55)
        c.line(0, 1, self.width, 1)


def kv_cell(label, value):
    value = "--" if value in (None, "") else str(value)
    txt = (
        f'<font size="7.1" color="#4A5B6B">{label.upper()}</font><br/>'
        f'<font size="9.2" color="#0B2545"><b>{value}</b></font>'
    )
    return Paragraph(txt, style("kv", fontSize=9.2, leading=11.5))


def details_grid(pairs):
    rows = []
    for i in range(0, len(pairs), 3):
        group = pairs[i:i + 3]
        while len(group) < 3:
            group.append(("", ""))
        rows.append([
            kv_cell(group[0][0], group[0][1]) if group[0][0] else "",
            kv_cell(group[1][0], group[1][1]) if group[1][0] else "",
            kv_cell(group[2][0], group[2][1]) if group[2][0] else "",
        ])

    widths = [CONTENT_W / 3] * 3
    t = Table(rows, colWidths=widths)
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 3),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    return t


class ResultPanel(Flowable):
    def __init__(self, data, width=CONTENT_W):
        super().__init__()
        self.data = data
        self.width = width
        self.height = 34 * mm

    def wrap(self, availWidth, availHeight):
        return self.width, self.height

    def draw(self):
        c = self.canv
        w, h = self.width, self.height
        result = str(self.data.get("result", "RETEST REQUIRED"))
        color = STATUS_COLORS.get(result, AMBER)

        c.setFillColor(LIGHT_BG)
        c.setStrokeColor(LIGHT_LINE)
        c.roundRect(0, 0, w, h, 4, fill=1, stroke=1)

        left = 58 * mm
        c.setFillColor(color)
        c.roundRect(0, 0, left, h, 4, fill=1, stroke=0)
        c.rect(left - 5, 0, 5, h, fill=1, stroke=0)

        c.setFillColor(WHITE)
        c.setFont("Helvetica-Bold", 7.4)
        c.drawCentredString(left / 2, h - 14, "OVERALL RESULT")

        fs = 14 if len(result) <= 16 else 11
        c.setFont("Helvetica-Bold", fs)
        c.drawCentredString(left / 2, h / 2 - 3, result)

        c.setFont("Helvetica-Oblique", 6.3)
        c.drawCentredString(left / 2, 9, "Model-based probable outcome")

        mx = left + 10
        available = w - left - 15
        col = available / 3

        metrics = [
            ("EMISSION SCORE", f'{self.data.get("emission_score", "--")}/100'),
            ("STABILITY / CONFIDENCE", self.data.get("confidence", "--")),
            ("INSPECTION DURATION", self.data.get("inspection_duration", "--")),
        ]

        for i, (label, value) in enumerate(metrics):
            x = mx + i * col
            if i:
                c.setStrokeColor(LIGHT_LINE)
                c.setLineWidth(0.5)
                c.line(x - 7, 8, x - 7, h - 8)

            c.setFillColor(GREY)
            c.setFont("Helvetica-Bold", 6.2)
            c.drawString(x, h - 15, label)

            c.setFillColor(NAVY)
            c.setFont("Helvetica-Bold", 13 if len(str(value)) < 13 else 10.5)
            c.drawString(x, h - 31, str(value))

        # Score bar
        try:
            score = max(0, min(100, float(self.data.get("emission_score", 0))))
        except Exception:
            score = 0

        bar_x = mx
        bar_y = 9
        bar_w = available
        c.setFillColor(colors.HexColor("#DCE4EA"))
        c.roundRect(bar_x, bar_y, bar_w, 4, 2, fill=1, stroke=0)

        fill_color = GREEN if score >= 70 else AMBER if score >= 40 else RED
        if score:
            c.setFillColor(fill_color)
            c.roundRect(bar_x, bar_y, bar_w * score / 100, 4, 2, fill=1, stroke=0)


def sensor_table(sensors):
    rows = [[P(x, STY_TABLE_HEAD) for x in
             ["Parameter", "Average", "Minimum", "Maximum", "Status"]]]

    for s in sensors:
        parameter = str(s.get("parameter", "--"))
        unit = s.get("unit", "")
        # MQ-7 is currently an uncalibrated ESP32 ADC reading in this prototype.
        # Never present that raw value as CO ppm or %vol.
        if "MQ-7" in parameter.upper() or "MQ7" in parameter.upper():
            unit = "Raw ADC"
        status = str(s.get("status", "--"))
        hex_color = SENSOR_STATUS_COLORS.get(status, "#4A5B6B")
        rows.append([
            P(parameter, STY_TABLE_LEFT),
            P(f'{s.get("avg", "--")} {unit}', STY_TABLE_CENTER),
            P(f'{s.get("min", "--")} {unit}', STY_TABLE_CENTER),
            P(f'{s.get("max", "--")} {unit}', STY_TABLE_CENTER),
            P(f'<font color="{hex_color}"><b>{status}</b></font>', STY_TABLE_CENTER),
        ])

    widths = [
        CONTENT_W * .30,
        CONTENT_W * .175,
        CONTENT_W * .175,
        CONTENT_W * .175,
        CONTENT_W * .175,
    ]

    t = Table(rows, colWidths=widths, repeatRows=1)
    commands = [
        ("BACKGROUND", (0, 0), (-1, 0), BLUE),
        ("BOX", (0, 0), (-1, -1), .7, LIGHT_LINE),
        ("INNERGRID", (0, 0), (-1, -1), .45, LIGHT_LINE),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]
    for r in range(1, len(rows)):
        if r % 2 == 0:
            commands.append(("BACKGROUND", (0, r), (-1, r), ROW_ALT))
    t.setStyle(TableStyle(commands))
    return t


def sample_summary_table(summary):
    headers = ["Total Samples", "Average", "Minimum", "Maximum", "Stability"]
    values = [
        summary.get("total_samples", "--"),
        summary.get("average", "--"),
        summary.get("minimum", "--"),
        summary.get("maximum", "--"),
        summary.get("stability", "--"),
    ]
    t = Table([
        [P(x, STY_TABLE_HEAD) for x in headers],
        [P(x, STY_TABLE_CENTER) for x in values],
    ], colWidths=[CONTENT_W / 5] * 5)

    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), TEAL),
        ("BACKGROUND", (0, 1), (-1, 1), LIGHT_BG),
        ("BOX", (0, 0), (-1, -1), .7, LIGHT_LINE),
        ("INNERGRID", (0, 0), (-1, -1), .45, LIGHT_LINE),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


def chart(readings, width=CONTENT_W, height=62):
    d = Drawing(width, height)
    if not readings:
        d.add(String(width / 2 - 45, height / 2, "No sample data available",
                     fontName="Helvetica-Oblique", fontSize=8, fillColor=GREY))
        return d

    left, right, top, bottom = 34, 12, 7, 16
    pw = width - left - right
    ph = height - top - bottom

    lo = min(readings)
    hi = max(readings)
    if hi == lo:
        hi = lo + 1

    d.add(Line(left, bottom, left, bottom + ph,
               strokeColor=LIGHT_LINE, strokeWidth=.7))
    d.add(Line(left, bottom, left + pw, bottom,
               strokeColor=LIGHT_LINE, strokeWidth=.7))

    for frac, value in [(0, lo), (.5, (lo + hi) / 2), (1, hi)]:
        y = bottom + ph * frac
        d.add(Line(left, y, left + pw, y,
                   strokeColor=colors.HexColor("#EEF2F6"), strokeWidth=.5))
        d.add(String(2, y - 2, f"{value:.1f}",
                     fontName="Helvetica", fontSize=6, fillColor=GREY))

    pts = []
    for i, value in enumerate(readings):
        x = left + pw * i / max(1, len(readings) - 1)
        y = bottom + ph * ((value - lo) / (hi - lo))
        pts.extend([x, y])

    d.add(PolyLine(pts, strokeColor=TEAL, strokeWidth=1.5))

    step = max(1, len(readings) // 20)
    for i in range(0, len(readings), step):
        x = left + pw * i / max(1, len(readings) - 1)
        y = bottom + ph * ((readings[i] - lo) / (hi - lo))
        d.add(Rect(x - 1, y - 1, 2, 2,
                   fillColor=BLUE, strokeColor=None))

    d.add(String(left, 3, "Sample 1",
                 fontName="Helvetica", fontSize=6, fillColor=GREY))
    d.add(String(left + pw - 28, 3, f"Sample {len(readings)}",
                 fontName="Helvetica", fontSize=6, fillColor=GREY))
    return d


def cause_table(causes):
    rows = [[P("Possible Area", STY_TABLE_HEAD),
             P("Model-based Indication", STY_TABLE_HEAD)]]

    for item in causes:
        try:
            pct = float(item.get("indication", 0))
        except Exception:
            pct = 0
        pct = max(0, min(100, pct))

        bar = Drawing(CONTENT_W * .58 - 16, 12)
        track = CONTENT_W * .58 - 54
        bar.add(Rect(0, 3, track, 6,
                     fillColor=colors.HexColor("#E1E8EE"),
                     strokeColor=None, rx=2, ry=2))
        fill_color = RED if pct >= 65 else AMBER if pct >= 35 else TEAL
        bar.add(Rect(0, 3, track * pct / 100, 6,
                     fillColor=fill_color, strokeColor=None, rx=2, ry=2))
        bar.add(String(track + 7, 3, f"{int(pct)}%",
                       fontName="Helvetica-Bold", fontSize=7.7,
                       fillColor=NAVY))

        rows.append([
            P(item.get("cause", "--"), STY_TABLE_LEFT),
            bar
        ])

    t = Table(rows, colWidths=[CONTENT_W * .42, CONTENT_W * .58])
    cmds = [
        ("BACKGROUND", (0, 0), (-1, 0), BLUE),
        ("BOX", (0, 0), (-1, -1), .7, LIGHT_LINE),
        ("INNERGRID", (0, 0), (-1, -1), .45, LIGHT_LINE),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 6),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]
    for r in range(1, len(rows)):
        if r % 2 == 0:
            cmds.append(("BACKGROUND", (0, r), (0, r), ROW_ALT))
    t.setStyle(TableStyle(cmds))
    return t


def recommendations_table(items):
    if not items:
        return P("No specific recommendations generated for this inspection.", STY_SMALL)

    rows = []
    for i, item in enumerate(items, 1):
        rows.append([P(f"{i}.", STY_REC_NUM), P(item, STY_REC)])

    t = Table(rows, colWidths=[9 * mm, CONTENT_W - 9 * mm])
    t.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 3),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
    ]))
    return t


def digital_record(data):
    pairs = [
        ("Inspection ID", data.get("inspection_id", "--")),
        ("Device ID", data.get("device_id", "--")),
        ("Inspection Timestamp", data.get("date_time", "--")),
        ("Report Generated", GENERATED_AT.strftime("%d-%b-%Y %H:%M:%S")),
    ]

    left_rows = []
    for label, value in pairs:
        left_rows.append([
            P(label.upper(), STY_DR_LABEL),
            P(value, STY_DR_VALUE)
        ])

    left = Table(left_rows, colWidths=[42 * mm, None])
    left.setStyle(TableStyle([
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 3),
        ("TOPPADDING", (0, 0), (-1, -1), 2),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))

    qr_size = 18 * mm
    qr = QrCodeWidget(
        f"PROTOTYPE|{data.get('inspection_id', '')}|NO-OFFICIAL-VERIFICATION"
    )
    qr.barWidth = qr_size
    qr.barHeight = qr_size

    # QrCodeWidget is a ReportLab graphics widget, not a Platypus Flowable.
    # Wrap it in a Drawing so it renders as an actual QR image in the PDF.
    qr_drawing = Drawing(qr_size, qr_size)
    qr_drawing.add(qr)

    right = Table([
        [qr_drawing],
        [P("Prototype QR<br/>(inspection ID)", STY_QR)]
    ], colWidths=[24 * mm])
    right.setStyle(TableStyle([
        ("ALIGN", (0, 0), (-1, -1), "CENTER"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
    ]))

    outer = Table(
        [[left, right]],
        colWidths=[CONTENT_W - 29 * mm, 29 * mm]
    )
    outer.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), LIGHT_BG),
        ("BOX", (0, 0), (-1, -1), .7, LIGHT_LINE),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 9),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 9),
    ]))
    return outer


def generate_report(data, output_path):
    global GENERATED_AT
    GENERATED_AT = datetime.now()

    doc = SimpleDocTemplate(
        str(output_path),
        pagesize=A4,
        leftMargin=MARGIN,
        rightMargin=MARGIN,
        topMargin=TOP_MARGIN,
        bottomMargin=BOTTOM_MARGIN,
        title=f"Emission Inspection Report - {data.get('inspection_id', '')}",
        author="Smart Vehicle Emission Inspection Kit (Prototype)",
    )

    sensors = data.get("sensors", [])
    causes = data.get("possible_causes", [])
    recommendations = data.get("recommendations", [])
    summary = data.get("sample_summary", {})
    readings = data.get("readings_series", [])

    story = []

    # ---------------- PAGE 1 ----------------
    details = [
        ("Inspection ID", data.get("inspection_id", "--")),
        ("Date & Time", data.get("date_time", "--")),
        ("Vehicle Reg. Number", data.get("vehicle_number", "--")),
        ("Vehicle Model", data.get("vehicle_model", "--")),
        ("Fuel Type", data.get("fuel_type", "--")),
        ("Inspector / Operator ID", data.get("operator_id", "--")),
        ("Number of Samples", data.get("sample_count", "--")),
        ("Inspection Location", data.get("location", "--")),
        ("Device ID", data.get("device_id", "--")),
    ]

    story.append(SectionHeader("VEHICLE & INSPECTION DETAILS"))
    story.append(Spacer(1, 5))
    story.append(details_grid(details))
    story.append(Spacer(1, 5))

    story.append(SectionHeader("OVERALL RESULT & EMISSION SUMMARY"))
    story.append(Spacer(1, 5))
    story.append(ResultPanel(data))
    story.append(Spacer(1, 8))

    story.append(SectionHeader(
        "SENSOR ANALYSIS",
        "Values shown are averaged across all collected samples"
    ))
    story.append(Spacer(1, 5))
    story.append(sensor_table(sensors))
    story.append(Spacer(1, 3))
    story.append(P(
        "Additional sensor parameters can be appended automatically as new modules are integrated.",
        STY_SMALL
    ))
    story.append(Spacer(1, 8))

    story.append(SectionHeader(
        "MULTI-SAMPLE ANALYSIS",
        f'{data.get("sample_count", "--")} readings collected'
    ))
    story.append(Spacer(1, 5))
    story.append(sample_summary_table(summary))
    story.append(Spacer(1, 7))
    story.append(P("Reading Trend Across Samples",
                   style("chart_title", fontName="Helvetica-Bold",
                         fontSize=8.0, textColor=GREY)))
    story.append(Spacer(1, 3))
    story.append(chart(readings, CONTENT_W, 60))

    # ---------------- PAGE 2 ----------------
    story.append(PageBreak())

    story.append(SectionHeader(
        "POSSIBLE AREAS FOR INSPECTION",
        "Model-based indication, not certified measurement"
    ))
    story.append(Spacer(1, 5))
    story.append(cause_table(causes) if causes else
                 P("No specific fault indications generated for this inspection.", STY_SMALL))
    story.append(Spacer(1, 9))

    story.append(SectionHeader("RECOMMENDED ACTION"))
    story.append(Spacer(1, 5))
    story.append(recommendations_table(recommendations))
    story.append(Spacer(1, 8))

    story.append(SectionHeader("DIGITAL RECORD"))
    story.append(Spacer(1, 5))
    story.append(digital_record(data))
    story.append(Spacer(1, 5))
    story.append(P(
        "Note: This QR code does not link to any live/official verification service. "
        "It is reserved for future digital verification integration.",
        STY_SMALL
    ))

    doc.build(story, canvasmaker=NumberedCanvas)


DEMO_DATA = {
    "inspection_id": "INS-2026-001",
    "date_time": "08-Aug-2026 11:42 AM",
    "vehicle_number": "TS09AB1234",
    "vehicle_model": "Maruti Suzuki Swift (2018)",
    "fuel_type": "Petrol",
    "operator_id": "OPR-014",
    "sample_count": 20,
    "location": "Test Facility",
    "device_id": "SEIK-001",
    "emission_score": 42,
    "result": "PROBABLE FAIL",
    "confidence": "87%",
    "inspection_duration": "3 min 42 sec",
    "sensors": [
        {"parameter": "CO (MQ-7)", "avg": 3.8, "min": 3.1, "max": 4.6,
         "unit": "%vol", "status": "High"},
        {"parameter": "Air Quality Index (MQ-135)", "avg": 210, "min": 180,
         "max": 245, "unit": "AQI", "status": "Elevated"},
        {"parameter": "HC (Hydrocarbons)", "avg": 410, "min": 350,
         "max": 480, "unit": "ppm", "status": "Normal"},
    ],
    "sample_summary": {
        "total_samples": 20,
        "average": 3.8,
        "minimum": 3.1,
        "maximum": 4.6,
        "stability": "87%",
    },
    "readings_series": [
        3.1, 3.3, 3.6, 3.9, 4.1, 4.6, 4.2, 3.9, 3.7, 3.8,
        4.0, 4.3, 4.4, 4.1, 3.9, 3.8, 3.7, 3.6, 3.9, 4.0
    ],
    "possible_causes": [
        {"cause": "Air Filter", "indication": 75},
        {"cause": "Fuel Injector", "indication": 60},
        {"cause": "Oxygen Sensor", "indication": 45},
    ],
    "recommendations": [
        "Inspect and clean/replace the air filter.",
        "Inspect the fuel injection system for irregular spray pattern.",
        "Repeat the emission test after servicing, if required.",
        "Perform detailed vehicle diagnostics if abnormal readings persist.",
    ],
}


def main():
    if len(sys.argv) >= 3:
        with open(sys.argv[1], "r", encoding="utf-8") as f:
            data = json.load(f)
        output = sys.argv[2]
    else:
        data = DEMO_DATA
        output = "SEIK_Inspection_Report_Final.pdf"

    generate_report(data, output)
    print(f"Generated: {output}")


if __name__ == "__main__":
    main()
