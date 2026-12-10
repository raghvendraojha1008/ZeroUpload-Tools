#!/usr/bin/env python3
"""
Build a structured study PDF for:
Transfer of Property Act, 1882 - LL.B. Property Law - Unit II
Run:  python scripts/build_property_law_pdf.py
"""

import os

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_JUSTIFY, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    HRFlowable,
    KeepTogether,
    PageBreak,
    PageTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
)

OUT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                   "Transfer_of_Property_Act_1882_Unit_II.pdf")

PAGE_W, PAGE_H = A4
MARGIN = 2.1 * cm
TOP = 2.7 * cm
BOT = 2.0 * cm
FULL = PAGE_W - 2 * MARGIN  # ~476pt

NAVY = colors.HexColor("#1B2A4A")
GOLD = colors.HexColor("#A9873B")
INK = colors.HexColor("#1E1E1E")
GREY = colors.HexColor("#5B6675")
RULE = colors.HexColor("#C9CFDA")
BOXBG = colors.HexColor("#F6F4EE")
BLUEBG = colors.HexColor("#F1F4FA")
NOTEBG = colors.HexColor("#FBF6E7")

# --------------------------------------------------------------------------
# Styles
# --------------------------------------------------------------------------


def st(name, **kw):
    base = dict(
        fontName="Times-Roman",
        fontSize=10.4,
        leading=15,
        textColor=INK,
        alignment=TA_JUSTIFY,
        spaceAfter=6,
    )
    base.update(kw)
    return ParagraphStyle(name, **base)


body = st("body")
h1 = st("h1", fontName="Times-Bold", fontSize=17, leading=21, textColor=NAVY,
        alignment=TA_LEFT, spaceAfter=2)
h2 = st("h2", fontName="Times-Bold", fontSize=12.2, leading=16, textColor=NAVY,
        alignment=TA_LEFT, spaceBefore=12, spaceAfter=4)
h3 = st("h3", fontName="Times-Bold", fontSize=10.6, leading=15, textColor=INK,
        alignment=TA_LEFT, spaceBefore=8, spaceAfter=2)
bullet = st("bullet", leftIndent=16, bulletIndent=4, spaceAfter=3.5)
numstyle = st("num", leftIndent=18, bulletIndent=3, spaceAfter=3.5)
case_title = st("ct", fontName="Times-Bold", fontSize=10.6, leading=14.5,
                textColor=NAVY, alignment=TA_LEFT, spaceAfter=3)
case_body = st("cb", fontSize=9.9, leading=14, spaceAfter=4)
stat_label = st("sl", fontName="Times-Bold", fontSize=9.6, leading=13,
                textColor=NAVY, alignment=TA_LEFT, spaceAfter=3)
stat_text = st("stx", fontName="Times-Italic", fontSize=9.9, leading=14,
               alignment=TA_JUSTIFY, spaceAfter=0)
note_text = st("nt", fontSize=9.9, leading=14, spaceAfter=0)

th = st("th", fontName="Times-Bold", fontSize=9.6, leading=12.5,
        textColor=colors.white, alignment=TA_LEFT, spaceAfter=0)
td = st("td", fontSize=9.3, leading=12.8, alignment=TA_LEFT, spaceAfter=0)
tdc = st("tdc", fontSize=9.3, leading=12.8, alignment=TA_CENTER, spaceAfter=0)

cover_kicker = st("ck", fontName="Times-Bold", fontSize=9.5, leading=13,
                  textColor=GOLD, alignment=TA_CENTER, spaceAfter=0)
cover_title = st("ctitle", fontName="Times-Bold", fontSize=29, leading=33,
                 textColor=NAVY, alignment=TA_CENTER, spaceAfter=0)
cover_unit = st("cunit", fontName="Times-Bold", fontSize=19, leading=24,
                textColor=GOLD, alignment=TA_CENTER, spaceAfter=0)
cover_sub = st("csub", fontName="Times-Italic", fontSize=11.8, leading=17.5,
               textColor=GREY, alignment=TA_CENTER, spaceAfter=0)
cover_small = st("csm", fontName="Times-Italic", fontSize=9.4, leading=13,
                 textColor=GREY, alignment=TA_CENTER, spaceAfter=0)
cover_scope = st("csc", fontSize=9.8, leading=14.4, alignment=TA_LEFT, spaceAfter=3)

toc_no = st("tn", fontName="Times-Bold", fontSize=10, leading=16, textColor=GOLD,
            alignment=TA_LEFT, spaceAfter=0)
toc_title = st("tt", fontName="Times-Roman", fontSize=10.4, leading=16,
               alignment=TA_LEFT, spaceAfter=0)
toc_page = st("tp", fontName="Times-Roman", fontSize=10, leading=16, textColor=GREY,
              alignment=2, spaceAfter=0)

# --------------------------------------------------------------------------
# Content helpers
# --------------------------------------------------------------------------


def P(text, style=body):
    return Paragraph(text, style)


def B(items):
    return [Paragraph(t, bullet, bulletText="\u2022") for t in items]


def N(items):
    return [Paragraph(t, numstyle, bulletText="%d." % (i + 1))
            for i, t in enumerate(items)]


def box(paras, bg=BOXBG, bar=NAVY):
    t = Table([[paras]], colWidths=[FULL], hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("BOX", (0, 0), (-1, -1), 0.4, RULE),
        ("LINEBEFORE", (0, 0), (0, -1), 2.4, bar),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 10),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    return t


def statute(label, text):
    return KeepTogether([Spacer(1, 4),
                         box([Paragraph(label, stat_label),
                              Paragraph(text, stat_text)], BLUEBG, NAVY),
                         Spacer(1, 8)])


def note(label, text):
    return KeepTogether([Spacer(1, 4),
                         box([Paragraph(label, note_text)], NOTEBG, GOLD),
                         Spacer(1, 8)])


def case(title, paras, principle):
    inner = [Paragraph(title, case_title)]
    inner += [Paragraph(x, case_body) for x in paras]
    inner.append(Paragraph("<b>Principle:</b> " + principle, case_body))
    return KeepTogether([Spacer(1, 4), box(inner, BOXBG, NAVY), Spacer(1, 8)])


def table(headers, rows, widths):
    data = [[Paragraph(h, th) for h in headers]]
    for r in rows:
        data.append([Paragraph(c, td) if i < len(r) - 1 or True else c
                     for i, c in enumerate(r)])
    t = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    t.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("GRID", (0, 0), (-1, -1), 0.45, RULE),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F7F8FB")]),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
    ]))
    return t


SECTIONS = [
    (1, "Vested and Contingent Interests"),
    (2, "Conditional Transfer and Its Kinds"),
    (3, "Doctrine of Election \u2014 Section 35"),
    (4, "Transfer by Ostensible Owner and Benami Transactions"),
    (5, "Feeding the Grant by Estoppel \u2014 Section 43"),
    (6, "Fraudulent Transfer \u2014 Section 53"),
    (7, "Doctrine of Lis Pendens \u2014 Section 52"),
    (8, "Doctrine of Part Performance \u2014 Section 53A"),
    (9, "Quick Revision: Statutory Provisions"),
    (10, "Landmark Cases"),
    (11, "Authoritative Sources and Accuracy Notes"),
]
TITLES = dict(SECTIONS)


def H1(num):
    p = Paragraph("%d.&nbsp;&nbsp;%s" % (num, TITLES[num]), h1)
    p._toc = (num, TITLES[num], "sec%d" % num)
    return [p, HRFlowable(width="100%", thickness=1.1, color=GOLD,
                          spaceBefore=3, spaceAfter=11)]


# --------------------------------------------------------------------------
# Document
# --------------------------------------------------------------------------


class Doc(BaseDocTemplate):
    def __init__(self, filename):
        BaseDocTemplate.__init__(
            self, filename, pagesize=A4,
            leftMargin=MARGIN, rightMargin=MARGIN, topMargin=TOP, bottomMargin=BOT,
            title="Transfer of Property Act, 1882 \u2014 Unit II",
            author="LL.B. Property Law \u2014 Study Notes",
            subject="Vested interests, conditional transfers, election, ostensible "
                    "ownership, benami, estoppel, lis pendens, part performance",
        )
        frame = Frame(self.leftMargin, self.bottomMargin,
                      PAGE_W - 2 * MARGIN, PAGE_H - TOP - BOT, id="f",
                      leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        self.addPageTemplates([PageTemplate(id="main", frames=[frame],
                                            onPageEnd=self.decorate)])
        self.tocpages = {}
        self.current = "Unit Overview"

    def afterFlowable(self, f):
        t = getattr(f, "_toc", None)
        if t:
            self.tocpages[t[2]] = self.page
            self.current = "%d. %s" % (t[0], t[1])

    def decorate(self, c, d):
        c.saveState()
        if d.page == 1:
            c.setFillColor(NAVY)
            c.rect(0, PAGE_H - 1.0 * cm, PAGE_W, 1.0 * cm, stroke=0, fill=1)
            c.rect(0, 0, PAGE_W, 0.55 * cm, stroke=0, fill=1)
            c.setFillColor(GOLD)
            c.rect(0, PAGE_H - 1.09 * cm, PAGE_W, 0.09 * cm, stroke=0, fill=1)
            c.rect(0, 0.55 * cm, PAGE_W, 0.06 * cm, stroke=0, fill=1)
        else:
            c.setFont("Times-Italic", 8.4)
            c.setFillColor(GREY)
            c.drawString(MARGIN, PAGE_H - 1.5 * cm,
                         "Transfer of Property Act, 1882  \u00b7  LL.B. Property Law  "
                         "\u00b7  Unit II")
            label = d.current
            while c.stringWidth(label, "Times-Italic", 8.4) > 200 and len(label) > 8:
                label = label[:-2]
            c.drawRightString(PAGE_W - MARGIN, PAGE_H - 1.5 * cm, label)
            c.setStrokeColor(RULE)
            c.setLineWidth(0.5)
            c.line(MARGIN, PAGE_H - 1.72 * cm, PAGE_W - MARGIN, PAGE_H - 1.72 * cm)
            c.line(MARGIN, 1.35 * cm, PAGE_W - MARGIN, 1.35 * cm)
            c.setFont("Times-Roman", 9)
            c.setFillColor(GREY)
            c.drawCentredString(PAGE_W / 2, 0.95 * cm, str(d.page))
        c.restoreState()


# --------------------------------------------------------------------------
# Story
# --------------------------------------------------------------------------


def cover():
    scope = [
        Paragraph("<b>Provisions covered</b>", cover_scope),
        Paragraph("Sections 19\u201330, 35 and 41\u201353A of the Transfer of "
                  "Property Act, 1882", cover_scope),
        Paragraph("The Prohibition of Benami Property Transactions Act, 1988 "
                  "(formerly the Benami Transactions (Prohibition) Act, 1988), as "
                  "amended in 2016", cover_scope),
        Paragraph("Eighteen landmark decisions of the Privy Council, the House of "
                  "Lords and the Supreme Court of India", cover_scope),
    ]
    st_ = [
        Spacer(1, 2.2 * cm),
        Paragraph("L L . B .   \u00b7   P R O P E R T Y   L A W", cover_kicker),
        Spacer(1, 0.55 * cm),
        Paragraph("TRANSFER OF PROPERTY ACT, 1882", cover_title),
        Spacer(1, 0.35 * cm),
        HRFlowable(width="32%", thickness=1.6, color=GOLD, hAlign="CENTER"),
        Spacer(1, 0.35 * cm),
        Paragraph("UNIT II", cover_unit),
        Spacer(1, 0.5 * cm),
        Paragraph("Creation of interests in property, conditional transfers, "
                  "protection of bona fide purchasers, fraudulent transfers, and the "
                  "doctrines governing pending litigation and part performance",
                  cover_sub),
        Spacer(1, 1.0 * cm),
        box(scope, BOXBG, GOLD),
        Spacer(1, 0.9 * cm),
        Paragraph("Statutory analysis  \u00b7  Illustrations  \u00b7  Comparison tables  "
                  "\u00b7  Case law", cover_small),
    ]
    return st_


def contents(pages):
    rows = []
    for num, title in SECTIONS:
        pg = pages.get("sec%d" % num)
        rows.append([Paragraph(str(num), toc_no),
                     Paragraph(title, toc_title),
                     Paragraph(str(pg) if pg else "\u2014", toc_page)])
    t = Table(rows, colWidths=[34, 372, 60], hAlign="LEFT")
    t.setStyle(TableStyle([
        ("LINEBELOW", (0, 0), (-1, -2), 0.3, colors.HexColor("#E4E7ED")),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
    ]))
    return [
        Paragraph("Contents", h1),
        HRFlowable(width="100%", thickness=1.1, color=GOLD,
                   spaceBefore=3, spaceAfter=14),
        t,
        Spacer(1, 22),
        Paragraph("Within each section: meaning of the concept, the statutory "
                  "provision, essential conditions, illustrations, exceptions, "
                  "judicial decisions and a conclusion.", body),
    ]


def overview():
    return [
        Paragraph("Unit Overview", h1),
        HRFlowable(width="100%", thickness=1.1, color=GOLD, spaceBefore=3,
                   spaceAfter=11),
        P("Unit II deals with the creation of interests in property, conditional "
          "transfers, protection of bona fide purchasers, fraudulent transfers and "
          "the doctrines governing pending litigation and part performance."),
        P("The most important statutory provisions are Sections 19\u201330, 35 and "
          "41\u201353A of the Transfer of Property Act, 1882. The Benami Transactions "
          "(Prohibition) Act, 1988, now renamed the Prohibition of Benami Property "
          "Transactions Act, 1988, is also important."),
        P("The explanations below begin with the basic meaning of each concept and "
          "then cover statutory provisions, essential conditions, illustrations, "
          "exceptions and judicial decisions."),
        Spacer(1, 6),
        Paragraph("How this unit is organised", h2),
        table(["No.", "Section of this document", "Focus"], [
            ["1", "Vested and Contingent Interests", "Sections 19, 21"],
            ["2", "Conditional Transfer and Its Kinds", "Sections 25\u201334; 10\u201312"],
            ["3", "Doctrine of Election", "Section 35"],
            ["4", "Ostensible Owner and Benami Transactions",
             "Section 41; PBPT Act, 1988"],
            ["5", "Feeding the Grant by Estoppel", "Section 43"],
            ["6", "Fraudulent Transfer", "Section 53"],
            ["7", "Doctrine of Lis Pendens", "Section 52"],
            ["8", "Doctrine of Part Performance", "Section 53A"],
            ["9\u201311", "Revision tables, case law and sources", "Examination aids"],
        ], [40, 236, 190]),
    ]


# ----------------------------- Section 1 ----------------------------------


def s1():
    out = H1(1)
    out += [
        Paragraph("1.1&nbsp;&nbsp;Introduction", h2),
        P("Sections 19 and 21 of the Transfer of Property Act, 1882 deal with two "
          "important types of interests in property: vested interest and contingent "
          "interest."),
        P("When property is transferred, the transferee may acquire an immediate "
          "legal interest even though possession or enjoyment is postponed. In other "
          "cases, the acquisition of the interest itself depends upon the happening or "
          "non-happening of an uncertain event."),
        P("This distinction is important because it determines the nature of the "
          "transferee\u2019s rights, their transferability and the consequences of "
          "death before possession."),

        Paragraph("1.2&nbsp;&nbsp;Vested Interest \u2014 Section 19", h2),
        Paragraph("Meaning", h3),
        P("A vested interest is an immediate and fixed legal right in property, "
          "although the right to enjoy or possess that property may arise at a future "
          "date. In simple language, the right has already been created, but its "
          "enjoyment may be postponed."),
        statute("Statutory provision \u2014 Section 19",
                "Where, on a transfer of property, an interest is created in favour "
                "of a person without specifying the time when it is to take effect, or "
                "where it is to take effect forthwith or on the happening of an event "
                "which must happen, such interest is vested, unless a contrary "
                "intention appears from the terms of the transfer."),
        P("Section 19 also provides that a vested interest is not defeated by the death "
          "of the transferee before he obtains possession."),
        Paragraph("Essential elements of vested interest", h3),
    ]
    out += N([
        "<b>Immediate creation of a legal interest:</b> the transferee obtains a "
        "present legal right in the property, even if possession is postponed.",
        "<b>Postponement of enjoyment does not prevent vesting:</b> the transferor may "
        "postpone possession until a particular date or until the death of another "
        "person.",
        "<b>The event must be certain:</b> if the interest is postponed until the "
        "happening of an event which must happen, the interest is generally vested.",
        "<b>Death before possession does not defeat the interest:</b> the interest "
        "ordinarily passes to the legal representatives or heirs of the deceased "
        "transferee, subject to the terms of the transfer and applicable succession law.",
        "<b>The intention of the transferor is important:</b> the terms of the "
        "instrument must be examined to determine whether an immediate interest was "
        "intended.",
    ])
    out += [
        Paragraph("Illustrations", h3),
        P("<b>Illustration 1:</b> A transfers property to B for life and thereafter to "
          "C absolutely. C acquires a vested interest immediately, although possession "
          "will be available only after B\u2019s death."),
        P("<b>Illustration 2:</b> A transfers property to B when B attains the age of "
          "25 years. If the transfer shows an intention to create an immediate interest "
          "with only possession postponed, the interest may be vested. The mere "
          "postponement of enjoyment until B attains 25 years does not necessarily "
          "make it contingent."),
        P("<b>Illustration 3:</b> A transfers property to B for life and thereafter to "
          "C. C dies during B\u2019s lifetime. C\u2019s vested interest does not "
          "ordinarily disappear merely because C dies before B; it passes to C\u2019s "
          "legal successors."),
        Paragraph("A special rule under Section 19", h3),
        P("The second paragraph of Section 19 provides that where an interest is to "
          "take effect on the happening of an event which is certain to happen, but the "
          "time of its happening is uncertain, the interest is vested."),
        P("<b>Example:</b> A transfers property to B for life and thereafter to C. The "
          "death of B is certain to happen, although the exact date is unknown. "
          "Therefore, C\u2019s interest is vested."),

        Paragraph("1.3&nbsp;&nbsp;Contingent Interest \u2014 Section 21", h2),
        Paragraph("Meaning", h3),
        P("A contingent interest is an interest created in favour of a person which "
          "becomes effective only upon the happening or non-happening of an uncertain "
          "specified event. The transferee does not obtain an unconditional vested "
          "right immediately; the acquisition of the interest depends upon a future "
          "uncertain event."),
        statute("Statutory provision \u2014 Section 21",
                "Where, on a transfer of property, an interest is created in favour "
                "of a person to take effect only on the happening of a specified "
                "uncertain event, or if a specified uncertain event does not happen, "
                "such person acquires a contingent interest. The interest becomes "
                "vested when the event happens or when its happening becomes "
                "impossible, as the case may be."),
        Paragraph("Essential elements of contingent interest", h3),
    ]
    out += N([
        "<b>Existence of an uncertain event:</b> the transfer must depend upon an "
        "event which may or may not happen.",
        "<b>No immediate unconditional right:</b> the transferee\u2019s interest "
        "depends upon fulfilment of the specified condition.",
        "<b>Fulfilment of the condition:</b> the interest becomes vested when the "
        "required event occurs or when the specified non-occurrence condition is "
        "satisfied.",
        "<b>Failure of the condition:</b> if the condition becomes impossible to "
        "fulfil, the contingent interest may fail, depending upon the terms of the "
        "transfer.",
    ])
    out += [Paragraph("Illustrations", h3)]
    out += [
        P("<b>Illustration 1:</b> A transfers property to B if B marries C. Marriage is "
          "uncertain. B acquires a contingent interest until the condition is "
          "fulfilled."),
        P("<b>Illustration 2:</b> A transfers property to B if B attains the age of 25 "
          "years. If B dies at the age of 22, without attaining the specified age, the "
          "condition is not fulfilled and the interest ordinarily fails."),
        P("<b>Illustration 3:</b> A transfers property to B if a particular ship "
          "returns from a voyage. The return of the ship is uncertain; therefore B "
          "acquires a contingent interest."),
        Paragraph("Exceptions and explanations under Section 21", h3),
        P("Section 21 contains two important rules:"),
    ]
    out += N([
        "<b>First:</b> where a person is entitled to an interest upon attaining a "
        "particular age, but the transfer also gives him the income arising from the "
        "property before that age or directs that the income be applied for his "
        "benefit, the interest is not treated as contingent merely because possession "
        "is postponed.",
        "<b>Second:</b> an interest created in favour of a person upon attaining a "
        "specified age may become vested under the statutory rules where the relevant "
        "conditions are satisfied.",
    ])
    out += [
        P("The exact terms of the instrument must therefore be examined before deciding "
          "whether an interest is vested or contingent."),

        Paragraph("1.4&nbsp;&nbsp;Difference between vested and contingent interests", h2),
        table(["Basis", "Vested interest", "Contingent interest"], [
            ["Section", "19", "21"],
            ["Nature", "Present fixed legal right",
             "Dependent on an uncertain event"],
            ["Creation", "Interest is already created",
             "Interest awaits fulfilment of a condition"],
            ["Event", "May depend on an event certain to happen",
             "Depends on an uncertain event"],
            ["Possession", "May be postponed", "Depends on the condition"],
            ["Death before possession",
             "Does not ordinarily defeat the interest",
             "May defeat it, depending on the condition"],
            ["Transferability", "Generally transferable, subject to law",
             "Generally transferable, subject to law and its conditional nature"],
            ["Example", "A transfers property to B after C\u2019s death",
             "A transfers property to B if B marries C"],
        ], [104, 186, 186]),

        Paragraph("1.5&nbsp;&nbsp;Landmark judicial decisions", h2),
        case("Rajes Kanta Roy v. Santi Debi (1957) \u2014 AIR 1957 SC 255", [
            "The Supreme Court examined the nature of an interest created under a "
            "settlement and considered whether the beneficiary had acquired a vested "
            "interest or merely a contingent interest.",
            "The Court emphasised that the intention of the transferor must be "
            "determined from the language of the instrument, read as a whole. The mere "
            "postponement of possession or enjoyment does not necessarily make an "
            "interest contingent.",
        ], "The distinction between vested and contingent interests depends primarily "
           "on the intention expressed in the instrument and the nature of the "
           "condition imposed."),
        case("F.M. Devaru Ganapathi Bhat v. Prabhakar Ganapathi Bhat (2004) \u2014 "
             "(2004) 2 SCC 504", [
            "The Supreme Court considered the interpretation of a disposition creating "
            "rights in property and the importance of determining whether the "
            "beneficiary\u2019s interest had already vested.",
            "The judgment is useful in understanding that the language of the "
            "instrument and the intention of the transferor are central to determining "
            "the nature of the interest.",
        ], "The legal nature of an interest must be determined by interpreting the "
           "entire instrument rather than isolating a single expression."),
        Paragraph("Conclusion", h2),
        P("Vested interest under Section 19 represents an existing legal right, "
          "although enjoyment may be postponed. Contingent interest under Section 21 "
          "depends upon an uncertain future event. The distinction is essential for "
          "determining ownership, inheritance and transferability of property rights."),
    ]
    return out


# ----------------------------- Section 2 ----------------------------------


def s2():
    out = H1(2)
    out += [
        Paragraph("2.1&nbsp;&nbsp;Introduction", h2),
        P("A conditional transfer is a transfer of property in which the creation, "
          "continuation or termination of an interest depends upon the fulfilment or "
          "non-fulfilment of a specified condition."),
        P("The Transfer of Property Act, 1882 recognises conditional transfers but "
          "imposes certain restrictions to prevent unlawful, impossible, immoral or "
          "unreasonable conditions. The main provisions governing conditional "
          "transfers are Sections 25\u201334."),
        Paragraph("Meaning of conditional transfer", h2),
        P("A conditional transfer means the transfer of property subject to a "
          "condition which may determine whether the interest will arise, continue or "
          "come to an end."),
        P("<b>Example:</b> A transfers a house to B on the condition that B completes "
          "his graduation. The transfer is subject to a condition."),
        Paragraph("Kinds of conditional transfers", h2),
    ]
    out += N(["Condition precedent.", "Condition subsequent.",
              "Conditional limitation."])

    out += [
        Paragraph("2.2&nbsp;&nbsp;Condition Precedent \u2014 Section 25", h2),
        P("<b>Meaning:</b> a condition precedent is a condition which must be fulfilled "
          "before the interest in the property can arise or become effective. The "
          "transferee does not acquire the intended interest until the specified "
          "condition is fulfilled."),
        statute("Statutory provision \u2014 Section 25",
                "An interest created on a transfer of property and dependent upon a "
                "condition fails if the fulfilment of the condition is impossible, "
                "forbidden by law, of such a nature that it would defeat the provisions "
                "of any law, fraudulent, involves or implies injury to the person or "
                "property of another, or is regarded by the Court as immoral or opposed "
                "to public policy."),
        Paragraph("Essential elements", h3),
    ]
    out += B([
        "The condition must be fulfilled before the interest takes effect.",
        "The condition must be legally possible.",
        "It must not be forbidden by law.",
        "It must not be fraudulent or immoral.",
        "It must not defeat the provisions of law or public policy.",
    ])
    out += [
        P("<b>Illustration:</b> A transfers property to B if B passes a specified "
          "examination. Until B fulfils the condition, the interest does not become "
          "effective."),
        P("<b>Invalid illustration:</b> A transfers property to B if B commits a "
          "criminal offence. Such a condition is unlawful and cannot be enforced."),

        Paragraph("2.3&nbsp;&nbsp;Condition Subsequent \u2014 Section 29", h2),
        P("<b>Meaning:</b> a condition subsequent is a condition which operates after an "
          "interest has already been created and may cause that interest to cease upon "
          "the occurrence of a specified event."),
        statute("Statutory provision \u2014 Section 29",
                "An ulterior disposition of the kind contemplated by Section 28 cannot "
                "take effect unless the condition is strictly fulfilled."),
        P("In other words, where the transferor creates an interest in favour of one "
          "person and provides that it will pass to another person if a specified event "
          "happens or does not happen, the subsequent disposition must satisfy the "
          "statutory requirement."),
        P("<b>Illustration:</b> A transfers property to B absolutely, but provides that "
          "if B marries during A\u2019s lifetime, the property shall pass to C. The "
          "subsequent disposition is subject to the applicable statutory rules."),

        Paragraph("2.4&nbsp;&nbsp;Conditional Limitation \u2014 Section 28", h2),
        P("<b>Meaning:</b> a conditional limitation is a transfer in which an interest "
          "is created in favour of one person but is designed to shift to another "
          "person upon the happening or non-happening of a specified uncertain event."),
        statute("Statutory provision \u2014 Section 28",
                "On a transfer of property, an interest may be created in favour of one "
                "person with a provision that, upon the happening or non-happening of a "
                "specified uncertain event, it shall pass to another person. Such a "
                "transfer is subject to the rules contained in Sections 10, 12, 21, 22, "
                "23, 24, 25, 27 and 29."),
        P("<b>Illustration:</b> A transfers property to B, but provides that if B dies "
          "without children, the property shall pass to C. The transfer to C is subject "
          "to the terms of the instrument and the statutory restrictions."),

        Paragraph("2.5&nbsp;&nbsp;Other important statutory provisions", h2),
        P("<b>Section 10 \u2014 Condition restraining alienation:</b> where property is "
          "transferred subject to an absolute restriction prohibiting the transferee "
          "from disposing of or parting with his interest, the condition is generally "
          "void. However, a lease may contain a condition restricting the lessee\u2019s "
          "right to transfer his interest for the benefit of the lessor or persons "
          "claiming under him."),
        P("<b>Section 11 \u2014 Restriction repugnant to interest created:</b> where an "
          "absolute interest is created in favour of a person, a direction restricting "
          "the manner in which that person must enjoy the property is generally void, "
          "subject to the statutory exception concerning directions intended to secure "
          "beneficial enjoyment of another property."),
        P("<b>Section 12 \u2014 Condition making interest determinable on insolvency or "
          "attempted alienation:</b> a condition providing that an interest shall cease "
          "upon the transferee becoming insolvent or attempting to transfer the "
          "property is generally void. The section contains an exception concerning "
          "certain leases for the benefit of the lessor."),
        P("<b>Section 26 \u2014 Fulfilment of condition precedent:</b> where a condition "
          "precedent requires the performance of an act and no time is specified for "
          "performance, it may be fulfilled within the time prescribed by law, subject "
          "to the statutory rule."),
        P("<b>Section 27 \u2014 Conditional transfer to one person with ulterior "
          "disposition to another:</b> where an interest is created in favour of one "
          "person and an ulterior disposition is provided in favour of another upon "
          "failure of the prior disposition, the ulterior disposition may take effect "
          "if the statutory requirements are fulfilled."),
        P("<b>Section 30 \u2014 Invalid ulterior disposition:</b> if an ulterior "
          "disposition is invalid, the prior disposition is not necessarily affected "
          "by that invalidity."),
        P("<b>Section 31 \u2014 Condition making interest determinable on happening of "
          "an uncertain event:</b> an interest may be created with a provision that it "
          "shall cease upon the happening of a specified uncertain event."),
        P("<b>Section 32 \u2014 Such condition must not be invalid:</b> a condition "
          "under Section 31 must not be one which is invalid under the provisions of "
          "law."),
        P("<b>Section 33 \u2014 Condition requiring performance of an act without "
          "specifying time:</b> where a transfer requires an act to be performed but "
          "specifies no time, the condition is governed by the statutory rules relating "
          "to fulfilment."),
        P("<b>Section 34 \u2014 Condition requiring performance of an act with a "
          "specified time:</b> where a transfer requires an act to be performed within "
          "a specified time, the law provides rules concerning fulfilment and the "
          "consequences of prevention or non-performance."),

        Paragraph("2.6&nbsp;&nbsp;Condition precedent and condition subsequent compared",
                  h2),
        table(["Basis", "Condition precedent", "Condition subsequent"], [
            ["Meaning", "Must be fulfilled before interest arises",
             "Operates after interest is created"],
            ["Nature", "Creates or activates interest",
             "May terminate an existing interest"],
            ["Legal effect", "Non-fulfilment may prevent vesting",
             "Fulfilment may cause determination"],
            ["Relevant provision", "Section 25 and related provisions",
             "Sections 28\u201334"],
            ["Example", "Property to B if B marries C",
             "Property to B, but to C if a specified event occurs"],
        ], [104, 186, 186]),

        Paragraph("2.7&nbsp;&nbsp;Landmark judicial decision", h2),
        case("Rajes Kanta Roy v. Santi Debi (1957) \u2014 AIR 1957 SC 255", [
            "The Supreme Court considered the nature of rights created under a "
            "settlement and the legal effect of conditions attached to the transfer.",
            "The judgment illustrates the importance of interpreting the entire "
            "instrument to determine whether a condition merely postpones enjoyment or "
            "actually determines the creation or termination of an interest.",
        ], "The legal effect of a condition must be determined from the intention and "
           "language of the transfer instrument."),
        Paragraph("Conclusion", h2),
        P("Conditional transfers are recognised under the Transfer of Property Act, but "
          "their validity depends upon compliance with statutory restrictions. Sections "
          "25\u201334 regulate conditions precedent, subsequent dispositions, "
          "conditional limitations and the consequences of fulfilment or failure of "
          "conditions."),
    ]
    return out


# ----------------------------- Section 3 ----------------------------------


def s3():
    out = H1(3)
    out += [
        Paragraph("3.1&nbsp;&nbsp;Introduction", h2),
        P("The Doctrine of Election is an important principle of property law based on "
          "the rule that a person cannot accept and reject the same transaction at the "
          "same time."),
        P("The doctrine applies when a person transfers property belonging to someone "
          "else and, through the same transaction, confers a benefit upon the actual "
          "owner of that property. The actual owner must choose whether to accept the "
          "transfer or reject it; he cannot retain the benefit under the transaction "
          "while refusing to recognise the transfer of his property."),
        Paragraph("Meaning", h2),
        P("The Doctrine of Election means that a person must choose between two "
          "inconsistent rights available under the same transaction. If he accepts one, "
          "he cannot claim the other. The principle is expressed in the maxim:"),
        note("<i>Qui approbat non reprobat.</i><br/>A person cannot approve and "
             "disapprove the same transaction.", ""),
        statute("Statutory provision \u2014 Section 35",
                "Where a person professes to transfer property which he has no right to "
                "transfer and, as part of the same transaction, confers a benefit upon "
                "the actual owner of that property, the owner must elect either to "
                "confirm the transfer or to dissent from it."),
        P("If the owner dissents, he must relinquish the benefit conferred upon him, and "
          "that benefit reverts to the transferor or his representative as if it had not "
          "been disposed of. However, the section also contains provisions protecting a "
          "disappointed transferee in specified circumstances."),
        Paragraph("Essential conditions of the Doctrine of Election", h2),
    ]
    out += N([
        "<b>Transfer of property belonging to another person:</b> the transferor must "
        "profess to transfer property over which he has no right.",
        "<b>Conferment of benefit:</b> the same transaction must confer some benefit "
        "upon the actual owner of the property.",
        "<b>Both acts must form part of the same transaction:</b> the transfer and the "
        "benefit must be connected with one transaction.",
        "<b>The owner must have knowledge of the circumstances:</b> the person must be "
        "aware of the facts which make the choice necessary.",
        "<b>There must be an election:</b> the owner must choose either to accept the "
        "transfer or reject it.",
        "<b>Inconsistent rights cannot be accepted simultaneously:</b> the owner cannot "
        "retain the benefit while rejecting the burden imposed by the same transaction.",
    ])
    out += [
        Paragraph("Illustration under Section 35", h2),
        P("A owns a farm worth Rs 8 lakh. B, who has no ownership over the farm, "
          "executes a gift deed transferring the farm to C. In the same deed, B gives "
          "Rs 10 lakh to A. A is required to make an election."),
    ]
    out += B([
        "<b>Option 1 \u2014 If A confirms the transfer:</b> A accepts the transaction "
        "and the farm passes to C. A can retain the benefit of Rs 10 lakh.",
        "<b>Option 2 \u2014 If A rejects the transfer:</b> A retains his farm but must "
        "relinquish the benefit of Rs 10 lakh.",
    ])
    out += [
        P("The benefit relinquished by A reverts to B or B\u2019s representative, "
          "subject to the statutory provisions."),
        Paragraph("Important rules relating to election", h2),
    ]
    out += N([
        "<b>Election may be express or implied:</b> the owner may clearly communicate "
        "his choice or his conduct may demonstrate acceptance.",
        "<b>Acceptance of benefit:</b> where a person knowingly accepts a benefit under "
        "the transaction, his conduct may amount to an election to confirm the "
        "transaction.",
        "<b>Knowledge is essential:</b> election cannot ordinarily be inferred where "
        "the person has no knowledge of the circumstances giving rise to the choice.",
        "<b>Failure to elect:</b> Section 35 provides rules where the owner does not "
        "make an election within a reasonable time after being called upon to do so.",
        "<b>Special protection for certain owners:</b> the section contains a rule for "
        "a person who takes no direct benefit under the transaction and also provides "
        "special protection in cases involving disability.",
    ])
    out += [
        Paragraph("Exceptions and qualifications", h2),
        P("The Doctrine of Election does not apply merely because two rights are "
          "available to a person. There must be an inconsistent choice arising from the "
          "same transaction."),
        P("A person cannot be forced to elect without the knowledge required by law. The "
          "section also protects the disappointed transferee by providing for "
          "compensation or payment of value in the circumstances specified in its "
          "provisos."),
        Paragraph("Landmark judicial decisions", h2),
        case("C. Beepathuma v. Velasari Shankaranarayana Kadambolithaya (1964) \u2014 "
             "AIR 1965 SC 241", [
            "The Supreme Court explained the principle of election and the rule that a "
            "person cannot accept and reject the same instrument.",
            "The Court considered the relationship between the rights created by a "
            "transaction and the obligations which accompany the acceptance of its "
            "benefits. It explained that a person who accepts a benefit under an "
            "instrument must also accept the corresponding burden where the doctrine "
            "applies.",
        ], "A person cannot approbate and reprobate the same instrument."),
        case("Codrington v. Codrington (1875) \u2014 LR 7 HL 854", [
            "This English decision is an important historical authority on the Doctrine "
            "of Election.",
            "The House of Lords considered circumstances in which a person receives a "
            "benefit under an instrument while the same instrument attempts to dispose "
            "of property belonging to that person. The decision illustrates the "
            "equitable basis of election: a person cannot retain the advantage of an "
            "instrument while rejecting the disposition which forms part of the same "
            "transaction.",
        ], "Acceptance of a benefit under a transaction may require acceptance of its "
           "corresponding burden."),
        Paragraph("Conclusion", h2),
        P("The Doctrine of Election under Section 35 prevents a person from accepting the "
          "benefit of a transaction while rejecting its corresponding obligation. It "
          "promotes fairness, consistency and good faith in property transactions."),
    ]
    return out


# ----------------------------- Section 4 ----------------------------------


def s4():
    out = H1(4)
    out += [
        Paragraph("4.1&nbsp;&nbsp;Transfer by Ostensible Owner \u2014 Section 41", h2),
        Paragraph("Introduction", h3),
        P("In property transactions, sometimes a person appears to be the owner of "
          "property even though the real ownership belongs to another person. Such a "
          "person is known as an ostensible owner."),
        P("Section 41 protects a bona fide purchaser who purchases property from an "
          "ostensible owner after taking reasonable care to ascertain the transferor\u2019s "
          "authority and acting in good faith."),
        Paragraph("Meaning of ostensible owner", h3),
        P("An ostensible owner is a person who appears to be the owner of immovable "
          "property, although he is not its real owner. He possesses the outward "
          "appearance of ownership with the consent, express or implied, of the persons "
          "interested in the property."),
        P("<b>Example:</b> A owns a house but allows B to appear as its owner and permits "
          "B to deal with the property as owner. B subsequently sells the house to C, "
          "who purchases it for consideration after reasonable inquiry and in good "
          "faith. Section 41 may protect C if all statutory conditions are satisfied."),
        statute("Statutory provision \u2014 Section 41",
                "Where, with the express or implied consent of the persons interested "
                "in immovable property, a person is the ostensible owner and transfers "
                "the property for consideration, the transfer shall not be voidable "
                "merely because the transferor was not authorised to make it."),
        P("The protection is available only when the transferee (1) takes reasonable "
          "care to ascertain that the transferor had power to make the transfer; and "
          "(2) acts in good faith."),
        Paragraph("Essential conditions of Section 41", h3),
    ]
    out += N([
        "<b>Transferor must be an ostensible owner:</b> the person transferring the "
        "property must appear to be its owner, although the real ownership belongs to "
        "another person.",
        "<b>Consent of the real owner:</b> the ostensible ownership must exist with the "
        "express or implied consent of the persons interested in the property. This is "
        "an essential requirement; mere possession or unauthorised assertion of "
        "ownership does not automatically create ostensible ownership under Section 41.",
        "<b>Transfer must be for consideration:</b> a gratuitous transferee cannot "
        "ordinarily claim protection under Section 41.",
        "<b>Reasonable care:</b> the purchaser must make proper inquiries to ascertain "
        "whether the transferor has authority to transfer the property.",
        "<b>Good faith:</b> the transferee must act honestly and without knowledge of "
        "the defect in the transferor\u2019s title.",
    ])
    out += [
        P("Inquiries relevant to reasonable care may include examination of title "
          "documents, verification of registration records, inspection of the property, "
          "inquiry into the possession of occupants, and verification of relevant "
          "revenue and other records."),
        Paragraph("Illustration", h3),
        P("A is the real owner of a house but permits B to hold himself out as its "
          "owner. B sells the house to C for a reasonable price. C examines the title "
          "documents, verifies the relevant records and makes reasonable inquiries. C "
          "purchases the property honestly without knowledge of B\u2019s lack of "
          "ownership. If the statutory conditions are fulfilled, C may be protected "
          "under Section 41."),
        Paragraph("Difference between real owner and ostensible owner", h3),
        table(["Basis", "Real owner", "Ostensible owner"], [
            ["Ownership", "Has the actual legal ownership", "Appears to be owner"],
            ["Title", "Possesses the relevant title", "May lack actual title"],
            ["Position", "Actual ownership", "Outward appearance of ownership"],
            ["Section", "General property law", "Section 41"],
            ["Protection", "Ownership rights",
             "Conditional statutory protection for qualifying transferee"],
        ], [104, 186, 186]),
        Paragraph("Landmark judicial decisions", h3),
        case("Ramcoomar Koondoo v. Macqueen (1872) \u2014 18 WR 166 (Privy Council)", [
            "This is an important historical decision concerning the protection of "
            "purchasers who rely upon the apparent ownership of property.",
            "The Privy Council considered the circumstances in which a person appears to "
            "be the owner and another person purchases the property relying upon that "
            "appearance. The decision helped establish the equitable basis for "
            "protecting purchasers who act honestly and reasonably in property "
            "transactions.",
        ], "The conduct and representations of the real owner may be relevant when "
           "determining whether a purchaser should be protected."),
        case("Hardev Singh v. Gurmail Singh (2007) \u2014 (2007) 2 SCC 404", [
            "The Supreme Court examined the legal requirements of transfer under Section "
            "41 and the protection available to a transferee dealing with an ostensible "
            "owner.",
            "The Court emphasised that the protection of Section 41 is conditional and "
            "cannot be claimed merely because the transferor appeared to be the owner. "
            "The statutory requirements concerning the consent of interested persons, "
            "consideration, reasonable care and good faith must be satisfied.",
        ], "A purchaser claiming protection under Section 41 must establish the "
           "essential statutory conditions."),
        case("R.K. Mohammed Ubaidullah v. Hajee C. Abdul Wahab (2000) \u2014 "
             "(2000) 6 SCC 402", [
            "The Supreme Court explained the importance of making proper inquiries where "
            "another person is in actual possession of the property.",
            "A purchaser cannot ignore the rights of a person in possession and claim "
            "to have acted with reasonable care without investigating the nature of "
            "that possession.",
        ], "Reasonable inquiry into possession and existing interests is important when "
           "determining whether a purchaser acted in good faith."),
        P("Section 41 protects a bona fide purchaser who purchases immovable property "
          "from an ostensible owner with the consent of the real owner, after taking "
          "reasonable care and acting in good faith. The provision balances the rights "
          "of the real owner with the protection of innocent purchasers."),

        Paragraph("4.2&nbsp;&nbsp;Benami Transactions \u2014 the PBPT Act, 1988", h2),
        Paragraph("Introduction", h3),
        P("The concept of benami transactions is closely connected with property "
          "ownership and the distinction between the person in whose name property is "
          "held and the person who actually provides the consideration."),
        P("The word <i>Benami</i> means \u2018without a name\u2019 or \u2018in another "
          "person\u2019s name\u2019. A benami transaction generally involves property "
          "being held in the name of one person while the consideration is provided by "
          "another person, with the intention and legal consequences governed by the "
          "applicable statutory definition."),
        note("<b>Important statutory development:</b> the original Benami Transactions "
             "(Prohibition) Act, 1988 was substantially amended by the Benami "
             "Transactions (Prohibition) Amendment Act, 2016, which came into force on "
             "1 November 2016. Its present name is the Prohibition of Benami Property "
             "Transactions Act, 1988 (PBPT Act).", ""),
        Paragraph("Meaning of benami transaction \u2014 Section 2(9)", h3),
        P("Section 2(9) defines a benami transaction through specified categories. "
          "Broadly, the definition includes:"),
    ]
    out += N([
        "<b>Property held by one person, consideration provided by another:</b> a "
        "transaction where property is transferred to or held by a person and the "
        "consideration is provided by another person, and the property is held for the "
        "immediate or future benefit of the person providing the consideration, subject "
        "to statutory exceptions.",
        "<b>Transactions involving fictitious persons:</b> transactions where the person "
        "in whose name the property is held is fictitious.",
        "<b>Transactions involving denial of ownership:</b> transactions where the "
        "person in whose name the property is held denies or does not know of such "
        "ownership.",
        "<b>Transactions where the consideration provider is not traceable or is "
        "fictitious.</b>",
    ])
    out += [
        P("The statutory definition contains important exceptions; therefore, not every "
          "transaction involving payment by one person and ownership in another "
          "person\u2019s name is benami."),
        Paragraph("Statutory exceptions under Section 2(9)", h3),
    ]
    out += N([
        "<b>Hindu Undivided Family:</b> property held by a Karta or member of a Hindu "
        "Undivided Family for the benefit of the family, where consideration is provided "
        "from known sources of the HUF.",
        "<b>Fiduciary capacity:</b> property held by a person standing in a fiduciary "
        "capacity for another person, including specified relationships such as trustee, "
        "executor, partner, director and other notified fiduciary relationships.",
        "<b>Spouse or child:</b> property held in the name of a spouse or child where "
        "consideration is provided from the known sources of the individual.",
        "<b>Brother, sister, lineal ascendant or descendant:</b> property held jointly "
        "with a brother, sister or lineal ascendant or descendant, where the persons "
        "appear as joint owners and consideration is provided from the individual\u2019s "
        "known sources.",
        "<b>Certain notified arrangements:</b> other transactions falling within the "
        "statutory exclusions, including specified notified arrangements.",
    ])
    out += [
        note("<b>Important:</b> these exceptions must be applied strictly according to "
             "the wording of Section 2(9). The source of consideration, the relationship "
             "between parties, the manner of holding and the applicable statutory "
             "conditions must all be examined.", ""),
        Paragraph("Important provisions of the Benami Act", h3),
    ]
    out += B([
        "<b>Section 3 \u2014 Prohibition of benami transactions:</b> prohibits entering "
        "into benami transactions and provides for punishment under the Act.",
        "<b>Section 4 \u2014 Prohibition of right to recover property held benami:</b> a "
        "person claiming to be the real owner is generally prohibited from bringing a "
        "suit, claim or action to enforce rights in respect of property held benami. The "
        "section also restricts reliance on such ownership as a defence, subject to "
        "statutory provisions.",
        "<b>Section 5 \u2014 Property held benami liable to confiscation:</b> property "
        "which is the subject matter of a benami transaction is liable to confiscation "
        "in accordance with the Act.",
        "<b>Section 6 \u2014 Prohibition on re-transfer:</b> prohibits a benamidar from "
        "re-transferring benami property to the beneficial owner or a person acting on "
        "the beneficial owner\u2019s behalf, subject to the statutory exception.",
        "<b>Section 24 \u2014 Notice and attachment:</b> provides the procedure for "
        "notice and provisional attachment in cases involving alleged benami property.",
        "<b>Section 26 \u2014 Adjudication:</b> provides for adjudication of benami "
        "property proceedings.",
        "<b>Section 27 \u2014 Confiscation:</b> provides for confiscation of property "
        "held benami, subject to the statutory procedure.",
        "<b>Section 53 \u2014 Punishment for benami transactions:</b> provides punishment "
        "for specified benami transactions entered into to defeat the provisions of law, "
        "avoid payment of statutory dues or avoid payment to creditors.",
    ])
    out += [
        Paragraph("Landmark judicial decisions", h3),
        case("Thakur Bhim Singh v. Thakur Kan Singh (1980) \u2014 (1980) 3 SCC 72", [
            "The Supreme Court considered the distinction between ostensible ownership "
            "and real ownership in a benami transaction.",
            "The Court explained that the determination of whether a transaction is "
            "benami depends upon the real intention of the parties at the time of "
            "purchase. Relevant considerations include the source of purchase money, the "
            "nature and possession of the property, the motive for the transaction, the "
            "relationship between the parties, the conduct of the parties and the "
            "custody of title deeds.",
        ], "The intention of the parties and the surrounding circumstances are important "
           "in determining the true nature of an alleged benami transaction."),
        case("Valliammal v. Subramaniam (2004) \u2014 (2004) 7 SCC 233", [
            "The Supreme Court explained the principles used to determine whether a "
            "property transaction is benami.",
            "The Court emphasised that the source of consideration is an important factor "
            "but is not necessarily conclusive by itself. The Court examined the "
            "circumstances surrounding the transaction, including possession, motive, "
            "relationship and conduct of the parties.",
        ], "No single circumstance is conclusive; the entire evidence must be examined "
           "to determine whether a transaction is benami."),
        case("Union of India v. Ganpati Dealcom Pvt. Ltd. (2022) \u2014 (2023) 3 SCC 315",
             [
                 "The Supreme Court examined the constitutional validity and retrospective "
                 "operation of important provisions introduced by the 2016 amendment to "
                 "the Benami Act.",
                 "The judgment is important because it considered the effect of the "
                 "amended confiscation and penal provisions on transactions entered into "
                 "before the amendment.",
             ], "The 2016 amendment significantly strengthened the prohibition, "
                "investigation, attachment and confiscation framework governing benami "
                "property."),
        note("<b>Subsequent development:</b> the Supreme Court reviewed its 2022 decision "
             "in <i>Union of India v. Ganpati Dealcom Pvt. Ltd.</i> in 2024 and recalled "
             "the earlier judgment, directing fresh adjudication. The 2022 ruling should "
             "therefore not be presented as the final operative authority on the "
             "constitutional questions; the subsequent proceedings and current statutory "
             "position must be distinguished.", ""),
        Paragraph("Difference between ostensible ownership and benami transaction", h3),
        table(["Basis", "Ostensible ownership", "Benami transaction"], [
            ["Provision", "Section 41, TPA", "PBPT Act, 1988"],
            ["Meaning", "A person appears to be the owner with the real owner\u2019s "
                        "consent",
             "Property is held through another person\u2019s name in circumstances "
             "covered by Section 2(9)"],
            ["Main purpose", "Protects qualifying bona fide purchasers",
             "Prohibits specified benami arrangements"],
            ["Consideration", "Transfer must be for consideration",
             "Governed by statutory definition and exceptions"],
            ["Consent", "Consent of persons interested is essential",
             "Consent alone does not determine the statutory classification"],
            ["Legal effect", "Qualifying transfer may be protected",
             "Prohibited transactions attract statutory consequences"],
        ], [104, 186, 186]),
        Paragraph("Conclusion", h2),
        P("Section 41 of the Transfer of Property Act protects certain bona fide "
          "purchasers dealing with ostensible owners. The Prohibition of Benami Property "
          "Transactions Act, 1988 separately prohibits specified benami arrangements and "
          "provides for attachment, adjudication, confiscation and punishment."),
    ]
    return out


# ----------------------------- Section 5 ----------------------------------


def s5():
    out = H1(5)
    out += [
        Paragraph("5.1&nbsp;&nbsp;Introduction", h2),
        P("The Doctrine of Feeding the Grant by Estoppel is an important principle of "
          "property law which protects a transferee when a transferor fraudulently or "
          "erroneously represents that he has authority to transfer property, although "
          "he does not actually possess the required interest at that time."),
        P("If the transferor subsequently acquires the interest which he previously "
          "represented himself as having, the transferee may claim the benefit of that "
          "subsequently acquired interest. This doctrine is contained in Section 43 of "
          "the Transfer of Property Act, 1882."),
        Paragraph("Meaning", h2),
        P("Feeding the Grant by Estoppel means that where a person transfers property by "
          "falsely or mistakenly representing that he has a present right to transfer "
          "it, and subsequently acquires an interest in that property, the transferee "
          "may elect to have the transfer operate upon the newly acquired interest. The "
          "doctrine prevents the transferor from denying his earlier representation "
          "after the transferee has acted upon it."),
        P("<b>Illustration:</b> A represents that he is the owner of a property and sells "
          "it to B for consideration. At the time of sale, A has no ownership. "
          "Subsequently, A inherits the property from its actual owner. B may claim the "
          "benefit of A\u2019s subsequently acquired interest under Section 43, subject "
          "to its statutory conditions."),
        statute("Statutory provision \u2014 Section 43",
                "Where a person fraudulently or erroneously represents that he is "
                "authorised to transfer certain immovable property and professes to "
                "transfer it for consideration, the transfer shall, at the option of the "
                "transferee, operate on any interest which the transferor may "
                "subsequently acquire in that property, so long as the contract of "
                "transfer subsists."),
        P("The section also protects the rights of a subsequent transferee for "
          "consideration who acquires the property in good faith and without notice of "
          "the earlier transferee\u2019s option."),
        Paragraph("Essential conditions of Section 43", h2),
    ]
    out += N([
        "<b>Fraudulent or erroneous representation:</b> the transferor must represent "
        "that he is authorised to transfer the property, although he does not possess "
        "the necessary title or authority at that time.",
        "<b>Transferor must profess to transfer the property:</b> there must be an "
        "actual transaction purporting to transfer the property.",
        "<b>Transfer must be for consideration:</b> a purely gratuitous transfer is not "
        "covered by Section 43.",
        "<b>Subsequent acquisition of interest:</b> the transferor must subsequently "
        "acquire the interest which he previously represented himself as having.",
        "<b>The transferee must exercise the option:</b> the subsequent interest does "
        "not automatically pass in every case.",
        "<b>The contract must subsist:</b> the option is available so long as the "
        "contract of transfer subsists.",
        "<b>Protection of subsequent bona fide transferee:</b> a subsequent transferee "
        "for consideration, acting in good faith and without notice of the earlier "
        "transferee\u2019s right, is protected by the statutory exception.",
    ])
    out += [
        Paragraph("Illustration", h2),
        P("A owns no property but represents to B that he is the absolute owner of a "
          "particular house. B believes A\u2019s representation and purchases the house "
          "for Rs 20 lakh. After the transaction, A inherits the same house from his "
          "father. Under Section 43, B may elect to claim the benefit of the interest "
          "subsequently acquired by A."),
        P("However, if A has already transferred the property to C for consideration, and "
          "C has acted in good faith without notice of B\u2019s earlier transaction, C "
          "may be protected under Section 43."),
        Paragraph("Doctrine of Feeding the Grant and Doctrine of Estoppel", h2),
        P("The doctrine is based on the principle of estoppel. Estoppel prevents a person "
          "from denying a representation upon which another person has relied and "
          "altered his position. Section 43 applies this principle specifically to "
          "property transfers where the transferor subsequently acquires the interest he "
          "previously represented himself as possessing."),
        Paragraph("Difference between Section 6(a) and Section 43", h2),
        P("This distinction is extremely important for examinations."),
        table(["Basis", "Section 6(a)", "Section 43"], [
            ["Subject", "<i>Spes successionis</i>", "Feeding the grant by estoppel"],
            ["Meaning", "Mere chance of succession",
             "Transfer based on representation of present authority"],
            ["Consideration", "Mere expectancy cannot be transferred",
             "Transfer must be for consideration"],
            ["Subsequent acquisition",
             "Does not make the original expectancy transferable retrospectively by "
             "itself",
             "May benefit the earlier transferee"],
            ["Legal nature", "Prohibits transfer of a mere possibility",
             "Protects transferee through estoppel"],
            ["Example", "Son sells expected inheritance while father is alive",
             "A sells property claiming ownership and later inherits it"],
        ], [104, 186, 186]),
        Paragraph("Landmark judicial decision", h2),
        case("Jumma Masjid, Mercara v. Kodimaniandra Deviah (1962) \u2014 AIR 1962 SC 847",
             [
                 "<b>Facts:</b> certain persons claimed that they were entitled to "
                 "property as reversioners and transferred the property for "
                 "consideration. At the time of the transfer, they did not possess the "
                 "actual title they had represented themselves as possessing. "
                 "Subsequently, they acquired the title to the property. The dispute "
                 "concerned whether the transferee could claim the benefit of the "
                 "subsequently acquired interest under Section 43.",
                 "<b>Decision:</b> the Supreme Court explained that Section 43 is based "
                 "on the principle of estoppel. Where a transferor represents that he has "
                 "a present and transferable interest, receives consideration and the "
                 "transferee acts upon that representation, the transfer may operate upon "
                 "the interest subsequently acquired by the transferor.",
                 "The Court also distinguished Section 43 from Section 6(a). Section 6(a) "
                 "prohibits the transfer of a mere chance of succession, whereas Section "
                 "43 operates where a person represents that he possesses a present "
                 "transferable interest.",
             ], "A person who represents that he has a present right to transfer property "
                "cannot subsequently deny that representation against a transferee who "
                "acted upon it, where the conditions of Section 43 are fulfilled."),
        Paragraph("Conclusion", h2),
        P("Section 43 protects a transferee who purchases property for consideration on "
          "the basis of a fraudulent or erroneous representation of present authority. "
          "If the transferor subsequently acquires the interest, the transferee may elect "
          "to claim that interest, subject to the statutory protection of subsequent bona "
          "fide purchasers."),
    ]
    return out


# ----------------------------- Section 6 ----------------------------------


def s6():
    out = H1(6)
    out += [
        Paragraph("6.1&nbsp;&nbsp;Introduction", h2),
        P("A fraudulent transfer is a transfer of property made with the intention of "
          "defeating or delaying the lawful claims of creditors or, in certain "
          "circumstances, made without consideration to defraud a subsequent transferee."),
        P("The Transfer of Property Act, 1882 deals with fraudulent transfers under "
          "Section 53. The primary object of this provision is to protect creditors and "
          "persons having legitimate claims against the transferor."),
        Paragraph("Meaning", h2),
        P("A fraudulent transfer means a transfer of property made with an intention to "
          "defeat or delay creditors, or a transfer made without consideration with the "
          "intention of defrauding a subsequent transferee."),
        P("The law does not permit a debtor to defeat the lawful rights of creditors by "
          "secretly transferring or disposing of property."),
        Paragraph("Statutory provision \u2014 Section 53", h2),
        P("<b>Section 53(1) \u2014 Transfer to defeat or delay creditors:</b> every "
          "transfer of immovable property made with intent to defeat or delay the "
          "creditors of the transferor shall be voidable at the option of any creditor "
          "so defeated or delayed. However, the section protects a transferee who takes "
          "the property in good faith and for consideration; nothing in this subsection "
          "shall impair the rights of a transferee in good faith and for consideration."),
        note("<b>Important:</b> a fraudulent transfer is generally voidable, not "
             "automatically void. It remains effective unless avoided in accordance with "
             "law by a creditor whose rights have been defeated or delayed.", ""),
        P("<b>Section 53(2) \u2014 Transfer without consideration to defraud a subsequent "
          "transferee:</b> transfers of immovable property made without consideration "
          "with the intention of defrauding a subsequent transferee are voidable at the "
          "option of the subsequent transferee. This provision protects a person who "
          "subsequently acquires an interest in the property for value against an "
          "earlier fraudulent gratuitous transfer."),
        Paragraph("Essential conditions of fraudulent transfer", h2),
    ]
    out += N([
        "There must be a transfer of immovable property falling within the scope of "
        "Section 53.",
        "Under Section 53(1), the transfer must be made with the intention of defeating "
        "or delaying creditors.",
        "There must be a creditor whose rights are affected \u2014 a creditor must show "
        "that the transaction defeats or delays the recovery of the debt.",
        "The transfer must be voidable; it is not automatically void merely because a "
        "creditor alleges fraud.",
        "A transferee who acquires the property in good faith and for consideration is "
        "protected by the statutory provision.",
    ])
    out += [
        Paragraph("Meaning of defeating or delaying creditors", h2),
        P("<b>Defeating creditors:</b> preventing creditors from recovering their lawful "
          "dues by removing property from the reach of recovery."),
        P("<b>Delaying creditors:</b> intentionally obstructing or postponing the "
          "recovery of debts."),
        Paragraph("Illustrations", h2),
        P("<b>Illustration 1 \u2014 Fraudulent transfer to defeat creditors:</b> A owes "
          "Rs 50 lakh to several creditors. To avoid repayment, A transfers his only "
          "valuable house to his brother without receiving genuine consideration. The "
          "transfer is made with the intention of preventing creditors from recovering "
          "their dues. The creditors whose rights are defeated or delayed may challenge "
          "the transfer under Section 53(1)."),
        P("<b>Illustration 2 \u2014 Transfer without consideration to defraud a "
          "subsequent transferee:</b> A transfers his property to B without consideration "
          "with the intention of defrauding a person who may subsequently purchase the "
          "property. A subsequently sells the same property to C for consideration. If "
          "the statutory requirements are satisfied, C may challenge the earlier "
          "gratuitous transfer under Section 53(2)."),
        Paragraph("Important legal principles", h2),
    ]
    out += N([
        "<b>Fraudulent intention is essential:</b> the mere fact that a person transfers "
        "property when debts exist does not automatically establish fraudulent intention.",
        "<b>Consideration is relevant:</b> a genuine transfer for consideration is "
        "treated differently from a gratuitous transfer designed to defeat creditors.",
        "<b>Burden of proof:</b> the person alleging fraud must establish the facts "
        "supporting the allegation.",
        "<b>The transfer is voidable:</b> it remains effective until it is successfully "
        "avoided by a person entitled to challenge it.",
        "<b>Good-faith protection:</b> a bona fide transferee for consideration receives "
        "statutory protection.",
    ])
    out += [
        Paragraph("Difference between Section 53(1) and Section 53(2)", h2),
        table(["Basis", "Section 53(1)", "Section 53(2)"], [
            ["Purpose", "Protects creditors", "Protects subsequent transferees"],
            ["Nature of fraud", "Defeating or delaying creditors",
             "Defrauding a subsequent transferee"],
            ["Consideration", "Transfer may be with or without consideration",
             "Earlier transfer must be without consideration"],
            ["Who can challenge?", "Any creditor defeated or delayed",
             "Subsequent transferee"],
            ["Legal effect", "Voidable at creditor\u2019s option",
             "Voidable at subsequent transferee\u2019s option"],
        ], [110, 183, 183]),
        Paragraph("Landmark judicial decisions", h2),
        case("Musahar Sahu v. Hakim Lal (1915) \u2014 43 IA 104; AIR 1915 PC 115", [
            "The Privy Council considered the question of fraudulent transfers and the "
            "circumstances in which a transfer may be challenged by creditors.",
            "The decision is important for understanding that the existence of debt and "
            "the subsequent transfer of property do not, by themselves, establish a "
            "fraudulent intention. The surrounding circumstances and intention behind the "
            "transaction must be examined.",
        ], "Fraudulent intention must be established from the facts and circumstances; it "
           "cannot be presumed merely because a transferor is indebted."),
        case("C. Abdul Shukoor Saheb v. Arji Papa Rao (1963) \u2014 AIR 1963 SC 1150", [
            "The Supreme Court examined the application of Section 53 in the context of a "
            "transfer alleged to have been made to defeat or delay creditors.",
            "The judgment is important for understanding the evidentiary requirements and "
            "the circumstances in which a transfer may be challenged.",
        ], "The intention to defeat or delay creditors must be established by examining "
           "the transaction and the surrounding circumstances."),
        Paragraph("Conclusion", h2),
        P("Section 53 prevents fraudulent transfers intended to defeat or delay creditors "
          "and protects subsequent transferees against certain fraudulent gratuitous "
          "transfers. It balances the rights of creditors with the protection of genuine "
          "purchasers acting in good faith and for consideration."),
    ]
    return out


# ----------------------------- Section 7 ----------------------------------


def s7():
    out = H1(7)
    out += [
        Paragraph("7.1&nbsp;&nbsp;Introduction", h2),
        P("The Doctrine of Lis Pendens is one of the most important doctrines under the "
          "Transfer of Property Act, 1882. The expression <i>Lis Pendens</i> is derived "
          "from Latin: <i>Lis</i> means litigation or suit, and <i>Pendens</i> means "
          "pending. Therefore, <i>Lis Pendens</i> means pending litigation."),
        P("The doctrine prevents parties to a property dispute from transferring the "
          "disputed property in such a manner that the rights of other parties under the "
          "eventual decree or order are affected. It is contained in Section 52 of the "
          "Transfer of Property Act, 1882."),
        Paragraph("Meaning", h2),
        P("The Doctrine of Lis Pendens means that during the pendency of litigation "
          "involving rights in immovable property, the property cannot be transferred or "
          "otherwise dealt with by a party to the litigation so as to affect the rights "
          "of another party under the decree or order which may be passed by the Court, "
          "except with the authority of the Court and on such terms as it may impose."),
        note("<i>Ut lite pendente nihil innovetur.</i><br/>During the pendency of "
             "litigation, nothing new should be introduced concerning the disputed "
             "subject matter.", ""),
        statute("Statutory provision \u2014 Section 52",
                "During the pendency in any competent Court of any suit or proceeding "
                "which is not collusive and in which any right to immovable property is "
                "directly and specifically in question, the property cannot be "
                "transferred or otherwise dealt with by any party to the suit or "
                "proceeding so as to affect the rights of any other party thereto under "
                "any decree or order which may be made therein, except under the "
                "authority of the Court and on such terms as it may impose."),
        Paragraph("Essential conditions of Lis Pendens", h2),
    ]
    out += N([
        "<b>Pendency of a suit or proceeding:</b> there must be a pending suit or "
        "proceeding before a competent Court.",
        "<b>The suit must not be collusive:</b> a collusive proceeding \u2014 litigation "
        "artificially created through an arrangement between parties to deceive others "
        "\u2014 does not attract the doctrine.",
        "<b>Rights in immovable property must be directly and specifically in "
        "question:</b> the litigation must involve a substantial dispute concerning "
        "rights in immovable property.",
        "<b>The property must be the subject matter of litigation:</b> the property "
        "transferred must be the property whose rights are directly and specifically in "
        "dispute.",
        "<b>Transfer must be made by a party to the litigation.</b>",
        "<b>The transfer must affect the rights of another party:</b> it must be capable "
        "of affecting rights under the eventual decree or order.",
        "<b>The Court must not have authorised the transfer:</b> a transfer authorised by "
        "the Court, subject to its terms, is permitted under the section.",
    ])
    out += [
        Paragraph("When does the pendency of litigation begin and end?", h2),
        P("The Explanation to Section 52 provides that the pendency of a suit or "
          "proceeding begins from the date of presentation of the plaint or institution "
          "of the proceeding in a competent Court. It continues until:"),
    ]
    out += B([
        "the suit or proceeding has been disposed of by a final decree or order; and",
        "the decree or order has been completely satisfied or discharged; or",
        "satisfaction or discharge has become unobtainable by reason of the expiry of a "
        "limitation period for execution.",
    ])
    out += [
        note("<b>Important:</b> the doctrine is not confined merely to the period between "
             "filing the suit and delivery of judgment. It continues through the legally "
             "specified period of the proceedings and execution.", ""),
        Paragraph("Illustration", h2),
        P("A and B are involved in a civil suit concerning ownership of a house. During "
          "the pendency of the suit, A sells the disputed house to C without obtaining "
          "permission from the Court. The sale is not automatically void. However, C "
          "takes the property subject to the result of the litigation. If the Court "
          "ultimately declares B to be the owner, C cannot claim a better right merely "
          "because he purchased the property during the pendency of the suit."),
        Paragraph("Object of the Doctrine", h2),
    ]
    out += N([
        "<b>Protection of the authority of the Court:</b> it prevents parties from "
        "defeating judicial proceedings by transferring disputed property.",
        "<b>Prevention of multiplicity of litigation:</b> it avoids repeated litigation "
        "arising from successive transfers.",
        "<b>Protection of litigating parties:</b> it ensures that the eventual decree "
        "remains effective.",
        "<b>Maintenance of the subject matter:</b> it prevents the property from being "
        "placed beyond the effective control of the Court.",
        "<b>Administration of justice:</b> it prevents parties from frustrating the "
        "judicial process.",
    ])
    out += [
        Paragraph("Legal effect of transfer during pendency of litigation", h2),
        P("A transfer made during the pendency of litigation is not necessarily void. It "
          "is subordinate to the rights determined by the Court in the pending "
          "litigation. The transferee is bound by the result of the proceedings, even if "
          "he was not originally a party to the suit, subject to the applicable "
          "procedural law."),
        Paragraph("Lis Pendens and Res Judicata compared", h2),
        table(["Basis", "Lis Pendens", "Res Judicata"], [
            ["Provision", "Section 52, TPA", "Section 11, CPC"],
            ["Meaning", "Transfer during pending litigation",
             "Matter already judicially decided"],
            ["Purpose", "Protects the result of pending litigation",
             "Prevents repeated litigation"],
            ["Stage", "During pendency of proceedings", "After final adjudication"],
            ["Effect", "Transferee takes subject to the result",
             "Parties are barred from reopening the decided matter"],
        ], [104, 186, 186]),
        Paragraph("Landmark judicial decisions", h2),
        case("Bellamy v. Sabine (1857) \u2014 1 De G. &amp; J. 566", [
            "This is a leading English authority on the Doctrine of Lis Pendens.",
            "The Court explained that the doctrine is based on the necessity of "
            "protecting the authority of courts over property which is the subject matter "
            "of litigation. If parties were allowed to transfer disputed property freely "
            "during litigation, the eventual judgment could be defeated by successive "
            "transfers.",
        ], "A pending litigation must not be rendered ineffective by transferring the "
           "property involved in the dispute."),
        case("Jayaram Mudaliar v. Ayyaswami (1972) \u2014 (1972) 2 SCC 200; AIR 1973 SC 569",
             [
                 "<b>Facts:</b> during the pendency of a partition suit involving "
                 "immovable property, certain transactions concerning the disputed "
                 "property took place. The issue before the Supreme Court was whether "
                 "such transfers were affected by Section 52.",
                 "<b>Decision:</b> the Supreme Court explained that the doctrine is "
                 "founded on the authority and control which a Court exercises over "
                 "property directly involved in pending litigation. The Court emphasised "
                 "that the object is to prevent parties from removing the subject matter "
                 "of litigation from the effective control of the Court and thereby "
                 "making the proceedings infructuous. The doctrine applies to transfers "
                 "which affect the rights of other parties under the eventual decree.",
             ], "A transferee <i>pendente lite</i> takes the property subject to the "
                "rights declared by the Court in the pending litigation."),
        case("Kedar Nath Lal v. Ganesh Ram (1970) \u2014 (1970) 2 SCC 91", [
            "The Supreme Court considered the application of the Doctrine of Lis Pendens "
            "and the effect of a transfer made during pending litigation.",
            "The decision is useful for understanding that the doctrine is concerned with "
            "protecting the rights which may be established under the final decree.",
        ], "A transfer during the pendency of proceedings cannot defeat the rights of "
           "parties as ultimately determined by the Court."),
        Paragraph("Conclusion", h2),
        P("The Doctrine of Lis Pendens under Section 52 protects the authority of the "
          "Court and prevents parties from defeating pending litigation by transferring "
          "disputed immovable property. Such transfers are not necessarily void, but they "
          "remain subject to the final decision of the Court."),
    ]
    return out


# ----------------------------- Section 8 ----------------------------------


def s8():
    out = H1(8)
    out += [
        Paragraph("8.1&nbsp;&nbsp;Introduction", h2),
        P("The Doctrine of Part Performance is an equitable principle which protects a "
          "transferee who has taken possession of immovable property in part performance "
          "of a written contract for transfer and has fulfilled or is willing to fulfil "
          "his obligations under the contract."),
        P("The doctrine prevents a transferor from unfairly taking advantage of the "
          "absence of a completed formal conveyance after the transferee has acted upon "
          "the contract. In India, this doctrine is recognised under Section 53A of the "
          "Transfer of Property Act, 1882."),
        Paragraph("Meaning", h2),
        P("The Doctrine of Part Performance means that where a person agrees in writing "
          "to transfer immovable property for consideration and the transferee takes or "
          "continues in possession in part performance of the contract and performs or is "
          "willing to perform his obligations, the transferor is restricted from "
          "enforcing certain rights against the transferee."),
        P("<b>Simple example:</b> A agrees in writing to sell his house to B for Rs 30 "
          "lakh. B pays the agreed amount and takes possession of the house. A "
          "subsequently refuses to execute the sale deed. If the requirements of Section "
          "53A are satisfied, A may be prevented from evicting B or enforcing rights "
          "inconsistent with the contract, subject to the statutory limitations."),
        statute("Statutory provision \u2014 Section 53A",
                "Where a person contracts to transfer immovable property for "
                "consideration by a written contract signed by him or on his behalf, the "
                "terms necessary to constitute the transfer are ascertainable with "
                "reasonable certainty, the transferee has taken possession or continued "
                "in possession in part performance, has done some act in furtherance of "
                "the contract and has performed or is willing to perform his part, the "
                "transferor or any person claiming under him is debarred from enforcing "
                "against the transferee any right in respect of the property, other than "
                "a right expressly provided by the terms of the contract."),
        Paragraph("Essential conditions of Section 53A", h2),
    ]
    out += N([
        "<b>There must be a contract to transfer immovable property.</b>",
        "<b>Contract must be for consideration:</b> a purely gratuitous arrangement is "
        "not protected.",
        "<b>Contract must be in writing:</b> an oral agreement is insufficient.",
        "<b>Contract must be signed by the transferor or his authorised representative.</b>",
        "<b>Terms must be ascertainable with reasonable certainty:</b> the agreement must "
        "sufficiently identify the property, consideration and essential terms of the "
        "proposed transfer.",
        "<b>Possession must be taken or continued in part performance:</b> the transferee "
        "must have taken possession of the property or part thereof in part performance, "
        "or, being already in possession, must continue in possession in part performance.",
        "<b>An act in furtherance of the contract:</b> payment of the agreed "
        "consideration, taking possession, carrying out agreed construction or "
        "improvements, or other acts demonstrating performance of the agreement.",
        "<b>Performance or willingness to perform:</b> the transferee must have performed "
        "or must be willing to perform his obligations. A person who is unwilling to "
        "perform cannot claim protection under Section 53A.",
    ])
    out += [
        Paragraph("Illustration", h2),
        P("A enters into a written agreement to sell his land to B for Rs 15 lakh. The "
          "agreement is signed by A and clearly describes the property and the terms of "
          "payment. B pays the agreed consideration, takes possession and begins "
          "cultivating the land. A subsequently refuses to execute the registered sale "
          "deed and attempts to dispossess B. If the requirements of Section 53A are "
          "satisfied, B may use part performance as a defence against A\u2019s attempt "
          "to enforce rights inconsistent with the contract."),
        Paragraph("Nature of the right under Section 53A", h2),
    ]
    out += N([
        "<b>It is a defensive right:</b> Section 53A primarily operates as a shield, not "
        "as a sword. The transferee can use the doctrine to defend possession but cannot "
        "rely upon it alone to claim that legal ownership has been transferred.",
        "<b>It does not create ownership:</b> the transferee does not become the legal "
        "owner merely because he has taken possession under the agreement.",
        "<b>It does not complete the transfer:</b> a proper conveyance must still be "
        "executed and registered where required by law.",
        "<b>It binds the transferor and persons claiming under him,</b> subject to the "
        "statutory exception.",
        "<b>Protection of subsequent transferees:</b> the section does not affect the "
        "rights of a transferee for consideration who has no notice of the contract or "
        "its part performance.",
    ])
    out += [
        Paragraph("Important amendment concerning registration", h2),
        P("The Registration and Other Related Laws (Amendment) Act, 2001 made an "
          "important change to Section 53A by amending Section 17(1A) of the Registration "
          "Act, 1908."),
    ]
    out += B([
        "A contract intended to be relied upon for the purposes of Section 53A must be "
        "registered if it is executed on or after the commencement of the 2001 amendment.",
        "An unregistered contract of the kind covered by Section 17(1A) has no effect for "
        "the purposes of Section 53A.",
        "The statutory exception for contracts executed before the amendment must be "
        "considered separately.",
        "Registration does not itself transfer ownership; a separate legally valid "
        "conveyance is necessary where the law requires one.",
    ])
    out += [
        note("<b>Very important examination point:</b> before the 2001 amendment, an "
             "unregistered written agreement could, subject to the other conditions, "
             "support a defence under Section 53A. The amendment changed this position "
             "for contracts executed on or after its commencement.", ""),
        Paragraph("Section 53A and Section 54 compared", h2),
        table(["Basis", "Section 53A", "Section 54"], [
            ["Subject", "Part performance", "Sale"],
            ["Nature", "Protective defence", "Transfer of ownership"],
            ["Ownership", "Does not transfer ownership",
             "Transfers ownership when legally completed"],
            ["Registration", "Required for post-2001 contracts relied upon under "
                             "Section 53A",
             "Sale deed registration required where prescribed by law"],
            ["Purpose", "Protects qualifying possession", "Transfers ownership"],
            ["Right", "Primarily defensive", "Ownership right"],
        ], [96, 195, 185]),
        Paragraph("Part performance and specific performance", h2),
        P("<b>Part Performance \u2014 Section 53A:</b> protects the possession of a "
          "qualifying transferee against the transferor or persons claiming under him."),
        P("<b>Specific Performance \u2014 Specific Relief Act, 1963:</b> provides a remedy "
          "through which a Court may direct a party to perform contractual obligations, "
          "subject to the requirements of that Act. Section 53A and specific performance "
          "are therefore separate legal remedies."),
        Paragraph("Landmark judicial decisions", h2),
        case("Nathulal v. Phoolchand (1969) \u2014 AIR 1970 SC 546", [
            "<b>Facts:</b> the parties entered into a written agreement relating to the "
            "transfer of immovable property. The transferee took possession and paid part "
            "of the agreed consideration. A dispute arose because the transferor alleged "
            "that the transferee had failed to fulfil the contractual obligations.",
            "<b>Decision:</b> the Supreme Court explained the essential requirements for "
            "invoking Section 53A. The Court held that the transferee must establish a "
            "written contract for consideration, ascertainable terms, possession in part "
            "performance, an act in furtherance of the contract and performance or "
            "willingness to perform his obligations. The Court also emphasised the "
            "importance of readiness and willingness to perform the contract.",
        ], "All statutory requirements of Section 53A must be satisfied before a "
           "transferee can claim protection under the doctrine."),
        case("Sardar Govindrao Mahadik v. Devi Sahai (1982) \u2014 (1982) 1 SCC 237", [
            "The Supreme Court examined the requirements of Section 53A and the nature of "
            "acts which may constitute part performance.",
            "The Court emphasised that possession and acts performed in furtherance of "
            "the contract must be established according to the statutory requirements. It "
            "also explained that the doctrine does not automatically confer ownership "
            "upon the transferee.",
        ], "Section 53A creates a protective defence based on part performance; it does "
           "not itself complete the transfer of ownership."),
        case("Rambhau Namdeo Gajre v. Narayan Bapuji Dhotra (2004) \u2014 (2004) 8 SCC 614",
             [
                 "The Supreme Court examined the legal effect of Section 53A and the rights "
                 "of a transferee in possession under an agreement to transfer immovable "
                 "property.",
                 "The Court clarified that the doctrine does not confer title or ownership "
                 "upon the transferee. It operates as a defence against the transferor or "
                 "persons claiming under him when the statutory requirements are fulfilled.",
             ], "Possession protected under Section 53A must not be confused with legal "
                "ownership of the property."),
        case("Ameer Minhaj v. Dierdre Elizabeth (Wright) Issar (2018) \u2014 "
             "(2018) 7 SCC 639", [
                 "The Supreme Court considered the effect of the 2001 amendment to the "
                 "Registration Act on agreements relied upon under Section 53A.",
                 "The Court explained that an agreement executed after the amendment must "
                 "be registered to receive protection under Section 53A. An unregistered "
                 "agreement falling within Section 17(1A) of the Registration Act cannot "
                 "be used to claim the benefit of part performance.",
             ], "Registration is a necessary requirement for post-amendment agreements "
                "relied upon for protection under Section 53A."),
        Paragraph("Conclusion", h2),
        P("The Doctrine of Part Performance under Section 53A protects a transferee who "
          "has acted upon a written contract for transfer of immovable property by taking "
          "or continuing in possession and performing or being willing to perform his "
          "contractual obligations. It operates as a defence and does not confer legal "
          "ownership. Following the 2001 amendment, registration is essential for "
          "agreements executed on or after the amendment when protection under Section "
          "53A is claimed."),
    ]
    return out


# ----------------------------- Section 9 ----------------------------------


def s9():
    out = H1(9)
    out += [
        P("Important statutory provisions for Unit II, in numerical order."),
        Spacer(1, 4),
        table(["Section", "Subject"], [
            ["19", "Vested interest"],
            ["20", "When unborn person acquires vested interest"],
            ["21", "Contingent interest"],
            ["22", "Transfer to members of a class who attain a particular age"],
            ["23", "Transfer contingent on happening of specified uncertain event"],
            ["24", "Transfer to such of certain persons as survive at a specified period"],
            ["25", "Conditional transfer"],
            ["26", "Fulfilment of condition precedent"],
            ["27", "Conditional transfer to one person with ulterior disposition to another"],
            ["28", "Ulterior transfer dependent on happening or non-happening of "
                   "specified uncertain event"],
            ["29", "Fulfilment of condition subsequent"],
            ["30", "Prior disposition not affected by invalidity of ulterior disposition"],
            ["31", "Condition that transfer shall cease on happening of specified "
                   "uncertain event"],
            ["32", "Such condition must not be invalid"],
            ["33", "Transfer conditional on performance of an act, no time specified"],
            ["34", "Transfer conditional on performance of an act, time specified"],
            ["35", "Doctrine of Election"],
            ["41", "Transfer by ostensible owner"],
            ["43", "Feeding the grant by estoppel"],
            ["52", "Doctrine of Lis Pendens"],
            ["53", "Fraudulent transfer"],
            ["53A", "Doctrine of Part Performance"],
        ], [60, 416]),
    ]
    return out


# ----------------------------- Section 10 ---------------------------------


def s10():
    out = H1(10)
    out += [
        P("Landmark decisions discussed in this unit, with the principle each "
          "establishes."),
        Spacer(1, 4),
        table(["Case", "Year", "Principle"], [
            ["<i>Rajes Kanta Roy v. Santi Debi</i>", "1957",
             "Vested and contingent interests"],
            ["<i>F.M. Devaru Ganapathi Bhat v. Prabhakar Ganapathi Bhat</i>", "2004",
             "Interpretation of property interests"],
            ["<i>C. Beepathuma v. Velasari Shankaranarayana Kadambolithaya</i>",
             "1964/1965", "Doctrine of Election"],
            ["<i>Codrington v. Codrington</i>", "1875", "Doctrine of Election"],
            ["<i>Ramcoomar Koondoo v. Macqueen</i>", "1872", "Ostensible ownership"],
            ["<i>Hardev Singh v. Gurmail Singh</i>", "2007", "Section 41"],
            ["<i>R.K. Mohammed Ubaidullah v. Hajee C. Abdul Wahab</i>", "2000",
             "Section 41 \u2014 inquiry into possession"],
            ["<i>Thakur Bhim Singh v. Thakur Kan Singh</i>", "1980",
             "Benami transactions"],
            ["<i>Valliammal v. Subramaniam</i>", "2004", "Benami transactions"],
            ["<i>Union of India v. Ganpati Dealcom Pvt. Ltd.</i>", "2022",
             "Benami Act \u2014 2016 amendment (recalled in 2024)"],
            ["<i>Jumma Masjid v. Kodimaniandra Deviah</i>", "1962", "Section 43"],
            ["<i>Musahar Sahu v. Hakim Lal</i>", "1915", "Fraudulent transfer"],
            ["<i>C. Abdul Shukoor Saheb v. Arji Papa Rao</i>", "1963", "Section 53"],
            ["<i>Bellamy v. Sabine</i>", "1857", "Lis Pendens"],
            ["<i>Jayaram Mudaliar v. Ayyaswami</i>", "1972", "Section 52"],
            ["<i>Kedar Nath Lal v. Ganesh Ram</i>", "1970", "Section 52"],
            ["<i>Nathulal v. Phoolchand</i>", "1969", "Section 53A"],
            ["<i>Sardar Govindrao Mahadik v. Devi Sahai</i>", "1982",
             "Part performance"],
            ["<i>Rambhau Namdeo Gajre v. Narayan Bapuji Dhotra</i>", "2004",
             "Section 53A"],
            ["<i>Ameer Minhaj v. Dierdre Elizabeth (Wright) Issar</i>", "2018",
             "Registration and Section 53A"],
        ], [250, 56, 170]),
    ]
    return out


# ----------------------------- Section 11 ---------------------------------


def s11():
    out = H1(11)
    out += [
        Paragraph("Authoritative legal sources", h2),
        P("For the examination, give priority to the original statutory provisions rather "
          "than relying entirely on guidebooks."),
    ]
    out += N([
        "Transfer of Property Act, 1882 \u2014 official India Code PDF.",
        "Prohibition of Benami Property Transactions Act, 1988 \u2014 official "
        "legislation.",
        "<i>Jumma Masjid v. Kodimaniandra Deviah</i> (1962).",
        "<i>Nathulal v. Phoolchand</i> (1969).",
        "<i>Jayaram Mudaliar v. Ayyaswami</i> (1972).",
        "Supreme Court judgment discussing Section 53A and its essential conditions "
        "(2025).",
    ])
    out += [
        Paragraph("Important legal accuracy points", h2),
    ]
    out += B([
        "Section 41 and the Benami Act deal with different legal situations; do not "
        "treat them as interchangeable.",
        "Section 43 requires a representation of present authority to transfer, "
        "consideration and subsequent acquisition of interest.",
        "A transfer during pending litigation under Section 52 is not automatically void.",
        "Section 53A protects possession but does not confer ownership.",
        "For agreements executed on or after 24 September 2001, registration is necessary "
        "to claim Section 53A protection.",
        "The 2016 Benami amendment and subsequent Supreme Court proceedings must be "
        "distinguished when discussing retrospective operation and punishment.",
    ])
    out += [
        Paragraph("Preparation priority", h2),
        P("Give special attention to Sections 35, 41, 43, 52, 53 and 53A. These "
          "provisions contain important legal doctrines and are particularly suitable for "
          "descriptive 10-mark answers. Learn the facts, decisions and legal principles of "
          "the landmark judgments rather than memorising case names alone."),
    ]
    return out


BUILDERS = {1: s1, 2: s2, 3: s3, 4: s4, 5: s5, 6: s6, 7: s7, 8: s8, 9: s9,
            10: s10, 11: s11}


def build_story(pages):
    story = cover()
    story.append(PageBreak())
    story += contents(pages)
    story.append(PageBreak())
    story += overview()
    for num in range(1, 12):
        story.append(PageBreak())
        story += BUILDERS[num]()
    return story


def main():
    doc1 = Doc(OUT)
    doc1.build(build_story({}))
    doc2 = Doc(OUT)
    doc2.build(build_story(doc1.tocpages))
    print("Wrote:", OUT)
    print("Pages:", doc2.page)
    print("TOC entries:", len(doc2.tocpages))


if __name__ == "__main__":
    main()
