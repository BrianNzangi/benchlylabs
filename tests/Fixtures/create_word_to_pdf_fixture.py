from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Inches, Mm, Pt


def add_hyperlink(paragraph, text, url):
    relationship_id = paragraph.part.relate_to(
        url,
        "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
        is_external=True,
    )
    hyperlink = OxmlElement("w:hyperlink")
    hyperlink.set(qn("r:id"), relationship_id)
    run = OxmlElement("w:r")
    properties = OxmlElement("w:rPr")
    color = OxmlElement("w:color")
    color.set(qn("w:val"), "0563C1")
    underline = OxmlElement("w:u")
    underline.set(qn("w:val"), "single")
    properties.extend([color, underline])
    run.append(properties)
    node = OxmlElement("w:t")
    node.text = text
    run.append(node)
    hyperlink.append(run)
    paragraph._p.append(hyperlink)


def add_page_number(paragraph):
    run = paragraph.add_run()
    begin = OxmlElement("w:fldChar")
    begin.set(qn("w:fldCharType"), "begin")
    instruction = OxmlElement("w:instrText")
    instruction.set(qn("xml:space"), "preserve")
    instruction.text = " PAGE "
    end = OxmlElement("w:fldChar")
    end.set(qn("w:fldCharType"), "end")
    run._r.extend([begin, instruction, end])


document = Document()
section = document.sections[0]
section.page_width = Mm(210)
section.page_height = Mm(297)
section.top_margin = Mm(18)
section.bottom_margin = Mm(18)
section.left_margin = Mm(22)
section.right_margin = Mm(22)
section.header.paragraphs[0].text = "BENCHLY LABS"
footer = section.footer.paragraphs[0]
footer.add_run("Confidential — Page ")
add_page_number(footer)

document.add_heading("BENCHLY LABS WORD TO PDF TEST", 0)
document.add_heading("Quarterly Operations Report", 1)
paragraph = document.add_paragraph("This paragraph contains ")
paragraph.add_run("bold").bold = True
paragraph.add_run(", ")
paragraph.add_run("italic").italic = True
paragraph.add_run(", and ")
underlined = paragraph.add_run("underlined text")
underlined.underline = True
paragraph.add_run(". Searchable phrase: ORCHID RIVER 2048.")

document.add_heading("Highlights", 2)
document.add_paragraph("First bullet item", style="List Bullet")
document.add_paragraph("Second bullet item", style="List Bullet")
document.add_paragraph("Number one", style="List Number")
document.add_paragraph("Number two", style="List Number")

table = document.add_table(rows=1, cols=3)
table.style = "Table Grid"
for cell, value in zip(table.rows[0].cells, ["Product", "Quantity", "Price"]):
    cell.text = value
for values in [["Hosting", "1", "25.00"], ["Support", "2", "10.00"]]:
    cells = table.add_row().cells
    for cell, value in zip(cells, values):
        cell.text = value

document.add_paragraph("Known embedded image")
document.add_picture("tests/Fixtures/jpg-to-pdf-landscape.jpg", width=Inches(3.2))
link_paragraph = document.add_paragraph("Reference: ")
add_hyperlink(link_paragraph, "Benchly test link", "https://example.com/benchly-word-to-pdf")

document.add_page_break()
document.add_heading("PAGE TWO — EXPLICIT PAGE BREAK", 1)
document.add_paragraph("This text starts after a Word page-break element.")

landscape = document.add_section(WD_SECTION.NEW_PAGE)
landscape.orientation = WD_ORIENT.LANDSCAPE
landscape.page_width = Mm(297)
landscape.page_height = Mm(210)
landscape.top_margin = Mm(15)
landscape.bottom_margin = Mm(15)
document.add_heading("PAGE THREE — LANDSCAPE SECTION", 1)
document.add_paragraph("Landscape content verifies section orientation and margins.")

portrait = document.add_section(WD_SECTION.NEW_PAGE)
portrait.orientation = WD_ORIENT.PORTRAIT
portrait.page_width = Inches(8.5)
portrait.page_height = Inches(11)
portrait.top_margin = Inches(0.8)
portrait.bottom_margin = Inches(0.8)
document.add_heading("PAGE FOUR — LETTER PORTRAIT", 1)
document.add_paragraph("Final section verifies Letter page size and portrait orientation.")

style = document.styles["Normal"]
style.font.name = "Definitely Missing Benchly Font"
style.font.size = Pt(11)
document.save("tests/Fixtures/word-to-pdf-complex.docx")
