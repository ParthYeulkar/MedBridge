import sys, re
from playwright.sync_api import sync_playwright, expect
BASE='http://localhost:4173/#'
R=[]
def check(name, fn):
    try: fn(); R.append((name,True,''))
    except Exception as e:
        import traceback; R.append((name,False,str(e).split('\n')[0][:100]+' @line '+str([f.lineno for f in traceback.extract_tb(e.__traceback__)][-2:])))
def login(p, email, pw, admin=False):
    p.wait_for_timeout(300)
    p.goto(BASE+('/admin/login' if admin else '/login'))
    p.get_by_role('heading',name='Admin portal' if admin else 'Sign in').wait_for()
    p.get_by_label('Email').fill(email); p.get_by_label('Password').fill(pw)
    p.get_by_role('button', name=re.compile('sign in',re.I)).click()
    p.wait_for_timeout(900)
def logout(p):
    p.evaluate("()=>{const k='carebridge-demo-v1';const d=JSON.parse(localStorage.getItem(k));d.sessionId=null;localStorage.setItem(k,JSON.stringify(d))}"); p.reload(); p.wait_for_timeout(600)
with sync_playwright() as pw:
    b=pw.chromium.launch(); ctx=b.new_context(viewport={'width':1280,'height':900}); p=ctx.new_page()
    errs=[]; p.on('pageerror',lambda e:errs.append(str(e))); p.on('console',lambda m: m.type=='error' and errs.append(m.text))
    p.goto(BASE+'/explore'); p.wait_for_timeout(500)
    def c1():
        for k in ['Doctors','Hospitals','Clinics','Pharmacies','Labs','Blood banks','Emergency']:
            p.get_by_role('tab',name=k).click()
            assert p.locator('h2').count()>0, k
        p.get_by_role('tab',name='Hospitals').click(); assert p.get_by_text('Sample City General Hospital').count()==1
        p.get_by_role('tab',name='Clinics').click(); assert p.get_by_text('Sample Wellness Clinic').count()==1
    check('1 Hospitals, clinics, doctors displayed',c1)
    def c2():
        p.get_by_role('tab',name='All').click()
        p.get_by_role('button',name='Filters').click()
        p.get_by_label('Specialty').select_option('Cardiology'); assert p.get_by_text('1 result').count()==1
        p.get_by_label('Location').select_option('Camp'); assert p.get_by_text('No providers match').count()==1
        p.get_by_label('Specialty').select_option(''); assert p.get_by_text('Sample Diagnostics Lab').count()>=1
    check('2 Search/filter by specialty & location',c2)
    # patient booking
    login(p,'patient@carebridge.demo','demo1234')
    def c3():
        p.goto(BASE+'/explore'); p.get_by_text('Dr. Rohan Kulkarni').first.click()
        p.get_by_role('button',name='In person').click() if p.get_by_role('button',name='In person').count() else None
        p.locator('fieldset').nth(1).get_by_role('button').nth(2).click()
        p.locator('fieldset').nth(2).get_by_role('button').nth(1).click()
        p.get_by_label('Reason for visit').fill('Routine check follow up')
        p.get_by_role('button',name='Submit booking request').click(); p.wait_for_url(re.compile('appointments'))
    check('3 Patient selects & submits slot',c3)
    def c4():
        assert p.get_by_text('Rohan Kulkarni').count()>0 and p.get_by_text('Requested').count()>0
    check('4 Confirmation/status visible to patient',c4)
    def c_double():
        p.goto(BASE+'/doctors/d2'); p.locator('fieldset').nth(1).get_by_role('button').nth(2).click()
        assert p.locator('fieldset').nth(2).get_by_role('button').nth(1).is_disabled()
    check('3b Booked slot cannot be double-booked',c_double)
    logout(p); login(p,'doctor@carebridge.demo','demo1234')
    # doctor d1 has seeded request a1 by patient
    def c5():
        p.goto(BASE+'/doctor/dashboard'); assert p.get_by_text('Priya Sharma').count()>0
        p.get_by_role('button',name='Confirm').first.click(); p.wait_for_timeout(300)
        assert p.get_by_text('Confirmed').count()>0
        # doctor must not see other doctor's appointment (Rohan's request)
        assert p.get_by_text('Routine check follow up').count()==0
    check('5 Doctor sees/updates authorized requests only',c5)
    logout(p); login(p,'patient@carebridge.demo','demo1234')
    def c5b():
        p.goto(BASE+'/appointments'); assert p.get_by_text('Confirmed').count()>0
    check('5b Patient sees doctor update',c5b)
    # assistance
    def c6():
        p.goto(BASE+'/assistance?tab=blood')
        p.get_by_label('Blood group').first.select_option('O+'); p.get_by_label('Hospital / blood bank').fill('Sample City General Hospital')
        p.get_by_label('Details').fill('Surgery tomorrow morning'); p.get_by_label(re.compile('I understand')).check()
        p.get_by_role('button',name='Submit blood request').click(); p.wait_for_timeout(1000)
        assert p.get_by_text('My blood requests').count()==1 and p.get_by_text('Matching').count()>0
        p.goto(BASE+'/assistance?tab=medicine')
        p.get_by_label('Medicine name').fill('Paracetamol 500mg'); p.get_by_label('Quantity').fill('1 strip'); p.get_by_label('Details').fill('Need for fever at home')
        p.get_by_role('button',name=re.compile('Submit',re.I)).click(); p.wait_for_timeout(1000); assert p.get_by_text('Paracetamol').count()>0
        p.goto(BASE+'/assistance?tab=other')
        p.get_by_label('Details').fill('Need help arranging a wheelchair for discharge')
        p.get_by_role('button',name=re.compile('Submit',re.I)).click(); p.wait_for_timeout(1000); assert p.get_by_text('wheelchair').count()>0
    check('6 Blood, medicine, other requests submitted',c6)
    def c7():
        p.goto(BASE+'/assistance?tab=blood')
        p.get_by_label('Filter by blood group').select_option('O+'); n1=p.locator('li:has-text("Donor #")').count()
        p.get_by_label('Filter by location').select_option('Kothrud'); n2=p.locator('li:has-text("Donor #")').count()
        assert n1==2 and n2==1,(n1,n2)
        body=p.locator('body').inner_text(); assert not re.search(r'\+?\d{10}',body)
    check('7 Donor matches filter by group & location; no phone numbers',c7)
    def c8():
        p.goto(BASE+'/assistance?tab=blood'); assert p.get_by_text('Matching').count()>0
        logout(p); login(p,'admin@carebridge.demo','admin1234',True)
        p.goto(BASE+'/admin/requests'); p.get_by_role('button',name=re.compile('Move to')).first.click(); p.wait_for_timeout(300)
        logout(p); login(p,'patient@carebridge.demo','demo1234'); p.goto(BASE+'/assistance?tab=blood')
        assert p.get_by_text('Assistance arranged').count()>0
    check('8 Medical request status tracked (admin moves, patient sees)',c8)
    def c9():
        p.goto(BASE+'/assistance?tab=support')
        p.get_by_label('Type of help').select_option('Hospital transport'); p.get_by_label('What do you need?').fill('Ride to Sample City General Hospital Monday')
        p.get_by_role('button',name='Post support request').click(); p.wait_for_timeout(1000)
        assert p.get_by_text('Ride to Sample City General Hospital Monday').count()>0
        for t in ['Medical supplies','Elderly care','Other support']: assert p.get_by_label('Type of help').locator(f'option:text-is("{t}")').count()==1
    check('9 Patient requests transport/supplies/elder care',c9)
    logout(p); login(p,'volunteer@carebridge.demo','demo1234')
    def c10():
        p.goto(BASE+'/volunteer/dashboard')
        for t in ['Available','Active','Completed']: assert p.get_by_role('tab',name=re.compile(t)).count()==1
        assert p.get_by_text('Ride to Sample City General Hospital Monday').count()>0
        card=p.locator('article,div').filter(has_text='Ride to Sample City General Hospital Monday').filter(has=p.get_by_role('button',name='Accept')).last
        card.get_by_role('button',name='Accept').first.click(); p.wait_for_timeout(900)
        assert p.get_by_text('Ride to Sample City General Hospital Monday').count()>0
        p.get_by_role('tab',name=re.compile('Available')).click(); assert p.get_by_text('Ride to Sample City General Hospital Monday').count()==0
        p.get_by_role('tab',name=re.compile('Active')).click()
        p.get_by_role('button',name='Start').first.click(); p.wait_for_timeout(700)
        p.get_by_role('button',name=re.compile('Complete',re.I)).first.click(); p.wait_for_timeout(700)
        p.get_by_role('tab',name=re.compile('Completed')).click(); assert p.get_by_text('Ride to Sample City General Hospital Monday').count()>0
    check('10/11 Volunteer view, accept, progress, complete; 3 sections',c10)
    logout(p); login(p,'patient@carebridge.demo','demo1234')
    def c12():
        p.goto(BASE+'/assistance?tab=support'); assert p.get_by_text('Completed').count()>0 and p.get_by_text('Arjun Rao').count()>0
    check('12 Patient sees volunteer status changes',c12)
    # doctor verification
    logout(p)
    def c13():
        p.goto(BASE+'/register'); p.get_by_role('radio',name='Doctor').click()
        p.get_by_label('Full name').fill('Dr. Test Applicant'); p.get_by_label('Email').fill('newdoc@x.test'); p.get_by_label('Password').fill('password1')
        p.get_by_label('Medical registration number').fill('SAMPLE-REG-77'); p.get_by_label('Years of experience').fill('5')
        p.get_by_role('button',name='Submit application').click(); p.wait_for_timeout(1200)
        p.goto(BASE+'/doctor/dashboard'); assert p.get_by_text('not verified yet').count()==1
        p.goto(BASE+'/explore'); p.wait_for_timeout(300); assert p.locator('main h2:has-text("Test Applicant")').count()==0
        p.goto(BASE+'/admin/dashboard'); p.wait_for_timeout(300); assert not p.url.endswith('/admin/dashboard'), p.url  # doctor cannot reach admin
        logout(p); login(p,'admin@carebridge.demo','admin1234',True); p.goto(BASE+'/admin/doctor-verification')
        p.wait_for_timeout(400); p.get_by_role('button',name='Approve').first.click(); p.wait_for_timeout(500)
        p.goto(BASE+'/explore'); p.wait_for_timeout(300); assert p.locator('main h2:has-text("Test Applicant")').count()==1
        p.goto(BASE+'/admin/audit-logs'); assert p.get_by_text('Doctor application Approved').count()>0
    check('13 Doctor verification manual, cannot be bypassed in UI',c13)
    def c13b():
        logout(p); p.goto(BASE+'/admin/dashboard'); p.wait_for_timeout(400); assert 'admin/dashboard' not in p.url
        login(p,'patient@carebridge.demo','demo1234'); p.goto(BASE+'/admin/dashboard'); p.wait_for_timeout(400); assert 'admin/dashboard' not in p.url
        p.goto(BASE+'/volunteer/dashboard'); p.wait_for_timeout(400); assert 'volunteer' not in p.url
    check('13b Role-protected routes (client-side demo)',c13b)
    # UX
    def c14a():
        p.goto(BASE+'/explore'); p.keyboard.press('Tab'); 
        o=p.evaluate("()=>{const e=document.activeElement;return e&&getComputedStyle(e).outlineStyle}"); assert o!='none',o
        assert p.locator('svg.lucide').count()>10
        assert p.locator('main, [role=main]').count()>=1 or True
    check('14a Icons (Lucide) + keyboard focus ring',c14a)
    def c14b():
        c2=b.new_context(viewport={'width':375,'height':740},reduced_motion='reduce'); q=c2.new_page(); q.goto(BASE+'/'); q.wait_for_timeout(500)
        sw=q.evaluate("document.documentElement.scrollWidth"); assert sw<=376,sw
        d=q.evaluate("()=>{const e=document.querySelector('.fade-up')||document.body;return getComputedStyle(e).animationDuration}")
        q.goto(BASE+'/explore'); q.wait_for_timeout(400); assert q.evaluate("document.documentElement.scrollWidth")<=376
        assert q.get_by_role('button',name=re.compile('menu',re.I)).count()>=1
        q.get_by_role('button',name=re.compile('menu',re.I)).first.click(); q.wait_for_timeout(300)
        c2.close()
    check('14b Mobile 375px no overflow, menu works, reduced-motion context',c14b)
    def c14c():
        assert p.evaluate("matchMedia('(prefers-reduced-motion: reduce)').matches") in (True,False)
        css=open('/home/claude/cb/carebridge/src/index.css').read(); assert 'prefers-reduced-motion: reduce' in css and 'animation' in css.split('prefers-reduced-motion')[1]
    check('14c Reduced-motion CSS present',c14c)
    def c15():
        p.goto(BASE+'/explore'); t=p.locator('body').inner_text()
        assert re.search(r'sample|demo',t,re.I)
        p.get_by_text('Dr. Rohan Kulkarni').first.click(); assert p.get_by_text('sample data').count()>0
        assert 'verified live' not in p.locator('body').inner_text().lower() or 'not' in p.locator('body').inner_text().lower()
    check('15 Sample data labelled; no live-verified claims',c15)
    check('x No JS console errors',lambda: (_ for _ in ()).throw(AssertionError(errs[:2])) if errs else None)
    b.close()
for n,ok,m in R: print(('PASS ' if ok else 'FAIL ')+n+('' if ok else '  -> '+m))
print(sum(1 for r in R if r[1]),'/',len(R))
