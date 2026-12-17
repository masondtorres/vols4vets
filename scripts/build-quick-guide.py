from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'downloads'/'vols4vets-quick-help.pdf'
c=canvas.Canvas(str(p),pagesize=letter,invariant=1)
c.setTitle('Vols4Vets | Quick Help for Veterans and Families'); c.setAuthor('Vols4Vets')
ink='#262322'; orange='#ff8200'; burgundy='#6b1212'; width=524
def text(x,y,s,size=11,bold=False,col=ink):
 c.setFont('Helvetica-Bold' if bold else 'Helvetica',size); c.setFillColor(HexColor(col)); c.drawString(x,y,s)
def link(x,y,s,u, size=11):
 text(x,y,s,size,True,'#823805')
 c.linkURL(u,(x,y-3,x+c.stringWidth(s,'Helvetica-Bold',size),y+size),relative=0)
def line(y,col='#d5c9bc'):
 c.setStrokeColor(HexColor(col)); c.line(44,y,568,y)
c.setFillColor(HexColor(orange)); c.rect(44,744,45,5,fill=1,stroke=0)
text(44,720,'VOLS4VETS  /  FREE FIELD GUIDE',10,True)
text(44,673,'Find the next step.',39,True)
text(44,648,'Quick help for U.S. veterans, service members and their families.',13)
text(44,626,'Save this page or pass it to someone who needs it. No signup.',11)
line(606)
text(44,583,'01  |  In crisis or worried about a veteran?',17,True,burgundy)
text(44,559,'Call 988, then press 1. Text 838255. The line is available 24/7.',12,True)
text(44,537,'If there is immediate danger, call 911.',11)
link(44,514,'Official crisis chat: VeteransCrisisLine.net', 'https://www.veteranscrisisline.net/get-help-now/chat/')
line(492)
text(44,469,'02  |  No safe place to sleep tonight?',17,True)
text(44,445,'Call the VA housing line: 877-424-3838 (24/7).',12,True)
text(44,424,'You can also call if you are at risk of losing your housing.',11)
link(44,401,'VA housing help and confidential chat','https://department.va.gov/homeless/nationalcallcenter/')
line(379)
text(44,355,'03  |  Need care, records or benefits help?',17,True)
rows=[
('Find care near you','Use your city or ZIP in the official VA directory.','https://www.va.gov/find-locations/'),
('Apply for VA health care','Review eligibility and application options.','https://www.va.gov/health-care/how-to-apply/'),
('Get your DD214','Request your military service records.','https://www.va.gov/records/get-military-service-records/'),
('Get help with a VA claim','Find an accredited representative.','https://www.va.gov/get-help-from-accredited-representative/')]
for i,(label,desc,url) in enumerate(rows):
 y=329-i*35
 link(44,y,label,url)
 text(225,y,desc,10.8)
 line(y-14)
text(44,170,'More free guides and local resources',16,True)
link(44,147,'Vols4Vets.com','https://www.vols4vets.com/')
text(44,118,'Official sources checked December 17, 2026. Confirm current rules with the agency.',9)
text(44,100,'Vols4Vets is independent. It is not the VA, a crisis service or a claims representative.',9)
text(44,82,'Do not send Social Security numbers, health records or claim details to Vols4Vets.',9)
c.showPage();c.save()
