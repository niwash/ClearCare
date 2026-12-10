# Builds the report PDFs the field-extraction tests parse. The pages copy the
# shapes a HIQA report uses (a label/value cover, a table whose label runs over
# two rows, a two-row table header, a table grouped by dimension, and a table
# that repeats a merged cell's value across its columns), with invented values
# so no real report or personal name is stored in the repository.

# PyMuPDF leaves some members unannotated; scoped to this module as in
# parser.py.
# pyright: reportUnknownMemberType=false, reportUnknownArgumentType=false

from collections.abc import Sequence
from itertools import pairwise
from pathlib import Path

import pymupdf

Rows = Sequence[Sequence[str | None]]

_WIDTH = 590.0
_PLAN_WIDTH = 900.0
_HEIGHT = 842.0
_X = 60.0
_TOP = 60.0


def _grid(
    page: pymupdf.Page,
    top: float,
    rows: Rows,
    columns: int,
    column_width: float,
    row_height: float,
    fontsize: float = 8.0,
) -> None:
    """Draws rows as a ruled grid and writes each cell's text into its box."""
    for index, row in enumerate(rows):
        y = top + index * row_height
        for column in range(columns):
            x = _X + column * column_width
            cell = pymupdf.Rect(x, y, x + column_width, y + row_height)
            page.draw_rect(cell)
            text = row[column] if column < len(row) else None
            if text:
                page.insert_textbox(
                    pymupdf.Rect(
                        x + 2, y + 1, x + column_width - 2, y + row_height - 2
                    ),
                    text,
                    fontsize=fontsize,
                )


COVER: Rows = (
    ("Name of designated centre:", "Fern Valley Nursing Home"),
    ("Name of provider:", "Fern Valley Care Limited"),
    ("Address of centre:", "Sample Street, Carlow"),
    ("Type of inspection:", "Unannounced"),
    ("Date of inspection:", "13 May 2026"),
    ("Centre ID:", "OSV-0000238"),
    ("Fieldwork ID:", "MON-0050709"),
)

# The label runs over the first two rows; the value sits two columns right.
RESIDENTS: Rows = (
    (None, "Number of residents on the", None, "48"),
    (None, "date of inspection:", None, None),
)

# A two-row header, and data rows with the merged cells left empty.
INSPECTORS: Rows = (
    ("Date", None, "Times of", None, "Inspector", "Role"),
    (None, None, "Inspection", None, None, None),
    (
        "Wednesday 13 May 2026",
        "08:50hrs to 18:20hrs",
        None,
        None,
        "A. Inspector",
        "Lead",
    ),
    (
        "Wednesday 13 May 2026",
        "08:50hrs to 18:20hrs",
        None,
        None,
        "B. Inspector",
        "Support",
    ),
)

# A row with one cell is a dimension; the rows that follow belong to it.
APPENDIX: Rows = (
    (None, "Regulation Title", None, None, "Judgment", None),
    ("Capacity and capability", None, None, None, None, None),
    ("Regulation 15: Staffing", None, None, "Compliant", None, None),
    (
        "Regulation 16: Training and staff development",
        None,
        None,
        "Not compliant",
        None,
        None,
    ),
    ("Quality and safety", None, None, None, None, None),
    ("Regulation 17: Premises", None, None, "Not compliant", None, None),
)

# The risk rating is written into two columns; the values repeat.
COMPLIANCE_PLAN: Rows = (
    (
        "Regulation",
        None,
        "Regulatory",
        None,
        "Judgment",
        None,
        "Risk",
        None,
        None,
        None,
        "Date to be",
        None,
    ),
    (
        None,
        None,
        "requirement",
        None,
        None,
        None,
        "rating",
        None,
        None,
        None,
        "complied with",
        None,
    ),
    (
        "Regulation 16(1)(a)",
        "Staff receive appropriate training.",
        None,
        None,
        "Not Compliant",
        "Orange",
        "Orange",
        None,
        None,
        "01/09/2026",
        None,
        None,
    ),
    (
        "Regulation 17(1)",
        "The premises suit the residents' needs.",
        None,
        None,
        "Substantially Compliant",
        "Yellow",
        None,
        None,
        None,
        "01/09/2026",
        None,
        None,
    ),
    # This row runs over the page break: the rest of its requirement and of
    # its judgment are printed again at the top of the next page.
    (
        "Regulation 18(1)",
        "The provider shall ensure that the",
        None,
        None,
        "Substantially",
        "Yellow",
        None,
        None,
        None,
        "01/09/2026",
        None,
        None,
    ),
)

# What the row above continues into: the requirement and the judgment, with
# nothing in the column that starts a record. The next page prints the table
# with one cell per column, where the page above merged them.
COMPLIANCE_PLAN_CONTINUED: Rows = (
    (
        None,
        "premises are kept clean.",
        "Compliant",
        None,
        None,
    ),
)


def write_report_pdf(path: Path) -> None:
    """Writes a small report with one page per shape the mapper reads.

    The pages carry the headings mapper.csv matches, so a field's section
    resolves to the same page here as in a real report.
    """
    document = pymupdf.open()
    try:
        cover = document.new_page(width=_WIDTH, height=_HEIGHT)
        cover.insert_text(
            (_X, _TOP),
            "Report of an inspection of a Designated Centre",
            fontsize=11,
        )
        _grid(cover, 90, COVER, columns=2, column_width=180, row_height=24)

        about = document.new_page(width=700, height=_HEIGHT)
        about.insert_text(
            (_X, _TOP), "About the designated centre", fontsize=11
        )
        _grid(
            about,
            120,
            RESIDENTS,
            columns=4,
            column_width=150,
            row_height=22,
            fontsize=7,
        )

        process = document.new_page(width=700, height=_HEIGHT)
        process.insert_text((_X, _TOP), "How we inspect", fontsize=11)

        inspectors = document.new_page(width=900, height=_HEIGHT)
        _grid(
            inspectors,
            _TOP,
            INSPECTORS,
            columns=6,
            column_width=130,
            row_height=24,
            fontsize=7,
        )

        appendix = document.new_page(width=1240, height=_HEIGHT)
        appendix.insert_text(
            (_X, _TOP),
            "Appendix 1 - Full list of regulations considered",
            fontsize=11,
        )
        _grid(
            appendix,
            90,
            APPENDIX,
            columns=6,
            column_width=190,
            row_height=24,
            fontsize=7,
        )

        plan_header = document.new_page(width=_PLAN_WIDTH, height=_HEIGHT)
        plan_header.insert_text(
            (_X, _TOP), "Compliance Plan for Fern Valley", fontsize=11
        )
        plan_header.insert_text(
            (_X, _TOP + 30), "Inspection ID: MON-0050709", fontsize=10
        )
        plan_header.insert_text(
            (_X, _TOP + 50), "Date of inspection: 13/05/2026", fontsize=10
        )

        plan = document.new_page(width=940, height=_HEIGHT)
        plan.insert_text((_X, _TOP), "Section 2", fontsize=11)
        _grid(
            plan,
            90,
            COMPLIANCE_PLAN,
            columns=12,
            column_width=72,
            row_height=36,
            fontsize=7,
        )

        # The next page carries on the last row of the plan, as a real report
        # does when a row runs over the page break. It prints the table with
        # one cell per column, so its columns are not the page's merged ones.
        continued = document.new_page(width=940, height=_HEIGHT)
        _grid(
            continued,
            90,
            COMPLIANCE_PLAN_CONTINUED,
            columns=5,
            column_width=180,
            row_height=36,
            fontsize=7,
        )

        document.save(str(path))
    finally:
        document.close()


# A thematic report's cover: the labels of COVER under another title. HIQA
# prints the first label over two lines.
THEMATIC_COVER: Rows = (
    ("Name of designated\ncentre:", "Fern Valley Nursing Home"),
    ("Name of provider:", "Fern Valley Care Limited"),
    ("Address of centre:", "Sample Street, Carlow"),
    ("Type of inspection:", "Unannounced"),
    ("Date of inspection:", "21 August 2025"),
    ("Centre ID:", "OSV-0000238"),
    ("Fieldwork ID:", "MON-0047312"),
)


# The standards a thematic inspection is based on, listed after its overall
# judgment: rows of two cells, as the overall judgment's own row is.
NATIONAL_STANDARDS: Rows = (
    ("Theme: Leadership, Governance and Management", None),
    ("5.1", "The residential service performs its functions as outlined."),
    ("5.2", "The residential service has effective leadership."),
)


def write_thematic_report_pdf(
    path: Path,
    cover: Rows = THEMATIC_COVER,
    overall_judgment: str | None = "Compliant",
) -> None:
    """Writes a small thematic report with the pages its mapping reads.

    The pages copy what a real one prints: the title over three lines, a
    list of the report's sections that names the overall judgment before the
    page that gives it, the judgment in a cell beside its description, and
    the appendix that lists the standards. With None for the overall judgment
    its cell is empty.
    """
    document = pymupdf.open()
    try:
        first = document.new_page(width=_WIDTH, height=_HEIGHT)
        for number, line in enumerate(
            (
                "Report of a Restrictive Practice",
                "Thematic Inspection of a Designated",
                "Centre for Older People.",
            )
        ):
            first.insert_text((_X, _TOP + 14 * number), line, fontsize=11)
        # Rows tall enough for the label that runs over two lines.
        _grid(first, 130, cover, columns=2, column_width=180, row_height=30)

        about = document.new_page(width=_WIDTH, height=_HEIGHT)
        about.insert_text((_X, _TOP), "About this report", fontsize=11)
        about.insert_text(
            (_X, _TOP + 40),
            "There are three main sections:",
            fontsize=9,
        )
        for number, section in enumerate(
            (
                "What the inspector observed and residents said",
                "Oversight and quality improvement arrangements",
                "Overall judgment",
            )
        ):
            about.insert_text(
                (_X + 20, _TOP + 80 + 30 * number), section, fontsize=9
            )

        judgment = document.new_page(width=_WIDTH, height=_HEIGHT)
        judgment.insert_text((_X, _TOP), "Overall Judgment", fontsize=11)
        judgment.insert_textbox(
            pymupdf.Rect(_X, _TOP + 30, _X + 400, _TOP + 60),
            "The following section describes the overall judgment made by"
            " the inspector in respect of how the service performed when"
            " assessed against the National Standards.",
            fontsize=9,
        )
        _grid(
            judgment,
            160,
            (
                (
                    overall_judgment,
                    "Residents enjoyed a good quality of life.",
                ),
            ),
            columns=2,
            column_width=180,
            row_height=36,
        )

        appendix = document.new_page(width=_WIDTH, height=_HEIGHT)
        appendix.insert_text((_X, _TOP), "Appendix 1", fontsize=11)
        _grid(
            appendix,
            90,
            NATIONAL_STANDARDS,
            columns=2,
            column_width=220,
            row_height=24,
        )

        document.save(str(path))
    finally:
        document.close()


# A Section 2 table drawn as HIQA draws it: the header's cell edges are not the
# rows' cell edges, so PyMuPDF splits the table into more columns than it has
# and gives None for the parts a cell spans. A cell the provider left blank is
# still a cell, which PyMuPDF gives as "".
PLAN_HEADER_EDGES = (0.0, 110.0, 230.0, 330.0, 400.0, 520.0)
PLAN_ROW_EDGES = (0.0, 100.0, 220.0, 320.0, 410.0, 520.0)
PLAN_HEADER = (
    "Regulation",
    "Regulatory requirement",
    "Judgment",
    "Risk rating",
    "Date to be complied with",
)
PLAN_WITH_BLANK_CELLS: Rows = (
    (
        "Regulation 16(1)(a)",
        "Staff receive appropriate training.",
        "Not Compliant",
        "Orange",
        "01/09/2026",
    ),
    # The provider gave no date.
    (
        "Regulation 17(2)",
        "The premises suit the residents' needs.",
        "Substantially Compliant",
        "Yellow",
        None,
    ),
    # No risk rating is printed.
    (
        "Regulation 23(c)",
        "Management systems are in place.",
        "Not Compliant",
        None,
        "21/02/2027",
    ),
)
# A row the page break splits: the rest of its requirement, and its risk
# rating, are printed on the next page.
PLAN_ROW_SPLIT = (
    "Regulation 28(1)",
    "Fire safety arrangements are",
    "Not Compliant",
    None,
    "30/06/2027",
)
PLAN_ROW_CONTINUED = (None, "kept under review.", None, "Orange", None)
# The row after it is drawn with other cell edges, so PyMuPDF splits that
# page's table into more columns too.
PLAN_ROW_AFTER = (
    "Regulation 29(5)",
    "Medicines are stored safely.",
    "Substantially Compliant",
    "Yellow",
    "31/03/2027",
)


def _ruled_row(
    page: pymupdf.Page,
    top: float,
    height: float,
    edges: Sequence[float],
    texts: Sequence[str | None],
) -> None:
    """Draws one table row whose cells start and end at the given edges."""
    for (start, end), text in zip(pairwise(edges), texts, strict=True):
        cell = pymupdf.Rect(_X + start, top, _X + end, top + height)
        page.draw_rect(cell)
        if text:
            box = pymupdf.Rect(
                cell.x0 + 2, cell.y0 + 1, cell.x1 - 2, cell.y1 - 2
            )
            page.insert_textbox(box, text, fontsize=7)


def write_ruled_table_pdf(
    path: Path,
    heading: str,
    header: tuple[Sequence[float], Sequence[str | None]],
    rows: tuple[Sequence[float], Rows],
) -> None:
    """Writes one page: a heading, then a table drawn as HIQA draws it.

    header and rows each pair the cell edges with the texts, and the header's
    edges are not the rows', as in write_plan_with_blank_cells_pdf.
    """
    document = pymupdf.open()
    try:
        page = document.new_page(width=_WIDTH, height=_HEIGHT)
        page.insert_text((_X, _TOP), heading, fontsize=11)
        _ruled_row(page, 90, 30, *header)
        row_edges, texts = rows
        for index, row in enumerate(texts):
            _ruled_row(page, 120 + index * 36, 36, row_edges, row)
        document.save(str(path))
    finally:
        document.close()


def write_plan_with_blank_cells_pdf(
    path: Path,
    after_edges: Sequence[float] = PLAN_HEADER_EDGES,
    rows: Rows = PLAN_WITH_BLANK_CELLS,
) -> None:
    """Writes a compliance plan whose Section 2 rows leave a cell blank.

    after_edges are the cell edges of the row after the page break, and rows
    are the rows before the one the page break splits.
    """
    document = pymupdf.open()
    try:
        plan_header = document.new_page(width=_WIDTH, height=_HEIGHT)
        plan_header.insert_text(
            (_X, _TOP), "Compliance Plan for Fern Valley", fontsize=11
        )
        plan = document.new_page(width=_WIDTH, height=_HEIGHT)
        plan.insert_text((_X, _TOP), "Section 2", fontsize=11)
        _ruled_row(plan, 90, 30, PLAN_HEADER_EDGES, PLAN_HEADER)
        for index, row in enumerate((*rows, PLAN_ROW_SPLIT)):
            _ruled_row(plan, 120 + index * 36, 36, PLAN_ROW_EDGES, row)
        following = document.new_page(width=_WIDTH, height=_HEIGHT)
        _ruled_row(following, _TOP, 36, PLAN_ROW_EDGES, PLAN_ROW_CONTINUED)
        _ruled_row(following, _TOP + 36, 36, after_edges, PLAN_ROW_AFTER)
        document.save(str(path))
    finally:
        document.close()
