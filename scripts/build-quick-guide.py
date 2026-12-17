"""Build the four-page Vols4Vets print field guide. Requires reportlab."""
from pathlib import Path
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

target = Path(__file__).resolve().parents[1] / "downloads" / "vols4vets-quick-help.pdf"
c = canvas.Canvas(str(target), pagesize=letter, invariant=1)
c.setTitle("Find the Next Step | Vols4Vets Field Guide")
c.setAuthor("Vols4Vets")
X, W = 50, 512
INK, GRAY, ACCENT, URGENT = "#252321", "#514945", "#803600", "#6b1212"
Y = 0

def txt(s, y, size=11, font="Helvetica", color=INK, x=X):
    c.setFont(font, size)
    c.setFillColor(HexColor(color))
    c.drawString(x, y, s)

def rule(y, color="#cbc4bb", weight=.7):
    c.setLineWidth(weight)
    c.setStrokeColor(HexColor(color))
    c.line(X, y, X + W, y)

def para(s, x=X, width=W, size=11.2, leading=15.6, gap=12):
    global Y
    p = Paragraph(s, ParagraphStyle("guide", fontName="Helvetica", fontSize=size,
                                    leading=leading, textColor=HexColor(INK)))
    _, height = p.wrap(width, 792)
    assert Y - height > 57, (c.getPageNumber(), s[:45], Y-height)
    p.drawOn(c, x, Y-height)
    Y -= height + gap

def section(title, s):
    global Y
    txt(title, Y-13, 14.5, "Helvetica-Bold")
    Y -= 22
    para(s, gap=14)

def link(label, url, y, size=10.2):
    w = c.stringWidth(label, "Helvetica-Bold", size)
    assert w <= W
    txt(label, y, size, "Helvetica-Bold", ACCENT)
    c.setStrokeColor(HexColor(ACCENT)); c.setLineWidth(.45)
    c.line(X, y-2, X+w, y-2)
    bounds = (X, y-4, X+w, y+size+1)
    if url.startswith("#"):
        c.linkRect("", url[1:], bounds, relative=0, thickness=0)
    else:
        c.linkURL(url, bounds, relative=0)

def source(label, url):
    global Y
    assert Y > 70
    link(label, url, Y-8)
    Y -= 18

def page(n, tag, title, sub):
    global Y
    c.bookmarkPage(f"p{n}")
    c.addOutlineEntry(title, f"p{n}")
    rule(751, "#ff8200", 4)
    txt("VOLS4VETS  /  U.S. VETERAN AND FAMILY FIELD GUIDE", 728, 9.2, "Helvetica-Bold", ACCENT)
    c.setFillColor(HexColor(GRAY)); c.setFont("Helvetica-Bold", 9.3)
    c.drawRightString(X+W, 728, tag)
    txt(title, 680, 35, "Times-Bold")
    Y = 660
    para(sub, size=12, leading=16.7, gap=15)

def done(n):
    rule(52)
    link("Vols4Vets.com", "https://www.vols4vets.com/", 34, 9)
    txt("Independent. Not the VA. Official sources checked Dec 17, 2026.", 34, 8.8, color=GRAY, x=X+86)
    c.setFillColor(HexColor(INK)); c.setFont("Helvetica-Bold", 10)
    c.drawRightString(X+W, 34, f"{n} / 4")
    c.showPage()

def urgent(title, number, url, s):
    global Y
    txt(title, Y-13, 14, "Helvetica-Bold", URGENT)
    link(number, url, Y-34, 15)
    Y -= 47
    para(s, gap=12)

def script(s):
    global Y
    st = ParagraphStyle("measure", fontName="Helvetica", fontSize=11.2, leading=15.6)
    _, height = Paragraph(s, st).wrap(W-24, 792)
    bottom = Y-height-32
    c.setFillColor(HexColor("#f8f5ed")); c.rect(X,bottom,W,Y-bottom,fill=1,stroke=0)
    c.setStrokeColor(HexColor(ACCENT)); c.setLineWidth(2)
    c.line(X+1, bottom, X+1, Y)
    txt("SAY THIS", Y-15, 9.3, "Helvetica-Bold", ACCENT, X+12)
    Y -= 23
    para(s, x=X+12, width=W-24, gap=23)

page(1, "START HERE", "Find the next step.",
     "A phone-first guide for veterans and the people helping them. Print this page or keep it on your phone. No signup needed.")
urgent("Immediate danger or medical emergency", "Call 911", "tel:911",
       "Start with the exact location and what is happening. Follow the dispatcher’s instructions.")
urgent("Veteran in crisis, or worried about one?", "Call 988, then press 1", "tel:988",
       'Free, confidential support anytime. You can also <link href="sms:838255" color="#803600"><b>text 838255</b></link> or use the official crisis chat below. '
       'Say: “I’m a veteran and I need help staying safe,” or “I’m worried about a veteran. Here’s what they said.”')
urgent("No safe place to stay or at risk of losing housing?", "Call 877-424-3838", "tel:18774243838",
       'Free, confidential VA housing help, 24/7. Family and friends can call, too. '
       'Say: “The veteran is in [city or ZIP]. They have nowhere safe to stay [tonight / after this date]. Who can help now?”')
para("If housing gets more urgent or a referral hasn’t called back, call again. Give the date of your first call, what changed, and a safe way to reach you. Ask for the local VA homeless coordinator if you need a local contact.")
rule(Y+4); Y -= 7
txt("Pick the next call", Y-13, 14.5, "Helvetica-Bold"); Y -= 23
source("02   VA health care and appointments  |  877-222-8387", "#p2")
source("03   Disability claims and benefits questions  |  800-827-1000", "#p3")
source("04   DD214 and military records", "#p4")
Y -= 6
source("Official crisis chat  |  VeteransCrisisLine.net", "https://www.veteranscrisisline.net/get-help-now/chat/")
source("Official housing hotline and chat  |  VA.gov/homeless", "https://department.va.gov/homeless/nationalcallcenter/")
done(1)

page(2, "HEALTH CARE", "Get into VA care.",
     "Enrollment and scheduling are different calls. Start with the one that matches where you are.")
section("If you haven’t enrolled or aren’t sure",
        'Call <link href="tel:18772228387" color="#803600"><b>877-222-8387</b></link>, the VA health benefits line. Ask about enrollment and the application. You can also apply online, by mail, or in person.')
script("“I’m a veteran in ZIP code [ZIP]. I don’t know if I’m enrolled. What do I need to do next? I don’t have my DD214 with me. What information can I provide now?”")
section("If you’re enrolled and need an appointment",
        "Find your clinic’s number in the VA facility locator. Tell the scheduler whether you need a first visit, an existing appointment, or help reaching your care team. Ask what to bring and who to call if your concern changes before the visit.")
section("Have ready, if available",
        "Gather your branch and service dates, contact information, and discharge papers if you have them. VA may also ask about insurance, household income or expenses. Don’t send those details in ordinary email.")
section("If nobody calls back",
        "Call the same office with the date of your earlier call or application. Ask if they received it, what is missing, and when or where to follow up. For enrollment questions, use the health benefits line. For scheduling, call your clinic. In a medical emergency, call 911 instead of waiting.")
section("If you’re helping someone else",
        "Have the veteran join the call if they can. You can ask general questions, but the office may need permission to discuss their appointment or enrollment. Ask how to record that permission.")
source("VA health care application  |  VA.gov/health-care/how-to-apply", "https://www.va.gov/health-care/how-to-apply/")
source("VA enrollment follow-up  |  VA.gov/health-care/after-you-apply", "https://www.va.gov/health-care/after-you-apply/")
source("VA facility locator  |  VA.gov/find-locations", "https://www.va.gov/find-locations/")
done(2)

page(3, "CLAIMS", "Get help with a VA claim.",
     "Are you starting a claim, checking one you already filed, or responding to a VA decision? Say which one when you call.")
section("Start with someone you can verify",
        "Use VA’s accredited representative directory. An accredited Veterans Service Organization (VSO) representative can help with a VA benefits claim for free. Ask for help with evidence or forms before you submit.")
script("“I’m [starting a claim / checking a claim I filed / responding to a decision]. My letter is dated [date] and says [one sentence]. What should I do next, by what date, and how should I send it?”")
section("Have ready, if available",
        "Bring discharge papers, the most recent VA letter or status update, and a brief timeline of your service and the issue. List clinicians or facilities that may hold relevant records and approximate dates. Don’t postpone your first call just because your file is incomplete.")
section("If records are missing or a deadline is close",
        "Tell the representative or VA which records you can’t get. Ask what they can request, what you should obtain, and what you can do before the date in your letter. Keep copies. Don’t assume an unreturned call extends a deadline.")
section("If you already filed and hear nothing",
        'Check VA’s claim status tool or call the benefits line at <link href="tel:18008271000" color="#803600"><b>800-827-1000</b></link>. Ask if you need to do anything and how you’ll receive notice. Keep personal reference details in a private place, not on this handout.')
source("Find a VA-accredited representative  |  VA.gov", "https://www.va.gov/get-help-from-accredited-representative/")
source("VA disability claim evidence  |  VA.gov", "https://www.va.gov/disability/how-to-file-claim/evidence-needed/")
source("Check VA claim, decision review or appeal status  |  VA.gov", "https://www.va.gov/claim-or-appeal-status/")
done(3)

page(4, "MILITARY RECORDS", "Find a missing DD214.",
     "A DD214 is a military separation document. Ask which record and copy the office needs before ordering an entire file.")
section("Use the official request route",
        "Start with the National Archives. Request online or submit Standard Form 180 by mail or fax. Basic requests for non-archival federal records are generally free for veterans, eligible next of kin and authorized representatives.")
script("“I’ve requested my discharge papers, but they haven’t arrived. What record and copy do you need? Is there another official record you can accept for now, and what is the deadline?”")
section("Have ready for the official form",
        "Gather the name used during service, branch, approximate service dates, and the document you need. The official form may ask for more identifiers. If requesting for a veteran, check whether you can request their records and whether you need to show proof.")
section("If they can’t find the file",
        "Keep your request confirmation and date. If you sent it to the wrong custodian, ask which office holds the record. If records were lost or damaged, ask the Archives about alternate sources and what details can help them look.")
section("If you haven’t heard back",
        "Use the status or contact instructions on the Archives request page and keep the request reference ready. Meanwhile, tell the office asking for your DD214 that it’s pending. Ask what they can do now and what they will need later.")
section("Keep private records private",
        "Don’t write Social Security numbers or medical details on this guide. Send identifiers and files only through an agency’s verified process. If someone calls you unexpectedly, call back using a number you’ve independently verified.")
source("National Archives records requests and status  |  Archives.gov", "https://www.archives.gov/veterans/military-service-records/service-record")
source("National Archives alternate record sources  |  Archives.gov", "https://www.archives.gov/veterans/military-service-records/other-request-methods.html")
done(4)
c.save()

