/* تقرير «حدث طارئ»: نوع تقرير مستقل. السجل في records والصور الأصلية في attachments. */
window.EmergencyReports = (() => {
  "use strict";
  const TYPE = "emergency_events";
  const SEVERITIES = ["منخفضة", "متوسطة", "عالية", "حرجة"];
  const EVENT_TYPES = ["حريق", "سرقة أو محاولة سرقة", "حادث مروري", "إصابة عمل", "اقتحام أو تعدٍّ", "عطل كهربائي", "تسرب مياه", "مشاجرة", "أخرى"];
  const TEXT_SECTIONS = [["description", "وصف ما حدث"], ["actions", "الإجراءات المتخذة"], ["notified", "الأشخاص والجهات التي تم إبلاغها"], ["notes", "ملاحظات إضافية"]];
  const MAX_PHOTOS = 12, MAX_PHOTO_BYTES = 15 * 1024 * 1024, PRINT_EDGE = 2480;
  // A4 at 96dpi. The Android PDF writer cuts every 1123px and system print every 297mm.
  const PAGE_W = 794, PAGE_H = 1122, PHOTO_W = 718;

  let currentId = null, listRoute = "eventReports";
  const filters = { text: "", from: "", to: "", branch: "", severity: "" };
  let objectUrls = [];

  const shell = () => window.DEEBShell;
  const area = () => document.querySelector("#contentArea");
  const esc = v => shell().esc(v);
  const toast = m => shell().toast(m);
  const go = route => window.DEebRender(route);
  const url = blob => { const u = URL.createObjectURL(blob); objectUrls.push(u); return u; };
  const releaseUrls = () => { objectUrls.forEach(u => URL.revokeObjectURL(u)); objectUrls = []; };
  const newId = () => crypto.randomUUID ? crypto.randomUUID() : "er-" + Date.now() + "-" + Math.random().toString(16).slice(2);
  const localStamp = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
  const showStamp = v => String(v || "").replace("T", " — ");
  const sevClass = s => "er-sev er-sev-" + Math.max(0, SEVERITIES.indexOf(s));

  async function allReports() {
    return (await DebooDB.allWithArchive()).filter(r => r.entity_type === TYPE);
  }
  async function getReport(id) {
    return (await allReports()).find(r => r.id === id) || null;
  }
  async function photosOf(record) {
    const items = await DebooDB.attachments(record.id);
    const order = record.payload.photo_ids || [];
    return items.sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
  }
  async function decode(blob) {
    try { return await createImageBitmap(blob); }
    catch { throw new Error("تعذرت قراءة الصورة. استخدم صورة JPG أو PNG (صيغة HEIC غير مدعومة)."); }
  }

  /* ---------- List ---------- */
  async function listPage(route) {
    listRoute = route;
    const inArchive = route === "eventArchive";
    area().innerHTML = shell().pageHead(inArchive ? "أرشيف تقارير حدث طارئ" : "حدث طارئ",
      inArchive ? "" : '<button type="button" class="primary" id="erNew">➕ تقرير حدث طارئ جديد</button>') +
      '<div class="card">جارٍ التحميل...</div>';
    const records = await allReports();
    const branches = [...new Set(records.map(r => r.payload.branch).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ar"));
    const host = area().querySelector(".card");
    if (!host) return;
    host.innerHTML = `<div class="er-filters">
      <div class="field"><label for="erSearch">بحث</label><input id="erSearch" type="search" placeholder="رقم التقرير أو النوع أو الوصف" value="${esc(filters.text)}"></div>
      <div class="field"><label for="erFrom">من تاريخ</label><input id="erFrom" type="date" value="${esc(filters.from)}"></div>
      <div class="field"><label for="erTo">إلى تاريخ</label><input id="erTo" type="date" value="${esc(filters.to)}"></div>
      <div class="field"><label for="erBranch">الفرع</label><select id="erBranch"><option value="">كل الفروع</option>${branches.map(b => `<option ${b === filters.branch ? "selected" : ""}>${esc(b)}</option>`).join("")}</select></div>
      <div class="field"><label for="erSeverity">درجة الخطورة</label><select id="erSeverity"><option value="">كل الدرجات</option>${SEVERITIES.map(s => `<option ${s === filters.severity ? "selected" : ""}>${s}</option>`).join("")}</select></div>
    </div><div id="erRows"></div>`;
    const draw = () => {
      const needle = filters.text.trim().toLocaleLowerCase("ar");
      const shown = records.filter(r => {
        const p = r.payload, day = String(p.event_at || "").slice(0, 10);
        return (!filters.from || day >= filters.from) && (!filters.to || day <= filters.to) &&
          (!filters.branch || p.branch === filters.branch) && (!filters.severity || p.severity === filters.severity) &&
          (!needle || [p.report_no, p.event_type, p.branch, p.author, ...TEXT_SECTIONS.map(s => p[s[0]])].join(" ").toLocaleLowerCase("ar").includes(needle));
      }).sort((a, b) => String(b.payload.event_at).localeCompare(String(a.payload.event_at)));
      host.querySelector("#erRows").innerHTML = shown.length ? shown.map(r => {
        const p = r.payload;
        return `<div class="er-row"><div><b>${esc(p.report_no)}</b> <span class="${sevClass(p.severity)}">${esc(p.severity)}</span><br>${esc(p.event_type)} — ${esc(p.branch)}<br><span class="muted">${esc(showStamp(p.event_at))} • ${(p.photo_ids || []).length} صورة</span></div>
          <div class="actions"><button type="button" class="primary" data-er-view="${esc(r.id)}">عرض</button><button type="button" class="secondary" data-er-edit="${esc(r.id)}">تعديل</button></div></div>`;
      }).join("") : '<div class="empty">لا توجد تقارير مطابقة.</div>';
      host.querySelectorAll("[data-er-view]").forEach(b => b.onclick = () => { currentId = b.dataset.erView; go("eventView"); });
      host.querySelectorAll("[data-er-edit]").forEach(b => b.onclick = () => { currentId = b.dataset.erEdit; go("eventForm"); });
    };
    [["#erSearch", "text"], ["#erFrom", "from"], ["#erTo", "to"], ["#erBranch", "branch"], ["#erSeverity", "severity"]].forEach(([sel, key]) => {
      host.querySelector(sel).oninput = e => { filters[key] = e.target.value; draw(); };
    });
    const add = area().querySelector("#erNew");
    if (add) add.onclick = () => { currentId = null; go("eventForm"); };
    draw();
  }

  /* ---------- Form ---------- */
  async function formPage() {
    area().innerHTML = shell().pageHead(currentId ? "تعديل تقرير حدث طارئ" : "تقرير حدث طارئ جديد") + '<div class="card">جارٍ التحميل...</div>';
    const record = currentId ? await getReport(currentId) : null;
    const p = record ? record.payload : { event_at: localStamp(), written_at: localStamp(), severity: "متوسطة" };
    const draftId = record ? record.id : newId();
    const names = [...new Set((await DebooDB.allWithArchive()).filter(r => r.entity_type === "branches").map(r => r.payload.name).filter(Boolean))].sort((a, b) => a.localeCompare(b, "ar"));
    let photos = record ? (await photosOf(record)).map(a => ({ id: a.id, blob: a.blob, name: a.name, isNew: false })) : [];
    const removed = [];
    const host = area().querySelector(".card");
    if (!host) return;
    const input = (name, label, type = "text", required = true, extra = "") =>
      `<div class="field"><label for="er_${name}">${label}${required ? " *" : ""}</label><input id="er_${name}" name="${name}" type="${type}" ${required ? "required" : ""} value="${esc(p[name] || "")}" ${extra}></div>`;
    host.innerHTML = `<form id="erForm">
      <p class="muted">رقم التقرير: ${esc(p.report_no || "يُنشأ تلقائيًا عند الحفظ")}</p>
      ${input("event_at", "تاريخ ووقت وقوع الحدث", "datetime-local")}
      ${input("written_at", "تاريخ ووقت تحرير التقرير", "datetime-local")}
      ${input("branch", "الفرع أو الموقع", "text", true, 'list="erBranches"')}
      <datalist id="erBranches">${names.map(n => `<option value="${esc(n)}">`).join("")}</datalist>
      ${input("event_type", "نوع الحدث", "text", true, 'list="erTypes"')}
      <datalist id="erTypes">${EVENT_TYPES.map(n => `<option value="${esc(n)}">`).join("")}</datalist>
      <div class="field"><label for="er_severity">درجة الخطورة *</label><select id="er_severity" name="severity">${SEVERITIES.map(s => `<option ${s === p.severity ? "selected" : ""}>${s}</option>`).join("")}</select></div>
      ${input("author", "اسم محرر التقرير")}
      ${TEXT_SECTIONS.map(([name, label]) => `<div class="field"><label for="er_${name}">${label}${name === "description" ? " *" : ""}</label><textarea id="er_${name}" name="${name}" rows="${name === "description" ? 6 : 3}" ${name === "description" ? "required" : ""}>${esc(p[name] || "")}</textarea></div>`).join("")}
      <div class="field"><label>صور الحدث (حتى ${MAX_PHOTOS})</label>
        <div class="actions"><label class="secondary">🖼️ اختيار صور<input id="erFiles" type="file" accept="image/*" multiple hidden></label>
        <label class="secondary">📷 التقاط صورة<input id="erCamera" type="file" accept="image/*" capture="environment" hidden></label></div>
        <p class="muted">الصيغ المدعومة: JPG و PNG. صيغة HEIC غير مدعومة.</p>
        <div id="erThumbs" class="er-thumbs"></div></div>
      <div class="actions"><button type="submit" class="primary" id="erSave">حفظ التقرير</button></div>
    </form>`;
    const draw = () => {
      releaseUrls();
      const box = host.querySelector("#erThumbs");
      box.innerHTML = photos.map((ph, i) => `<figure><img src="${url(ph.blob)}" alt="صورة ${i + 1}" data-er-zoom="${i}"><figcaption>صورة ${i + 1}</figcaption>
        <div class="actions"><label class="tiny">استبدال<input type="file" accept="image/*" data-er-replace="${i}" hidden></label><button type="button" class="tiny" data-er-remove="${i}">حذف</button></div></figure>`).join("") || '<p class="muted">لا توجد صور مرفقة.</p>';
      box.querySelectorAll("[data-er-zoom]").forEach(img => img.onclick = () => zoom(img.src));
      box.querySelectorAll("[data-er-remove]").forEach(b => b.onclick = () => {
        const [gone] = photos.splice(Number(b.dataset.erRemove), 1);
        if (!gone.isNew) removed.push(gone.id);
        draw();
      });
      box.querySelectorAll("[data-er-replace]").forEach(el => el.onchange = () => addFiles(el.files, Number(el.dataset.erReplace)));
    };
    let reading = Promise.resolve();
    const addFiles = (list, replaceAt = null) => {
      const files = [...list];
      reading = reading.then(async () => {
        for (const file of files) {
          try {
            if (replaceAt === null && photos.length >= MAX_PHOTOS) throw new Error("الحد الأقصى " + MAX_PHOTOS + " صورة في التقرير.");
            if (file.size > MAX_PHOTO_BYTES) throw new Error("الصورة " + file.name + " أكبر من 15 ميجابايت ولم تُرفق.");
            (await decode(file)).close();
            // Read the bytes now: Android can revoke access to the picked file before saving.
            const blob = new Blob([await file.arrayBuffer()], { type: file.type || "image/jpeg" });
            const item = { id: newId(), blob, name: file.name || "photo.jpg", isNew: true };
            if (replaceAt === null) photos.push(item);
            else { const [old] = photos.splice(replaceAt, 1, item); if (old && !old.isNew) removed.push(old.id); }
          } catch (e) { toast(e.message); }
        }
        draw();
      });
    };
    host.querySelector("#erFiles").onchange = e => { addFiles(e.target.files); e.target.value = ""; };
    host.querySelector("#erCamera").onchange = e => { addFiles(e.target.files); e.target.value = ""; };
    host.querySelector("#erForm").onsubmit = async e => {
      e.preventDefault();
      const button = host.querySelector("#erSave");
      if (button.disabled) return;
      button.disabled = true; button.textContent = "جارٍ الحفظ...";
      try {
        await reading;
        const payload = { ...p };
        new FormData(e.target).forEach((v, k) => { payload[k] = String(v).trim(); });
        for (const key of ["branch", "event_type", "author", "description"]) if (!payload[key]) throw new Error("أكمل الحقول المطلوبة (*).");
        payload.work_date = payload.event_at.slice(0, 10);
        payload.photo_ids = photos.map(ph => ph.id);
        const saved = await DebooDB.saveEventReport(payload, draftId, photos.filter(ph => ph.isNew), removed);
        navigator.storage?.persist?.().catch(() => {});
        currentId = saved.id;
        toast("تم حفظ التقرير " + saved.payload.report_no);
        go("eventView");
      } catch (error) {
        button.disabled = false; button.textContent = "حفظ التقرير";
        toast("تعذر الحفظ: " + (error?.message || error));
      }
    };
    draw();
  }

  /* ---------- Printable document ---------- */
  function readDataURL(blob) {
    return new Promise((resolve, reject) => { const r = new FileReader(); r.onload = () => resolve(r.result); r.onerror = () => reject(r.error); r.readAsDataURL(blob); });
  }
  // Originals stay untouched in storage. Only the print copy of a very large photo is
  // resized, to 2480px: the full width of an A4 page at 300dpi.
  async function printImage(blob) {
    const bitmap = await decode(blob);
    const width = bitmap.width, height = bitmap.height, scale = PRINT_EDGE / Math.max(width, height);
    try {
      if (scale >= 1) return { src: await readDataURL(blob), width, height };
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(width * scale); canvas.height = Math.round(height * scale);
      const context = canvas.getContext("2d");
      context.imageSmoothingQuality = "high";
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      return { src: canvas.toDataURL(blob.type === "image/png" ? "image/png" : "image/jpeg", 0.95), width, height };
    } finally { bitmap.close(); }
  }

  const PAGE_CSS = `
    @page{size:A4 portrait;margin:0}
    *{box-sizing:border-box}
    html,body{margin:0!important;padding:0!important;background:#fff;font-family:Tahoma,Arial,sans-serif;color:#1d2530;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    html body section.sheet.er-page.er-page.er-page{width:${PAGE_W}px!important;height:${PAGE_H}px!important;min-height:0!important;max-width:none!important;margin:0!important;padding:3.765625px 5.8125px 0!important;border:0!important;box-shadow:none!important;overflow:hidden!important;position:relative!important;display:block!important;page-break-after:always;break-after:page}
    html body section.sheet.er-page.er-page.er-page:last-of-type{page-break-after:auto;break-after:auto}
    .er-body{padding:0 8px;direction:rtl;text-align:right;display:flow-root;margin-top:-8px}
    .er-title{position:relative;margin:0 26px 16px;padding:14px 10px;background:#0b478f;color:#fff;border:3px solid #c9a646;border-radius:46px;text-align:center;font-size:27px;font-weight:900}
    .er-title:before,.er-title:after{content:"";position:absolute;top:24px;bottom:24px;width:26px;background:repeating-linear-gradient(180deg,#c9a646 0 5px,transparent 5px 10px)}
    .er-title:before{right:-29px}.er-title:after{left:-29px}
    .er-cards{display:flex;gap:10px;margin-bottom:8px}
    .er-card{flex:1;min-width:0;background:#fbf5e8;border:2px solid #d9bd6c;padding:8px 6px;text-align:center;overflow-wrap:anywhere}
    .er-card span{display:flex;align-items:center;justify-content:center;gap:7px;font-size:14px;font-weight:700;color:#1d2530}
    .er-card svg{width:25px;height:25px;fill:#0b478f;flex:0 0 auto}
    .er-card b{display:block;margin-top:5px;font-size:17px;color:#111}
    .er-strip{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:4px 14px;margin-bottom:8px;padding:5px 10px;border:1px solid #d9bd6c;font-size:12.5px;font-weight:700}
    .er-sev{display:inline-block;padding:1px 14px;border-radius:12px;font-weight:900;color:#fff}
    .er-sev-0{background:#5c6672!important}.er-sev-1{background:#8a7420!important}.er-sev-2{background:#b45309!important}.er-sev-3{background:#8b1026!important}
    .er-bar{background:#0b478f;color:#fff;font-size:20px;font-weight:900;padding:9px 16px}
    .er-box{display:flex;direction:rtl;border:3px solid #d9bd6c;background:#fff;overflow:hidden}
    .er-main{flex:1;min-width:0;padding:10px 16px}
    .er-box.er-plain{border:2px solid #c9a031;border-radius:14px;background:#fdfaf0}
    .er-side{flex:0 0 248px;border-right:3px solid #d9bd6c;padding:6px;display:flex;flex-direction:column;justify-content:space-evenly;gap:6px;overflow:hidden}
    .er-side .er-photo{margin:0}
    .er-head{margin:10px 0 2px;color:#0b478f;font-size:18.7px;font-weight:900;border-bottom:2px solid #d9bd6c}
    .er-head:first-child{margin-top:0}
    .er-text{margin:0;line-height:1.85;white-space:pre-wrap;overflow-wrap:anywhere;text-align:right}
    .er-photo{margin:8px 0 0;text-align:center}
    .er-photo img{display:block;margin:0 auto;border:1px solid #c9a646;object-fit:contain}
    .er-photo figcaption{font-size:12px;font-weight:800;padding:2px;color:#0b2a4a}
    .er-foot{position:absolute;bottom:14px;left:14px;right:14px;display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:2px solid #c9a646;padding-top:8px;font-size:13px;font-weight:800;direction:rtl;color:#1d2530}
    .er-foot b{color:#0b478f}.er-foot small{font-size:10px;color:#666}`;

  const documentShell = sections => shell().reportTemplate('<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' + PAGE_CSS + '</style></head><body>' + sections + '</body></html>');
  const pageSection = (body, number = "") => '<section class="sheet er-page"><div class="er-body">' + body + '</div><div class="er-foot"><span>تم الانتهاء بالتقرير بواسطة <b>ELARABY</b></span><small>' + number + '</small><span>اعتماد المسؤول: ______________</span></div></section>';

  const LIMIT = PAGE_H - 62; // lowest point for content, above the footer
  const ICONS = {
    date: '<svg viewBox="0 0 24 24"><path d="M7 2v2H4a1 1 0 0 0-1 1v16h18V5a1 1 0 0 0-1-1h-3V2h-2v2H9V2H7zM5 10h14v9H5v-9zm2 2v2h2v-2H7zm4 0v2h2v-2h-2zm4 0v2h2v-2h-2zm-8 4v2h2v-2H7zm4 0v2h2v-2h-2z"/></svg>',
    place: '<svg viewBox="0 0 24 24"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>',
    type: '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.400 9.700 8 11 4.600-1.300 8-6 8-11V5l-8-3zm1 14h-2v-2h2v2zm0-4h-2V7h2v5z"/></svg>'
  };

  // Puts as much of the text as fits above `bottom` into `box` and returns what is left over.
  function fillText(box, segments, bottom, bar) {
    const fits = () => box.lastElementChild.getBoundingClientRect().bottom <= bottom;
    const rest = segments.map(segment => ({ ...segment }));
    while (rest.length) {
      const segment = rest[0];
      const head = segment.title ? '<div class="er-head">' + esc(segment.title) + '</div>' : "";
      box.insertAdjacentHTML("beforeend", head + '<p class="er-text"></p>');
      const text = box.lastElementChild, words = segment.text.split(/(\s+)/);
      let low = 0, high = words.length;
      while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        text.textContent = words.slice(0, middle).join("");
        if (fits()) low = middle; else high = middle - 1;
      }
      if (!low) {
        if (head) text.previousElementSibling.remove();
        text.remove();
        break;
      }
      text.textContent = words.slice(0, low).join("");
      if (low < words.length) {
        rest[0] = { title: segment.title ? segment.title.replace(/ \(تابع\)$/, "") + " (تابع)" : bar + " (تابع)", text: words.slice(low).join("").trim() };
        break;
      }
      rest.shift();
    }
    return rest;
  }

  const photoFigure = (image, i, total, maxWidth, maxHeight) => {
    const ratio = Math.min(maxWidth / image.width, maxHeight / image.height);
    const w = Math.floor(image.width * ratio), h = Math.floor(image.height * ratio);
    return `<figure class="er-photo"><img src="%%ERIMG${i}%%" width="${w}" height="${h}" style="width:${w}px;height:${h}px" alt="صورة ${i + 1}"><figcaption>صورة ${i + 1} من ${total}</figcaption></figure>`;
  };

  // Lays the report onto real A4 pages in a hidden frame: page one follows the approved design,
  // long text continues on further pages, and photos beyond the first two get large pages.
  async function paginate(layout, images) {
    const frame = document.createElement("iframe");
    frame.style.cssText = "position:fixed;left:-10000px;top:0;width:" + PAGE_W + "px;height:" + PAGE_H + "px;border:0;visibility:hidden";
    document.body.appendChild(frame);
    try {
      await new Promise(resolve => { frame.onload = resolve; frame.srcdoc = documentShell(pageSection("")); });
      const body = frame.contentDocument.querySelector(".er-body");
      const pages = [];
      const card = (icon, label, value) => `<div class="er-card"><span>${ICONS[icon]}${label}</span><b dir="${icon === "date" ? "ltr" : "rtl"}">${esc(value)}</b></div>`;
      body.innerHTML = `<div class="er-title">${esc(layout.title)}</div>
        <div class="er-cards">${layout.cards.map(c => card(...c)).join("")}</div>
        <div class="er-strip">${layout.strip}</div>
        <div class="er-bar">${esc(layout.bar)}</div>
        <div class="er-box"><div class="er-main"></div></div>`;
      const box = body.querySelector(".er-box"), main = box.querySelector(".er-main");
      const height = Math.floor(LIMIT - box.getBoundingClientRect().top);
      box.style.height = height + "px";
      const side = images.slice(0, 2);
      if (side.length) {
        const slot = Math.floor((height - 18) / side.length) - 24;
        box.insertAdjacentHTML("beforeend", '<div class="er-side">' + side.map((image, i) => photoFigure(image, i, images.length, 228, slot)).join("") + '</div>');
      }
      const segments = layout.segments;
      const bottom = box.getBoundingClientRect().bottom - 12;
      let rest = segments;
      // 14pt when it fits on one page; shrink only as far as needed to avoid a nearly empty second page.
      // Text too long even at the smallest size stays at 14pt and continues on further pages.
      for (const size of [18.67, 18, 17.34, 16, 15, 18.67]) {
        main.innerHTML = ""; main.style.fontSize = size + "px";
        rest = fillText(main, segments, bottom, layout.bar);
        if (!rest.length) break;
      }
      pages.push(body.innerHTML);
      while (rest.length) {
        body.innerHTML = '<div class="er-bar">' + esc(layout.bar) + ' (تابع)</div><div class="er-box"><div class="er-main" style="font-size:18.67px"></div></div>';
        const next = body.querySelector(".er-main"), before = rest.map(s => s.text).join("").length;
        rest = fillText(next, rest, LIMIT - 14, layout.bar);
        if (rest.length && rest.map(s => s.text).join("").length >= before) throw new Error("تعذر توزيع نص التقرير على الصفحات.");
        pages.push(body.innerHTML);
      }
      body.innerHTML = "";
      images.slice(2).forEach((image, i) => {
        const html = photoFigure(image, i + 2, images.length, PHOTO_W, 820);
        body.insertAdjacentHTML("beforeend", html);
        const node = body.lastElementChild;
        if (node.getBoundingClientRect().bottom > LIMIT && node.previousElementSibling) {
          node.remove(); pages.push(body.innerHTML); body.innerHTML = html;
        }
      });
      if (body.childElementCount) pages.push(body.innerHTML);
      return pages;
    } finally { frame.remove(); }
  }

  function eventLayout(p) {
    return {
      title: "تقرير حدث طارئ", bar: "تفاصيل الحدث",
      cards: [["date", "تاريخ ووقت الحدث", String(p.event_at || "").replace("T", " ")], ["place", "الفرع محل الواقعة", p.branch], ["type", "نوع الحدث", p.event_type]],
      strip: `<span>رقم التقرير: <bdi>${esc(p.report_no)}</bdi></span><span>الخطورة: <span class="${sevClass(p.severity)}">${esc(p.severity)}</span></span><span>المحرر: ${esc(p.author)}</span><span>حُرر: <bdi>${esc(String(p.written_at || "").replace("T", " "))}</bdi></span>`,
      segments: TEXT_SECTIONS.filter(s => p[s[0]]).map(([key, title]) => ({ title: key === "description" ? "" : title, text: p[key] }))
    };
  }

  async function buildHtml(record) {
    const photos = await photosOf(record);
    const images = [];
    for (const photo of photos) images.push(await printImage(photo.blob));
    const pages = await paginate(eventLayout(record.payload), images);
    // Photo data goes in after the shared template, whose text replacements must not touch it.
    const html = documentShell(pages.map((body, i) => pageSection(body, esc(record.payload.report_no) + " — صفحة " + (i + 1) + " من " + pages.length)).join(""))
      .replace(/%%ERIMG(\d+)%%/g, (_, i) => images[Number(i)].src);
    return { html, pages: pages.length };
  }

  /* ---------- Incidents report (same design) ---------- */
  const PRIORITIES = ["منخفض", "متوسط", "مرتفع", "عاجل"];
  const incidentPages = new Map();
  const incidentKey = r => r.id + "|" + r.updated_at;

  // Photos are read before the report is composed, so that composing stays immediate.
  async function prepareIncidents(records) {
    for (const record of records) {
      if (record.entity_type !== "incidents" || incidentPages.has(incidentKey(record))) continue;
      const p = record.payload || {}, images = [], others = [];
      for (const file of await DebooDB.attachments(record.id)) {
        if (!String(file.type || file.blob?.type || "").startsWith("image/")) { others.push(file.name || "ملف"); continue; }
        try { images.push(await printImage(file.blob)); }
        catch { others.push((file.name || "صورة") + " (صيغة غير مدعومة في الطباعة)"); }
      }
      const segments = [
        ["", p.description], ["الإجراءات المتخذة", p.action_taken],
        ["الإحداثيات", p.lat && p.lng ? p.lat + ", " + p.lng : ""], ["مرفقات أخرى", others.join("\n")]
      ].filter(s => s[1]).map(([title, text]) => ({ title, text: String(text) }));
      const level = PRIORITIES.indexOf(p.priority);
      const strip = [
        p.priority ? `<span>الأولوية: <span class="er-sev er-sev-${Math.max(0, level)}">${esc(p.priority)}</span></span>` : "",
        p.status ? `<span>الحالة: ${esc(p.status)}</span>` : "",
        p.responsible ? `<span>المسؤول: ${esc(p.responsible)}</span>` : "",
        p.shift ? `<span>الشفت: ${esc(p.shift)}</span>` : ""
      ].join("");
      const pages = await paginate({
        title: "تقرير البلاغات والحوادث", bar: "تفاصيل البلاغ", strip, segments,
        cards: [["date", "تاريخ ووقت البلاغ", [p.incident_date, p.incident_time].filter(Boolean).join(" ") || "—"], ["place", "الفرع / الموقع", p.branch || "—"], ["type", "نوع البلاغ", p.incident_type || "—"]]
      }, images);
      incidentPages.set(incidentKey(record), { pages, images: images.map(i => i.src) });
    }
  }

  // `withPhotos: false` gives the copy kept inside the report archive: the photos stay with
  // the incident itself, so the archive and the backups do not store them a second time.
  function incidentsHtml(records, withPhotos = true) {
    const stamp = r => [r.payload?.incident_date, r.payload?.incident_time].join(" ");
    const done = [...records].sort((a, b) => stamp(a).localeCompare(stamp(b))).map(r => incidentPages.get(incidentKey(r))).filter(Boolean);
    const total = done.reduce((n, item) => n + item.pages.length, 0), sources = [];
    let number = 0;
    const sections = done.map(item => {
      const offset = sources.length;
      sources.push(...item.images);
      return item.pages.map(body => pageSection(body.replace(/%%ERIMG(\d+)%%/g, (_, i) => "%%ERIMG" + (offset + Number(i)) + "%%"), "صفحة " + (++number) + " من " + total)).join("");
    }).join("");
    let html = documentShell(sections);
    if (!withPhotos) html = html.replace(/<figure class="er-photo">[\s\S]*?<\/figure>/g, '<p class="er-text">صورة محفوظة مع البلاغ</p>');
    return html.replace(/%%ERIMG(\d+)%%/g, (_, i) => sources[Number(i)]);
  }

  /* ---------- View, zoom, print, PDF ---------- */
  function zoom(src) {
    const box = document.createElement("div");
    box.className = "er-zoom";
    box.innerHTML = '<div class="er-zoom-bar"><button type="button" data-z="1">➕ تكبير</button><button type="button" data-z="-1">➖ تصغير</button><button type="button" data-z="x">إغلاق</button></div><div class="er-zoom-scroll"><img alt="الصورة بالحجم الكامل"></div>';
    const image = box.querySelector("img");
    let level = 100;
    image.src = src;
    box.querySelectorAll("[data-z]").forEach(b => b.onclick = () => {
      if (b.dataset.z === "x") { box.remove(); return; }
      level = Math.min(800, Math.max(100, b.dataset.z === "1" ? level * 2 : level / 2));
      image.style.width = level + "%";
    });
    document.body.appendChild(box);
  }

  async function printReport(html) {
    const native = window.DEEBNativePlugins?.FileExport;
    if (native?.printHtml) {
      const result = await native.printHtml({ html });
      if (result?.started !== true) throw new Error("لم تبدأ خدمة الطباعة على الجهاز.");
      return;
    }
    const w = window.open("", "_blank");
    if (!w) throw new Error("تعذر فتح نافذة الطباعة؛ اسمح بالنوافذ المنبثقة.");
    w.document.open(); w.document.write(html); w.document.close(); w.focus();
    setTimeout(() => w.print(), 600);
  }

  async function viewPage() {
    area().innerHTML = shell().pageHead("عرض تقرير حدث طارئ",
      '<button type="button" class="primary" id="erPrint" disabled>طباعة</button><button type="button" class="secondary" id="erPdf" disabled>تصدير PDF</button><button type="button" class="secondary" id="erImage" disabled>حفظ كصورة</button><button type="button" class="secondary" id="erEdit">تعديل</button><button type="button" class="secondary" id="erDelete">حذف</button>') +
      '<div class="card" id="erPreview">جارٍ تجهيز التقرير...</div><div class="card"><h3>الصور الأصلية (اضغط للتكبير)</h3><div id="erGallery" class="er-thumbs"></div></div>';
    const record = await getReport(currentId);
    if (!record) { go(listRoute); return; }
    area().querySelector("#erEdit").onclick = () => go("eventForm");
    area().querySelector("#erDelete").onclick = async () => {
      if (!confirm("حذف التقرير " + record.payload.report_no + " وصوره نهائيًا؟ لا يمكن التراجع.")) return;
      try { await DebooDB.deleteEventReport(record.id); currentId = null; toast("تم حذف التقرير وصوره."); go(listRoute); }
      catch (e) { toast("تعذر الحذف: " + e.message); }
    };
    const photos = await photosOf(record);
    const gallery = area().querySelector("#erGallery");
    if (!gallery) return;
    releaseUrls();
    gallery.innerHTML = photos.map((ph, i) => `<figure><img src="${url(ph.blob)}" alt="صورة ${i + 1}"><figcaption>صورة ${i + 1}</figcaption></figure>`).join("") || '<p class="muted">لا توجد صور.</p>';
    gallery.querySelectorAll("img").forEach(img => img.onclick = () => zoom(img.src));
    const preview = area().querySelector("#erPreview");
    try {
      const built = await buildHtml(record);
      if (!preview.isConnected) return;
      preview.innerHTML = '<div class="er-preview"><iframe title="معاينة التقرير"></iframe></div>';
      const frame = preview.querySelector("iframe"), box = preview.querySelector(".er-preview");
      const scale = Math.min(1, box.clientWidth / PAGE_W), height = built.pages * PAGE_H;
      frame.style.cssText = "width:" + PAGE_W + "px;height:" + height + "px;border:0;transform:scale(" + scale + ");transform-origin:top right";
      box.style.height = Math.ceil(height * scale) + "px";
      frame.srcdoc = built.html;
      const print = area().querySelector("#erPrint"), pdf = area().querySelector("#erPdf");
      const picture = area().querySelector("#erImage");
      print.disabled = pdf.disabled = picture.disabled = false;
      picture.onclick = async () => {
        const native = window.DEEBNativePlugins?.FileExport;
        if (!native?.saveHtmlAsImages) { toast("حفظ الصورة يحتاج تطبيق أندرويد."); return; }
        picture.disabled = true;
        try {
          const result = await native.saveHtmlAsImages({ html: built.html, name: "ELARABY-event-" + record.payload.report_no + "-" + Date.now() });
          if (result?.saved !== true || !(result.count >= 1)) throw new Error("لم يؤكد النظام حفظ الصور.");
          toast("تم حفظ " + result.count + " صورة في Pictures/DEEB.");
        } catch (e) { toast("تعذر حفظ الصورة: " + (e?.message || e)); }
        finally { picture.disabled = false; }
      };
      print.onclick = async () => {
        print.disabled = true;
        try { await printReport(built.html); toast("تم إرسال التقرير إلى خدمة الطباعة."); }
        catch (e) { toast("تعذرت الطباعة: " + (e?.message || e)); }
        finally { print.disabled = false; }
      };
      pdf.onclick = async () => {
        const native = window.DEEBNativePlugins?.FileExport;
        if (!native?.saveHtmlAsPdf) { toast("حفظ PDF المباشر يحتاج تطبيق أندرويد."); return; }
        pdf.disabled = true;
        try {
          const result = await native.saveHtmlAsPdf({ html: built.html, name: "ELARABY-event-" + record.payload.report_no + "-" + Date.now() });
          if (result?.saved !== true) throw new Error("لم يؤكد النظام حفظ PDF.");
          toast("تم حفظ PDF في Downloads/DEEB.");
        } catch (e) { toast("تعذر حفظ PDF: " + (e?.message || e)); }
        finally { pdf.disabled = false; }
      };
    } catch (e) {
      preview.textContent = "تعذر تجهيز التقرير: " + (e?.message || e);
    }
  }

  const style = `.er-filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
    .er-row{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;padding:12px 0;border-bottom:1px solid #8886}
    #contentArea .er-sev{display:inline-block;padding:1px 10px;border-radius:12px;color:#fff;font-weight:800;font-size:13px}
    #contentArea .er-sev-0{background:#5c6672}#contentArea .er-sev-1{background:#8a7420}#contentArea .er-sev-2{background:#b45309}#contentArea .er-sev-3{background:#8b1026}
    .er-thumbs{display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;margin-top:8px}
    .er-thumbs figure{margin:0;text-align:center}.er-thumbs img{width:100%;height:150px;object-fit:contain;background:#0003;border-radius:8px;cursor:zoom-in}
    .er-preview{overflow:hidden;direction:rtl}.er-preview iframe{background:#fff}
    .er-zoom{position:fixed;inset:0;z-index:100000;background:#000;display:flex;flex-direction:column}
    .er-zoom-bar{display:flex;justify-content:center;gap:8px;padding:10px}.er-zoom-bar button{padding:10px 16px;font-weight:800}
    .er-zoom-scroll{flex:1;overflow:auto;touch-action:pan-x pan-y pinch-zoom;direction:ltr}.er-zoom-scroll img{display:block;width:100%;height:auto;max-width:none}`;
  document.head.insertAdjacentHTML("beforeend", "<style id=\"erStyle\">" + style + "</style>");

  function open(route) {
    const task = route === "eventForm" ? formPage() : route === "eventView" ? viewPage() : listPage(route);
    task.catch(error => {
      console.error("Emergency report:", error);
      toast("تعذر فتح تقرير الحدث الطارئ: " + (error?.message || error));
    });
  }
  const view = id => { currentId = id; listRoute = "archive"; go("eventView"); };
  return { open, view, buildHtml, prepareIncidents, incidentsHtml, listRoute: () => listRoute };
})();
