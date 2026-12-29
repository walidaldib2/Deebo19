"""Real-browser tests for the emergency report, the incidents report and automatic archiving.

Runs the app as it is in Google Chrome against a real IndexedDB. Android's print and PDF
services are replaced by a stub that records the document the app hands to them.
Usage: python3 e2e-report-test.py [output-directory]
"""
import base64
import io
import zipfile
from xml.etree import ElementTree
import functools, hashlib, json, os, re, shutil, sys, tempfile, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.abspath(__file__))
OUT = sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp(prefix="deeb-e2e-out-")
CHROME = os.environ.get("CHROME_PATH", "/usr/bin/google-chrome")
os.makedirs(OUT, exist_ok=True)
results, errors = [], []

STUB = """window.__out={print:[],pdf:[],image:[],file:[]};window.DEEBNativePlugins={FileExport:{
printHtml:async o=>{__out.print.push(o.html);return{started:true}},saveHtmlAsPdf:async o=>{__out.pdf.push(o.html);return{saved:true}},
saveHtmlAsImages:async o=>{__out.image.push(o.html);return{saved:true,count:1}},beginFileSave:async()=>{__out.file=[];return{sessionId:'s'}},
appendFileSave:async o=>{__out.file.push(o.base64);return{written:true}},finishFileSave:async()=>{window.__saved=__out.file.slice();return{saved:true}},cancelFileSave:async()=>{}}};"""

MAKE_PHOTOS = """async names=>{const out={};for(const n of names){const c=document.createElement('canvas');const tall=Number(n.match(/\\d+/)[0])%2;
c.width=tall?2000:3000;c.height=tall?3000:2000;const x=c.getContext('2d');x.fillStyle='#cfd5da';x.fillRect(0,0,c.width,c.height);
x.strokeStyle='#b00';x.lineWidth=40;x.strokeRect(20,20,c.width-40,c.height-40);x.fillStyle='#000';x.font='bold 220px sans-serif';x.fillText(n,200,600);
out[n]=c.toDataURL(n.endsWith('png')?'image/png':'image/jpeg',0.92).split(',')[1]}return out}"""

STORED = """async()=>{const out=[];for(const r of (await DebooDB.allWithArchive()).filter(x=>x.entity_type==='emergency_events')){
for(const a of await DebooDB.attachments(r.id)){const h=await crypto.subtle.digest('SHA-256',await a.blob.arrayBuffer());
out.push([r.payload.report_no,[...new Uint8Array(h)].map(b=>b.toString(16).padStart(2,'0')).join('')])}}return out.sort()}"""

LAYOUT = """()=>[...document.querySelectorAll('.er-page')].map(s=>{const r=s.getBoundingClientRect(),box=s.querySelector('.er-box'),main=s.querySelector('.er-main'),side=s.querySelector('.er-side'),foot=s.querySelector('.er-foot');
return{height:r.height,bottom:s.querySelector('.er-body').getBoundingClientRect().bottom-r.top,footTop:foot.getBoundingClientRect().top-r.top,
box:box?box.getBoundingClientRect().width:0,boxHeight:box?box.getBoundingClientRect().height:0,main:main?main.getBoundingClientRect().width:0,
side:side?side.querySelectorAll('img').length:0,sideLeft:side?side.getBoundingClientRect().left<main.getBoundingClientRect().left:null,
header:!!s.querySelector('.elaraby-official-header'),
ratios:[...s.querySelectorAll('.er-photo img')].map(i=>Math.abs(i.naturalWidth/i.naturalHeight-i.width/i.height))}})"""


def check(name, ok, extra=""):
    results.append(bool(ok))
    print(("PASS " if ok else "FAIL ") + name, extra, flush=True)


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


server = ThreadingHTTPServer(("localhost", 0), functools.partial(Quiet, directory=ROOT))
threading.Thread(target=server.serve_forever, daemon=True).start()
BASE = f"http://localhost:{server.server_address[1]}/"
profile = tempfile.mkdtemp(prefix="deeb-e2e-profile-")


def launch(p):
    ctx = p.chromium.launch_persistent_context(profile, executable_path=CHROME, viewport={"width": 390, "height": 844}, service_workers="block")

    def route(r):
        url = r.request.url
        if url.endswith("native-plugins.bundle.js"):
            return r.fulfill(body=STUB, content_type="application/javascript")
        if url.endswith(("pdfjs.bundle.js", "ocr.bundle.js", "biometric.bundle.js")):
            return r.fulfill(body="", content_type="application/javascript")
        if not url.startswith(BASE):
            return r.abort()  # everything must work without the internet
        r.continue_()

    ctx.route("**/*", route)
    page = ctx.pages[0]
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.goto(BASE + "index.html")
    page.wait_for_selector("#mainTiles [data-page]", state="attached", timeout=30000)
    page.wait_for_timeout(2000)
    return ctx, page


def go(page, route):
    page.evaluate("n=>window.DEebRender(n)", route)
    page.wait_for_timeout(1000)


def photo_files(photos, names):
    return [{"name": n, "mimeType": "image/png" if n.endswith("png") else "image/jpeg", "buffer": base64.b64decode(photos[n])} for n in names]


def sha(photos, name):
    return hashlib.sha256(base64.b64decode(photos[name])).hexdigest()


def save_report(page):
    page.click("#erSave")
    page.wait_for_selector("#erPreview iframe", timeout=90000)
    page.wait_for_function("!document.querySelector('#erPrint').disabled", timeout=90000)


def printed(page):
    before = page.evaluate("__out.print.length")
    page.click("#erPrint")
    page.wait_for_function(f"__out.print.length>{before}", timeout=60000)
    return page.evaluate("__out.print.at(-1)")


def render(browser, html, name):
    """Lays the document out as a print job and keeps a PDF and a picture of it."""
    page = browser.new_page(viewport={"width": 794, "height": 1123})
    page.set_content(html)
    page.emulate_media(media="print")
    page.wait_for_timeout(1500)
    layout = page.evaluate(LAYOUT)
    pdf = page.pdf(path=os.path.join(OUT, name + ".pdf"), prefer_css_page_size=True, print_background=True)
    page.screenshot(path=os.path.join(OUT, name + ".png"), full_page=True)
    page.close()
    pages = len(re.findall(rb"/Type\s*/Page(?![a-zA-Z])", pdf))
    return layout, pages


def sound(layout, pdf_pages):
    return pdf_pages == len(layout) and all(
        x["header"] and abs(x["height"] - 1122) < 1 and x["bottom"] <= 1061 and x["footTop"] >= x["bottom"] and all(r < 0.01 for r in x["ratios"]) for x in layout)


try:
    with sync_playwright() as p:
        ctx, page = launch(p)
        browser = p.chromium.launch(executable_path=CHROME)
        names = [f"p{i}.{'png' if i % 3 == 0 else 'jpg'}" for i in range(1, 13)]
        photos = page.evaluate(MAKE_PHOTOS, names)
        saved = {}

        # Emergency report with 0, 1, 2, 3 and 12 photos.
        for count in (0, 1, 2, 3, 12):
            go(page, "eventReports")
            page.click("#erNew")
            page.wait_for_selector("#erForm")
            page.fill("#er_branch", f"فرع {count}")
            page.fill("#er_event_type", "حريق")
            page.select_option("#er_severity", "عالية")
            page.fill("#er_author", "محرر الاختبار")
            page.fill("#er_description", "تم رصد الواقعة والتعامل معها فورًا. " * 6)
            if count:
                page.set_input_files("#erFiles", photo_files(photos, names[:count]))
                page.wait_for_function(f"document.querySelectorAll('#erThumbs figure').length==={count}", timeout=60000)
            save_report(page)
            number = page.evaluate("async c=>(await DebooDB.allWithArchive()).find(x=>x.entity_type==='emergency_events'&&x.payload.branch===c).payload.report_no", f"فرع {count}")
            saved[count] = number
            mine = [h for n, h in page.evaluate(STORED) if n == number]
            check(f"emergency {count} photos: stored once each, original bytes", sorted(mine) == sorted(sha(photos, n) for n in names[:count]), str(len(mine)))
            html = printed(page)
            layout, pdf_pages = render(browser, html, f"emergency-{count}-photos")
            first = layout[0]
            sources = re.findall(r'<img src="(data:image/[^"]+)" width', html)
            check(f"emergency {count} photos: PDF pages sound, header, no overflow or distortion", sound(layout, pdf_pages), f"{pdf_pages} page(s)")
            check(f"emergency {count} photos: each photo once in the document", len(sources) == count and len(set(sources)) == count, str(len(sources)))
            check(f"emergency {count} photos: side column", first["side"] == min(count, 2) and (count == 0 or first["sideLeft"]), str(first["side"]))
            if count == 0:
                check("emergency 0 photos: text takes the whole box down to the footer", first["box"] - first["main"] < 8 and first["footTop"] - first["bottom"] < 70 and first["boxHeight"] > 500,
                      f"box {first['box']:.0f}x{first['boxHeight']:.0f}, text {first['main']:.0f}, gap {first['footTop']-first['bottom']:.0f}")

        # Edit: remove one, replace one, add one.
        go(page, "eventReports")
        page.locator(".er-row", has_text=saved[3]).locator("[data-er-edit]").click()
        page.wait_for_selector("#erThumbs figure")
        page.click('[data-er-remove="0"]')
        page.set_input_files('[data-er-replace="0"]', photo_files(photos, ["p7.jpg"]))
        page.wait_for_timeout(1500)
        page.set_input_files("#erFiles", photo_files(photos, ["p9.png"]))
        page.wait_for_function("document.querySelectorAll('#erThumbs figure').length===3")
        save_report(page)
        mine = sorted(h for n, h in page.evaluate(STORED) if n == saved[3])
        check("edit: remove, replace and add leave exactly the chosen photos", mine == sorted(sha(photos, n) for n in ["p7.jpg", "p3.png", "p9.png"]), str(len(mine)))

        before = page.evaluate(STORED)
        ctx.close()
        ctx, page = launch(p)
        check("reopening the app keeps every photo, none duplicated", page.evaluate(STORED) == before, f"{len(before)} photos")

        go(page, "backup")
        page.wait_for_selector("#backupBtn")
        page.click("#backupBtn")
        page.wait_for_function("window.__saved&&window.__saved.length", timeout=120000)
        page.wait_for_timeout(500)
        backup = b"".join(base64.b64decode(x) for x in page.evaluate("window.__saved"))
        backup_path = os.path.join(profile, "backup.json")
        open(backup_path, "wb").write(backup)
        check("backup holds every photo", len(json.loads(backup)["attachments"]) == len(before), f"{len(backup) // 1024} KB")
        page.evaluate("""()=>new Promise((ok,no)=>{const q=indexedDB.open('DEBOO16_LOCAL_DB');q.onsuccess=()=>{const t=q.result.transaction(['records','attachments'],'readwrite');
            t.objectStore('records').clear();t.objectStore('attachments').clear();t.oncomplete=()=>{q.result.close();ok()};t.onerror=no}})""")
        check("data wiped before restore", page.evaluate(STORED) == [])
        go(page, "backup")
        page.set_input_files("#restoreFile", backup_path)
        page.wait_for_function("async()=>(await DebooDB.allWithArchive()).filter(x=>x.entity_type==='emergency_events').length===5", timeout=60000)
        page.wait_for_timeout(2000)
        check("restore brings back identical photos, none duplicated", page.evaluate(STORED) == before)

        # Incidents report with 0, 1 and 3 photos.
        page.evaluate("""async files=>{const file=async n=>new File([await (await fetch('data:'+(n.endsWith('png')?'image/png':'image/jpeg')+';base64,'+files[n])).blob()],n,{type:n.endsWith('png')?'image/png':'image/jpeg'});
            const day=new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
            for(const [branch,time,list] of [['بدون صور','01:11',[]],['صورة واحدة','02:22',['p1.jpg']],['ثلاث صور','03:33',['p2.jpg','p3.png','p4.jpg']]]){
              const r=await DebooDB.save('incidents',{incident_type:'أمني',incident_date:day,incident_time:time,branch,priority:'عاجل',status:'جديد',shift:'صباحي',description:'وصف البلاغ',action_taken:'تم التعامل'});
              for(const n of list)await DebooDB.saveAttachment(r.id,await file(n));}}""", photos)
        page.reload()
        page.wait_for_selector("#mainTiles [data-page]", state="attached")
        page.wait_for_timeout(2000)
        go(page, "reportIncidents")
        page.wait_for_selector("#printReport")
        page.click("#printReport")
        page.wait_for_function("__out.print.length", timeout=90000)
        html = page.evaluate("__out.print[0]")
        layout, pdf_pages = render(browser, html, "incidents-0-1-3-photos")
        sources = re.findall(r'<img src="(data:image/[^"]+)" width', html)
        check("incidents: PDF pages sound, header, no overflow or distortion", sound(layout, pdf_pages), f"{pdf_pages} pages")
        check("incidents: photos inside the report, each once", len(sources) == 4 and len(set(sources)) == 4, str(len(sources)))
        check("incidents: side column on the left, none without photos", [x["side"] for x in layout[:3]] == [0, 1, 2] and layout[1]["sideLeft"] and layout[2]["sideLeft"])
        check("incidents: text fills the width without photos", layout[0]["box"] - layout[0]["main"] < 8 and layout[0]["boxHeight"] > 500)
        check("incidents: three cards, no records table, time written once",
              html.count('class="er-card"') == 9 and "<table" not in html and all(html.count(t) == 1 for t in ("01:11", "02:22", "03:33")))
        page.click("#pdfReport")
        page.wait_for_function("__out.pdf.length", timeout=90000)
        check("incidents: PDF export receives the printed document", page.evaluate("__out.pdf[0]") == html)

        # Automatic archiving across a new day and a restart.
        ids = page.evaluate("""async()=>{const o={};for(const [n,t,p] of [
            ['openTask','tasks',{title:'مهمة جارية',status:'جارية',due_date:'2020-01-01'}],['doneTask','tasks',{title:'مهمة مكتملة',status:'مكتملة',due_date:'2020-01-01'}],
            ['openIncident','incidents',{description:'مفتوح',status:'قيد المعالجة',incident_date:'2020-01-01'}],['closedIncident','incidents',{description:'مغلق',status:'مغلق',incident_date:'2020-01-01'}],
            ['openEmergency','emergencies',{case_type:'مفتوحة',status:'مفتوحة',work_date:'2020-01-01'}],['doneEmergency','emergencies',{case_type:'منتهية',status:'منتهية',work_date:'2020-01-01'}],
            ['hiddenByOldVersion','tasks',{title:'أرشفها الإصدار السابق',status:'جديدة',due_date:'2020-01-01'}]])o[n]=(await DebooDB.save(t,p)).id;
            await DebooDB.archive(o.hiddenByOldVersion,'أرشفة تلقائية لانتهاء يوم الشفت');return o}""")
        active = "async o=>{const r={};for(const k in o){const x=await DebooDB.getRecord(o[k]);r[k]=!!x&&!x.is_archived}return r}"
        want = {"openTask": True, "doneTask": False, "openIncident": True, "closedIncident": False, "openEmergency": True, "doneEmergency": False, "hiddenByOldVersion": True}
        ctx.close()
        ctx, page = launch(p)
        page.wait_for_timeout(2000)
        state = page.evaluate(active, ids)
        check("archive: restart keeps open records, archives closed ones, returns hidden open ones", state == want, str(state))
        page.evaluate("()=>DebooDB.archivePastDays('2099-01-01')")
        check("archive: a much later day still keeps open records, nothing deleted", page.evaluate(active, ids) == want and page.evaluate("async o=>(await Promise.all(Object.values(o).map(i=>DebooDB.getRecord(i)))).every(Boolean)", ids))
        go(page, "tasks")
        text = page.inner_text("#contentArea")
        check("archive: open tasks remain listed", "مهمة جارية" in text and "أرشفها الإصدار السابق" in text and "مهمة مكتملة" not in text)

        # Memo, daily report and report: created in the app, one A4 design, independent content.
        types = [("written_reports", "reportDaily", "تقرير يومي"), ("memos", "reportMemos", "مذكــــــرة"), ("general_reports", "reportGeneral", "تقرير")]
        texts = {k: f"محتوى مستقل للنوع {k} " + "وعلى الفور تم التعامل مع الموقف ومتابعة الموقع. " * 4 for k, _, _ in types}
        today, weekday = page.evaluate("()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return [d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),d.toLocaleDateString('ar-EG',{weekday:'long'})]}")

        def open_tab(kind):
            go(page, "writing")
            page.click(f'.subnav button[data-type="{kind}"]')

        for kind, _, _ in types:
            open_tab(kind)
            page.click("#addRecord")
            form = page.locator("#contentArea form:has([name=report_text])")
            form.locator("[name=report_date]").fill(today)
            form.locator("[name=shift]").select_option("مسائي")
            form.locator("[name=prepared_by]").fill("محرر")
            form.locator("[name=memo_time]").fill("14:35")
            if kind == "memos":
                for field, value in [("officer_name", "مسؤول تجريبي"), ("supervisor_name", "مشرف تجريبي"), ("section_manager_name", "مدير قسم تجريبي")]:
                    form.locator(f"[name={field}]").fill(value)
            form.locator("[name=report_text]").fill(texts[kind])
            page.click("#saveRecord")
            page.wait_for_timeout(1500)
        stored = page.evaluate("async()=>(await DebooDB.allWithArchive()).filter(x=>['written_reports','memos','general_reports'].includes(x.entity_type)).map(x=>[x.entity_type,x.payload.report_text,x.id])")
        check("written: each of the three types is saved on its own", all(any(e == k and body.strip() == texts[k].strip() for e, body, _ in stored) for k, _, _ in types), str(len(stored)))
        open_tab("general_reports")
        listed = page.inner_text("#contentArea")
        check("written: the report screen lists only its own content", "للنوع general_reports" in listed and "للنوع memos" not in listed and "للنوع written_reports" not in listed)
        page.locator("#contentArea [data-edit]").first.click()
        page.wait_for_timeout(800)
        form = page.locator("#contentArea form:has([name=report_text])")
        texts["general_reports"] = texts["general_reports"].strip() + " تم التعديل."
        form.locator("[name=report_text]").fill(texts["general_reports"])
        form.locator("[name=edit_reason]").fill("تصحيح النص")
        page.click("#saveRecord")
        page.wait_for_timeout(1500)
        check("written: editing a report keeps one record with the new text", page.evaluate("async()=>(await DebooDB.allWithArchive()).filter(x=>x.entity_type==='general_reports').map(x=>x.payload.report_text.endsWith('تم التعديل.'))") == [True])

        def print_of(route):
            go(page, route)
            page.wait_for_selector("#printReport")
            n = page.evaluate("__out.print.length")
            page.evaluate("()=>document.querySelector('#printReport').click()")
            page.wait_for_function(f"__out.print.length>{n}", timeout=30000)
            return page.evaluate("__out.print.at(-1)")

        def measure(html, name):
            sheet = browser.new_page(viewport={"width": 794, "height": 1123})
            sheet.set_content(html)
            sheet.emulate_media(media="print")
            sheet.wait_for_timeout(500)
            got = sheet.evaluate("""()=>{const pages=[...document.querySelectorAll('.doc-page')];
              const out=pages.every(p=>{const t=p.getBoundingClientRect();return [...p.querySelectorAll('.doc-body p,.doc-foot,.doc-when,.doc-title')].every(e=>{const r=e.getBoundingClientRect();return r.bottom<=t.top+1032&&r.left>=t.left+40&&r.right<=t.right-40})});
              const q=s=>document.querySelector(s),r=s=>q(s)&&q(s).getBoundingClientRect();
              return {pages:pages.length,inside:out,text:document.body.innerText,body:[...document.querySelectorAll('.doc-body p')].map(p=>p.textContent).join(' '),
                title:q('.doc-title').textContent,staff:!!q('.doc-staff'),approve:document.querySelectorAll('.doc-approve').length,
                left:r('.doc-approve').left,right:r('.doc-approve').right,size:getComputedStyle(q('.doc-body p')).fontSize,asize:getComputedStyle(q('.doc-approve')).fontSize}}""")
            got["pdf"] = len(re.findall(rb"/Type\s*/Page(?![a-zA-Z])", sheet.pdf(path=os.path.join(OUT, name + ".pdf"), prefer_css_page_size=True, print_background=True)))
            sheet.close()
            return got

        def squash(value):
            return "".join(value.split())

        for kind, route, title in types:
            m = measure(print_of(route), kind)
            others = [k for k, _, _ in types if k != kind]
            check(f"{kind}: one A4 page, inside the margins, correct title", m["pages"] == 1 and m["pdf"] == 1 and m["inside"] and m["title"] == title, str((m["pages"], m["pdf"], m["inside"], m["title"])))
            check(f"{kind}: header data and its own text only", all(v in m["text"] for v in [weekday, "مسائي", "14:35"]) and squash(texts[kind]) == squash(m["body"]) and not any("للنوع " + k in m["body"] for k in others))
            check(f"{kind}: default approver bottom-left, no name label, 14pt", "محمد وهدان" in m["text"] and "الاسم" not in m["text"] and m["approve"] == 1 and m["right"] < 450 and m["size"] == m["asize"] == "18.6667px", str((m["right"], m["size"], m["asize"])))
            signed = all(v in m["text"] for v in ["تحرير في", "مسؤول تجريبي", "مشرف تجريبي", "مدير قسم تجريبي"])
            none = not any(v in m["text"] for v in ["تحرير في", "مسؤول الأمن", "مشرف الأمن", "مدير قسم الأمن"])
            check(f"{kind}: staff signatures only on the memo", (m["staff"] and signed) if kind == "memos" else (not m["staff"] and none))

        open_tab("memos")
        page.fill("#approverName", "معتمد آخر تجريبي")
        page.click("#saveApprover")
        page.reload()
        page.wait_for_timeout(2500)
        for kind, route, _ in types:
            html = print_of(route)
            check(f"{kind}: the chosen approver name is printed", "معتمد آخر تجريبي" in html and "محمد وهدان" not in html)

        page.evaluate("()=>DebooDB.archivePastDays('2099-01-01')")
        archived = page.evaluate("async()=>(await DebooDB.allWithArchive()).filter(x=>['written_reports','memos','general_reports'].includes(x.entity_type)&&x.is_archived).map(x=>x.entity_type)")
        check("written: all three are archived and still there", sorted(set(archived)) == ["general_reports", "memos", "written_reports"], str(archived))
        for kind, route, _ in types:
            check(f"{kind}: printable again from the archive", "للنوع " + kind in print_of(route))
        backup = page.evaluate("async()=>(await DebooDB.backup()).records.filter(x=>x.entity_type==='general_reports').length")
        check("written: the new type is in the backup", backup == 1, str(backup))

        long_text = "\n".join(f"فقرة رقم {i} تصف ما تم في الموقع بالتفصيل وما اتخذ من إجراءات حتى انتهاء الوردية." for i in range(1, 61))
        page.evaluate("async t=>{for(const r of (await DebooDB.allWithArchive()).filter(x=>['written_reports','memos','general_reports'].includes(x.entity_type)))await DebooDB.save(r.entity_type,{...r.payload,report_text:t},r.id)}", long_text)
        page.reload()
        page.wait_for_timeout(2500)
        for kind, route, _ in types:
            m = measure(print_of(route), kind + "-long")
            check(f"{kind}: long text on more pages, nothing lost or cut", m["pages"] == m["pdf"] > 1 and m["inside"] and squash(m["body"]) == squash(long_text) and m["approve"] == 1, str((m["pages"], m["pdf"], m["inside"])))

        # Saving as images cuts every 1123px with print rules on: each page must start on a cut.
        long_html = print_of("reportMemos")
        sheet = browser.new_page(viewport={"width": 794, "height": 1123})
        sheet.set_content(long_html.replace("@media print", "@media all"))
        sheet.wait_for_timeout(500)
        tops = sheet.evaluate("()=>[...document.querySelectorAll('.doc-page')].map(p=>p.getBoundingClientRect().top+scrollY)")
        check("image export: every page starts where the picture is cut", len(tops) > 1 and all(abs(t - i * 1123) < 1 for i, t in enumerate(tops)), str(tops))
        sheet.close()

        # One chosen memo prints alone.
        page.evaluate("""async()=>{const d=new Date(),day=new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
            await DebooDB.save('memos',{report_date:day,memo_time:'09:15',report_text:'مذكرة منفردة للاختيار'})}""")
        page.reload()
        page.wait_for_timeout(2500)
        go(page, "reportMemos")
        page.wait_for_selector("#recordPick option:nth-child(2)", state="attached", timeout=30000)
        value = page.evaluate("()=>[...document.querySelectorAll('#recordPick option')].find(o=>o.textContent.includes('مذكرة منفردة')).value")
        page.select_option("#recordPick", value)
        n = page.evaluate("__out.print.length")
        page.evaluate("()=>document.querySelector('#printReport').click()")
        page.wait_for_function(f"__out.print.length>{n}", timeout=30000)
        one = page.evaluate("__out.print.at(-1)")
        check("one chosen memo is printed alone", one.count('class="doc-page"') == 1 and "مذكرة منفردة للاختيار" in one and "فقرة رقم" not in one)

        # "Save as Word": every report screen gives a .docx carrying its own text.
        def word_of(route, button, name):
            go(page, route)
            page.wait_for_selector(button + " + button[data-word-export]", timeout=30000)
            page.evaluate("()=>{window.__saved=null}")
            page.evaluate("s=>document.querySelector(s+' + button[data-word-export]').click()", button)
            try:
                page.wait_for_function("window.__saved&&window.__saved.length", timeout=60000)
            except Exception:
                check(f"word: {name} is saved", False, page.inner_text("#toast"))
                return ""
            data = b"".join(base64.b64decode(x) for x in page.evaluate("window.__saved"))
            with open(os.path.join(OUT, name + ".docx"), "wb") as f:
                f.write(data)
            z = zipfile.ZipFile(io.BytesIO(data))
            root = ElementTree.fromstring(z.read("word/document.xml"))
            text = "".join(t.text or "" for t in root.iter() if t.tag.endswith("}t"))
            check(f"word: {name} is saved as a readable document", z.testzip() is None and len(text) > 20, f"{len(data) // 1024} KB")
            return text

        page.evaluate("""async()=>{const d=new Date(),day=new Date(d-d.getTimezoneOffset()*60000).toISOString().slice(0,10),base={date:day,report_date:day,patrol_date:day,round_date:day,shift:'صباحي',time:'10:00',patrol_time:'10:00',branch:'فرع تجريبي',branch_name:'فرع تجريبي',site:'موقع تجريبي',manager_name:'مدير تجريبي',rider_name:'راكب تجريبي',bike_code:'B1',code:'B1',bike_number:'7',bike:'7',notes:'ملاحظة تجريبية',latitude:30.05,longitude:31.23};
            for(const type of ['branch_patrols','manager_rounds','bikes','bike_patrols'])await DebooDB.save(type,{...base});
            for(let i=1;i<=18;i++)await DebooDB.save('bike_patrols',{...base,site:'مركز خدمه المهندسين',patrol_time:'0'+(i%10)+':20',lat:30.052492,lng:31.193639});}""")
        page.reload()
        page.wait_for_timeout(2500)
        for kind, route, _ in types:
            check(f"word: {kind} carries all of its text", squash(long_text) in squash(word_of(route, "#pdfReport", kind)))
        for route in ["reportBranches", "reportTasks", "reportBikes", "reportIncidents", "reportManagers"]:
            go(page, route)
            if page.query_selector("#pdfReport"):
                page.evaluate("()=>{const f=document.querySelector('#fromDate');if(f)f.value='2000-01-01'}")
                word_of(route, "#pdfReport", "other-" + route)

        # The motorcycle report prints in the approved white design.
        sheet = browser.new_page(viewport={"width": 794, "height": 1123})
        sheet.set_content(print_of("reportBikes"))
        sheet.emulate_media(media="print")
        sheet.wait_for_timeout(500)
        looks = sheet.evaluate("""()=>{const c=(s,k)=>[...document.querySelectorAll(s)].map(e=>getComputedStyle(e)[k]);
            return [...c('.bike-table th, .bike-table td, .bike-meta>div, .bike-report-heading h1, .bike-section-title','backgroundColor')]}""")
        check("motorcycle report: every cell and banner is white", len(looks) > 10 and set(looks) == {"rgb(255, 255, 255)"}, str(set(looks)))
        sheet.screenshot(path=os.path.join(OUT, "bikes-print.png"), full_page=True)
        sheet.pdf(path=os.path.join(OUT, "bikes-print.pdf"), prefer_css_page_size=True, print_background=True)
        with open(os.path.join(OUT, "bikes-print.pdf"), "rb") as f:
            bike_pages = len(re.findall(rb"/Type\s*/Page(?![a-zA-Z])", f.read()))
        bottom = sheet.evaluate("()=>Math.max(...[...document.querySelectorAll('.bike-sheet-section .report-foot, .bike-sheet-section table')].map(e=>e.getBoundingClientRect().bottom))")
        check("motorcycle report: one A4 page, clear of the bottom edge", bike_pages == 1 and bottom <= 1062, f"{bike_pages} page, bottom {bottom:.0f}px")
        spare = sheet.evaluate("""()=>Math.min(...[...document.querySelectorAll('.bike-table tbody td')].filter(td=>td.textContent.trim()).map(td=>{
            const r=document.createRange();r.selectNodeContents(td);return 1-r.getBoundingClientRect().width/td.getBoundingClientRect().width}))""")
        check("motorcycle report: at least 10% spare width in every cell for wider phone fonts", spare >= 0.1, f"{spare:.0%}")
        sheet.close()

        # The eight main sections open.
        go(page, "landing")
        tiles = page.eval_on_selector_all("#mainTiles [data-page]", "n=>n.map(x=>x.dataset.page)")
        opened = []
        for tile in tiles:
            go(page, "landing")
            page.evaluate("n=>window.DEebRender(n)", tile)
            page.wait_for_timeout(1200)
            opened.append(len(page.inner_text("#contentArea").strip()) > 20)
        check("the eight main sections open", len(tiles) == 8 and all(opened), str(tiles))
        check("no page errors", not errors, str(errors[:3]))
        ctx.close()
        browser.close()
finally:
    server.shutdown()
    shutil.rmtree(profile, ignore_errors=True)

print(f"\n{sum(results)}/{len(results)} checks passed. Documents: {OUT}")
sys.exit(0 if results and all(results) else 1)
