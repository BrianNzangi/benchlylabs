from pathlib import Path

import pikepdf


OUTPUT = Path("tests/Fixtures/pdf-page-numbers-mixed.pdf")
LABELS = ["SOURCE PAGE ALPHA", "SOURCE PAGE BRAVO", "SOURCE PAGE CHARLIE", "SOURCE PAGE DELTA"]
SIZES = [(595.304, 841.89), (612, 792), (841.89, 595.304), (400, 500)]
ROTATIONS = [0, 90, 180, 270]


with pikepdf.Pdf.new() as pdf:
    font = pdf.make_indirect(pikepdf.Dictionary(
        Type=pikepdf.Name("/Font"),
        Subtype=pikepdf.Name("/Type1"),
        BaseFont=pikepdf.Name("/Helvetica"),
        Encoding=pikepdf.Name("/WinAnsiEncoding"),
    ))
    for label, size, rotation in zip(LABELS, SIZES, ROTATIONS):
        page = pdf.add_blank_page(page_size=size)
        page.obj["/Resources"] = pikepdf.Dictionary(Font=pikepdf.Dictionary(FSource=font))
        page.obj["/Rotate"] = rotation
        stream = f"BT\n/FSource 16 Tf\n0 0 0 rg\n72 {size[1] - 72} Td\n({label}) Tj\nET\n0 0 1 RG\n2 w\n72 72 144 72 re\nS\n".encode("ascii")
        page.contents_add(stream)

    link = pdf.make_indirect(pikepdf.Dictionary(
        Type=pikepdf.Name("/Annot"), Subtype=pikepdf.Name("/Link"),
        Rect=pikepdf.Array([72, 650, 250, 680]), Border=pikepdf.Array([0, 0, 1]),
        A=pikepdf.Dictionary(S=pikepdf.Name("/URI"), URI=pikepdf.String("https://example.com/page-numbers")),
    ))
    pdf.pages[0].obj["/Annots"] = pikepdf.Array([link])

    widget = pdf.make_indirect(pikepdf.Dictionary(
        Type=pikepdf.Name("/Annot"), Subtype=pikepdf.Name("/Widget"), FT=pikepdf.Name("/Tx"),
        T=pikepdf.String("BenchlyField"), V=pikepdf.String("Form value"), Rect=pikepdf.Array([72, 500, 250, 525]),
        F=4, DA=pikepdf.String("/Helv 10 Tf 0 g"), P=pdf.pages[1].obj,
    ))
    pdf.pages[1].obj["/Annots"] = pikepdf.Array([widget])
    pdf.Root["/AcroForm"] = pdf.make_indirect(pikepdf.Dictionary(
        Fields=pikepdf.Array([widget]), NeedAppearances=True,
        DR=pikepdf.Dictionary(Font=pikepdf.Dictionary(Helv=font)), DA=pikepdf.String("/Helv 10 Tf 0 g"),
    ))

    with pdf.open_outline() as outline:
        outline.root.append(pikepdf.OutlineItem("Source pages", 0))
    pdf.docinfo["/Title"] = "Benchly Page Numbers Verification"
    pdf.docinfo["/Subject"] = "Mixed sizes and rotations"
    pdf.save(OUTPUT)
