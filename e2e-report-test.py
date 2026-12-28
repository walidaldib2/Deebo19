"""Real-browser tests for the emergency report, the incidents report and automatic archiving.

Runs the app as it is in Google Chrome against a real IndexedDB. Android's print and PDF
services are replaced by a stub that records the document the app hands to them.
Usage: python3 e2e-report-test.py [output-directory]
"""
import base64, functools, hashlib, json, os, re, shutil, sys, tempfile, threading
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

        # Memo: the day, date, shift, time and approver typed in the app reach the printed page.
        go(page, "writing")
        page.click('.subnav button[data-type="memos"]')
        page.click("#addRecord")
        form = page.locator("#contentArea form:has([name=report_text])")
        body = "سطر من نص المذكرة المكتوب من داخل التطبيق. " * 12
        today, weekday, year = page.evaluate("()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return [d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()),d.toLocaleDateString('ar-EG',{weekday:'long'}),d.toLocaleDateString('ar-EG',{year:'numeric'}).replace(/[^٠-٩]/g,'')]}")
        form.locator("[name=report_date]").fill(today)
        form.locator("[name=shift]").select_option("مسائي")
        form.locator("[name=prepared_by]").fill("محرر")
        form.locator("[name=memo_time]").fill("14:35")
        form.locator("[name=approver_name]").fill("اسم معتمد تجريبي")
        for field, value in [("officer_name", "مسؤول تجريبي"), ("supervisor_name", "مشرف تجريبي"), ("section_manager_name", "مدير قسم تجريبي")]:
            form.locator(f"[name={field}]").fill(value)
        form.locator("[name=report_text]").fill(body)
        form.locator("button[type=submit], button:not([type])").first.click()
        page.wait_for_timeout(1500)

        def memo_print():
            go(page, "reportMemos")
            page.wait_for_selector("#printReport")
            n = page.evaluate("__out.print.length")
            page.evaluate("()=>document.querySelector('#printReport').click()")
            page.wait_for_function(f"__out.print.length>{n}", timeout=30000)
            return page.evaluate("__out.print.at(-1)")

        def measure(html, name="memo.pdf"):
            sheet = browser.new_page(viewport={"width": 794, "height": 1123})
            sheet.set_content(html)
            sheet.emulate_media(media="print")
            sheet.wait_for_timeout(700)
            got = sheet.evaluate("""()=>{const box=s=>{const r=document.querySelector(s).getBoundingClientRect();return {l:r.left,r:r.right,t:r.top,b:r.bottom,w:r.width}};
              return {text:document.body.innerText,logo:box('.memo-page .elaraby-wordmark'),when:box('.memo-when'),title:box('.memo-title'),
              staff:box('.memo-staff'),approve:box('.memo-approve'),sign:box('.memo-sign'),body:box('.memo-page .report-body'),titles:document.querySelectorAll('.memo-title').length}}""")
            got["pages"] = len(re.findall(rb"/Type\s*/Page(?![a-zA-Z])", sheet.pdf(path=os.path.join(OUT, name), prefer_css_page_size=True, print_background=True)))
            sheet.close()
            return got

        m = measure(memo_print())
        check("memo: day, date, shift, time and approver come from the app", all(v in m["text"] for v in [weekday, year, "مسائي", "14:35", "اسم معتمد تجريبي", "مسؤول تجريبي", "مشرف تجريبي", "مدير قسم تجريبي", "تحرير في : " + m["text"].split("التاريخ / ")[1][:4]]), m["text"][:200])
        check("memo: one A4 page, one title", m["pages"] == 1 and m["titles"] == 1, str(m["pages"]))
        check("memo: signature blocks level and opposite", abs(m["staff"]["t"] - m["approve"]["t"]) < 2 and m["staff"]["l"] > m["approve"]["r"], str((m["staff"], m["approve"])))
        check("memo: date block under the logo, text clear of title and signatures", m["when"]["t"] >= m["logo"]["b"] - 2 and m["body"]["t"] >= max(m["title"]["b"], m["when"]["b"]) - 2 and m["body"]["b"] <= m["sign"]["t"] + 2, str((m["logo"], m["when"], m["title"], m["body"])))
        page.evaluate("async t=>{const r=(await DebooDB.allWithArchive()).find(x=>x.entity_type==='memos'&&x.payload.approver_name);await DebooDB.save('memos',{...r.payload,report_text:t},r.id)}", body * 12)
        page.reload()
        page.wait_for_timeout(2500)
        long = measure(memo_print(), "memo-long.pdf")
        check("memo: long text continues on more pages, signatures after the text", long["pages"] > 1 and long["body"]["b"] <= long["sign"]["t"] + 2, str(long["pages"]))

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
