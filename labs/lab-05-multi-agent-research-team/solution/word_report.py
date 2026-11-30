"""Write the research report as a formatted Word document. Plain python-docx: no AI in this file."""
from datetime import date

from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Pt, RGBColor

TEAL = RGBColor(0x2F, 0x6F, 0x6D)


def save_report(title, summary, sections, path="report.docx"):
    """sections: a list of {"heading": str, "text": str, "sources": [url, ...]}. Returns the file name."""
    doc = Document()
    doc.styles["Normal"].font.name = "Calibri"
    doc.styles["Normal"].font.size = Pt(11)

    heading = doc.add_heading(title, level=0)
    heading.alignment = WD_ALIGN_PARAGRAPH.LEFT
    note = doc.add_paragraph(f"Research report · {date.today():%d %B %Y} · written by a team of AI agents")
    note.runs[0].italic = True

    doc.add_heading("Summary", level=1)
    doc.add_paragraph(summary)

    for number, section in enumerate(sections, 1):
        doc.add_heading(f"{number}. {section['heading']}", level=1)
        doc.add_paragraph(section["text"])
        for url in section["sources"]:
            source = doc.add_paragraph(url, style="List Bullet")
            source.runs[0].font.color.rgb = TEAL

    doc.add_heading("All sources", level=1)
    table = doc.add_table(rows=1, cols=2)
    table.style = "Light Grid Accent 1"
    table.rows[0].cells[0].text = "Section"
    table.rows[0].cells[1].text = "Source"
    for section in sections:
        for url in section["sources"]:
            row = table.add_row().cells
            row[0].text = section["heading"]
            row[1].text = url

    doc.save(path)
    return path


if __name__ == "__main__":
    print(save_report("Test report", "A two-line test.", [{"heading": "One", "text": "Some text.", "sources": ["https://example.com"]}], "test.docx"))
