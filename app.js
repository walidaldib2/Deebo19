(() => {
"use strict";
const localISODate = (date=new Date()) => [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const area=$("#contentArea");
const labels={branches:"الفروع",patrol_people:"أفراد الدوريات",emergency_people:"أفراد الطوارئ",bikes:"الدراجات",managers:"مديرو الأقسام",branch_patrols:"متابعة الفروع",bike_patrols:"مرور الدراجات",manager_rounds:"مرور مديري الأقسام",incidents:"البلاغات والحوادث",tasks:"المهام اليومية",handovers:"تسليم واستلام الشفت",absences:"غياب المسؤولين",emergencies:"حالات الطوارئ",documents:"خزنة المستندات",patrol_sites:"المخازن والمعارض ومراكز الخدمة",employees:"سجل الموظفين",custom_data:"بيانات إضافية",written_reports:"التقرير اليومي",memos:"مذكرة",general_reports:"تقرير",daily_rosters:"تشكيل الشفت اليومي",bike_shift_assignments:"توزيع شفت مرور الدراجات"};

/* Official ELARABY report stationery shared by all report families. */
/* Approved bike patrol sheet: full A4, no outer frame, banner inside the page. */
const bikeSheetFinalCss=`<style id="bike-sheet-final">
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-meta>div:nth-child(2){flex-direction:column!important;gap:0!important}
 @page{size:A4 portrait!important;margin:0!important}
 @page bike-report{size:A4 portrait!important;margin:0!important}
 html body .bike-sheet-section:not(.bike-analytics-report){display:flex!important;flex-direction:column!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:210mm!important;min-height:292mm!important;height:auto!important;margin:0 auto!important;padding:5mm 3mm 3mm!important;border:0!important;border-radius:0!important;box-shadow:none!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-official-header{margin:0 0 3mm!important;padding:0 5mm!important;overflow:visible!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-wordmark{flex:0 0 78mm!important;width:78mm!important;max-width:45%!important;height:22mm!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-wordmark img{filter:brightness(1.05) contrast(1.08)!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-company{flex:0 0 68mm!important;max-width:68mm!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-report-heading{margin:2mm 0 5mm!important;padding:0 6mm!important;border:0!important;background:transparent!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-report-heading h1{position:relative!important;margin:0!important;padding:3.5mm!important;font-size:24pt!important;border:0.8mm solid #c9a552!important;border-radius:12mm!important;background:#074a91!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-report-heading h1:before,html body .bike-sheet-section:not(.bike-analytics-report) .bike-report-heading h1:after{width:8mm!important;top:28%!important;height:44%!important;border:0!important;clip-path:none!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-report-heading h1:before{left:auto!important;right:100%!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-report-heading h1:after{right:auto!important;left:100%!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-section-title{margin:0 0 1mm!important;padding:2.5mm 4mm!important;font-size:14pt!important;background:#074a91!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-meta{gap:1mm!important;margin:0 0 3mm!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-meta>div{min-height:12mm!important;background:#fbf4e3!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-meta span,html body .bike-sheet-section:not(.bike-analytics-report) .bike-meta b{font-size:13pt!important;color:#111!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-table{margin:0!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-table th{height:10mm!important;font-size:12pt!important;background:#074a91!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-table td{height:7.6mm!important;padding:0.3mm 1mm!important;font-size:11pt!important;font-weight:700!important;line-height:1.2!important;color:#10203f!important}
 html body .bike-sheet-section:not(.bike-analytics-report) :is(.report-foot,.report-page-note){margin-top:auto!important;padding:3mm 1mm 0!important;border:0!important;font-size:11pt!important}
/* Measurements taken from the approved reference sheet. */
 html body .bike-sheet-section:not(.bike-analytics-report){padding:5mm 1.5mm 2mm!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-official-header{margin:0 0 4mm!important;padding:2mm 6mm 0 12mm!important;border:0!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-wordmark{border:0!important;background:#fff!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-wordmark img{border:0!important;filter:brightness(1.12) contrast(1.2)!important;clip-path:inset(4% 1%)!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-division, html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-division-detail{text-align:center!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-table td{height:9mm!important;font-size:11.5pt!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .bike-table:has(tbody tr:nth-child(19)) td{height:7.8mm!important}
/* Side margins as narrow as the reference sheet (about 1.5mm). */
 html body main.sheet{padding-left:0!important;padding-right:0!important}
 html body .bike-sheet-section:not(.bike-analytics-report){padding-left:0!important;padding-right:0!important;max-width:100%!important}
 html body .bike-sheet-section:not(.bike-analytics-report) .elaraby-official-header{padding-left:5mm!important;padding-right:6mm!important}
 html body .bike-fit-content{width:100%!important;max-width:100%!important}
 /* Banner wings must not widen the page: Android and Chrome would shift the whole sheet sideways. */
 html body .bike-sheet-section .bike-report-heading{overflow:hidden!important}
 /* Logo starts where it does on the reference sheet: about 9mm from the left edge. */
 html body .elaraby-official-header{padding-left:6mm!important}
 html body .elaraby-official-header .elaraby-wordmark{justify-content:flex-start!important;direction:ltr!important;margin-left:0!important;padding-left:0!important}
 html body .elaraby-official-header .elaraby-wordmark img{object-position:left center!important;margin-left:0!important}
 /* 1.5mm side margin like the reference; clip the banner wings sideways only so its bottom border stays whole. */
 html body main.sheet .bike-sheet-section{padding-left:1.5mm!important;padding-right:1.5mm!important}
 html body .bike-sheet-section .bike-report-heading{overflow-x:clip!important;overflow-y:visible!important}
</style>`;
/* Same stationery for every other report: full A4 width, header on each section, nothing clipped. */
const reportSheetFinalCss=`<style id="report-sheet-final">
 @page{size:A4 portrait!important;margin:4mm 0!important}
 @page deeb-written-report{size:A4 portrait!important;margin:4mm 0!important}
 @page branch-followup{size:A4 portrait!important;margin:4mm 0!important}
 html,html body{box-sizing:border-box!important;width:auto!important;min-width:0!important;max-width:none!important;height:auto!important;margin:0!important;padding:0!important}
 html body :is(.sheet,main.sheet,.written-page,.branch-sheet-section):not(.bike-sheet-section){box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:210mm!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0 auto!important;padding:1mm 1.5mm!important;border:0!important;border-radius:0!important;box-shadow:none!important;overflow:visible!important}
 html body .written-inner{width:100%!important;min-height:0!important;padding:0!important;margin:0!important;border:0!important}
 html body .written-page .report-body{min-height:165mm!important}
 html body .elaraby-official-header{margin:0 0 4mm!important;padding:0!important;overflow:visible!important}
 html body .elaraby-wordmark{flex:0 0 78mm!important;width:78mm!important;max-width:45%!important;height:22mm!important}
 html body .elaraby-wordmark img{filter:brightness(1.05) contrast(1.08)!important}
 html body .elaraby-company{flex:0 0 68mm!important;max-width:68mm!important}
 html body .bike-report-heading:not(.bike-sheet-section .bike-report-heading){margin:2mm 0 4mm!important;padding:0!important;border:0!important;background:transparent!important}
 html body :is(.sheet,.written-page,.branch-sheet-section):not(.bike-sheet-section) h1{box-sizing:border-box!important;width:auto!important;margin:2mm 8mm 5mm!important;padding:3mm!important;font-size:22pt!important;border:0.8mm solid #c9a552!important;border-radius:12mm!important;background:#074a91!important;color:#fff!important}
 html body table th,html body :is(.sheet,.written-page,.branch-sheet-section) h2{background:#074a91!important;color:#fff!important}
 html body :is(.sheet,.branch-sheet-section) table td{overflow-wrap:anywhere!important}
 html body .branch-sheet-section .branch-table{height:auto!important}
 html body .branch-sheet-section .branch-table tbody tr,html body .branch-sheet-section .branch-table tbody td{height:12.5mm!important;min-height:0!important}
 html body .overview-item b{font-size:12pt!important;white-space:nowrap!important}
 /* Daily + branch follow-up: use the A4 page height instead of leaving unused space below the report. */
 @page deeb-written-report{size:A4 portrait!important;margin:0!important}
 @page branch-followup{size:A4 portrait!important;margin:0!important}
 @media print{
  /* Daily report: keep the masthead and content in one natural-flow A4 page.
     Do not assign a full-page height to the inner content: the masthead is a sibling
     and that previous combination pushed the report onto a second sheet. */
  html body .written-page{box-sizing:border-box!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;break-after:auto!important;page-break-after:auto!important;break-inside:avoid!important;page-break-inside:avoid!important}
  html body .written-page .written-inner{display:block!important;box-sizing:border-box!important;width:210mm!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important}
  html body .written-page .report-body{display:block!important;flex:none!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important}
  html body .written-page .foot{display:flex!important;flex:none!important;margin-top:2mm!important;padding-bottom:0!important}
  html body .branch-sheet-section{display:flex!important;flex-direction:column!important;box-sizing:border-box!important;width:204mm!important;min-width:204mm!important;max-width:204mm!important;height:295mm!important;min-height:295mm!important;max-height:295mm!important;margin:0 auto!important;padding:1mm 7mm 1mm!important;overflow:hidden!important;page:branch-followup!important;break-inside:avoid!important;page-break-inside:avoid!important}
  html body .branch-sheet-section .branch-table-wrap{display:block!important;flex:1 1 auto!important;min-height:0!important;width:100%!important;margin-bottom:0!important;overflow:hidden!important}
  html body .branch-sheet-section .branch-table{width:100%!important;height:100%!important}
  html body .branch-sheet-section .foot{flex:0 0 auto!important;margin:1mm 0 0!important;padding:1mm 0 0!important}
  /* Requested edge-to-edge A4: zero left/right margins and zero horizontal page padding. */
  @page deeb-written-report{size:A4 portrait!important;margin:0!important}
  @page branch-followup{size:A4 portrait!important;margin:0!important}
  html,body{margin:0!important;padding:0!important}
  html body .written-page{width:210mm!important;min-width:210mm!important;max-width:210mm!important;margin-left:0!important;margin-right:0!important}
  html body .written-page .written-inner{width:210mm!important;padding-left:0!important;padding-right:0!important}
  html body .branch-sheet-section{width:210mm!important;min-width:210mm!important;max-width:210mm!important;margin-left:0!important;margin-right:0!important;padding-left:0!important;padding-right:0!important}
 }
 html body table.report-table th,html body table.branch-table th,html body .sheet .section-title,html body .sheet .report-section-title,html body .sheet h2{background:#074a91!important;color:#fff!important}
 /* Signature sits at the foot of a short daily report or memo. */
 html body .written-page{display:flex!important;flex-direction:column!important;min-height:284mm!important}
 html body .written-page .written-inner{display:flex!important;flex-direction:column!important;flex:1 0 auto!important;height:auto!important}
 html body .written-page .report-body{flex:1 0 auto!important}
 html body .written-page .foot{margin-top:auto!important}
 /* Ten follow-up rows and the signature stay on one A4 page. */
 html body .branch-sheet-section .branch-table-wrap{height:auto!important;min-height:0!important;flex:0 0 auto!important;margin:0!important}
 html body .branch-sheet-section .branch-table tbody tr,html body .branch-sheet-section .branch-table tbody td{height:11mm!important;min-height:0!important;padding-top:0!important;padding-bottom:0!important}
 html body .branch-sheet-section .foot{margin-top:2mm!important;break-before:avoid!important}
 html body.branch-pdf-mode main.sheet.branch-sheet-section div.branch-table-wrap table.branch-table tbody tr,html body.branch-pdf-mode main.sheet.branch-sheet-section div.branch-table-wrap table.branch-table tbody tr td{height:13mm!important;min-height:0!important;max-height:13mm!important}
 html body .elaraby-official-header{padding-left:10mm!important;padding-right:4mm!important}
 html body .bike-report-heading,html body .bike-report-heading:not(.bike-sheet-section .bike-report-heading){overflow:hidden!important;padding:0 6mm!important}
 html body :is(.sheet,.written-page,.branch-sheet-section){overflow-x:clip!important}
 /* Logo starts where it does on the reference sheet: about 9mm from the left edge. */
 html body .elaraby-official-header{padding-left:6mm!important}
 html body .elaraby-official-header .elaraby-wordmark{justify-content:flex-start!important;direction:ltr!important;margin-left:0!important;padding-left:0!important}
 html body .elaraby-official-header .elaraby-wordmark img{object-position:left center!important;margin-left:0!important}
 html body :is(.sheet,.written-page,.branch-sheet-section):not(.bike-sheet-section) h1{position:relative!important}
 html body :is(.sheet,.written-page,.branch-sheet-section):not(.bike-sheet-section) h1:before,html body :is(.sheet,.written-page,.branch-sheet-section):not(.bike-sheet-section) h1:after{position:absolute!important;width:8mm!important;top:28%!important;height:44%!important;border:0!important;clip-path:none!important;transform:none!important}
 html body :is(.sheet,.written-page,.branch-sheet-section):not(.bike-sheet-section) h1:before{left:auto!important;right:100%!important}
 html body :is(.sheet,.written-page,.branch-sheet-section):not(.bike-sheet-section) h1:after{right:auto!important;left:100%!important}
 /* Fill the whole A4 page: footer at the bottom, table or text box takes the free height. */
 html body section.written-page:not(.bike-sheet-section),html body main.sheet:not(.bike-sheet-section){display:flex!important;flex-direction:column!important;min-height:284mm!important}
 html body section.written-page:not(.bike-sheet-section) .written-inner{display:flex!important;flex-direction:column!important;flex:1 0 auto!important}
 html body section.written-page:not(.bike-sheet-section) .written-inner .report-body{flex:1 0 auto!important}
 html body main.sheet:not(.bike-sheet-section)>*{flex-shrink:0!important}
 html body main.sheet:not(.bike-sheet-section) :is(.foot,.footer){margin-top:auto!important}
 html body main.sheet.branch-sheet-section .branch-table-wrap{display:flex!important;flex-direction:column!important;flex:1 0 auto!important;margin-bottom:3mm!important}
 html body main.sheet.branch-sheet-section .branch-table-wrap .branch-table{height:auto!important;flex:1 0 auto!important}
 html body main.sheet.branch-sheet-section .bike-report-heading{padding:0!important;margin:0 0 3mm!important}
 html body main.sheet.branch-sheet-section .bike-report-kicker{display:none!important}
</style>`;
const elarabyReportTemplate=source=>{
 let html=String(source||"").replaceAll("DEEB","ELARABY");
 const header='<header class="elaraby-official-header"><div class="elaraby-wordmark"><img src="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAcFBQYFBAcGBgYIBwcICxILCwoKCxYPEA0SGhYbGhkWGRgcICgiHB4mHhgZIzAkJiorLS4tGyIyNTEsNSgsLSz/2wBDAQcICAsJCxULCxUsHRkdLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCwsLCz/wgARCABaAWoDASIAAhEBAxEB/8QAGwAAAQUBAQAAAAAAAAAAAAAAAAIDBAYHAQX/xAAZAQACAwEAAAAAAAAAAAAAAAAABAEDBQL/2gAMAwEAAhADEAAAAdIDkR0ZJHhkB4QkHRpwOgEgAAloh8jkkgbIHBnhD4w4SsAA4B0aSD4z0HRCAeGQHhpwOjaQeEqgBLMkgadDkaVFIyUQvYyTjySbjX7JWFWeanlOrVWdDirPYMzL7a1+Q3J085ofi9c3KO9GSbrnESnVY81mNzOne1kesZzyc+mVK+lzi3W1mPdr/ucd+7SLtRq+1klV9Me5UxHHd8o2qZnRda7hkOn1WVulyH2l7dam3M5/sWTH5nILbUlbGVr3MjcSa17MNOzE6a1XK9UIVwE24OS6pleghZb/AFaz0XN5HrOTXU26NIjk1/Xcj14ntJtudU2eLq+V6zfVmMrzbDfTfVoMrRyybCmaef7lJu1JidZlRqOk4usdkaSGpePYVZehjM+T5GrmGiVLTlWVAIP9jSYpGQrRbdjKrTuqCjK8y07MeemtUyrUphfWxNvz8r1TK9BBY861RERNgzzcI8iOk3X9MzPWyclj+hFbWtF1ady9DIULNXOCSczB93xfaD26Td6RTZrVHuzqbeYebqmX6CWiWKnXHN0KznmkZs8lolmr1iRdAK7SLJjnOQKf5tZCBfeernWbPXlmPDdUNrIc45X1omX6jm1Nt1tNas6jUXIdgyhiizR5jAVrXsp1eOq1n+x5l3x7dyyzTqbclsPje+0vehRmaGUTW5WnnerRr5S4Od4W8ITItQez7aVZWpXs30vPHkNBsPg+8k6AcWc4rhCBwIRxwBPFBKBwmGxzkCeLA53vCRCwEiwG19A4lYQ2pXCUd70gOkdIFk8o44A2OEiFd5EgETxLhMJUAABP/8QAKRAAAQMCBQQCAgMAAAAAAAAAAgABAwQFERITFDQQMjM1IDEhQSIjUP/aAAgBAQABBQL/AENUFqgtUFqgmJiTyCz6gP8ALHBaoLWjWtGmMSTmLLUBaoLVBMTP8XkBlqgtUExi6cmFagLUBaoLUF+jmIrVBM7P0cmFtaNMYl1qOPnPHUNahrUNWJ3eG5mTXC3mT13wqqkKaKquk876hus5rOasRO53wiaq1DWc1nNQ1s8D0FeNWClkGIKy7SzE8kjrUNahq0GT199J2izms5rOaGaQXtlzeQrzCTx6hqy1eYVeqrBs5KzU5DH0qOO/2EZmtvMtvMrJGQQ3T2Nu53V3/FyqnqKpNTyutvK3Sw9985S2sy2sydnZ6Sd4KgSzDeqpylQwSktrMnZxez+wv/hTUsxNs50cZxuJOBx4VFJVwPTVFPM8E71IbSoleeaipnqakBYA6VHH/djdmLOCzh0unsbfzutYenSKz0gzSsLMp2/oLusPffOVB5hb+OCvdOAiqIsaGrLPV22BqirGMQbBV/Ps/sb/AOFvul4r4M13qop3wxelDJS3ej1oFu5NqrTSaNP1n4/7YnFa0ijlk1A7Lp7C387rceArIQjTagKaQNEu6w9985UHmHtmqI4BuNdu5AFzkjDTpJfNZXZqrUBagKv/ADXWf2N/8LfdN+KS4XGSU1TOI1QOziTYtcaXbVSt1NuKlmwbrUcZ/sYzNbaZR00uoPbdPYW/ndbl69MTstQ1nLpYe++cqDzVkskNFLNJMStNvLOfjl8zO7LUNah9LP7G/wDhb7puLd6V4Z9lLt1Zp9WjV6BnpFZY2ak+FRxv3YsMf4LEEzq6ewt/OziswrOKuPr0EEkrbKoT0k7MrD333lQ+ZxY4qyB6epiLJLAYyQn45fMEZyPs6hbOoRC4lZ/Y37wt90xNtpBjkGqOKGkf7sPjV54Cs3A+FRx/2xEK1pFrSKyERRXT2DPg+tItaRBNJnrfWKx8XBTt/Q/dYe++8qDzj23il1IVZapSeOXzWPlYLBV/Os/sL94VuJWbczIpDPpa4NCkV54Cs3A+E/5g28uO3lW3lWhKrIBBFcoZCuG3mW3mW3lQU8uesZ3t23lVlAgplP4HglzWOMwkvUZnUwwS649pjmGqopIaiEJ4ZWLPTywS61liMKrpXQyPW2mKQa69gRxbeZbeVbeZDSzE9BaHYm/HS7iR0W3lVoFwofjlZZWWVllZYLKyyssrLKyyt0yssMOuVlhgsGWVuuDLK3TKyw64MsGWCyssrLKyyt8crf6f/8QAJhEAAgIBAwQBBQEAAAAAAAAAAAECEQMEEBIhIjEyQRMgIzNDUf/aAAgBAwEBPwEsv7bL2sveyyy9r+yXgc5WXMm2oGndrbJPihzlIcpI5P6dnKTOUkYp8kZsvWkXMxyfLqZ5NMuZDJKLM1+TDktdSU3KXQiqRLwRajKxZYs1HqabxtqfJhSo1FH8jTpGaqNOLrMqNC/YZ/cclGJfKVjjcaHcHRp4X3PZ+BR5SoWA1HqabwWanyJy+B38n8jB4JNuXUxx4xH7FzMfuZvclHnEyQ+mY+sTULuMSqO0vB1s5TJ28YuSFKVmfrRij2moX+FfiNOuhnx/KMMriRj3nFCj+QzJ8jlMUZTZFUqNQu4x+u/FHFFHFHFFLarKEqKso4rakUcUVtW//8QAJhEAAgIBBAICAgMBAAAAAAAAAAECEQMEEBIhMTIgIhNCIzNDQf/aAAgBAgEBPwEor5VtXworavmoR49lYzGk8hqUlLrbHDm6FjjDyKMGcV+WhwgjhCRlx8GYMNrkyoIyQjxtGninHsqBPFGS6MFerM+OpdEIKEbZJ2xeSUeUKQ9PJGm9zVe22lRnbcjSH+xq/Jg5cujVV0P64ujsf9Rp/QUHOXRGPCApNSsVTVmpyfqtl5JT4QsepbXg0vuar220g1D/AKR4/qf7Gp9iNKNonJyl2KuPZWMyehp/QjLhOzFk/J5MqqVGmf1MruWyE4uPZxxmKllY+D8kowo03VmZ/c0rryX/ADGqfZpsn6szxqVom/4yxyX4jTNKJxgOccaJPk7NM/qZPbey9rL+N73vZe97/wD/xAAsEAACAQEHAwQCAwEBAAAAAAAAAQIDEBEhMTJxkSAzQRITInIjUUJQYYFS/9oACAEBAAY/Av7DUjUjUjWjB3mMkal16ka0a0YO8xZqRqRrRg+nUjWjUjCSMWakakakalZi7jUjCzE1owknbP6s1y5NcuTXLk1y5J3tvEqJSfJT+Tz/AH0uc2YP0R/RrlyapcmqXJO9sjdJrA1y5NcuTU+T4zZ+pLxY5SdyQ1TfoiYzlya5cmuXJG+Tf/Snc7sTXLk1y5NUuS9Tlye1VePhiqxbwNT5HRk9rFRi9zUz3pN421Pq7PjFs7cjtyJ+qLWJUKe/S/8AzHKzCDO27KhHaztyO3IxIzX7FJeT2U8FnZhBnbZc8GRKe9l6ps7bPlG4UlmhX/yRKD/4RmvB71+FxKo/IoePIorxbU+rGVLzNGasqFPfoqS/yx1Jq9RsnsMqEdiO9saiVzvusg/8Kj/0UXksS5KyruRKe4in9S9ihDG7zZCP+HuR1Rs9i/42et6pdFT6sZg7jWyPzYiZT36Ku1kr3diakS+SyGVCOxHcR6pyuLloiKK8ij+ok9yV/wCjUjUiruQKe9kPqSpx+MVZByyvE1kXDu0ysV+lZ9NT6sZ8YtnbkL8chEynv0VdrMGamanZUI7Edxzp5ovnK+z36i2JE9zBmpmp2RKe9lP6nuJfGR713xsuf8cLPV5Vnq/b6an1YypeeDxZMp7mZmZlXay+EGztS4O1LiyoR2IbnpeTRKHjwRlncyMoZMkT3LoRcjtS4O1LguauZEp72U8f4l07pIllddlZU3slYt+mp9WM+LaNbNbJ3u8qF6NbNbF82T+tkt7J7D3KhHYhuI91LGNjoSewye5La2ruRKe9ncZ3ZHyk3Yr85Y2SsW/TP6sf45cHblwduXB25cE/Urio1BtHblwduXB25cC/HLgmksfSduXA/VFrGyew/wAcifqi0R9MW8CH45ZiGn5JRUW14FNU5YF/7RP8cs/0P1RawtqNQeZFuDRT9MW8TtyO3I7ci722KpW4tkoq87cuBKSud/VkZGRlZkZGRkZWZdGVuXRlZl0ZGVmRkZdWX9n/AP/EACkQAAIBAgUEAQUBAQAAAAAAAAABESExEFFhofEgQXHwsUCBkcHh0VD/2gAIAQEAAT8h/wCfJyZy5y5ypbrwIMg9WJyEx+eppc4Gtw/znInIlp/AYwlPU5o5I50sQ+htK7Lov7nOnJjWGH5LQLyc0c2ckJqjPuSOKPkckJZaVhMGSRzI8jxGMl6lBzMzMcgOQHIBp6oci4NLIJtvXSQoIssxjT8kNqWz7jmhzQklU7s8KgZyA5hhZJbSydSq89iWw+TMsaSw/IX9AcgEAih3EnOi9DmBzAf9oI6ZoJ1c+4JbHfD7YGYw21WTwfAbdYHOjXKWpvH3GRc8kjScjijiBeuX3C/lwRWxgkRK3NCF2K5bXgazbhWgzYYUlLhXOGGn/IgSQ9RnlqhVsJIod9YEMvrwcOOK4Lo27PT0wXWKdVQ48hDn1HmwyRmqyqpbIv4Dr7hKiuFwlyIV0toLAhJGPqMh7hPBLzh0pJQbzp5yS6F7nasFOwmhKEIsd/wbhmwx5lQ8EGKnVCO+DG/YtYuayqDWCimkshpAkeixtX8Hp6G6EVjsJ6BJdyI1nqgoKVZYxldClH+IqMbM9kVRcT3ft0ewyHuE/PLIf9EaR3czYG/6+2EBp3OaHlq976G4ZtMebbDCkiI9MMpqLEltB4NNjcRiMkjzQ4v2DJhVT/Q+R8Ht6FvyNLyT4Htt6HqMtj1kYzLKgh7WZEE7iwjyTVC1JW6PQZG4Jmk3hHFEtdB5FHgN718aOHLwcgP+5htMeZQsqknSYiSJbSVrNobqV1iOYOQHLbbq2bF/B6ehb8iT4g8/rbJa+JAyTlvgn9VaYRWqsl9PuMhv8g1v+5IagQ7OcKyUo0JpfyaHH44O0pYAljgWDaYNthCmYA9CunwJZUJILfQbY3UnQNFiADE8i6ZsX8Ht6FnyWMsIVZBi7fYIVs1ZiuTtg3GG/dPqMh7hO1TJnLnLjzfV3eCYpkNdzlTlTUau40y4FkMMhVrv+DfjbYNspsCPzX4wjeoHYm+iSCORHISPZY2b+D0dHgkiUK1OUN11il2GwkVGG4w37pVpq/6B6odBiMIt7z3HQ53S6DGdqWD3j7GDF65zrBG0K8zXhkWRXuh5pciFGNCWQo8AiukkE1PyyQk9bzYcqLTlg1QQ6UuZYv8ANO6BLKh1aF9pNaD/AIBwhxRBX4RDNqopCFg0i02WDH2JFH1aY0xpjSCRWQ2OqGmNMaY0xCiINAJEoox0wlsUDddJmixbrpGgIoaASqySxbnYJTog0d0aY0xphIsl0NJqGpNEJR9evoFbH//aAAwDAQACAAMAAAAQH26kl8oG8FPGBJGGOiGADG52HMgrXiY3qsjrfZi2pBMFQsa4XW3PJ3HKxNHYCPpgQJ7/APRhB52bUdB48JL0pZYz+D/uvHgWNIOxCmz0GIgvJqxr/LwvNckjsNrxXMkgRi8k8cBLoAfP/8QAHBEBAQEAAwEBAQAAAAAAAAAAAQARECExUWFB/9oACAEDAQE/EGxY+2/2EfOUFj7ae2PsDjbH2xIPbFo2IdlIduiZCxj9IarLq8HS2l6Tf0u48zD9Y+6Unp3LArAjCWYWRwvVs/FnVMG3pKFKZljOcrcEMsf4mOFZnJ7B7f5YXbCMxl4QdZOSC2xNzwe0CwTvbqSQOxdzYcjcfNveWAgrlsSTacbwCJaDGeCwQgzj0kLQ4sr7LpLK2KlADS88Susx2u6EyZHKdXR5MeOp2iA6u9WdEehDpz+F+Eh6vwvwlvSzOiR6sZmQeJHqCecndsh9L8IB5wl9gzj/xAAdEQEBAQADAQEBAQAAAAAAAAABABEQITFRQWFx/9oACAEDAQE/ELXy1Y3+8gvlr5Y7lqR518tQb5akyBfJ6gXyY9IoROH5LTOoVjh7DYLxC06ur0SQYBdbHwOIwt4J/nbeb6Pd/CNn22UvCcqA3b73lwTrLS1rsRYIIviSRbhqbXv5d3MCJlwuT3I4PCwMTgnZLBRY3hksAh1WZWNXVzQfi/yiCz5e0qRQgjUTdZFXj0RQXEsTyK7NRMkLVosYU6sdoE4x5rAP6R9RhSMb+XaLd26paqgELPtzu19hx21a+wp5wKeWsp9hzyVfbX3jX7CPLcq+8CPL3j//xAAoEAEAAgECBAYDAQEAAAAAAAABABEhMVEQQWHwcaGxwdHxgZHhIDD/2gAIAQEAAT8QZmXLl/5YcWZl7y5cZcuXLl8bly5cuXLly+DLly5cuXLly4sQCqAZtlKji6Z9Fj/Cz6jD1GNVXFhVyoYRfNAtLWHFSAWQ3ZViTkifRJ9Elxi91w+vF0qn1qV6zH8BBRBciNzlLlkEsA3WL05smCfBn0ydKBAWBCa6WqMF9VlHwpUGNgSlYlQa1pVw8ZK2iNnBIdaqz6BL8DWlfBIkRRMh4offHdc7S949pess7Lzi4goX7t4xBihAI0OCxSPnDSHEIIGrlbRHa0XP7loZu/NOyvedle8xOPMMAyh4Y22neHvHvL1hzv3vmFWOV6PTMqiBZnzJcOoO1WMQtQr9kvdGq/NOyXrO3veaHMCJo9YxNPOHNO4vedxe87Fes6yZjL7zUvNtMEOCxf4RT50shG1y9PODG3ZW6TpPy3XEJzp5o7Zbw1HZaZ17oqGdQbrhFCUKCKDV6z9EmHgpSnC6l0mgzA60rmHOsBAC15EsNnOBrQteSCtZ3nhPP/aIQWsAc40bkBWyKnlqDMROABHUcRLLGfyXEfA1jq8j1iSwDaJFZeGFsppNSWS7KYK7uqBaG8NPYmhIzF+0yUqMsDCOlTCQOxrZTDobtlaqOEE18JSFnO71pF8WwDyORCcqjkDmgmhAErhmHZaeaesWr8EtW0+3IIodepCGCprdxPIIaHCowdLb2iqVKrasJXVCWlu/aGzhoGKmmH9UFd9mPudJ537QDYXhLXXJ6RJSEZ/1oqS6quWZZPZlPQr2jvLALsLBfAVvMOU0KGAqOeCYz3pMOr6qOvGeqG/CRyo/jEsBWrQjirkXho/iMGsABzmkqbuFkubGrzQKCUnKJsWFvW0CqNYao1K+XIesMYlkqd43R62/1iyb1Wq5Z9/HIgnnlsrbTXw4F5RDSXwdL1SoANNpeCM0jioh4k7dvPLfaeY+08m9Yq8B6Q/tXS6x7rxvqt2IsCodWVEUmvEEXf8AOP3TLfGCkVh6aKXoKaOE8h6k819U8igcjXCaAFefFBRK5bTC+cEwAo2ggiCI7R9YJ+XhCNcLG5VtCLoFBKlRmp7LQ/u+sVHUCqWwHOAbZCDnS4JvKIOOPmnCvH2VT7dElKDhyl7x93pPOfaeTesNufkXRWWJH5ulwQuALdpSy+BVu7MKuTi7fnFbT0ainzpYe/iWnIVnZd0z8b6p5FCC5EfKKGtVQ7NZbhgtxmt40R0SW6aszZr7xMRSKsrnLmL8zmNQ4sVdplNS3+sAKN1Ubb5YBoP6gNkOkf74jIDmYUnq8JCNFvjMk6oMSDba0XPt0dGAq2xETXh3mftO9bxbmAOlRHgLG6gnISWjmKsV0DQ6Q14n0nd94zGS0uqfeIf2kTcdApIO15ob7mqV/ChDTQaXpOprS46ZDvYcaQGGIobQdFuM/gjqTyKM7/0hOXHSd1of3fWdfKuLh/Rz7HGZYasd47B5JEg6YNJPs8s+fKr+e7xrZVzX8TeHYLz9CdNAOC/dQV2GZpt/jB+37TR7+pPLPSDaXKav8ZhidQS30mXj/Sdn3hXs0/WFOj9Rp0fqVM0+Karttw8um4caFAaCHLCGh/Xn6gUBa4qXAYY8uypzJ5FGHv8AaHDPAS1QAc4623NLflQD50+7RUsNBqOmwpKMQ+RD+gn2iBZEDqt4tp1AZn2qIMCQqsxwJhUIHPEveJfPvG4pwuLyQc0dt20HgFVcCBwgIPQoh2Yo82GlMIUXB5OZEeBJFIppHoKKat4y6vNRrMRMTC76HTggp3YkNGNQDIurKf1eX/Pn2GH7d3co2XyOd4uCIUBQTnFLcYLZ9qlkVFFPKHFiXrLM63SfVT6KZfai9geBUsyHdI/w59HPo5R8EuSCOEl77EqgeA4IJTpFPil1T4CI2p1JUjlOkAqNcpkFeJA3H6JUoFEVbUfCeVocbQo71LEB8IeUPiT6CWfBPpIhYnwhKjKABszN7EAUAHSGn+D/AEf6ODwP+LOb/LweLwP8aHH/2Q==" alt="ELARABY"></div><div class="elaraby-company"><div class="elaraby-company-ar">مجموعـة شركـات ومصانـع العـربي</div><div class="elaraby-company-en">Elaraby Group Of Companies &amp; Factories</div><div class="elaraby-division">مجـموعــة الأنشطـــة الرقابيـــــة</div><div class="elaraby-division-detail">نشاط الأمن بالقاهرة والجيزة</div></div></header>';
 // Remove any pre-existing copies, then place one masthead in each printable page.
 const officialHeaderPattern=/<header\b[^>]*class=["'][^"']*\belaraby-official-header\b[^"']*["'][^>]*>[\s\S]*?<\/header>/gi;
 html=html.replace(officialHeaderPattern,"");
 let placed=0;
 const pageContainerPattern=/<(?:section|main|article|div)\b[^>]*\bclass="(?:[^"]*\s)?(?:sheet|written-page|branch-sheet-section|bike-sheet-section|report-page)(?:\s[^"]*)?"[^>]*>/g;
 html=html.replace(pageContainerPattern,match=>{placed++;return match+header;});
 if(!placed)html=html.replace(/<body([^>]*)>/i,(_,attrs)=>'<body'+attrs+'>'+header);
 const css=`
 /* ELARABY stationery only: keep every existing report layout and component style intact. */
 html,body{background:#fff!important}
 .sheet,.written-page,.written-inner,.bike-sheet-section,.branch-sheet-section,main.sheet{background:#fff!important}
 .brand{display:none!important}
 /* If a printable page contains a nested printable page, keep the masthead only on the inner page. */
 :is(.sheet,.written-page,.branch-sheet-section,.bike-sheet-section,.report-page):has(.sheet,.written-page,.branch-sheet-section,.bike-sheet-section,.report-page)>.elaraby-official-header{display:none!important}
 .elaraby-official-header{direction:ltr!important;display:flex!important;align-items:flex-start!important;justify-content:space-between!important;gap:18px!important;width:100%!important;min-height:34mm!important;box-sizing:border-box!important;padding:4mm 5mm 5mm!important;margin:0 0 8mm!important;background:#fff!important;border:0!important;box-shadow:none!important}
 .elaraby-wordmark{flex:0 0 auto!important;width:108mm!important;height:21mm!important;margin:0!important;padding:0!important;line-height:0!important;text-align:left!important}.elaraby-wordmark img{display:block!important;width:100%!important;height:100%!important;object-fit:contain!important;object-position:left top!important}
 .elaraby-company{flex:0 0 48%!important;max-width:48%!important;direction:rtl!important;text-align:right!important;color:#555!important;font-family:Tahoma,Arial,sans-serif!important;font-weight:700!important;line-height:1.35!important;padding-top:0!important}
 .elaraby-company-ar{font-size:13pt!important;color:#555!important;font-weight:800!important;white-space:nowrap!important}
 .elaraby-company-en{font-size:10.5pt!important;color:#555!important;font-weight:700!important;border-bottom:1px solid #888!important;padding-bottom:2mm!important;margin-bottom:2mm!important;direction:ltr!important;text-align:left!important}
 .elaraby-division{font-size:12pt!important;color:#96915a!important;font-weight:900!important}
 .elaraby-division-detail{font-size:11pt!important;color:#96915a!important;font-weight:800!important}
 /* Approved ELARABY corporate palette — recolor components without changing layout. */
 .elaraby-company-ar,.elaraby-company-en{color:#17445b!important}
 .bike-report-heading,.report-heading,.report-title-wrap{border-color:#A99A62!important;background:#F5F3EA!important}
 .bike-report-heading h1,.report-print-title,.report-preview-title,h1{background:#0863A8!important;background-image:linear-gradient(90deg,#07518f,#0863A8 50%,#07518f)!important;color:#fff!important;border-color:#A99A62!important;box-shadow:0 2px 0 #A99A62!important}
 .bike-section-title,.section-title,.report-section-title,h2,.branch-table th,.bike-table th,.report-table th{background:#17445B!important;color:#fff!important;border-color:#A99A62!important}
 .bike-meta>div,.meta>div,.overview-item,.metric,.period,.deeb-map-details,.deeb-map-details-page{background:#F5F3EA!important;border-color:#A99A62!important}
 .bike-meta span,.meta b,.meta span,.overview-item span,.overview-item b,.metric span,.metric b{color:#17445B!important}
 .bike-table,.branch-table,.report-table{border-color:#A99A62!important}
 .bike-table td,.branch-table td,.report-table td{border-color:#A99A62!important}
 .bike-table tbody tr:nth-child(odd) td,.branch-table tbody tr:nth-child(odd) td,.report-table tbody tr:nth-child(odd) td{background:#fff!important}
 .bike-table tbody tr:nth-child(even) td,.branch-table tbody tr:nth-child(even) td,.report-table tbody tr:nth-child(even) td{background:#F5F3EA!important}
 .bike-sheet-section,.branch-sheet-section,.written-page,.written-inner,.sheet{border-color:#A99A62!important}
 .bike-report-heading h1:before,.bike-report-heading h1:after,h1:before,h1:after{background:repeating-linear-gradient(180deg,#E9D69A 0 4px,#A99A62 5px 8px,#E9D69A 9px 11px)!important}
 /* Final shared rules: cover every report generator, including analytics and custom reports. */
 table{border-color:#A99A62!important}
 table thead th,table th{background:#17445B!important;color:#fff!important;border-color:#A99A62!important}
 table td{border-color:#A99A62!important}
 table tbody tr:nth-child(odd) td{background:#fff!important}
 table tbody tr:nth-child(even) td{background:#F5F3EA!important}
 [style*="#073b28"],[style*="#073B28"],[style*="#003b2b"],[style*="#003B2B"]{background:#17445B!important;color:#fff!important}
 [style*="#c99a32"],[style*="#C99A32"]{border-color:#A99A62!important}
 [style*="#fffdf8"],[style*="#FFFDF8"],[style*="#fffaf0"],[style*="#FFFAF0"]{background:#F5F3EA!important}
 .report-preview-title,.bike-report-heading h1{background:#0863A8!important;color:#fff!important}
 .bike-section-title,.section-title,.report-section-title,.heatmap-print h2,.analysis-section h2{background:#17445B!important;color:#fff!important;border-color:#A99A62!important}
 .report-footer,.report-foot,.foot,.footer{border-color:#A99A62!important;color:#17445B!important}
 @page{size:A4 portrait!important;margin:0!important}
 @media print{
  html,body{box-sizing:border-box!important;width:200mm!important;min-width:200mm!important;max-width:200mm!important;margin:0 auto!important;padding:0!important;overflow:visible!important;background:#fff!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
  .elaraby-official-header{break-inside:avoid!important;page-break-inside:avoid!important}
  .bike-sheet-section{display:flex!important;flex-direction:column!important;box-sizing:border-box!important;width:200mm!important;min-width:200mm!important;max-width:200mm!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0 auto!important;padding:2mm!important;overflow:visible!important;background:#fff!important;border:1.5px solid #A99A62!important;break-inside:auto!important;page-break-inside:auto!important;break-after:page!important;page-break-after:always!important}
  .bike-sheet-section:last-child{break-after:auto!important;page-break-after:auto!important}
  .bike-sheet-section .elaraby-official-header{flex:0 0 auto!important;width:100%!important;margin:0 0 5mm!important;padding:2mm 3mm 3mm!important}
  .bike-sheet-section .bike-report-heading,.bike-sheet-section .bike-meta,.bike-sheet-section .bike-table,.bike-sheet-section .report-foot{flex:0 0 auto!important}
  .bike-sheet-section .bike-table{width:100%!important;table-layout:fixed!important;border-collapse:collapse!important}
  .bike-sheet-section .bike-table thead{display:table-header-group!important}
  .bike-sheet-section .bike-table tr{break-inside:avoid!important;page-break-inside:avoid!important}
  .bike-sheet-section .report-foot{margin-top:3mm!important;padding-top:3mm!important;break-inside:avoid!important;page-break-inside:avoid!important}
 }

 /* FINAL A4 PRINT NORMALIZATION — applies after every legacy report rule. */
 @page{size:A4 portrait!important;margin:0!important}
 @page bike-report{size:A4 portrait!important;margin:0!important}
 @page deeb-written-report{size:A4 portrait!important;margin:0!important}
 @page branch-followup{size:A4 portrait!important;margin:0!important}
 @media print{
  html,body{box-sizing:border-box!important;width:auto!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;overflow:visible!important;position:static!important;transform:none!important;background:#fff!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}
  .bike-sheet-section,.branch-sheet-section,.written-page,.written-inner,.sheet,main.sheet{box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:2mm!important;position:static!important;left:auto!important;right:auto!important;transform:none!important;overflow:visible!important}
  .bike-sheet-section,.branch-sheet-section,.written-page,main.sheet{break-inside:auto!important;page-break-inside:auto!important;break-after:page!important;page-break-after:always!important}
  /* A wrapper around a real printable page must never create an extra blank page. */
  :is(.sheet,main.sheet,.written-page,.branch-sheet-section,.bike-sheet-section,.report-page):has(:is(.sheet,main.sheet,.written-page,.branch-sheet-section,.bike-sheet-section,.report-page)){break-after:auto!important;page-break-after:auto!important}
  .written-inner{padding:0!important;margin:0!important}
  .elaraby-official-header{display:flex!important;flex-direction:row!important;align-items:flex-start!important;justify-content:space-between!important;gap:3mm!important;width:100%!important;min-width:0!important;max-width:100%!important;min-height:0!important;height:auto!important;box-sizing:border-box!important;padding:2mm 1mm 3mm!important;margin:0 0 3mm!important;overflow:hidden!important}
  /* Prevent stacked duplicate stationery when a report wrapper contains its own page section. Keep the header on the innermost printable page only. */
  :is(.sheet,.written-page,.branch-sheet-section,.bike-sheet-section,.report-page):has(:is(.sheet,.written-page,.branch-sheet-section,.bike-sheet-section,.report-page)>.elaraby-official-header)>.elaraby-official-header{display:none!important}
  .elaraby-official-header{gap:5mm!important;padding-bottom:4mm!important;margin-bottom:5mm!important}
  .elaraby-wordmark{flex:0 1 88mm!important;width:88mm!important;max-width:46%!important;height:19mm!important;min-width:0!important}
  .elaraby-wordmark img{width:100%!important;height:100%!important;max-width:100%!important;object-fit:contain!important}
  .elaraby-company{flex:1 1 0!important;width:auto!important;min-width:0!important;max-width:none!important;padding:0!important}
  .elaraby-company-ar{font-size:12pt!important;white-space:normal!important;overflow-wrap:anywhere!important}
  .elaraby-company-en{font-size:9pt!important;white-space:normal!important;overflow-wrap:anywhere!important}
  .elaraby-division,.elaraby-division-detail{font-size:10pt!important;overflow-wrap:anywhere!important}
  .bike-report-heading,.report-heading,.report-title-wrap{box-sizing:border-box!important;width:100%!important;max-width:100%!important;margin:2mm 0 3mm!important}
  .bike-report-heading h1,.report-preview-title,.report-print-title{box-sizing:border-box!important;width:100%!important;max-width:100%!important;font-size:20pt!important;line-height:1.25!important;padding:2mm!important;overflow-wrap:anywhere!important}
  .bike-meta{width:100%!important;max-width:100%!important;gap:2mm!important;margin-bottom:3mm!important}
  .bike-meta>div{min-width:0!important;padding:2mm!important}
  .bike-table,.branch-table,.report-table,table{width:100%!important;max-width:100%!important;table-layout:fixed!important;border-collapse:collapse!important}
  .bike-table th,.bike-table td,.branch-table th,.branch-table td,.report-table th,.report-table td{box-sizing:border-box!important;overflow-wrap:anywhere!important;word-break:normal!important}
  .bike-table thead,.branch-table thead,.report-table thead,table thead{display:table-header-group!important}
  .bike-table tr,.branch-table tr,.report-table tr{break-inside:avoid!important;page-break-inside:avoid!important}
  .bike-sheet-section .report-foot,.branch-sheet-section .foot,.written-page .foot{box-sizing:border-box!important;max-width:100%!important;margin-top:3mm!important;padding-top:2mm!important;break-inside:avoid!important;page-break-inside:avoid!important}
  img,svg{max-width:100%!important}
 }

 
 /* Motorcycle report, approved white design: white paper, blue frames, black ruled table. */
 html body .bike-sheet-section:has(table.bike-table){background:#fff!important;border:0!important}
 html body .bike-sheet-section:has(table.bike-table) .elaraby-company-ar,html body .bike-sheet-section:has(table.bike-table) .elaraby-company-en{color:#0A4A9A!important}
 html body .bike-sheet-section:has(table.bike-table) .elaraby-company-en{border-bottom:2px solid #0A4A9A!important}
 html body .bike-sheet-section:has(table.bike-table) .elaraby-division,html body .bike-sheet-section:has(table.bike-table) .elaraby-division-detail{color:#000!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-report-heading,html body .bike-sheet-section:has(table.bike-table) .report-title-wrap{background:#fff!important;border:0!important;box-shadow:none!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-report-heading h1{background:#fff!important;background-image:none!important;color:#0A4A9A!important;border:2px solid #0A4A9A!important;border-radius:999px!important;box-shadow:none!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-report-heading h1:before,html body .bike-sheet-section:has(table.bike-table) .bike-report-heading h1:after{background:repeating-linear-gradient(180deg,#0A4A9A 0 4px,#fff 4px 8px)!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-section-title{background:#fff!important;color:#0A4A9A!important;border:2px solid #0A4A9A!important;border-radius:0!important;box-shadow:none!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-meta{gap:0!important;border-top:1px solid #000!important;border-right:1px solid #000!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-meta>div{background:#fff!important;border:0!important;border-left:1px solid #000!important;border-bottom:1px solid #000!important;border-radius:0!important;box-shadow:none!important;margin:0!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-meta :is(span,b){color:#000!important}
 html body .bike-sheet-section:has(table.bike-table) table.bike-table{border:1px solid #000!important}
 html body .bike-sheet-section:has(table.bike-table) table.bike-table tr :is(th,td){background:#fff!important;color:#000!important;border:1px solid #000!important}
 html body .bike-sheet-section:has(table.bike-table) :is(.report-foot,.foot,.footer){color:#000!important;border:0!important}
 /* Sizes and spacing measured from the approved sheet (A4). */
 html body .bike-sheet-section:has(table.bike-table){box-sizing:border-box!important;width:210mm!important;max-width:210mm!important;min-width:0!important;margin:0!important;padding:4mm 1.6mm 0!important}
 html body .bike-sheet-section:has(table.bike-table) .elaraby-official-header{height:32mm!important;min-height:0!important;margin:0 0 4mm!important;padding:2mm 6mm 0 6.8mm!important;align-items:flex-start!important}
 html body .bike-sheet-section:has(table.bike-table) .elaraby-wordmark{flex:0 0 105mm!important;width:105mm!important;height:20mm!important;margin-top:2mm!important}
 html body .bike-sheet-section:has(table.bike-table) .elaraby-company{flex:0 0 80mm!important;max-width:80mm!important;line-height:1.25!important;text-align:center!important}
 html body .bike-sheet-section:has(table.bike-table) .elaraby-company-ar{font-size:16pt!important;white-space:nowrap!important;line-height:7mm!important;text-align:center!important}
 html body .bike-sheet-section:has(table.bike-table) .elaraby-company-en{font-size:11.5pt!important;line-height:5mm!important;text-align:center!important;white-space:nowrap!important;padding-bottom:1.5mm!important;margin-bottom:1.5mm!important}
 html body .bike-sheet-section:has(table.bike-table) :is(.elaraby-division,.elaraby-division-detail){font-size:12.5pt!important;line-height:6mm!important;text-align:center!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-report-heading{margin:0 0 7mm!important;padding:0 7.4mm!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-report-heading h1{box-sizing:border-box!important;display:flex!important;align-items:center!important;justify-content:center!important;height:20mm!important;min-height:0!important;margin:0!important;padding:0!important;font-size:30pt!important;line-height:1.2!important;overflow:visible!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-section-title{box-sizing:border-box!important;height:11mm!important;line-height:10mm!important;margin:0!important;padding:0 6mm!important;font-size:17pt!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-meta{margin:0 0 4.5mm!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-meta>div{box-sizing:border-box!important;height:18.5mm!important;min-height:0!important;padding:0 1mm!important;font-size:14pt!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-meta>div:nth-child(n+4){height:12mm!important}
 html body .bike-sheet-section:has(table.bike-table) .bike-meta :is(span,b){font-size:14pt!important;line-height:1.35!important}
 html body .bike-sheet-section:has(table.bike-table) table.bike-table{margin:0!important;border-collapse:collapse!important}
 html body .bike-sheet-section:has(table.bike-table) table.bike-table th{height:9.5mm!important;padding:0 1mm!important;font-size:14pt!important;line-height:1.3!important}
 html body .bike-sheet-section.bike-sheet-section:has(table.bike-table) table.bike-table tbody tr td{height:7.1mm!important;padding:0 1mm!important;font-size:12.5pt!important;line-height:1.2!important;white-space:nowrap!important}
 html body .bike-sheet-section:has(table.bike-table) :is(.report-foot,.foot,.footer){margin:2.5mm 0 0!important;padding:0 2mm!important;font-size:12.5pt!important}
 /* Phone fonts run wider than desktop ones: keep the coordinates well inside their column. */
 html body .bike-sheet-section.bike-sheet-section:has(table.bike-table) table.bike-table{table-layout:fixed!important;width:100%!important}
 html body .bike-sheet-section.bike-sheet-section:has(table.bike-table) table.bike-table tr>:nth-child(1){width:31%!important}
 html body .bike-sheet-section.bike-sheet-section:has(table.bike-table) table.bike-table tr>:nth-child(2){width:14%!important}
 html body .bike-sheet-section.bike-sheet-section:has(table.bike-table) table.bike-table tr>:nth-child(3){width:55%!important}
 html body .bike-sheet-section.bike-sheet-section:has(table.bike-table) table.bike-table tbody tr td:nth-child(3){font-size:11.5pt!important}
 html body .bike-sheet-section.bike-sheet-section:has(table.bike-table) .elaraby-company .elaraby-company-en{font-size:11pt!important}
 html body .bike-sheet-section.bike-sheet-section:has(table.bike-table) h2.bike-section-title{display:flex!important;align-items:center!important;justify-content:flex-start!important;line-height:1.2!important}
`;
 if(/<\/style>/i.test(html)) html=html.replace(/<\/style>/i,css+'</style>');
 else html=html.replace(/<\/head>/i,'<style>'+css+'</style></head>');
 html=html.replace(/تم إنشاء (?:هذا )?التقرير بواسطة/g,'تم الانتهاء بالتقرير بواسطة');
 if(html.includes('class="bike-sheet-section')&&!html.includes('id="bike-sheet-final"'))html=html.replace(/<\/head>/i,()=>bikeSheetFinalCss+'</head>');
 else if(!html.includes('class="bike-sheet-section')&&!html.includes('id="report-sheet-final"'))html=html.replace(/<\/head>/i,()=>reportSheetFinalCss+'</head>');
 return html;
};
const fields={
branches:[["name","اسم الفرع","text",1],["code","كود الفرع","text"],["address","العنوان","text"],["manager","المسؤول","text"],["phone","رقم التواصل","tel"],["lat","خط العرض","number"],["lng","خط الطول","number"],["status","الحالة","select","نشط|متوقف"]],
patrol_people:[["name","اسم فرد الدورية","text",1],["employee_no","الرقم الوظيفي","text"],["phone","رقم الهاتف","tel"],["branch","الفرع","text"],["job","الوظيفة","text"],["status","الحالة","select","متاح|إجازة|موقوف"]],
emergency_people:[["name","اسم فرد الطوارئ","text",1],["specialty","التخصص","text"],["phone","رقم الهاتف","tel"],["branch","الفرع","text"],["availability","التوفر","select","متاح|مشغول|إجازة"]],
bikes:[["number","رقم الدراجة","text",1],["code","كود الدراجة","text"],["type","نوع الدراجة","text"],["description","الوصف","text"],["status","الحالة","select","جاهزة|بالمرور|صيانة|متوقفة"]],
patrol_sites:[["name","اسم المكان","text",1],["site_type","نوع المكان","select","مخزن|معرض|مركز خدمة|موقع",1],["address","العنوان / الوصف","text"],["lat","خط العرض","number"],["lng","خط الطول","number"],["notes","ملاحظات","textarea"]],
managers:[["name","اسم المدير","text",1],["department","القسم","text"],["phone","رقم التواصل","tel"],["branches","الفروع التابعة","text"]],
branch_patrols:[["branch","الفرع","text",1],["supervisor","المشرف","text",1],["responsible","المسؤول","text"],["patrol_date","تاريخ المرور","date",1],["patrol_time","ساعة المرور","time",1],["condition","حالة الفرع","select","جيد|ملاحظات|مخالفة|مغلق"],["notes","الملاحظات","textarea"]],
bike_patrols:[["bike","الدراجة","text",1],["person","اسم الفرد القائم بالمرور","text",1],["patrol_date","تاريخ المرور","date",1],["site_type","نوع المكان","select","مخزن|معرض|مركز خدمة|موقع",1],["site","تفاصيل المكان","text",1],["patrol_time","توقيت الوصول","time",1],["location_url","رابط موقع واتساب","url"],["lat","خط العرض","number"],["lng","خط الطول","number"],["notes","ملاحظات","textarea"]],
manager_rounds:[["manager","مدير القسم","text",1],["department","القسم","text"],["branches","الفروع التي تمت زيارتها","text"],["patrol_date","تاريخ المرور","date",1],["patrol_time","توقيت المرور","time",1],["result","نتيجة المرور","textarea"]],
incidents:[["incident_type","نوع البلاغ","select","أمني|تشغيلي|فني|إداري|حادث|أخرى",1],["incident_date","تاريخ البلاغ","date",1],["incident_time","وقت البلاغ","time",1],["branch","الفرع / الموقع","text"],["responsible","المسؤول","text"],["priority","الأولوية","select","عاجل|مرتفع|متوسط|منخفض"],["status","الحالة","select","جديد|قيد المعالجة|بانتظار إجراء|مغلق"],["description","وصف البلاغ","textarea",1],["lat","خط العرض","number"],["lng","خط الطول","number"],["action_taken","الإجراءات المتخذة","textarea"]],
tasks:[["title","عنوان المهمة","text",1],["responsible","المسؤول","text"],["branch","الفرع","text"],["start_date","تاريخ البداية","date"],["due_date","تاريخ النهاية","date"],["priority","الأولوية","select","عاجل|مرتفع|متوسط|منخفض"],["status","الحالة","select","جديدة|جارية|مكتملة|متأخرة|ملغاة"],["progress","نسبة الإنجاز %","number"],["notes","ملاحظات","textarea"]],
handovers:[["sender","اسم المسلم","text",1],["receiver","اسم المستلم","text",1],["open_tasks","المهام المفتوحة","textarea"],["open_incidents","البلاغات القائمة","textarea"],["notes","ملاحظات التسليم","textarea"],["acknowledged","إقرار الطرفين","select","تم الإقرار|بانتظار الإقرار"]],
absences:[["person","اسم المسؤول الغائب","text",1],["role","الوظيفة","select","مسؤول أمن|مسؤول مرور|مسؤول طوارئ|مدير قسم|أخرى",1],["branch","الفرع / الموقع","text"],["shift","الشفت","select","صباحي|مسائي|ليلي"],["absence_date","تاريخ الغياب","date",1],["reason","سبب الغياب","textarea"],["replacement","البديل / المكلف","text"],["action_taken","الإجراء المتخذ","textarea"]],
emergencies:[["case_type","تصنيف الحالة","text",1],["location","الموقع","text",1],["lat","خط العرض","number"],["lng","خط الطول","number"],["severity","درجة الخطورة","select","حرجة|مرتفعة|متوسطة|منخفضة"],["responsible","المسؤول","text"],["team","أفراد الاستجابة","text"],["status","الحالة","select","مفتوحة|قيد التعامل|منتهية"],["actions","الإجراءات","textarea"]],
employees:[["name","اسم الموظف","text",1],["sap_no","رقم ساب","text"],["phone","رقم الهاتف","tel"],["branch","الفرع","text"],["job","الوظيفة","select","مدير إدارة|مدير قسم|مشرف|مسؤول أمن",1]],
written_reports:[["report_title","عنوان التقرير","text",1],["report_date","تاريخ التقرير","date",1],["shift","الشفت","select","صباحي|مسائي|ليلي",1],["prepared_by","القائم بالتقرير","text",1],["report_text","نص التقرير","textarea",1]],
daily_rosters:[["work_date","تاريخ الشفت","date",1],["shift","الشفت","select","صباحي|مسائي|ليلي",1],["start_time","وقت بداية الشفت","time"],["end_time","وقت نهاية الشفت","time"],["patrol_people_ids","أفراد المرور","multi"],["emergency_people_ids","أفراد الطوارئ","multi"],["bike_ids","دراجات الشفت","multi"]],
bike_shift_assignments:[["work_date","تاريخ الشفت","date",1],["shift","الشفت","select","صباحي|مسائي|ليلي",1],["assignments","توزيع الأفراد على الدراجات","custom"]],
documents:[["title","اسم المستند","text",1],["category","التصنيف","text"],["reference","رقم / مرجع المستند","text"],["notes","ملاحظات","textarea"]],
custom_data:[["category","تصنيف البيانات","text",1],["name","اسم البيان","text",1],["value","القيمة / الرقم","text"],["branch","الفرع المرتبط","text"],["details","تفاصيل إضافية","textarea"]]
};
// Time shown in the header of the printed memo, daily report and report.
fields.written_reports.splice(fields.written_reports.findIndex(f=>f[0]==="report_text"),0,["memo_time","الساعة","time"]);
fields.memos=fields.written_reports.map(field=>field.slice());
fields.general_reports=fields.written_reports.map(field=>field.slice());
// Signature names printed on the memo only.
fields.memos.splice(fields.memos.findIndex(f=>f[0]==="report_text"),0,["written_on","تحرير في","date"],["officer_name","اسم مسؤول الأمن","text"],["supervisor_name","اسم مشرف الأمن","text"],["section_manager_name","اسم مدير قسم الأمن","text"]);
// ربط سجلات التشغيل بتاريخ وشفت محددين دون المساس ببيانات السجل الأساسي.
for(const type of ["branch_patrols","manager_rounds","incidents","tasks","handovers","emergencies"]){
 if(!fields[type].some(f=>f[0]==="shift"))fields[type].push(["shift","الشفت","select","صباحي|مسائي|ليلي",1]);
}
fields.handovers.unshift(["handover_date","تاريخ الشفت","date",1]);
fields.emergencies.unshift(["emergency_date","تاريخ الحالة","date",1]);
fields.tasks.unshift(["work_date","تاريخ العمل","date",1]);
fields.absences.find(f=>f[0]==="shift")[4]=1;
const pageGroups={follow:["branch_patrols"],writing:["written_reports","memos","general_reports"],data:["branches","patrol_people","patrol_sites","managers","documents","custom_data"],emergency:["emergencies","emergency_people"]};
const sectionMenus={bikeMapsGroup:{title:"الخرائط",items:[["map","خط سير المرور اليومي"],["bikeMaps","خرائط المرور الحالية والسابقة"]]},documentsGroup:{title:"المستندات",items:[["documents","سجل المستندات"],["generalFileVault","خزنة المستندات والملفات"]]},bikeAnalyticsGroup:{title:"إحصائيات الدراجات",items:[["bikeStatBike","أداء كل دراجة"],["bikeStatPerson","أداء كل مسؤول قائم بالمرور"],["bikeStatSite","عدد زيارات كل موقع خلال فترة"],["bikeStatTime","أوقات المرور والنشاط"],["bikeStatShift","إحصائيات الورديات"],["bikeStatCompare","المقارنات والتحليلات"],["bikeStatQuality","جودة واكتمال البيانات"],["bikeStatOverall","التقرير الإجمالي"]] },bikesGroup:{title:"الدراجات",items:[["bikeData","بيانات الدراجات وترتيبها"],["bikeShiftAssignments","توزيع الدراجات والراكبين للشفت"],["bikepatrol","تسجيل ومتابعة المرور"],["bikeMapsGroup","الخرائط"],["bikePatrolDeleted","محذوفات سجلات المرور"]]},dataGroup:{title:"البيانات الأساسية",items:[["branches","الفروع"],["patrol_people","أفراد الدوريات"],["patrol_sites","المعارض والمخازن ومراكز الخدمة (المواقع)"],["managers","المديرون والمسؤولون"],["documentsGroup","الملفات والصور وPDF"],["custom_data","بيانات إضافية"]]},operations:{title:"التشغيل الميداني",items:[["follow","متابعة الفروع"],["managerRounds","مرور المديرين"],["tasks","المهام والتكليفات"],["handovers","تسليم واستلام الشفت"],["shiftFormation","تشكيل الشفت اليومي"],["staffDailyRoster","يومية الموظفين"]]},security:{title:"إدارة الأمن",items:[["employees","سجل الموظفين"],["attendance","الحضور والغياب والاستئذان"],["incidents","الحوادث والبلاغات"],["emergency","حالات الطوارئ"],["emergencyPeople","أفراد الطوارئ"]]},reportsGroup:{title:"التقارير والإحصائيات",items:[["reportBranches","تقارير متابعة الفروع"],["reportManagers","تقارير مرور المديرين"],["reportTasks","تقارير المهام والتكليفات"],["reportIncidents","تقارير البلاغات والحوادث"],["eventReports","حدث طارئ"],["writing","التقرير اليومي والمذكرات"],["reportBikes","تقارير مرور الدراجات"],["bikeMapReports","تقارير خرائط الدراجات"],["bikeAnalytics","تقارير الإحصائيات الشاملة والخريطة الحرارية"],["bikeAnalyticsGroup","الإحصائيات التفصيلية للدراجات"],["stats","الإحصائيات العامة"],["reports","التقرير الشامل ونهاية الشفت"]]}};
let cache=[],currentPage="home",currentType=null,currentEdit=null,currentEmployeeDetailId=null,weatherTimer=null,archiveTimer=null,searchTerm="",deferredInstallPrompt=null;
const APPROVER_KEY="elaraby_approver_name",APPROVER_DEFAULT="محمد وهدان";
const approverName=()=>{try{return (localStorage.getItem(APPROVER_KEY)||"").trim()||APPROVER_DEFAULT;}catch{return APPROVER_DEFAULT;}};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const normalize=v=>String(v||"").trim().toLocaleLowerCase("ar").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي");
const validCoordinatePair=(lat,lng)=>{const a=String(lat??"").trim(),b=String(lng??"").trim();if(!a||!b)return false;const x=Number(a),y=Number(b);return Number.isFinite(x)&&Number.isFinite(y)&&x>=-90&&x<=90&&y>=-180&&y<=180;};
function toast(m){const t=$("#toast");t.textContent=m;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2800)}
function dateText(){const d=new Date();$("#todayDate").textContent=d.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long"})}
function configured(){return true}

const BIOMETRIC_KEY = "deboo16_biometric_enabled_v1";
const PIN_LOCK_KEY = "deboo16_pin_lock_enabled_v1";
function pinLockEnabled(){return localStorage.getItem(PIN_LOCK_KEY)==="1" && !!localStorage.getItem("deboo16_pin_v1");}

async function checkBiometricAvailability(){
  if(!window.DebooBiometric){
    throw new Error("ميزة البصمة غير جاهزة. أعد بناء نسخة التطبيق.");
  }
  const result = await window.DebooBiometric.check();
  if(!result || !result.isAvailable){
    throw new Error(result?.reason || "البصمة غير متاحة على هذا الجهاز.");
  }
  return result;
}

function setupBiometricLogin(){
  const loginBtn = document.querySelector("#loginBtn");
  if(!loginBtn) return;

  let biometricBtn = document.querySelector("#biometricLoginBtn");
  if(!biometricBtn){
    biometricBtn = document.createElement("button");
    biometricBtn.id = "biometricLoginBtn";
    biometricBtn.className = "secondary";
    biometricBtn.textContent = "فتح بالبصمة";
    loginBtn.insertAdjacentElement("afterend", biometricBtn);
  }

  biometricBtn.hidden = localStorage.getItem(BIOMETRIC_KEY) !== "1";

  biometricBtn.onclick = async () => {
    try{
      await checkBiometricAvailability();
      await window.DebooBiometric.authenticate();
      await openApplication();
    }catch(e){
      const message = e?.message || "تعذر التحقق بالبصمة.";
      document.querySelector("#authMessage").textContent =
        message + " يمكنك الدخول باستخدام PIN.";
    }
  };
}
async function authState(){
 try{
  await DebooDB.all();
  const pin=localStorage.getItem("deboo16_pin_v1");
  if(pin && pinLockEnabled()){
   $("#authPanel").classList.remove("hidden");
   $("#appRoot").classList.add("hidden");
   $("#authMessage").textContent="التطبيق محمي برمز PIN، ويمكنك استخدام البصمة إذا كانت مفعّلة.";
   setupBiometricLogin();
   return;
  }
  localStorage.removeItem(BIOMETRIC_KEY);
  await openApplication();
 }catch(e){
  $("#authPanel").classList.remove("hidden");
  $("#appRoot").classList.add("hidden");
  $("#authMessage").textContent="تعذر بدء قاعدة البيانات المحلية: "+e.message;
 }
}
async function openApplication(){
 $("#authPanel").classList.add("hidden");$("#appRoot").classList.remove("hidden");
 // Show the data first; archiving and the backup copy can take long on a big database.
 await refresh();
 render("landing");consumeSharedLocation();consumeNativeShare();
 setTimeout(async()=>{await runShiftMaintenance();DebooDB.scheduleAutoBackup();},300);
 if(archiveTimer)clearInterval(archiveTimer);
 archiveTimer=setInterval(runShiftMaintenance,60000);
}
let shiftMaintenanceRunning=false;
async function runShiftMaintenance(){
 if(shiftMaintenanceRunning)return;shiftMaintenanceRunning=true;
 try{const removed=await DebooDB.purgeExpiredDeleted();const result=await DebooDB.archivePastDays();if(removed||result.archived||result.restored){await refresh();if(removed)console.info("DEEB permanently removed expired bike patrols:",removed);if(result.archived)console.info("DEEB archived previous-day shift records:",result.archived);}}catch(error){console.warn("DEEB automatic shift archive:",error);}finally{shiftMaintenanceRunning=false;}
}
function extractSharedCoordinates(value){
 const s=String(value||"").replace(/&amp;/gi,"&").replace(/\\u0026/gi,"&").replace(/\\u003d/gi,"=");
 const decoded=(()=>{try{return decodeURIComponent(s.replace(/\\+/g,"%2B"));}catch(_){return s;}})();
 const candidates=[s,decoded];
 const patterns=[
  // Exact dropped pin coordinates take precedence over the map's approximate camera center.
  /!3d([-+]?\d{1,2}\.\d+)!4d([-+]?\d{1,3}\.\d+)/i,
  /geo:([-+]?\d{1,2}\.\d+)\s*[,;]\s*([-+]?\d{1,3}\.\d+)/i,
  /[?&](?:q|query|ll|center|destination|origin)=([-+]?\d{1,2}\.\d+)(?:%2C|,|%252C)([-+]?\d{1,3}\.\d+)/i,
  /@([-+]?\d{1,2}\.\d+),\s*([-+]?\d{1,3}\.\d+)/
 ];
 for(const candidate of candidates)for(const re of patterns){const m=candidate.match(re);if(m){const lat=Number(m[1]),lng=Number(m[2]);if(lat>=-90&&lat<=90&&lng>=-180&&lng<=180)return {lat,lng};}}
 return null;
}
function nearestPatrolSite(coords){
 if(!coords)return null;
 const rad=x=>x*Math.PI/180;
 const distance=(a,b)=>{const dLat=rad(b.lat-a.lat),dLng=rad(b.lng-a.lng),v=Math.sin(dLat/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dLng/2)**2;return 6371000*2*Math.atan2(Math.sqrt(v),Math.sqrt(1-v));};
 return cache.filter(x=>x.entity_type==="patrol_sites"&&!x.is_archived&&validCoordinatePair(x.payload?.lat,x.payload?.lng)).map(x=>({row:x,meters:distance(coords,{lat:Number(x.payload.lat),lng:Number(x.payload.lng)})})).filter(x=>x.meters<=500).sort((x,y)=>x.meters-y.meters)[0]?.row||null;
}
async function resolveBikePatrolLocation(input, sourceText="", isCurrent=()=>true){
 const form=input?.form||$("#recordForm");
 if(!form||!input)return null;
 const original=String(input.value||"").trim();
 let coords=extractSharedCoordinates(String(sourceText||"")+" "+original);
 if(!coords&&/^https:\/\//i.test(original)){
  const resolver=window.DEEBNativePlugins?.ShareIntent;
  if(resolver?.resolveSharedLocation){
   try{
    const resolved=await resolver.resolveSharedLocation({url:original});
    if(!isCurrent()||String(input.value||"").trim()!==original)return null;
    coords=extractSharedCoordinates(String(resolved?.url||"")+" "+String(resolved?.content||""));
   }catch(error){console.warn("DEEB Google Maps short-link resolution:",error);}
  }
 }
 if(!coords||!isCurrent()||String(input.value||"").trim()!==original)return null;
 const latField=form.elements.namedItem("lat"),lngField=form.elements.namedItem("lng");
 if(latField)latField.value=coords.lat.toFixed(6);
 if(lngField)lngField.value=coords.lng.toFixed(6);
 const site=nearestPatrolSite(coords);
 if(site&&form.elements.namedItem("site"))form.elements.namedItem("site").value=site.payload.name;
 return coords;
}
let lastSharedLocationPayload="";
async function consumeSharedLocation(sharedText=""){
 const params=new URLSearchParams(location.search);
 const queryShare=params.get("share")==="location";
 const sharedUrlParam=params.get("url")||"";
 const sharedTextParam=params.get("text")||"";
 const raw=String(sharedText||[sharedTextParam,sharedUrlParam].filter(Boolean).join(" ")).trim();
 if(!queryShare&&!raw)return;
 if(raw&&raw===lastSharedLocationPayload)return;
 if(raw)lastSharedLocationPayload=raw;
 if(queryShare)history.replaceState({},document.title,location.pathname+location.hash);
 const extracted=(raw.match(/https?:\/\/[^\s<>"']+/i)||[])[0]||"";
 const locationUrl=(sharedUrlParam||extracted||raw).trim().replace(/[),.;]+$/,"");
 render("bikepatrol");
 $("#addRecord")?.click();
 const form=$("#recordForm");if(!form)return;
 const linkField=form.elements.namedItem("location_url");
 if(linkField)linkField.value=locationUrl;
 let coords=linkField?await resolveBikePatrolLocation(linkField,raw):extractSharedCoordinates(raw+" "+locationUrl);
 if(!coords){
  const match=cache.find(x=>x.entity_type==="patrol_sites"&&!x.is_archived&&raw.toLocaleLowerCase("ar").includes(String(x.payload?.name||"").toLocaleLowerCase("ar")));
  if(match&&form.elements.namedItem("site"))form.elements.namedItem("site").value=match.payload.name;
 }
 toast(coords?"تم استلام رابط الموقع واستخراج الإحداثيات تلقائيًا. اختر الدراجة وسجّل توقيت الوصول.":"تم استلام الرابط، لكن لم تظهر إحداثيات مؤكدة. سيُحفظ الرابط ويمكنك استكمال بيانات المرور.");
 form.elements.namedItem("patrol_time")?.focus();
}
async function consumeNativeShare(){
 const plugin=window.DEEBNativePlugins?.ShareIntent;
 if(!plugin?.getInitialShare)return;
 try{const result=await plugin.getInitialShare();if(result?.text)consumeSharedLocation(result.text);}
 catch(error){console.warn("DEEB share intake:",error);}
}
window.addEventListener("deboo-share-intent",event=>{consumeSharedLocation(event.detail?.text||"");const plugin=window.DEEBNativePlugins?.ShareIntent;plugin?.getInitialShare?.().catch(()=>{});});

const toB64=b=>btoa(String.fromCharCode(...new Uint8Array(b)));
const fromB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
async function derivePin(pin,salt){const material=await crypto.subtle.importKey("raw",new TextEncoder().encode(pin),"PBKDF2",false,["deriveBits"]);return crypto.subtle.deriveBits({name:"PBKDF2",salt,iterations:210000,hash:"SHA-256"},material,256)}
async function storePin(pin){if(!crypto?.subtle)throw Error("التشفير الآمن غير متاح. افتح التطبيق عبر HTTPS.");if(!/^\d{4,8}$/.test(pin))throw Error("استخدم رمزًا من 4 إلى 8 أرقام.");const salt=crypto.getRandomValues(new Uint8Array(16));const hash=await derivePin(pin,salt);localStorage.setItem("deboo16_pin_v1",JSON.stringify({salt:toB64(salt),hash:toB64(hash),iterations:210000}));localStorage.removeItem("deboo16_pin_attempts")}
async function verifyPin(pin){const cfg=JSON.parse(localStorage.getItem("deboo16_pin_v1")||"null");if(!cfg)return true;const attempts=JSON.parse(localStorage.getItem("deboo16_pin_attempts")||"{\"count\":0,\"until\":0}");if(Date.now()<attempts.until)throw Error("تم إيقاف المحاولة مؤقتًا. حاول بعد قليل.");const hash=await derivePin(pin,fromB64(cfg.salt));const a=new Uint8Array(hash),b=fromB64(cfg.hash);let diff=a.length^b.length;for(let i=0;i<Math.min(a.length,b.length);i++)diff|=a[i]^b[i];if(diff){attempts.count++;if(attempts.count>=5){attempts.count=0;attempts.until=Date.now()+30000;}localStorage.setItem("deboo16_pin_attempts",JSON.stringify(attempts));return false;}localStorage.removeItem("deboo16_pin_attempts");return true}
$("#loginBtn").onclick=async()=>{try{const ok=await verifyPin($("#authPassword").value);if(!ok){$("#authMessage").textContent="رمز PIN غير صحيح.";$("#authPassword").value="";return;}$("#authPassword").value="";await openApplication()}catch(e){$("#authMessage").textContent=e.message}};
async function refresh(){try{cache=await DebooDB.allWithArchive();$("#loadErrorBanner")?.remove();const branchBadge=$("#branchCount"),followBadge=$("#followCount");if(branchBadge)branchBadge.textContent=cache.filter(x=>x.entity_type==="branches"&&!x.is_archived).length;if(followBadge)followBadge.textContent=cache.filter(x=>["branch_patrols","manager_rounds"].includes(x.entity_type)&&!x.is_archived).length}catch(e){console.error("DEEB data load failed:",e);showLoadError(e)}}
// A failed read must not look like an empty app: keep this on screen until the data loads.
function showLoadError(error){
 let banner=$("#loadErrorBanner");
 if(!banner){banner=document.createElement("div");banner.id="loadErrorBanner";banner.className="load-error-banner no-print";banner.setAttribute("role","alert");document.body.appendChild(banner);}
 banner.innerHTML='<span>تعذر تحميل البيانات، والأرقام الظاهرة غير صحيحة. بياناتك لم تُحذف.<br><small>'+esc(error?.message||error)+'</small></span><button type="button">إعادة المحاولة</button>';
 banner.querySelector("button").onclick=async()=>{await refresh();if(!$("#loadErrorBanner"))render(currentPage||"landing");};
}
const pageParents={eventReports:"reportsGroup",eventForm:"eventReports",eventView:"eventReports",eventArchive:"archive",bikeData:"bikesGroup",bikeShiftAssignments:"bikesGroup",bikepatrol:"bikesGroup",bikeMapsGroup:"bikesGroup",map:"bikeMapsGroup",bikeMaps:"bikeMapsGroup",bikeMapReports:"reportsGroup",reportBranches:"reportsGroup",reportManagers:"reportsGroup",reportTasks:"reportsGroup",reportIncidents:"reportsGroup",reportBikes:"reportsGroup",reportDaily:"writing",reportMemos:"writing",reportGeneral:"writing",bikeAnalytics:"reportsGroup",bikeAnalyticsGroup:"reportsGroup",bikeStatBike:"bikeAnalyticsGroup",bikeStatPerson:"bikeAnalyticsGroup",bikeStatSite:"bikeAnalyticsGroup",bikeStatTime:"bikeAnalyticsGroup",bikeStatShift:"bikeAnalyticsGroup",bikeStatCompare:"bikeAnalyticsGroup",bikeStatQuality:"bikeAnalyticsGroup",bikeStatOverall:"bikeAnalyticsGroup",bikePatrolDeleted:"bikepatrol",follow:"operations",managerRounds:"operations",tasks:"operations",handovers:"operations",employees:"security",attendance:"security",incidents:"security",emergency:"security",emergencyPeople:"security",branches:"dataGroup",patrol_people:"dataGroup",patrol_sites:"dataGroup",managers:"dataGroup",documentsGroup:"dataGroup",documents:"documentsGroup",custom_data:"dataGroup",staffDailyRoster:"operations",shiftFormation:"operations",generalFileVault:"documentsGroup",reports:"reportsGroup",writing:"reportsGroup",stats:"reportsGroup"};
function pageHead(title,actions=""){const parent=pageParents[currentPage];const parentLabel=parent==="bikesGroup"?"قسم الدراجات":parent==="operations"?"التشغيل الميداني":parent==="security"?"إدارة الأمن":parent==="dataGroup"?"البيانات الأساسية":parent==="writing"?"التقرير اليومي والمذكرات":parent==="reportsGroup"?"التقارير والإحصائيات":parent==="eventReports"?"حدث طارئ":parent==="eventArchive"?"أرشيف حدث طارئ":parent==="archive"?"الأرشيف العام":parent==="bikeAnalyticsGroup"?"الإحصائيات التفصيلية":parent==="bikeMapsGroup"?"الخرائط":parent==="documentsGroup"?"المستندات":parent==="bikepatrol"?"مرور الدراجات":"";const backSection=parent?'<button class="secondary" type="button" data-back-section="'+parent+'">رجوع إلى '+parentLabel+'</button>':"";const backHome=currentPage==="landing"||parent?"":'<button class="secondary" type="button" data-back-home>رجوع للقائمة الرئيسية</button>';return '<div class="page-head"><h1>'+title+'</h1><div class="actions no-print">'+backSection+backHome+actions+'</div></div>'}
function stats(items){return `<div class="stats">${items.map(x=>`<div class="stat"><strong>${x[1]}</strong><span>${x[0]}</span></div>`).join("")}</div>`}
function orderedBikes(list){return [...list].sort((a,b)=>{const ao=Number(a.payload?.sort_order),bo=Number(b.payload?.sort_order),av=Number.isFinite(ao)&&ao>0?ao:Number.MAX_SAFE_INTEGER,bv=Number.isFinite(bo)&&bo>0?bo:Number.MAX_SAFE_INTEGER;return av-bv||String(a.created_at||"").localeCompare(String(b.created_at||""));});}
async function moveBikeOrder(id,direction){const bikes=orderedBikes(cache.filter(r=>r.entity_type==="bikes"&&!r.is_archived)),index=bikes.findIndex(r=>r.id===id),next=index+direction;if(index<0||next<0||next>=bikes.length)return;[bikes[index],bikes[next]]=[bikes[next],bikes[index]];for(let i=0;i<bikes.length;i++)await DebooDB.save("bikes",{...(bikes[i].payload||{}),sort_order:i+1},bikes[i].id);await refresh();renderEntity("bikes");toast("تم حفظ ترتيب الدراجات الجديد.");}
function rows(type){const list=cache.filter(r=>r.entity_type===type&&(!r.is_archived||type==="bike_patrols")&&!r.is_deleted);return (type==="bikes"?orderedBikes(list):type==="bike_patrols"?list.slice().sort((a,b)=>String(b.payload?.patrol_date||b.created_at||"").localeCompare(String(a.payload?.patrol_date||a.created_at||""))):list).filter(r=>!searchTerm||JSON.stringify(r.payload).toLowerCase().includes(searchTerm.toLowerCase()))}
const BRANCH_ORDER_KEY="deboo16_branch_order_v1";
let selectedBranchPatrolDate="";
function orderedBranchNames(names){
 const unique=[...new Set(names.map(v=>String(v||"").trim()).filter(Boolean))];
 let saved=[];try{saved=JSON.parse(localStorage.getItem(BRANCH_ORDER_KEY)||"[]");if(!Array.isArray(saved))saved=[];}catch{saved=[];}
 return [...unique].sort((a,b)=>{const ai=saved.indexOf(a),bi=saved.indexOf(b);if(ai>=0||bi>=0)return (ai<0?999999:ai)-(bi<0?999999:bi);return a.localeCompare(b,"ar");});
}
function moveBranchOrder(name,direction){
 const all=orderedBranchNames([...rows("branches").map(r=>r.payload?.name),...rows("branch_patrols").map(r=>r.payload?.branch)]);
 const index=all.indexOf(name),next=index+direction;if(index<0||next<0||next>=all.length)return;
 [all[index],all[next]]=[all[next],all[index]];localStorage.setItem(BRANCH_ORDER_KEY,JSON.stringify(all));
 renderEntity(currentType||"branches");toast("تم تحديث ترتيب الفروع");
}
function branchPatrolTable(){
 const records=rows("branch_patrols"),branches=rows("branches").map(r=>String(r.payload?.name||"").trim()).filter(Boolean);
 const today=(()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");})();
 const rawNames=orderedBranchNames([...branches,...records.map(r=>String(r.payload?.branch||"").trim()).filter(Boolean)]);
 const uniqueNames=new Map();
 rawNames.forEach(name=>{const key=normalize(name).replace(/\s+/g," ");if(key&&!uniqueNames.has(key))uniqueNames.set(key,name);});
 const names=[...uniqueNames.values()];
 const availableDates=[...new Set([today,...records.map(r=>String(r.payload?.patrol_date||today).slice(0,10)).filter(Boolean)])].sort((a,b)=>b.localeCompare(a));
 if(!availableDates.includes(selectedBranchPatrolDate))selectedBranchPatrolDate=today;
 const selectedDate=selectedBranchPatrolDate;
 const visible=names.map(name=>{
  const key=normalize(name).replace(/\s+/g," ");
  const visits=records.filter(r=>normalize(String(r.payload?.branch||"").trim()).replace(/\s+/g," ")===key&&String(r.payload?.patrol_date||today).slice(0,10)===selectedDate).sort((a,b)=>String(a.created_at||"").localeCompare(String(b.created_at||"")));
  return {name,date:selectedDate,visits};
 }).filter(row=>!searchTerm||normalize(row.name).includes(normalize(searchTerm))||row.date.includes(searchTerm));
 if(!visible.length)return '<div class="empty">لا توجد فروع مسجلة. أضف الفروع من إدارة البيانات أولًا.</div>';
 const slotCount=5;
 const displayRows=visible.flatMap(row=>{const assigned=row.visits.map((visit,index)=>({visit,slot:Math.max(1,Number(visit.payload?.followup_slot)||index+1)}));const maxSlot=Math.max(1,...assigned.map(x=>x.slot));const groupSize=Math.ceil(maxSlot/slotCount);return Array.from({length:groupSize},(_,i)=>({...row,continuation:i>0,groupSize,slotOffset:i*slotCount,visits:Array.from({length:slotCount},(_,slot)=>assigned.find(x=>x.slot===i*slotCount+slot+1)?.visit||null)}));});
 const dateOptions=availableDates.map(date=>'<option value="'+esc(date)+'" '+(date===selectedDate?'selected':'')+'>'+esc(date)+'</option>').join("");
 return '<div class="field branch-patrol-date-filter"><label for="branchPatrolDateFilter">تاريخ المتابعة</label><select id="branchPatrolDateFilter">'+dateOptions+'</select></div><div class="table-wrap"><table class="branch-patrol-grid"><thead><tr><th>الفرع</th><th>تاريخ المرور</th>'+Array.from({length:slotCount},(_,i)=>'<th>متابعة '+(i+1)+'</th>').join("")+'</tr></thead><tbody>'+displayRows.map(row=>'<tr>'+(row.continuation?'':'<td rowspan="'+row.groupSize+'"><div class="branch-order-cell"><b>'+esc(row.name)+'</b><span class="branch-order-actions no-print"><button type="button" class="tiny" data-move-branch="'+esc(row.name)+'" data-direction="-1" title="لأعلى">↑</button><button type="button" class="tiny" data-move-branch="'+esc(row.name)+'" data-direction="1" title="لأسفل">↓</button></span><button type="button" class="tiny no-print" data-change-branch-supervisor="'+esc(row.name)+'" data-branch-date="'+esc(row.date)+'" title="تغيير اسم المشرف">تغيير المشرف</button></div></td><td rowspan="'+row.groupSize+'">'+esc(row.date)+'</td>')+Array.from({length:slotCount},(_,slot)=>{const visit=row.visits[slot];return '<td>'+(visit?'<div class="branch-visit-value">'+esc(visit.payload?.patrol_time||"—")+'</div><button type="button" class="tiny" data-edit="'+visit.id+'" data-type="branch_patrols" title="تعديل بيانات المرور">تعديل</button>':'<button type="button" class="secondary tiny branch-slot" data-branch-slot="'+(row.slotOffset+slot)+'" data-branch-name="'+esc(row.name)+'" data-branch-date="'+esc(row.date)+'">＋ تسجيل</button>')+'</td>';}).join("")+'</tr>').join("")+'</tbody></table></div>';if(located.length)renderBikeLeafletMap("bikeMapReportLeafletMap",mapPoints);
}
// Long lists are drawn a page at a time; thousands of rows at once froze the screen. Search covers all of them.
const TABLE_PAGE=200;let tableLimit=TABLE_PAGE,tableLimitType="",tableLimitSearch="";
function table(type){if(type==="bike_shift_assignments"){const list=rows(type).slice().sort((a,b)=>String(b.payload?.work_date||"").localeCompare(String(a.payload?.work_date||""))||String(a.payload?.shift||"").localeCompare(String(b.payload?.shift||"")));if(!list.length)return '<div class="empty">لا يوجد توزيع محفوظ لشفتات الدراجات. اضغط «إضافة توزيع» لتحديد راكب كل دراجة.</div>';return '<div class="table-wrap"><table><thead><tr><th>التاريخ</th><th>الشفت</th><th>توزيع الدراجات والأفراد</th><th>إجراء</th></tr></thead><tbody>'+list.map(r=>{const p=r.payload||{},items=Array.isArray(p.assignments)?p.assignments:[];return '<tr><td>'+esc(p.work_date||"—")+'</td><td>'+esc(p.shift||"—")+'</td><td>'+items.map((a,i)=>{const bike=cache.find(x=>x.id===a.bike_id&&x.entity_type==="bikes"),person=cache.find(x=>x.id===a.person_id&&x.entity_type==="patrol_people");return '<div><b>دراجة '+(i+1)+'</b> — '+esc(bike?.payload?.number||"دراجة غير موجودة")+' : '+esc(person?.payload?.name||"لم يتم تحديد الراكب")+'</div>';}).join("")+'</td><td><button type="button" class="tiny" data-edit="'+esc(r.id)+'">تعديل التوزيع</button></td></tr>';}).join("")+'</tbody></table></div>';}if(type==="daily_rosters"){const list=rows(type).slice().sort((a,b)=>String(b.payload?.work_date||"").localeCompare(String(a.payload?.work_date||""))||String(a.payload?.shift||"").localeCompare(String(b.payload?.shift||"")));if(!list.length)return '<div class="empty">لا يوجد تشكيل شفتات محفوظ. أضف تشكيلًا جديدًا واختر التاريخ والشفت وأفراد المرور والطوارئ والدراجات.</div>';const names=(ids,entity,field)=>{return (Array.isArray(ids)?ids:[]).map(id=>{const row=cache.find(x=>x.id===id&&x.entity_type===entity);return row?(row.payload?.[field]||"غير معروف"):"سجل أساسي غير موجود";}).join("، ")||"لم يتم اختيار أي عناصر";};return '<div class="table-wrap"><table><thead><tr><th>التاريخ</th><th>الشفت</th><th>أفراد المرور</th><th>أفراد الطوارئ</th><th>الدراجات</th><th>الإجمالي</th><th class="no-print">إجراء</th></tr></thead><tbody>'+list.map(r=>{const p=r.payload||{},people=Array.isArray(p.patrol_people_ids)?p.patrol_people_ids:[],emergency=Array.isArray(p.emergency_people_ids)?p.emergency_people_ids:[],bikes=Array.isArray(p.bike_ids)?p.bike_ids:[];return '<tr><td>'+esc(p.work_date||"—")+'</td><td>'+esc(p.shift||"—")+'<small>'+esc([p.start_time,p.end_time].filter(Boolean).join(" — ")||"الوقت غير محدد")+'</small></td><td>'+esc(names(people,"patrol_people","name"))+'</td><td>'+esc(names(emergency,"emergency_people","name"))+'</td><td>'+esc(names(bikes,"bikes","number"))+'</td><td>'+people.length+' مرور / '+emergency.length+' طوارئ / '+bikes.length+' دراجات</td><td class="no-print"><button class="tiny" data-edit="'+r.id+'">تعديل التشكيل</button> <button class="tiny" data-archive="'+r.id+'">أرشفة</button></td></tr>';}).join("")+'</tbody></table></div>';}if(type==="written_reports"||type==="memos"||type==="general_reports"){const list=rows(type).slice().sort((a,b)=>String(b.payload?.report_date||b.created_at||"").localeCompare(String(a.payload?.report_date||a.created_at||"")));if(!list.length)return '<div class="empty">لا توجد سجلات محفوظة. اضغط «إضافة '+(type==="memos"?"مذكرة":type==="general_reports"?"تقرير":"تقرير يومي")+'» للكتابة.</div>';return '<div class="written-report-list">'+list.map((r,i)=>{const p=r.payload||{};return '<article class="written-report-card"><div class="written-report-card-head"><div><strong>'+(type==="memos"?"المذكرة":type==="general_reports"?"التقرير":"التقرير اليومي")+' #'+(i+1)+'</strong><span>'+esc(p.report_date||"التاريخ غير محدد")+' · '+esc(p.shift||"الشفت غير محدد")+'</span></div><div class="written-report-actions no-print"><button type="button" class="primary tiny" data-edit="'+r.id+'" data-type="'+type+'">تعديل '+(type==="memos"?"المذكرة":"التقرير") +'</button><button type="button" class="secondary tiny" data-archive="'+r.id+'">أرشفة</button></div></div><div class="written-report-card-meta"><span><b>الفرع / الموقع:</b> '+esc(p.branch||"—")+'</span></div><p>'+esc(String(p.report_text||"").slice(0,240))+'</p></article>';}).join("")+'</div>';}if(type==="employees"){const employeeQuery=String(searchTerm||"").trim().toLocaleLowerCase("ar");const list=rows(type).filter(r=>!employeeQuery||String(r.payload?.name||"").toLocaleLowerCase("ar").includes(employeeQuery)||String(r.payload?.job||"").toLocaleLowerCase("ar").includes(employeeQuery)||String(r.payload?.sap_no||"").toLocaleLowerCase("ar").includes(employeeQuery));const selected=list.find(r=>r.id===currentEmployeeDetailId)||null;if(selected){const p=selected.payload||{};return `<div class="employee-detail"><div class="page-head"><h3>بيانات الموظف</h3><button class="secondary" type="button" id="employeeListBack">إغلاق التفاصيل</button></div><div class="employee-profile"><div class="employee-name">${esc(p.name)}</div><div class="employee-meta">${esc(p.job||"—")}</div></div><dl class="employee-fields">${[["رقم ساب",p.sap_no],["رقم الهاتف",p.phone],["الفرع",p.branch],["الوظيفة",p.job]].map(([k,v])=>`<div><dt>${k}</dt><dd>${esc(v||"—")}</dd></div>`).join("")}</dl><div class="actions"><button class="primary" type="button" data-employee-edit="${selected.id}">تعديل البيانات</button><button class="secondary" type="button" data-archive="${selected.id}">أرشفة الموظف</button></div></div>`;}if(!list.length)return `<div class="empty">لا يوجد موظفون مسجلون. اضغط «إضافة سجل» لإضافة أول موظف.</div>`;return `<div class="employee-list">${list.map(r=>`<button type="button" class="employee-list-item" data-employee-detail="${r.id}"><span class="employee-list-name">${esc(r.payload?.name||"بدون اسم")}</span><span class="employee-list-job">${esc(r.payload?.job||"")}</span><span class="employee-list-arrow">‹</span></button>`).join("")}</div>`;}if(type==="branch_patrols")return branchPatrolTable();if(type==="branches"){const list=orderedBranchNames(rows(type).map(r=>r.payload?.name)).map(name=>rows(type).find(r=>String(r.payload?.name||"").trim()===name)).filter(Boolean);if(!list.length)return '<div class="empty">لا توجد فروع مسجلة حتى الآن. اضغط «إضافة سجل» لإضافة أول فرع.</div>';return '<div class="branch-directory-grid">'+list.map((r,i)=>{const p=r.payload||{};return '<article class="branch-directory-card"><div class="branch-directory-head"><span class="branch-directory-icon" aria-hidden="true">🏢</span><span class="branch-directory-order">فرع '+(i+1)+'</span></div><h3>'+esc(p.name||"فرع بدون اسم")+'</h3><p>'+esc(p.address||"العنوان غير مسجل")+'</p><div class="branch-directory-meta"><span>'+esc(p.manager||"المسؤول غير محدد")+'</span><b>'+esc(p.status||"نشط")+'</b></div>'+branchHistory(p.name)+'<div class="branch-directory-actions"><button class="tiny primary" data-edit="'+r.id+'" data-type="branches">تعديل</button><button class="tiny" data-move-branch="'+esc(p.name||"")+'" data-direction="-1" title="تحريك لأعلى">↑</button><button class="tiny" data-move-branch="'+esc(p.name||"")+'" data-direction="1" title="تحريك لأسفل">↓</button><button class="tiny" data-archive="'+r.id+'">أرشفة</button></div></article>';}).join("")+'</div>';}const list=type==="bikes"?orderedBikes(rows(type)):rows(type),fs=fields[type]||[];if(!list.length)return `<div class="empty">لا توجد سجلات حتى الآن</div>`;
 const cols=type==="bike_patrols"?fs.slice(0,6):fs.slice(0,5),showDate=type!=="bike_patrols";const limit=tableLimitType===type&&tableLimitSearch===searchTerm?tableLimit:TABLE_PAGE;tableLimitType=type;tableLimitSearch=searchTerm;tableLimit=limit;
 const more=list.length>limit?`<button type="button" class="secondary no-print" data-more-rows>عرض المزيد (${list.length-limit})</button>`:"";return `<div class="table-wrap"><table><thead><tr><th>م</th>${cols.map(f=>`<th>${f[1]}</th>`).join("")}${showDate?"<th>التاريخ</th>":""}<th class="no-print">إجراء</th></tr></thead><tbody>${list.slice(0,limit).map((r,i)=>`<tr><td>${i+1}</td>${cols.map(f=>`<td>${type==="branches"&&f[0]==="name"?`<span class="branch-row-icon" aria-hidden="true">🏢</span> `:""}${f[0]==="location_url"&&(String(r.payload?.[f[0]]||"").startsWith("https://")||String(r.payload?.[f[0]]||"").startsWith("http://"))?`<a target="_blank" rel="noopener" href="${esc(r.payload[f[0]])}">فتح الموقع</a>`:esc(r.payload?.[f[0]])}</td>`).join("")}${showDate?`<td>${new Date(["bike_patrols","branch_patrols"].includes(type)&&r.payload?.patrol_date?r.payload.patrol_date+"T"+(r.payload.patrol_time||"00:00"):r.created_at).toLocaleString("ar-EG")}</td>`:""}<td class="no-print"><button class="tiny" data-edit="${r.id}" data-type="${type}">${type==="bike_patrols"?"تعديل السجل":"تعديل"}</button> ${type==="branches"?`<button class="tiny" data-move-branch="${esc(r.payload?.name||"")}" data-direction="-1" title="تحريك لأعلى">↑</button><button class="tiny" data-move-branch="${esc(r.payload?.name||"")}" data-direction="1" title="تحريك لأسفل">↓</button>`:type==="bikes"?`<button class="tiny" data-move-bike="${esc(r.id)}" data-direction="-1" title="تحريك لأعلى">↑</button><button class="tiny" data-move-bike="${esc(r.id)}" data-direction="1" title="تحريك لأسفل">↓</button>`:""} <button class="tiny" data-archive="${r.id}">أرشفة</button> ${type==="bike_patrols"?`<button class="tiny" data-soft-delete="${r.id}">حذف</button>`:""} ${["branches","patrol_sites","bike_patrols","incidents","emergencies"].includes(type)&&validCoordinatePair(r.payload?.lat,r.payload?.lng)?`<a class="tiny map-link" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${encodeURIComponent(r.payload.lat)}&mlon=${encodeURIComponent(r.payload.lng)}#map=16/${encodeURIComponent(r.payload.lat)}/${encodeURIComponent(r.payload.lng)}">الخريطة</a> <a class="tiny map-link" target="_blank" rel="noopener" href="${googleMapsUrl(r.payload.lat,r.payload.lng)}">خرائط جوجل</a>`:""}</td></tr>`).join("")}</tbody></table></div>${more}`}
function formHTML(type,r=null){const isEditing=!!r?.id;const fs=fields[type]||[];const gpsButton=["branches","patrol_sites","incidents","emergencies","bike_patrols"].includes(type)?`<div class="field gps-field"><button type="button" class="secondary" id="captureCurrentLocation">📍 تحديد موقعي الحالي</button><small class="muted" id="gpsStatus">احصل على إحداثيات الموقع لإرفاقها بالسجل.</small></div>`:"";return `<div class="card" id="editor"><h3>${type==="branch_patrols"&&r?.payload?.branch_supervisor_edit?"تغيير اسم مشرف الفرع":type==="branch_patrols"&&r?.payload?.branch_repeat?"تسجيل وقت المتابعة":isEditing?"تعديل "+labels[type]:"إضافة "+labels[type]}</h3><form id="recordForm" class="form">${gpsButton}${fs.map(f=>{let val=r?.payload?.[f[0]]??"";if(type==="branch_patrols"&&r?.payload?.branch_supervisor_edit&&f[0]!=="supervisor")return `<input type="hidden" name="${f[0]}" value="${esc(val)}">`;if(type==="branch_patrols"&&r?.payload?.branch_repeat&&!r?.payload?.branch_supervisor_edit&&f[0]!=="patrol_time")return `<input type="hidden" name="${f[0]}" value="${esc(val)}">`;const shiftContext=patrolShiftContext();if(!isEditing&&type==="manager_rounds"){if(f[0]==="branch"&&!val)val=shiftContext.branch||"";if(f[0]==="supervisor"&&!val)val=shiftContext.supervisor||"";if(f[0]==="branches"&&!val)val=shiftContext.branch||"";}if((type==="written_reports"||type==="memos"||type==="general_reports")&&f[0]==="report_title")val=type==="memos"?"مذكرة":type==="general_reports"?"تقرير":"التقرير اليومي";if(["report_date","incident_date","patrol_date","handover_date","emergency_date","work_date"].includes(f[0])&&!isEditing&&!val){const d=new Date();val=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}if(type==="incidents"&&!isEditing&&f[0]==="incident_date"){const d=new Date();val=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}if(type==="incidents"&&!isEditing&&f[0]==="incident_time"){const d=new Date();val=[String(d.getHours()).padStart(2,"0"),String(d.getMinutes()).padStart(2,"0")].join(":");}if(type==="incidents"&&isEditing&&!val&&r?.created_at){val=r.created_at.slice(f[0]==="incident_date"?0:11,f[0]==="incident_date"?10:16);}if(type==="manager_rounds"&&isEditing&&!val&&r?.created_at&&(f[0]==="patrol_date"||f[0]==="patrol_time"))val=r.created_at.slice(f[0]==="patrol_date"?0:11,f[0]==="patrol_date"?10:16);if(["bike_patrols","branch_patrols","manager_rounds"].includes(type)&&!isEditing&&f[0]==="patrol_date"){const d=new Date();val=[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");}if(["bike_patrols","branch_patrols","manager_rounds"].includes(type)&&!isEditing&&f[0]==="patrol_time"){const d=new Date();val=[String(d.getHours()).padStart(2,"0"),String(d.getMinutes()).padStart(2,"0")].join(":");}if(type==="bike_patrols"&&isEditing&&r?.payload){const legacy=String(r.payload.patrol_time||"");if(f[0]==="site"&&!val)val=r.payload.branch||"";if(f[0]==="patrol_date"&&!val)val=legacy.slice(0,10);if(f[0]==="patrol_time"&&legacy.includes("T"))val=legacy.slice(11,16);}let input=(type==="bike_shift_assignments"&&f[0]==="assignments")?(()=>{const bikes=orderedBikes(cache.filter(x=>x.entity_type==="bikes"&&!x.is_archived)),people=cache.filter(x=>x.entity_type==="patrol_people"&&!x.is_archived&&!["إجازة","موقوف"].includes(x.payload?.status)),saved=Array.isArray(val)?val:[];return '<div class="multi-options" style="border:1px solid var(--border);border-radius:10px;padding:10px;display:grid;gap:10px">'+bikes.map((bike,index)=>{const old=saved.find(a=>a.bike_id===bike.id),active=!!old;return '<div class="field bike-assignment-row" style="padding:10px;border:1px solid var(--border);border-radius:9px"><label style="display:flex;align-items:center;gap:9px"><input type="checkbox" data-bike-active="'+esc(bike.id)+'" '+(active?"checked":"")+'><b>تشغيل دراجة '+(index+1)+' — '+esc(bike.payload?.number||"") +'</b></label><select data-bike-assignment="'+esc(bike.id)+'" '+(active?"":"disabled")+'><option value="">اختر الفرد الراكب</option>'+people.map(person=>'<option value="'+esc(person.id)+'" '+(old?.person_id===person.id?"selected":"")+' >'+esc(person.payload?.name||"")+(person.payload?.employee_no?" — "+esc(person.payload.employee_no):"")+'</option>').join("")+'</select></div>';}).join("")+(bikes.length?"":'<span class="muted">لا توجد دراجات مسجلة في البيانات الأساسية.</span>')+(people.length?"":'<span class="muted">لا يوجد أفراد مرور مسجلون في البيانات الأساسية.</span>')+'</div><small class="muted">علّم على الدراجات المشاركة في هذا الشفت فقط. لا يلزم توزيع راكب على كل الدراجات المسجلة؛ والترتيب حسب البيانات الأساسية.</small>';})():(type==="daily_rosters"&&f[2]==="multi"&&f[0]==="patrol_people_ids")?`<div class="multi-options" style="max-height:210px;overflow:auto;border:1px solid var(--border);border-radius:10px;padding:8px">${cache.filter(x=>x.entity_type==="patrol_people"&&!x.is_archived).map(x=>{const id=String(x.id),selected=Array.isArray(val)&&val.includes(id);return `<label style="display:flex;align-items:center;gap:9px;padding:7px"><input type="checkbox" name="patrol_people_ids" value="${esc(id)}" ${selected?"checked":""}><span>${esc(x.payload?.name||"")}${x.payload?.employee_no?" — "+esc(x.payload.employee_no):""}</span></label>`;}).join("")||'<span class="muted">لا يوجد أفراد مرور مسجلون بعد.</span>'}</div><small class="muted">يمكن اختيار أكثر من فرد. البيانات الأساسية لا تتغير.</small>`:(type==="daily_rosters"&&f[2]==="multi"&&f[0]==="emergency_people_ids")?`<div class="multi-options" style="max-height:210px;overflow:auto;border:1px solid var(--border);border-radius:10px;padding:8px">${cache.filter(x=>x.entity_type==="emergency_people"&&!x.is_archived).map(x=>{const id=String(x.id),selected=Array.isArray(val)&&val.includes(id);return `<label style="display:flex;align-items:center;gap:9px;padding:7px"><input type="checkbox" name="emergency_people_ids" value="${esc(id)}" ${selected?"checked":""}><span>${esc(x.payload?.name||"")}${x.payload?.specialty?" — "+esc(x.payload.specialty):""}</span></label>`;}).join("")||'<span class="muted">لا يوجد أفراد طوارئ مسجلون بعد.</span>'}</div><small class="muted">يمكن اختيار أكثر من فرد طوارئ للشفت.</small>`:(type==="daily_rosters"&&f[2]==="multi"&&f[0]==="bike_ids")?`<div class="multi-options" style="max-height:210px;overflow:auto;border:1px solid var(--border);border-radius:10px;padding:8px">${orderedBikes(cache.filter(x=>x.entity_type==="bikes"&&!x.is_archived)).map(x=>{const id=String(x.id),selected=Array.isArray(val)&&val.includes(id);return `<label style="display:flex;align-items:center;gap:9px;padding:7px"><input type="checkbox" name="bike_ids" value="${esc(id)}" ${selected?"checked":""}><span>${esc(x.payload?.number||"")}${x.payload?.type?" — "+esc(x.payload.type):""}</span></label>`;}).join("")||'<span class="muted">لا توجد دراجات مسجلة بعد.</span>'}</div><small class="muted">يمكن اختيار أكثر من دراجة. اختيار اليوم مستقل عن بقية الأيام.</small>`:(type==="bike_patrols"&&f[0]==="bike"&&cache.filter(x=>x.entity_type==="bikes"&&!x.is_archived).length)?`<select name="bike" required><option value="" disabled ${!val?"selected":""}>اختر الدراجة المسجلة</option>${orderedBikes(cache.filter(x=>x.entity_type==="bikes"&&!x.is_archived)).map(x=>{const v=String(x.payload?.number||"");return `<option value="${esc(v)}" ${v===String(val)?"selected":""}>${esc(v)} — ${esc(x.payload?.type||"")}</option>`;}).join("")}</select>`:(type==="bike_patrols"&&f[0]==="person"&&cache.filter(x=>x.entity_type==="patrol_people"&&!x.is_archived).length)?`<select name="person" required><option value="" disabled ${!val?"selected":""}>اختر فرد المرور المسجل</option>${cache.filter(x=>x.entity_type==="patrol_people"&&!x.is_archived).map(x=>{const v=String(x.payload?.name||"");return `<option value="${esc(v)}" ${v===String(val)?"selected":""}>${esc(v)} — ${esc(x.payload?.job||"")}</option>`;}).join("")}</select>`:(type==="bike_patrols"&&f[0]==="branch")?(()=>{const branches=cache.filter(x=>x.entity_type==="branches"&&!x.is_archived).map(x=>String(x.payload?.name||"").trim()).filter(Boolean);const hasCurrent=branches.some(v=>v===String(val));return `<select name="branch" required><option value="" disabled ${!val?"selected":""}>${branches.length?"اختر الفرع":"لا توجد فروع مسجلة — أضف الفروع من البيانات الأساسية"}</option>${val&&!hasCurrent?`<option value="${esc(val)}" selected>${esc(val)} (فرع محفوظ سابقًا)</option>`:""}${branches.map(v=>`<option value="${esc(v)}" ${v===String(val)?"selected":""}>${esc(v)}</option>`).join("")}</select>`;})():(f[2]==="hidden"||((type==="written_reports"||type==="memos"||type==="general_reports")&&f[0]==="report_title"))?`<input name="${f[0]}" type="hidden" value="${esc(val)}">`:f[2]==="textarea"?`<textarea name="${f[0]}" ${(type==="written_reports"||type==="memos"||type==="general_reports")&&f[0]==="report_text"?'rows="14" style="width:100%;min-height:280px;line-height:1.9" placeholder="اكتب ملخص الشفت، ما تم إنجازه، الملاحظات، المعوقات، والإجراءات المطلوبة..." ':""}>${esc(val)}</textarea>`:f[2]==="select"?`<select name="${f[0]}" ${f[4]===1?"required":""}>${f[0]==="shift"?`<option value="" disabled ${!val?"selected":""}>اختر الشفت</option>`:""}${f[3].split("|").map(v=>`<option ${v===val?"selected":""}>${v}</option>`).join("")}</select>`:`<input name="${f[0]}" type="${f[2]}" value="${esc(val)}" ${f[2]==="number"?(f[0]==="lat"?'step="any" min="-90" max="90" inputmode="decimal"':f[0]==="lng"?'step="any" min="-180" max="180" inputmode="decimal"':f[0]==="progress"?'step="1" min="0" max="100"':'step="any"'):""} ${((f[2]==="select" ? f[4] : f[3])===1)?"required":""}>`;return (f[2]==="hidden"||(["written_reports","memos","general_reports"].includes(type)&&f[0]==="report_title"))?input:`<div class="field"><label>${f[1]}</label>${input}</div>`}).join("")}${type==="branch_patrols"&&r?.payload?.followup_slot?`<input type="hidden" name="followup_slot" value="${esc(r.payload.followup_slot)}">`:""}${type==="manager_rounds"?(()=>{const c=patrolShiftContext(),p=r?.payload||{};return `<input type="hidden" name="branch_context" value="${esc(p.branch_context??c.branch??"")}"><input type="hidden" name="supervisor_context" value="${esc(p.supervisor_context??c.supervisor??"")}"><input type="hidden" name="shift_context" value="${esc(p.shift_context??c.shift??"")}">`;})():""}${type==="bike_patrols"&&isEditing&&r?.payload?.branch?`<input type="hidden" name="branch" value="${esc(r.payload.branch)}">`:""}${isEditing?`<div class="field"><label>سبب التعديل (مطلوب للتوثيق)</label><input name="edit_reason" required placeholder="اكتب سبب تعديل السجل"></div>`:""}${["documents","incidents"].includes(type)?`<div class="field"><label>${type==="incidents"?"صور ومستندات البلاغ":"إرفاق ملفات"} (حتى 15 ميجابايت للملف)</label><input id="documentFiles" type="file" accept="${type==="incidents"?"image/*,.pdf,.doc,.docx":""}" multiple></div><div id="documentAttachments" class="muted">${r?"جارٍ تحميل المرفقات...":"يمكنك إرفاق الملفات بعد الحفظ."}</div>`:""}${type==="handovers"?`<div class="field signature-field"><label>توقيع المستلم (توقيع مرسوم محليًا)</label><canvas id="handoverSignature" width="900" height="240" aria-label="مساحة التوقيع"></canvas><input type="hidden" name="signature_data" value="${esc(r?.payload?.signature_data||"")}"><button type="button" class="secondary" id="clearSignature">مسح التوقيع</button><small class="muted">التوقيع صورة محفوظة ضمن سجل التسليم، وليس توقيعًا إلكترونيًا موثقًا.</small></div>`:""}<div class="actions"><button class="primary" id="saveRecord" type="submit">${type==="branch_patrols"&&r?.payload?.branch_repeat?"حفظ وقت المتابعة":"حفظ السجل"}</button><button class="secondary" id="cancelEdit" type="button">إلغاء</button></div><p id="saveStatus" class="muted" aria-live="polite"></p></form></div>`}
async function currentCoordinates(){
 let nativeError=null;
 const native=window.DEEBNativePlugins?.CurrentLocation;
 if(native?.getCurrentLocation){
  try{
   const result=await native.getCurrentLocation();
   if(Number.isFinite(Number(result?.latitude))&&Number.isFinite(Number(result?.longitude)))return {latitude:Number(result.latitude),longitude:Number(result.longitude),accuracy:Number(result.accuracy||0)};
   nativeError=new Error("لم يرجع مكوّن أندرويد إحداثيات صحيحة.");
  }catch(error){nativeError=error;}
 }
 if(navigator.geolocation){
  try{
   return await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(
    p=>resolve({latitude:p.coords.latitude,longitude:p.coords.longitude,accuracy:p.coords.accuracy||0}),
    e=>reject(new Error(e.code===1?"لم تسمح للتطبيق باستخدام موقعك. افتح أذونات DEEB واختر السماح أثناء استخدام التطبيق.":e.code===2?"تعذر تحديد الموقع؛ تأكد من تشغيل خدمة الموقع GPS.":"انتهت مهلة تحديد الموقع، حاول مرة أخرى.")),
    {enableHighAccuracy:false,timeout:25000,maximumAge:60000}
   ));
  }catch(error){
   if(nativeError)throw new Error((error.message||"تعذر تحديد الموقع.")+" (مكوّن أندرويد: "+(nativeError.message||"تعذر الوصول للموقع")+")");
   throw error;
  }
 }
 if(nativeError)throw new Error(nativeError.message||"تعذر الوصول إلى خدمة الموقع.");
 throw new Error("تحديد الموقع غير مدعوم على هذا الجهاز.");
}
function bindLocationCapture(type){
 const button=$("#captureCurrentLocation");if(!button)return;
 button.onclick=async()=>{
  const status=$("#gpsStatus");
  button.disabled=true;status.textContent="جارٍ تحديد موقعك الحالي...";
  try{
   const position=await currentCoordinates();
   const lat=position.latitude.toFixed(6),lng=position.longitude.toFixed(6);
   const form=$("#recordForm");
   if(form?.elements.namedItem("lat"))form.elements.namedItem("lat").value=lat;
   if(form?.elements.namedItem("lng"))form.elements.namedItem("lng").value=lng;
   status.textContent="تم تحديد موقعك: "+lat+", "+lng+" — دقة تقريبية "+Math.round(position.accuracy||0)+" متر. سيتم حفظ الإحداثيات مع السجل.";
  }catch(error){status.textContent=error.message||"تعذر تحديد موقعك الحالي.";}
  finally{button.disabled=false;}
 };
}
function bindHandoverSignature(){const canvas=$("#handoverSignature");if(!canvas)return;const ctx=canvas.getContext("2d"),hidden=$('input[name="signature_data"]');ctx.lineWidth=4;ctx.lineCap="round";ctx.lineJoin="round";ctx.strokeStyle="#101a2c";let drawing=false;const point=e=>{const r=canvas.getBoundingClientRect();return {x:(e.clientX-r.left)*canvas.width/r.width,y:(e.clientY-r.top)*canvas.height/r.height}};canvas.addEventListener("pointerdown",e=>{drawing=true;canvas.setPointerCapture(e.pointerId);const p=point(e);ctx.beginPath();ctx.moveTo(p.x,p.y)});canvas.addEventListener("pointermove",e=>{if(!drawing)return;const p=point(e);ctx.lineTo(p.x,p.y);ctx.stroke();hidden.value=canvas.toDataURL("image/png")});const finish=()=>{if(drawing){drawing=false;hidden.value=canvas.toDataURL("image/png")}};canvas.addEventListener("pointerup",finish);canvas.addEventListener("pointercancel",finish);$("#clearSignature")?.addEventListener("click",()=>{ctx.clearRect(0,0,canvas.width,canvas.height);hidden.value=""});const saved=hidden.value;if(saved){const img=new Image();img.onload=()=>ctx.drawImage(img,0,0,canvas.width,canvas.height);img.src=saved}}
function bindPatrolLocationInput(type){
 if(type!=="bike_patrols")return;
 const input=document.querySelector('#recordForm [name="location_url"]');if(!input)return;
 let timer=null,sequence=0;
 const applyDirectCoordinates=()=>{
  const coords=extractSharedCoordinates(input.value);
  if(!coords)return false;
  const form=$("#recordForm");
  form.elements.namedItem("lat").value=coords.lat.toFixed(6);
  form.elements.namedItem("lng").value=coords.lng.toFixed(6);
  const site=nearestPatrolSite(coords);
  if(site&&form.elements.namedItem("site"))form.elements.namedItem("site").value=site.payload.name;
  return true;
 };
 const resolve=async()=>{
  const current=++sequence;
  const coords=await resolveBikePatrolLocation(input,"",()=>current===sequence);
  if(coords)toast("تم تحويل رابط خرائط جوجل إلى إحداثيات وحفظها في حقول مرور الدراجة.");
 };
 input.addEventListener("input",()=>{
  sequence++;
  clearTimeout(timer);
  if(applyDirectCoordinates())return;
  if(/^https:\/\//i.test(String(input.value||"").trim()))timer=setTimeout(resolve,700);
 });
 input.addEventListener("blur",()=>{
  clearTimeout(timer);
  if(!applyDirectCoordinates())resolve();
 });
}
function bindGlobalSearchSuggestions(){
 const input=$("#globalSearch");if(!input)return;
 let list=$("#globalSearchSuggestions");
 if(!list){list=document.createElement("datalist");list.id="globalSearchSuggestions";input.insertAdjacentElement("afterend",list);}
 input.setAttribute("list","globalSearchSuggestions");
 const update=()=>{
  const query=normalize(input.value);list.replaceChildren();if(!query)return;
  const values=new Set();
  cache.filter(record=>!record.is_archived).forEach(record=>Object.values(record.payload||{}).forEach(value=>{
   if(typeof value!=="string"&&typeof value!=="number")return;
   const candidate=String(value).trim();if(candidate&&normalize(candidate).includes(query))values.add(candidate);
  }));
  [...values].sort((a,b)=>a.localeCompare(b,"ar")).slice(0,20).forEach(value=>{const option=document.createElement("option");option.value=value;list.appendChild(option);});
 };
 input.addEventListener("input",update);input.addEventListener("focus",update);
}
function bindAutocomplete(){
 const sourceKeys={
  branch:[["branches","name"],["patrol_sites","name"]],
  site:[["patrol_sites","name"],["branches","name"]],
  person:[["patrol_people","name"],["emergency_people","name"],["branches","manager"]],
  supervisor:[["employees","name"],["managers","name"],["patrol_people","name"]],
  responsible:[["managers","name"],["patrol_people","name"],["emergency_people","name"],["branches","manager"],["branch_patrols","responsible"]],
  manager:[["managers","name"],["branches","manager"]],
  bike:[["bikes","number"]],
  sender:[["patrol_people","name"],["managers","name"],["branches","manager"]],
  receiver:[["patrol_people","name"],["managers","name"],["branches","manager"]],
  replacement:[["patrol_people","name"],["emergency_people","name"],["managers","name"],["branches","manager"]],
  employee:[["patrol_people","name"],["emergency_people","name"],["branches","manager"]],
  employee_name:[["patrol_people","name"],["emergency_people","name"],["branches","manager"]],
  patrol_person:[["patrol_people","name"]],
  emergency_person:[["emergency_people","name"]],
  branch_name:[["branches","name"]],
  site_name:[["patrol_sites","name"]],
  bike_number:[["bikes","number"]],
  department_manager:[["managers","name"],["branches","manager"]],
  team:[["patrol_people","name"],["emergency_people","name"]],
  location:[["patrol_sites","name"],["branches","name"]],
  department:[["managers","department"]],
  branches:[["branches","name"],["managers","branches"]],
  patrol_site:[["patrol_sites","name"]],
  employee_no:[["patrol_people","employee_no"]],
  phone:[["patrol_people","phone"],["emergency_people","phone"],["managers","phone"]]
 };

 const styleId="deboo-autocomplete-style";
 if(!document.getElementById(styleId)){
  const style=document.createElement("style");style.id=styleId;
  style.textContent=".deboo-suggest{position:absolute;z-index:10050;top:calc(100% + 4px);right:0;left:0;max-height:220px;overflow:auto;background:var(--card,#fff);color:var(--text,#172033);border:1px solid var(--border,#d8dee8);border-radius:12px;box-shadow:0 8px 24px #0002;padding:5px;display:none}.deboo-suggest.open{display:block}.deboo-suggest button{display:block;width:100%;text-align:right;background:transparent;color:inherit;border:0;border-radius:8px;padding:11px 12px;font:inherit;min-height:42px}.deboo-suggest button:active,.deboo-suggest button:hover{background:var(--soft,#edf2f7)}.field.deboo-autocomplete-field{position:relative;overflow:visible}.deboo-suggest-empty{padding:10px 12px;color:var(--muted,#687386);font-size:13px}";
  document.head.appendChild(style);
 }
 Object.entries(sourceKeys).forEach(([field,sources])=>{
  const input=document.querySelector('#recordForm [name="'+field+'"]');
  if(!input||input.tagName==="TEXTAREA"||input.tagName==="SELECT"||input.type==="hidden")return;
  const wrapper=input.closest(".field")||input.parentElement;
  if(!wrapper)return;
  wrapper.classList.add("deboo-autocomplete-field");
  let list=wrapper.querySelector(".deboo-suggest");
  if(!list){list=document.createElement("div");list.className="deboo-suggest";list.setAttribute("role","listbox");wrapper.appendChild(list);}
  input.removeAttribute("list");
  const values=[...new Set(sources.flatMap(([type,key])=>cache.filter(row=>row.entity_type===type&&!row.is_archived).map(row=>String(row.payload?.[key]||"").trim()).filter(Boolean)))].sort((a,b)=>a.localeCompare(b,"ar"));
  const close=()=>{list.classList.remove("open");list.innerHTML="";};
  const show=()=>{
   const query=normalize(input.value);
   const matches=values.filter(v=>!query||normalize(v).startsWith(query)).concat(values.filter(v=>query&&!normalize(v).startsWith(query)&&normalize(v).includes(query))).slice(0,10);
   list.innerHTML="";
   if(!matches.length){close();return;}
   matches.forEach(value=>{
    const option=document.createElement("button");option.type="button";option.textContent=value;option.setAttribute("role","option");
    option.addEventListener("pointerdown",event=>{event.preventDefault();input.value=value;input.dispatchEvent(new Event("change",{bubbles:true}));close();});
    list.appendChild(option);
   });
   list.classList.add("open");
  };
  input.addEventListener("focus",show);
  input.addEventListener("input",show);
  input.addEventListener("keydown",event=>{if(event.key==="Escape")close();if(event.key==="ArrowDown"&&list.classList.contains("open")){event.preventDefault();list.querySelector("button")?.focus();}});
  input.addEventListener("blur",()=>setTimeout(close,180));
 });
}
function patrolShiftContext(){try{return JSON.parse(localStorage.getItem("deboo_patrol_shift_context_v1")||"{}")||{};}catch(_){return {};}}
function patrolShiftContextMarkup(type){
 if(type!=="manager_rounds")return "";
 const c=patrolShiftContext();
 return `<div class="card patrol-shift-context" style="border:1px solid var(--border);padding:14px;margin-bottom:12px"><h3 style="margin-top:0">بيانات الشفت — تُسجّل مرة واحدة</h3><div class="form-grid"><div class="field"><label>الفرع</label><input id="patrolSessionBranch" value="${esc(c.branch||"")}" placeholder="اسم الفرع"></div><div class="field"><label>المشرف</label><input id="patrolSessionSupervisor" value="${esc(c.supervisor||"")}" placeholder="اسم المشرف"></div><div class="field"><label>الشفت</label><select id="patrolSessionShift"><option value="">اختر الشفت</option>${["صباحي","مسائي","ليلي"].map(v=>`<option value="${v}" ${c.shift===v?"selected":""}>${v}</option>`).join("")}</select></div></div><button type="button" class="primary" id="savePatrolShiftContext">حفظ بيانات الشفت</button><small class="muted" style="display:block;margin-top:7px">سيتم إدراج هذه البيانات تلقائيًا في كل تسجيل مرور جديد حتى تغيّرها للشفت التالي.</small></div>`;
}
// Group visits once per screen: filtering everything for every branch card froze the page.
let branchVisits=null;
function branchHistory(name){
 const branch=String(name||"").trim();if(!branch)return "";
 // cache keeps archived days, so the history is complete; deleted records are left out.
 if(!branchVisits){
  branchVisits=new Map();
  for(const x of cache){
   if(x.entity_type!=="branch_patrols"||x.is_deleted)continue;
   const key=String(x.payload?.branch||"").trim();if(!branchVisits.has(key))branchVisits.set(key,[]);
   branchVisits.get(key).push({date:String(x.payload?.patrol_date||x.created_at||"").slice(0,10),time:String(x.payload?.patrol_time||""),who:String(x.payload?.supervisor||x.payload?.responsible||""),condition:String(x.payload?.condition||""),notes:String(x.payload?.notes||"")});
  }
  for(const list of branchVisits.values())list.sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time));
 }
 const visits=branchVisits.get(branch)||[];
 if(!visits.length)return '<p class="muted">لم تسجل متابعة بعد</p>';
 return '<p>آخر متابعة: <b>'+esc(visits[0].date+" "+visits[0].time)+'</b></p><details><summary>سجل المتابعات ('+visits.length+')</summary>'+visits.slice(0,10).map(visitLine).join("")+(visits.length>10?'<button type="button" class="secondary" data-more-visits="'+esc(branch)+'" data-shown="10">عرض المزيد ('+(visits.length-10)+')</button>':"")+'</details>';
}
function visitLine(v){return '<div class="notice">'+[v.date,v.time,v.who,v.condition,v.notes].filter(Boolean).map(esc).join(" • ")+'</div>';}
// The rest of the history is added 20 at a time, so a long one does not load all at once.
document.addEventListener("click",event=>{
 const button=event.target.closest("[data-more-visits]");if(!button)return;
 const visits=branchVisits?.get(button.dataset.moreVisits)||[],shown=Number(button.dataset.shown),next=shown+20;
 button.insertAdjacentHTML("beforebegin",visits.slice(shown,next).map(visitLine).join(""));
 if(next>=visits.length)button.remove();else{button.dataset.shown=next;button.textContent="عرض المزيد ("+(visits.length-next)+")";}
});
function renderEntity(type){
 currentType=type;branchVisits=null;
 const editing=currentEdit;
 const host=$("#groupContent")||area;
 host.innerHTML=`${host===area?pageHead(labels[type],`<button class="primary" id="addRecord">+ إضافة سجل</button>`):`<div class="page-head"><h2>${labels[type]}</h2><button class="primary" id="addRecord">${type==="written_reports"?"+ إضافة تقرير يومي":type==="memos"?"+ إضافة مذكرة":type==="general_reports"?"+ إضافة تقرير":type==="bike_shift_assignments"?"+ إضافة توزيع":"+ إضافة سجل"}</button></div>`}<div class="card"><div class="inline"><span class="pill">${rows(type).length} سجل</span><input id="localFilter" placeholder="${type==="bike_patrols"?"ابحث برقم الدراجة أو الاسم أو المكان أو التاريخ...":"تصفية النتائج..."}" value="${esc(searchTerm)}"></div></div>${type==="employees"?`<section class="employee-import-panel"><div class="employee-import-copy"><span class="roster-eyebrow">إضافة جماعية</span><h3>استيراد بيانات الموظفين</h3><p>ارفع ملف Excel (XLSX) أو PDF أو صورًا للكشف، راجع الأسماء وأرقام ساب والهواتف، ثم احفظها في بيانات الموظفين فقط.</p></div><label class="roster-file-button">استيراد بيانات الموظفين<input id="employeeImportPdf" type="file" multiple accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/pdf,image/png,image/jpeg"></label><p id="employeeImportStatus" class="roster-status"></p><div id="employeeImportPreview"></div></section>`:""}${patrolShiftContextMarkup(type)}${editing?.id||editing?formHTML(type,editing):""}<div class="card">${table(type)}</div>`;

 if(type==="employees"){
  let employeeImportRows=[],employeeImportFiles=[];
  const importHost=$("#employeeImportPreview"),importStatus=$("#employeeImportStatus"),fileInput=$("#employeeImportPdf");
  const drawEmployeeImport=()=>{
   if(!importHost)return;
   if(!employeeImportRows.length){importHost.innerHTML="";return;}
   const existing=cache.filter(x=>x.entity_type==="employees"&&!x.is_archived);
   // Existing records are never changed unless the user picks "update" for that row.
   employeeImportRows.forEach(r=>{
    r.match=window.DEEBDocumentIntelligence.findEmployeeDuplicate(r,existing);
    if(!r.picked)r.action=String(r.name||"").trim().length<3||r.match?"skip":"add";
   });
   const counts={new:employeeImportRows.filter(r=>!r.match).length,same:employeeImportRows.filter(r=>r.match&&r.match.kind!=="name-review").length,review:employeeImportRows.filter(r=>r.match?.kind==="name-review").length};
   const status=r=>!r.match?"جديد":(r.match.kind==="sap"?"موجود برقم ساب":r.match.kind==="phone"?"نفس رقم الهاتف":"اسم مطابق")+": "+esc(r.match.record.payload?.name||"");
   const choice=(r,i)=>'<select data-emp-imp="action" data-i="'+i+'">'+[["add","إضافة"],...(r.match?[["update","تحديث الموجود"]]:[]),["skip","تجاهل"]].map(o=>'<option value="'+o[0]+'"'+(r.action===o[0]?" selected":"")+'>'+o[1]+'</option>').join("")+'</select>';
   importHost.innerHTML='<div class="notice">تم استخراج '+employeeImportRows.length+' اسم: '+counts.new+' جديد، '+counts.same+' موجود، '+counts.review+' بنفس الاسم يحتاج مراجعة. الموجودون لا يتغيرون إلا إذا اخترت «تحديث الموجود».</div><div class="table-wrap"><table><thead><tr><th>اسم الموظف</th><th>رقم ساب</th><th>الهاتف</th><th>الفرع / المكان</th><th>الرقم الوظيفي</th><th>الوظيفة</th><th>الحالة</th><th>الإجراء</th></tr></thead><tbody>'+employeeImportRows.map((r,i)=>'<tr><td><input data-emp-imp="name" data-i="'+i+'" value="'+esc(r.name||"")+'" required></td><td><input data-emp-imp="sap_no" data-i="'+i+'" value="'+esc(r.sap_no||"")+'"></td><td><input data-emp-imp="phone" data-i="'+i+'" value="'+esc(r.phone||"")+'"></td><td><input data-emp-imp="branch" data-i="'+i+'" value="'+esc(r.branch||"")+'"></td><td><input data-emp-imp="employee_no" data-i="'+i+'" value="'+esc(r.employee_no||"")+'"></td><td><input data-emp-imp="job" data-i="'+i+'" value="'+esc(r.job||"")+'"></td><td>'+status(r)+'</td><td>'+choice(r,i)+'</td></tr>').join("")+'</tbody></table></div><p class="muted">كل الخانات قابلة للتعديل. لن يتم تخمين أي بيانات غير موجودة في الملف.</p><div class="actions"><button type="button" class="primary" id="employeeImportSave">حفظ الأسماء في بيانات الموظفين</button><button type="button" class="secondary" id="employeeImportCancel">إلغاء</button></div>';
   importHost.querySelectorAll("[data-emp-imp]").forEach(el=>el.onchange=()=>{const row=employeeImportRows[Number(el.dataset.i)];row[el.dataset.empImp]=el.value;if(el.dataset.empImp==="action")row.picked=true;else drawEmployeeImport();});
   $("#employeeImportCancel").onclick=()=>{employeeImportRows=[];employeeImportFiles=[];if(fileInput)fileInput.value="";drawEmployeeImport();if(importStatus)importStatus.textContent="تم إلغاء الاستيراد.";};
   $("#employeeImportSave").onclick=async()=>{
    const button=$("#employeeImportSave"),valid=employeeImportRows.filter(r=>r.action!=="skip"&&String(r.name||"").trim().length>=3);
    if(!valid.length){toast("لا توجد صفوف مختارة للإضافة أو التحديث.");return;}
    const duplicateNames=new Set();for(const r of valid){const key=r.action==="update"?r.match.record.id:normalize(r.sap_no||r.name);if(duplicateNames.has(key)){toast("يوجد اسم أو رقم ساب مكرر داخل الملف. راجع الكشف قبل الحفظ.");return;}duplicateNames.add(key);}
    button.disabled=true;button.textContent="جارٍ حفظ الموظفين...";
    let added=0,updated=0;
    try{
     for(const row of valid){
      const name=String(row.name||"").trim(),sap=String(row.sap_no||"").trim(),phone=String(row.phone||"").trim(),branch=String(row.branch||"").trim();
      const old=row.action==="update"?row.match.record:null;
      const jobText=String(row.job||"").trim(),job=["مدير إدارة","مدير قسم","مشرف","مسؤول أمن"].includes(jobText)?jobText:"";
      const extra={};
      if(String(row.employee_no||"").trim())extra.employee_no=String(row.employee_no).trim();
      if(row.shift)extra.shift=row.shift;
      if(jobText&&!job)extra.job_text=jobText;
      if(old){
       const p=old.payload||{};
       const saved=await DebooDB.save("employees",{...p,...extra,name,sap_no:sap||p.sap_no||"",phone:phone||p.phone||"",branch:branch||p.branch||"",job:job||p.job||""},old.id);
       const idx=cache.findIndex(x=>x.id===saved.id);if(idx>=0)cache[idx]=saved;else cache.push(saved);updated++;
      }else{
       const saved=await DebooDB.save("employees",{...extra,name,sap_no:sap,phone,branch,job});
       cache.push(saved);added++;
      }
     }
     for(const employeeImportFile of employeeImportFiles){
      const doc=await DebooDB.save("documents",{title:"استيراد بيانات الموظفين",category:"ملفات بيانات الموظفين",reference:employeeImportFile.name,notes:"الملف الأصلي المستخدم لاستيراد سجل الموظفين",source:"employee-import"});
      await DebooDB.saveAttachment(doc.id,employeeImportFile);
     }
     await refresh();currentEdit=null;searchTerm="";renderEntity("employees");
     toast("تم حفظ بيانات الموظفين: إضافة "+added+" وتحديث "+updated+".");
    }catch(error){
     await refresh().catch(()=>{});
     if(importStatus)importStatus.textContent="توقف الحفظ بعد إضافة "+added+" وتحديث "+updated+". يمكنك مراجعة القائمة وإعادة الاستيراد؛ ستظهر السجلات المحفوظة كموجودة عند إعادة الاستيراد. "+(error.message||"");
     toast("تعذر إكمال الحفظ: "+(error.message||error));
     button.disabled=false;button.textContent="إعادة المحاولة / استكمال الحفظ";
    }
   };
  };
  if(fileInput)fileInput.onchange=async()=>{
   const files=[...(fileInput.files||[])];if(!files.length)return;
   const branches=cache.filter(x=>x.entity_type==="branches"&&!x.is_archived).map(x=>x.payload?.name).filter(Boolean);
   const collected=[],read=[],failed=[];
   for(const file of files){
    if(importStatus)importStatus.textContent="جارٍ قراءة "+file.name+" محليًا...";
    try{
     if(file.size>15*1024*1024)throw new Error("الحد الأقصى لحجم الملف 15 ميجابايت.");
     const kind=file.name.toLowerCase().split(".").pop();
     let rows;
     if(kind==="xls")throw new Error("صيغة XLS القديمة غير مدعومة. احفظ الملف بصيغة XLSX.");
     else if(kind==="xlsx")rows=await window.DEEBEmployeeFile.readSheet(file);
     else if(/^image\//.test(file.type))rows=await window.DEEBEmployeeFile.readImage(file);
     else{if(!window.DEEBPDFRoster)throw new Error("محرك قراءة PDF غير جاهز.");rows=(await window.DEEBPDFRoster.read(file,{branches,defaultShift:null})).rows;}
     if(!rows?.length)throw new Error("لم يتم العثور على أسماء. في Excel يجب وجود عنوان عمود «الاسم».");
     collected.push(...rows.map(r=>({name:r.name||"",sap_no:r.sap_no||"",phone:r.phone||"",branch:r.branch||"",employee_no:r.employee_no||"",job:r.job||"",shift:r.shift&&r.shift!=="غير محددة"?r.shift:""})));
     read.push(file);
    }catch(error){failed.push(file.name+": "+(error.message||"تعذرت قراءة الملف."));}
   }
   employeeImportRows=collected;employeeImportFiles=read;drawEmployeeImport();
   const summary=["تمت قراءة "+read.length+" ملف واستخراج "+collected.length+" سجل.",...failed].join(" — ");
   if(importStatus)importStatus.textContent=summary;if(failed.length)toast(failed[0]);
  };
 }
 const saveShiftContext=$("#savePatrolShiftContext");
 if(saveShiftContext)saveShiftContext.addEventListener("click",()=>{
  const branch=$("#patrolSessionBranch")?.value.trim()||"",supervisor=$("#patrolSessionSupervisor")?.value.trim()||"",shift=$("#patrolSessionShift")?.value||"";
  if(!branch||!supervisor||!shift){toast("اكتب الفرع والمشرف واختر الشفت مرة واحدة أولًا.");return;}
  localStorage.setItem("deboo_patrol_shift_context_v1",JSON.stringify({branch,supervisor,shift,saved_at:new Date().toISOString()}));
  toast("تم حفظ بيانات الشفت، وستُستخدم تلقائيًا في تسجيلات المرور.");
  renderEntity(type);
 });
 bindAutocomplete();
 $("#recordForm")?.querySelectorAll("[data-bike-active]").forEach(check=>check.addEventListener("change",()=>{const select=[...$("#recordForm").querySelectorAll("[data-bike-assignment]")].find(el=>el.dataset.bikeAssignment===check.dataset.bikeActive);if(select){select.disabled=!check.checked;if(!check.checked)select.value="";}}));
 $("#branchPatrolDateFilter")?.addEventListener("change",event=>{selectedBranchPatrolDate=event.target.value;renderEntity("branch_patrols");});
 bindPatrolLocationInput(type);
 bindLocationCapture(type);
 if(type==="handovers"&&editing)bindHandoverSignature();
 if(["documents","incidents"].includes(type)&&editing?.id){
  DebooDB.attachments(editing.id).then(items=>{
   const box=$("#documentAttachments");if(!box)return;
   box.innerHTML=items.length?items.map(a=>`<div class="notice"><span>${esc(a.name)} (${Math.ceil(a.size/1024)} KB)</span> <button class="tiny" data-download-attachment="${a.id}">تنزيل</button></div>`).join(""):"لا توجد مرفقات محفوظة لهذا المستند.";
   $$('[data-download-attachment]').forEach(b=>b.onclick=async()=>{try{const item=await DebooDB.getAttachment(b.dataset.downloadAttachment);if(!item){toast("المرفق غير موجود");return;}const result=await DebooDB.downloadBlob(item.blob,item.name);toast(result.saved?"تم حفظ المرفق في "+(result.path||"التنزيلات/DEEB"): "بدأ تنزيل المرفق؛ تأكد من اكتمال ظهوره في التنزيلات.");}catch(error){toast("تعذر تنزيل المرفق: "+(error.message||error));}});
  }).catch(e=>toast(e.message));
 }
 if(type==="handovers"&&editing?.id){
  DebooDB.handoverHistory(editing.id).then(items=>{
   const editor=$("#editor");if(!editor)return;
   const box=document.createElement("div");box.className="card";
   box.innerHTML=`<h3>سجل إصدارات التسليم</h3>${items.map((v,i)=>`<div class="notice">الإصدار ${v.version} — ${new Date(v.created_at).toLocaleString("ar-EG")}<small>${esc(v.reason||"")}</small><button class="tiny" type="button" data-handover-version="${i}">عرض النسخة المحفوظة</button></div>`).join("")||"لا توجد إصدارات سابقة."}`;
   editor.after(box);
   box.querySelectorAll("[data-handover-version]").forEach(btn=>btn.addEventListener("click",()=>{
    const version=items[Number(btn.dataset.handoverVersion)];if(!version)return;
    const payload=version.snapshot?.payload||version.payload||{};
    const form=$("#recordForm");if(!form)return;
    Object.entries(payload).forEach(([key,value])=>{const field=form.elements.namedItem(key);if(field&&field.type!=="hidden")field.value=value??"";});
    const signature=form.elements.namedItem("signature_data");if(signature)signature.value=payload.signature_data||"";
    bindHandoverSignature();toast("تم عرض النسخة المحفوظة");
   }));
  }).catch(e=>toast(e.message));
 }
 $("#addRecord").onclick=()=>{currentEmployeeDetailId=null;currentEdit={id:null,payload:{}};renderEntity(type);};
 $$("[data-employee-detail]").forEach(button=>button.addEventListener("click",()=>{currentEmployeeDetailId=button.dataset.employeeDetail;currentEdit=null;renderEntity(type);}));
 $("#employeeListBack")?.addEventListener("click",()=>{currentEmployeeDetailId=null;renderEntity(type);});
 $$("[data-employee-edit]").forEach(button=>button.addEventListener("click",()=>{const found=cache.find(x=>x.id===button.dataset.employeeEdit);if(found){currentEmployeeDetailId=found.id;currentEdit=found;renderEntity(type);$("#editor")?.scrollIntoView({behavior:"smooth"});}}));
 $$("[data-move-branch]").forEach(button=>button.addEventListener("click",()=>moveBranchOrder(button.dataset.moveBranch,Number(button.dataset.direction)||0)));
 $$("[data-move-bike]").forEach(button=>button.addEventListener("click",()=>moveBikeOrder(button.dataset.moveBike,Number(button.dataset.direction)||0).catch(error=>toast("تعذر حفظ ترتيب الدراجات: "+(error.message||error)))));
 $$("[data-change-branch-supervisor]").forEach(button=>button.addEventListener("click",()=>{
  const branch=button.dataset.changeBranchSupervisor,date=button.dataset.branchDate;
  const matches=cache.filter(x=>x.entity_type==="branch_patrols"&&!x.is_archived&&normalize(String(x.payload?.branch||"").trim()).replace(/\s+/g," ")===normalize(String(branch||"").trim()).replace(/\s+/g," ")&&String(x.payload?.patrol_date||"").slice(0,10)===date);
  if(!matches.length){toast("لا توجد متابعات لهذا الفرع في التاريخ المحدد.");return;}
  const latest=[...matches].sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||"")))[0];
  currentEdit={id:null,payload:{...latest.payload,branch_supervisor_edit:true,branch,patrol_date:date}};
  renderEntity("branch_patrols");
  $("#editor")?.scrollIntoView({behavior:"smooth",block:"start"});
  $("#recordForm")?.elements.namedItem("supervisor")?.focus();
 }));
 if(type==="branch_patrols"){
  $$("[data-branch-slot]").forEach(button=>button.addEventListener("click",()=>{
   const branch=button.dataset.branchName,date=button.dataset.branchDate;
   const d=new Date(),time=[String(d.getHours()).padStart(2,"0"),String(d.getMinutes()).padStart(2,"0")].join(":");
   const previous=cache.filter(x=>x.entity_type==="branch_patrols"&&!x.is_archived&&normalize(String(x.payload?.branch||"").trim()).replace(/\s+/g," ")===normalize(String(branch||"").trim()).replace(/\s+/g," ")&&String(x.payload?.patrol_date||"").slice(0,10)===date).sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||"")))[0];
   const inherited=previous?.payload||{};
   currentEdit={id:null,payload:{branch,patrol_date:date,patrol_time:time,followup_slot:String(Number(button.dataset.branchSlot)+1),branch_repeat:!!previous,supervisor:inherited.supervisor||"",responsible:inherited.responsible||"",shift:inherited.shift||"",}};
   renderEntity("branch_patrols");
   $("#editor")?.scrollIntoView({behavior:"smooth",block:"start"});
   if(previous)$("#recordForm")?.elements.namedItem("patrol_time")?.focus();else $("#recordForm")?.elements.namedItem("supervisor")?.focus();
   toast(previous?"أدخل توقيت المتابعة فقط ثم احفظه في خانته.":"أدخل بيانات الفرع والشفت الأساسية لأول مرة.");
  }));
 }
 $("#cancelEdit")?.addEventListener("click",()=>{currentEdit=null;renderEntity(type);});
 $("#recordForm")?.addEventListener("submit",async(event)=>{
  event.preventDefault();
  const form=$("#recordForm"),saveButton=$("#saveRecord"),status=$("#saveStatus");
  if(!form||form.dataset.saving)return;
  if(!form.reportValidity()){toast("راجع الحقول المطلوبة قبل الحفظ.");if(status)status.textContent="راجع الحقول المطلوبة قبل الحفظ.";return;}
  const payload=Object.fromEntries(new FormData(form).entries());
  if(type==="branch_patrols"&&currentEdit?.payload?.branch_supervisor_edit){
   const branch=String(currentEdit.payload.branch||"").trim(),date=String(currentEdit.payload.patrol_date||"").slice(0,10),newSupervisor=String(payload.supervisor||"").trim();
   if(!newSupervisor){toast("اكتب اسم المشرف الجديد.");form.elements.namedItem("supervisor")?.focus();return;}
   const key=normalize(branch).replace(/\s+/g," ");
   const matches=cache.filter(x=>x.entity_type==="branch_patrols"&&!x.is_archived&&normalize(String(x.payload?.branch||"").trim()).replace(/\s+/g," ")===key&&String(x.payload?.patrol_date||"").slice(0,10)===date);
   if(!matches.length){toast("لم يتم العثور على متابعات هذا الفرع.");return;}
   if(saveButton){saveButton.disabled=true;saveButton.textContent="جارٍ تحديث المشرف...";}
   try{
    for(const record of matches)await DebooDB.save("branch_patrols",{...record.payload,supervisor:newSupervisor},record.id);
    currentEdit=null;await refresh();renderEntity("branch_patrols");
    toast("تم تغيير اسم المشرف في كل متابعات الفرع لهذا التاريخ.");
   }catch(error){if(saveButton){saveButton.disabled=false;saveButton.textContent="حفظ";}throw error;}
   return;
  }
  if(type==="branch_patrols"&&currentEdit?.payload?.branch_repeat){
   const branch=String(currentEdit.payload.branch||payload.branch||"").trim(),date=String(currentEdit.payload.patrol_date||payload.patrol_date||"").slice(0,10);
   const key=normalize(branch).replace(/\s+/g," ");
   const source=cache.filter(x=>x.entity_type==="branch_patrols"&&!x.is_archived&&normalize(String(x.payload?.branch||"").trim()).replace(/\s+/g," ")===key&&String(x.payload?.patrol_date||"").slice(0,10)===date).sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||"")))[0];
   if(source){["branch","supervisor","responsible","patrol_date","condition","notes"].forEach(field=>{if(source.payload?.[field]!==undefined)payload[field]=source.payload[field];});}
   payload.followup_slot=currentEdit.payload.followup_slot||payload.followup_slot||"";
  }
  if(type==="manager_rounds"){const c=patrolShiftContext();payload.branch_context=payload.branch_context||c.branch||"";payload.supervisor_context=payload.supervisor_context||c.supervisor||"";payload.shift_context=payload.shift_context||c.shift||"";if(!payload.branches)payload.branches=c.branch||"";}
  if(type==="bike_shift_assignments"){payload.assignments=[...form.querySelectorAll("[data-bike-active]:checked")].map(check=>({bike_id:check.dataset.bikeActive,person_id:[...form.querySelectorAll("[data-bike-assignment]")].find(el=>el.dataset.bikeAssignment===check.dataset.bikeActive)?.value||""}));Object.keys(payload).filter(key=>key.startsWith("assignment_")).forEach(key=>delete payload[key]);}
  if(type==="daily_rosters"){payload.patrol_people_ids=[...form.querySelectorAll('input[name="patrol_people_ids"]:checked')].map(o=>o.value);payload.emergency_people_ids=[...form.querySelectorAll('input[name="emergency_people_ids"]:checked')].map(o=>o.value);payload.bike_ids=[...form.querySelectorAll('input[name="bike_ids"]:checked')].map(o=>o.value);}
  Object.keys(payload).forEach(key=>{if(typeof payload[key]==="string")payload[key]=payload[key].trim();});
  if(["daily_rosters","bike_shift_assignments"].includes(type)&&(!payload.work_date||!payload.shift)){toast("حدد تاريخ الشفت ونوعه.");return;}
  if(type==="bike_shift_assignments"&&(!payload.assignments.length||payload.assignments.some(a=>!a.person_id))){toast("اختر دراجة واحدة على الأقل، وحدد الراكب لكل دراجة مشاركة فقط.");return;}
  if(type==="bike_patrols"&&!payload.patrol_date){const oldDate=currentEdit?.payload?.patrol_date||String(currentEdit?.payload?.patrol_time||"").slice(0,10);const now=new Date();payload.patrol_date=oldDate||[now.getFullYear(),String(now.getMonth()+1).padStart(2,"0"),String(now.getDate()).padStart(2,"0")].join("-");}
  if(type==="branches"&&!payload.name){if(status)status.textContent="اكتب اسم الفرع أولًا.";toast("اسم الفرع مطلوب.");form.elements.namedItem("name")?.focus();return;}
  const files=[...($("#documentFiles")?.files||[])];
  const oversizedFile=files.find(file=>file.size>15*1024*1024);
  if(oversizedFile){toast("الملف "+oversizedFile.name+" يتجاوز الحد المسموح 15 ميجابايت. لم يتم حفظ السجل.");if(status)status.textContent="اختر مرفقات لا يتجاوز حجم كل منها 15 ميجابايت.";return;}
  let editId=currentEdit?.id||null;
  if(["daily_rosters","bike_shift_assignments"].includes(type)&&!editId){const existing=cache.find(x=>x.entity_type===type&&!x.is_archived&&x.payload?.work_date===payload.work_date&&x.payload?.shift===payload.shift);if(existing)editId=existing.id;}
  form.dataset.saving="1";
  if(saveButton){saveButton.disabled=true;saveButton.textContent="جارٍ الحفظ...";}
  if(status)status.textContent="جارٍ حفظ البيانات على هذا الجهاز...";
  let savedRecord=null;
  try{
   const saved=savedRecord=await DebooDB.save(type,payload,editId);
   if(["documents","incidents"].includes(type))for(const file of files)await DebooDB.saveAttachment(saved.id,file);
   const persisted=await DebooDB.getRecord(saved.id);
   if(!persisted||persisted.entity_type!==type)throw new Error("لم يتم تأكيد وجود السجل في قاعدة البيانات بعد الحفظ. أعد المحاولة.");
   currentEdit=null;if(type==="employees")currentEmployeeDetailId=saved.id;
   await refresh();renderEntity(type);toast("تم حفظ السجل والتحقق من وجوده في قاعدة البيانات.");
  }catch(e){
   const message=e?.message||"سبب غير معروف";
   if(savedRecord){
    currentEdit=await DebooDB.getRecord(savedRecord.id)||savedRecord;
    await refresh();
    renderEntity(type);
    toast("تم حفظ السجل، لكن تعذر حفظ كل المرفقات. راجع المرفقات المحفوظة وأضف الملفات المتبقية فقط.");
    return;
   }
   delete form.dataset.saving;
   if(status)status.textContent="فشل الحفظ: "+message;
   toast("فشل الحفظ: "+message);
   if(saveButton){saveButton.disabled=false;saveButton.textContent="إعادة محاولة الحفظ";}
  }
 });
 $("[data-more-rows]")?.addEventListener("click",()=>{const y=window.scrollY;tableLimit+=TABLE_PAGE;renderEntity(type);window.scrollTo(0,y);});
 $("#localFilter")?.addEventListener("input",e=>{const value=e.target.value,caret=e.target.selectionStart;searchTerm=value;renderEntity(type);const next=$("#localFilter");if(next){next.focus();next.setSelectionRange(caret,caret);}});
 $$('[data-edit]').forEach(b=>b.onclick=()=>{const found=cache.find(x=>x.id===b.dataset.edit);if(found){currentEdit=found;renderEntity(type);$("#editor")?.scrollIntoView({behavior:"smooth"});}});
 $$('[data-archive]').forEach(b=>b.onclick=async()=>{if(!confirm("تأكيد أرشفة السجل؟ لن يتم حذفه نهائيًا."))return;try{await DebooDB.archive(b.dataset.archive);await refresh();renderEntity(type);toast("تمت الأرشفة");}catch(e){toast(e.message);}});
 $$("[data-soft-delete]").forEach(b=>b.onclick=async()=>{if(!confirm("سيتم نقل بند المرور إلى المحذوفات لمدة 30 يومًا، ويمكنك استعادته خلالها. هل تريد المتابعة؟"))return;try{await DebooDB.softDelete(b.dataset.softDelete);await refresh();renderEntity(type);toast("تم نقل بند المرور إلى المحذوفات.");}catch(e){toast(e.message||"تعذر نقل بند المرور إلى المحذوفات.");}});
}
function landing(){
 const city=localStorage.getItem("deboo_weather_city")||"Cairo";
 area.innerHTML='<section class="weather-compact card" aria-label="ملخص أحوال الطقس"><div class="weather-compact-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="3"/><path d="M8 1v2m0 10v2M1 8h2m10 0h2m-2.1-4.9-1.4 1.4M4.5 11.5l-1.4 1.4"/><path d="M10 18h8a3 3 0 0 0 .2-6A5 5 0 0 0 8.5 14"/></svg></div><div class="weather-compact-main"><div class="weather-compact-title">أحوال الطقس <span id="weatherUpdated" class="pill">جارٍ التحديث</span></div><div class="weather-compact-line"><strong id="weatherTemp">--°</strong><span id="weatherDesc">جارٍ جلب حالة الجو...</span></div><small id="weatherExtra" class="muted">الطقس يحتاج اتصالًا بالإنترنت</small></div><div class="weather-compact-actions"><button class="secondary" id="weatherGo" type="button" aria-label="تحديث الطقس">تحديث</button><button class="secondary" id="weatherGPS" type="button" aria-label="استخدام موقعي">موقعي</button></div><input id="weatherCity" type="hidden" value="'+esc(city)+'"></section>';
 $("#weatherGo").onclick=()=>weather($("#weatherCity").value||"Cairo");
 $("#weatherGPS").onclick=async()=>{try{const p=await currentCoordinates();weatherCoords(p.latitude,p.longitude)}catch(e){toast(e.message||"تعذر تحديد موقعك الحالي")}};
 if(navigator.onLine)weather(city);else{$("#weatherDesc").textContent="في انتظار الاتصال بالإنترنت";$("#weatherExtra").textContent="سيتم تحديث الطقس عند عودة الاتصال."}
 if(window.__debooWeatherTimer)clearInterval(window.__debooWeatherTimer);
 window.__debooWeatherTimer=setInterval(()=>{if(["home","landing"].includes(currentPage)&&navigator.onLine){const selected=$("#weatherCity")?.value||localStorage.getItem("deboo_weather_city")||"Cairo";weather(selected)}},30*60*1000);
}
function home(){if(localStorage.getItem("deboo_weather_city")==="Shibin El Kom")localStorage.setItem("deboo_weather_city","Cairo");const count=t=>rows(t).length;const todayFollow=rows("branch_patrols").filter(x=>String(x.payload?.patrol_date||x.payload?.work_date||x.created_at||"").slice(0,10)===localISODate());const openInc=rows("incidents").filter(x=>x.payload.status!=="مغلق").length;const openTasks=rows("tasks").filter(x=>!["مكتملة","ملغاة"].includes(x.payload.status)).length;const late=rows("tasks").filter(x=>x.payload.due_date&&new Date(x.payload.due_date)<new Date()&&x.payload.status!=="مكتملة"&&x.payload.status!=="ملغاة").length;
 area.innerHTML=`${pageHead("لوحة التحكم",`<button class="secondary" id="refreshBtn">تحديث البيانات</button> <button class="secondary" id="logoutBtn">تسجيل الخروج</button>`)}
 ${stats([["إجمالي الفروع",count("branches")],["أفراد الدوريات",count("patrol_people")],["أفراد الطوارئ",count("emergency_people")],["الدراجات",count("bikes")],["البلاغات المفتوحة",openInc],["المهام الجارية",openTasks],["المهام المتأخرة",late],["حالات الطوارئ",count("emergencies")],["المهام المكتملة",rows("tasks").filter(x=>x.payload.status==="مكتملة").length],["متابعات الفروع اليوم",todayFollow.length],["فروع تمت متابعتها اليوم",new Set(todayFollow.map(x=>String(x.payload?.branch||"").trim()).filter(Boolean)).size]])}
 <div class="card" id="dashPatrols"><h2>المرور خلال فترة</h2><div class="field"><label>الفترة</label><select id="dashPeriod"><option value="1">اليوم</option><option value="7">آخر 7 أيام</option><option value="30">آخر 30 يوم</option></select></div><div id="dashPatrolSummary"></div></div>
 <div class="card"><div class="page-head"><h2>حالة الطقس</h2><span class="pill" id="weatherUpdated">لم يتم التحديث</span></div><div class="weather"><div><div class="weather-temp" id="weatherTemp">--°</div><b id="weatherDesc">بانتظار تحديد الموقع</b><p class="muted" id="weatherExtra">الطقس يحتاج اتصالًا بالإنترنت</p></div><div class="field"><label>المدينة أو الموقع</label><div class="inline"><input id="weatherCity" placeholder="مثال: شبين الكوم" value="${esc(localStorage.getItem("deboo_weather_city")||"Cairo")}"><button class="primary" id="weatherGo">تحديث الطقس</button><button class="secondary" id="weatherGPS">موقعي</button></div></div></div></div>
 <div class="card"><h2>آخر العمليات</h2>${cache.slice(0,8).map(x=>`<div class="notice"><b>${esc(labels[x.entity_type]||x.entity_type)}</b> — ${esc(Object.values(x.payload||{}).filter(Boolean).slice(0,2).join(" • "))}<small class="muted"> | ${new Date(x.created_at).toLocaleString("ar-EG")}</small></div>`).join("")||'<div class="empty">لا توجد عمليات مسجلة</div>'}</div>
 <div class="card"><h2>تنبيهات المتابعة</h2>${late?`<div class="notice danger-text">يوجد ${late} مهمة متأخرة تحتاج مراجعة.</div>`:"<div class='notice ok-text'>لا توجد مهام متأخرة مسجلة.</div>"}${openInc?`<div class="notice">يوجد ${openInc} بلاغ مفتوح أو قيد المعالجة.</div>`:""}</div>`;

 // Each counter opens the section its number comes from (same order as the cards above).
 const statPages=["branches","patrol_people","emergency_people","bikeData","incidents","tasks","tasks","emergency","tasks"];
 area.querySelectorAll(".stats .stat").forEach((card,i)=>{if(!statPages[i])return;card.setAttribute("role","button");card.tabIndex=0;card.style.cursor="pointer";card.onclick=()=>{const page=statPages[i];if(page!=="emergency_people")return render(page);render("emergency");area.querySelector('.subnav [data-type="emergency_people"]')?.click();};card.onkeydown=e=>{if(e.key==="Enter")card.click();};});
 const showPatrols=()=>{
  const days=Number($("#dashPeriod").value),start=new Date();start.setDate(start.getDate()-(days-1));
  const from=localISODate(start),to=localISODate();
  const dateOf=x=>String(x.payload?.patrol_date||"").slice(0,10)||localISODate(new Date(x.created_at));
  // cache keeps archived days too, so past periods are counted; deleted records are not.
  const inPeriod=type=>cache.filter(x=>x.entity_type===type&&!x.is_deleted).filter(x=>{const d=dateOf(x);return d>=from&&d<=to;});
  const bike=inPeriod("bike_patrols"),branch=inPeriod("branch_patrols"),manager=inPeriod("manager_rounds");
  const top=(list,keyOf)=>{const m=new Map();list.forEach(x=>{const k=String(keyOf(x.payload||{})||"").trim()||"غير مسجل";m.set(k,(m.get(k)||0)+1);});const items=[...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,5),max=items[0]?.[1]||1;return items.length?items.map(([k,n])=>'<div style="margin:8px 0"><div style="display:flex;justify-content:space-between;gap:8px"><span>'+esc(k)+'</span><b>'+n+'</b></div><div style="height:6px;border-radius:6px;background:var(--el-gold,#d6a743);width:'+Math.round(n/max*100)+'%"></div></div>').join(""):'<div class="empty">لا توجد بيانات في الفترة</div>';};
  $("#dashPatrolSummary").innerHTML=stats([["مرور الدراجات",bike.length],["متابعة الفروع",branch.length],["مرور المديرين",manager.length]])+'<h3>أكثر المسؤولين مرورًا بالدراجات</h3>'+top(bike,p=>p.person||p.responsible)+'<h3>أكثر الفروع متابعة</h3>'+top(branch,p=>p.branch);
 };
 $("#dashPeriod").onchange=showPatrols;showPatrols();
 $("#refreshBtn").onclick=async()=>{await refresh();home();toast("تم تحديث البيانات")};$("#logoutBtn").onclick=()=>{if(!pinLockEnabled()){toast("قفل PIN غير مفعّل. فعّله من الإعدادات أولًا إذا أردت تسجيل الخروج بالقفل.");return;}$("#appRoot").classList.add("hidden");$("#authPanel").classList.remove("hidden");$("#authPassword").value="";$("#authMessage").textContent="أدخل رمز PIN أو استخدم البصمة لفتح التطبيق.";setupBiometricLogin();};
 $("#weatherGo").onclick=()=>weather($("#weatherCity").value);$("#weatherGPS").onclick=async()=>{try{const p=await currentCoordinates();weatherCoords(p.latitude,p.longitude)}catch(e){toast(e.message||"تعذر تحديد موقعك الحالي")}};
 const savedCity=$("#weatherCity").value||"Cairo";
 if(navigator.onLine)weather(savedCity);else{$("#weatherDesc").textContent="في انتظار الاتصال بالإنترنت";$("#weatherExtra").textContent="سيتم عرض الطقس تلقائيًا عند عودة الاتصال."}
 if(window.__debooWeatherTimer)clearInterval(window.__debooWeatherTimer);
 window.__debooWeatherTimer=setInterval(()=>{if(currentPage==="home"&&navigator.onLine){const city=$("#weatherCity")?.value||localStorage.getItem("deboo_weather_city")||"Cairo";weather(city)}},30*60*1000);
}
async function weather(city){if(!city)return;localStorage.setItem("deboo_weather_city",city);$("#weatherDesc").textContent="جارٍ جلب البيانات...";try{const g=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`);const j=await g.json();if(!j.results?.length)throw Error("لم يتم العثور على الموقع");await weatherCoords(j.results[0].latitude,j.results[0].longitude,j.results[0].name)}catch(e){$("#weatherDesc").textContent="تعذر تحديث الطقس";$("#weatherExtra").textContent=e.message}}
async function weatherCoords(lat,lon,name="موقعك"){try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m&timezone=auto`);if(!r.ok)throw Error("خدمة الطقس غير متاحة");const j=await r.json(),c=j.current;const desc=({0:"سماء صافية",1:"غالبًا صافٍ",2:"غائم جزئيًا",3:"غائم",45:"ضباب",48:"ضباب متجمد",51:"رذاذ خفيف",61:"مطر خفيف",63:"مطر متوسط",65:"مطر غزير",71:"ثلوج خفيفة",80:"زخات مطر",95:"عواصف رعدية"})[c.weather_code]||"حالة جوية متغيرة";$("#weatherTemp").textContent=Math.round(c.temperature_2m)+"°";$("#weatherDesc").textContent=desc+" — "+name;$("#weatherExtra").textContent=`الرطوبة ${c.relative_humidity_2m}% • الرياح ${c.wind_speed_10m} كم/س • المحسوسة ${c.apparent_temperature}°`;$("#weatherUpdated").textContent="آخر تحديث: "+new Date().toLocaleTimeString("ar-EG")}catch(e){$("#weatherDesc").textContent="تعذر تحديث الطقس";$("#weatherExtra").textContent=e.message}}
function groupPage(p){const list=pageGroups[p]||[];area.innerHTML=pageHead(p==="follow"?"متابعة الفروع":p==="writing"?"التقرير اليومي والمذكرات":"البيانات الأساسية")+"<div class=\"subnav\">"+list.map((t,i)=>"<button data-type=\""+t+"\" class=\""+(i===0?"active":"")+"\">"+labels[t]+"</button>").join("")+"</div><div id=\"groupContent\"></div>";$$(".subnav button").forEach(b=>b.onclick=()=>{$$(".subnav button").forEach(x=>x.classList.remove("active"));b.classList.add("active");currentEdit=null;currentEmployeeDetailId=null;renderEntity(b.dataset.type)});renderEntity(list[0]);
 if(list.length<2)$(".subnav").classList.add("hidden");
 if(p==="writing"){const old=document.createElement("button");old.type="button";old.className="primary";old.id="oldWrittenReports";old.textContent="📅 تقارير الأيام السابقة";old.onclick=()=>render({memos:"reportMemos",general_reports:"reportGeneral"}[$(".subnav button.active")?.dataset.type]||"reportDaily");$(".subnav").after(old);const box=document.createElement("div");box.className="card";box.id="approverCard";box.innerHTML='<div class="field"><label>اسم المعتمد (مدير نشاط الأمن) في المذكرة والتقرير اليومي والتقرير</label><input id="approverName" type="text" value="'+esc(approverName())+'"></div><button type="button" class="secondary" id="saveApprover">حفظ الاسم</button>';old.after(box);$("#saveApprover").onclick=()=>{try{localStorage.setItem(APPROVER_KEY,$("#approverName").value.trim());$("#approverName").value=approverName();toast("تم حفظ اسم المعتمد.");}catch(error){toast("تعذر حفظ الاسم: "+error.message);}};}}
function dataManagementPage(){const section=sectionMenus.dataGroup,icons={branches:"🏢",patrol_people:"👥",patrol_sites:"📍",documentsGroup:"📁",managers:"👔",employees:"🧑‍💼",documents:"📁",custom_data:"🗂️",staffDailyRoster:"📋",generalFileVault:"🗃️"};area.innerHTML=pageHead("البيانات الأساسية")+"<div class=\"tiles section-tiles\">"+section.items.map(item=>"<button class=\"tile section-tile\" type=\"button\" data-subpage=\""+item[0]+"\"><span class=\"section-tile-icon\" aria-hidden=\"true\">"+(icons[item[0]]||"◆")+"</span><b>"+item[1]+"</b></button>").join("")+"</div>";area.querySelectorAll("[data-subpage]").forEach(button=>button.addEventListener("click",()=>render(button.dataset.subpage)));}
function staffDailyRosterPage(){
 const today=localISODate(),shifts=["الوردية الأولى","الوردية الثانية","الوردية الثالثة"];
 let date=today,shift=shifts[0],editId=null,importRows=[],importFile=null;
 const employees=cache.filter(r=>r.entity_type==="employees"&&!r.is_archived),branches=cache.filter(r=>r.entity_type==="branches"&&!r.is_archived).map(r=>r.payload?.name).filter(Boolean);
 const draw=()=>{
  area.innerHTML=pageHead("يومية الموظفين",'<button class="secondary" id="rosterToday">تاريخ اليوم</button>')+
  '<section class="roster-overview"><div class="roster-overview-copy"><span class="roster-eyebrow">DEEB • إدارة الأفراد</span><h2>اليومية التشغيلية</h2><p>اعرف مين موجود في كل فرع، ونظّم الأسماء حسب الورديات الثلاث.</p></div><div class="roster-date-fields"><label>التاريخ<input id="rosterDate" type="date" value="'+esc(date)+'"></label></div></section>'+

  '<div id="rosterStats" class="roster-stats"></div>'+
  '<section class="roster-action-grid"><div class="roster-action-card roster-import-card"><div class="roster-action-icon">📄</div><div><h3>استيراد كشف PDF</h3><p>قراءة الأسماء محليًا ومراجعتها قبل الاعتماد</p></div><label class="roster-file-button">اختيار ملف PDF<input id="rosterPdf" type="file" accept="application/pdf"></label><p id="rosterPdfStatus" class="roster-status"></p><div id="rosterImportPreview"></div></div></section>'+
  '<details class="roster-manual"><summary><span>＋ إضافة فرد يدويًا</span><small>إدخال اسم أو تعديل سجل</small></summary><div class="roster-manual-body"><h3 id="rosterFormTitle">'+(editId?'تعديل فرد':'بيانات الفرد')+'</h3><form id="rosterForm" class="form"><div class="field"><label>اسم الموظف</label><input name="employee_name" list="rosterEmployeeNames" required><datalist id="rosterEmployeeNames">'+employees.map(x=>'<option value="'+esc(x.payload?.name||'')+'">').join("")+'</datalist></div><div class="field"><label>رقم ساب</label><input name="sap_no"></div><div class="field"><label>رقم الهاتف</label><input name="phone" inputmode="tel"></div><div class="field"><label>الفرع / الموقع</label><input name="branch" list="rosterBranchNames" required><datalist id="rosterBranchNames">'+branches.map(x=>'<option value="'+esc(x)+'">').join("")+'</datalist></div><div class="field"><label>الوردية</label><select name="shift"><option>الوردية الأولى</option><option>الوردية الثانية</option><option>الوردية الثالثة</option></select></div><div class="field"><label>الحالة</label><select name="status"><option>موجود</option><option>غائب</option><option>إجازة</option><option>مأذونية</option><option>لم يتم التأكيد</option></select></div><div class="field"><label>ملاحظات</label><input name="notes"></div><div class="actions"><button class="primary" type="submit">حفظ اليومية</button><button class="secondary" id="rosterCancel" type="button" '+(editId?'':'hidden')+'>إلغاء</button></div></form></div></details>'+
  '<section class="roster-list-section"><div class="roster-list-heading"><div><span class="roster-eyebrow">كشف الحضور</span><h3>اليومية حسب الورديات الثلاث</h3></div><input id="rosterSearch" placeholder="بحث بالاسم أو الفرع"></div><div id="rosterRows"></div></section>';
  const form=$("#rosterForm");
  const paint=()=>{
   const all=cache.filter(r=>r.entity_type==="staff_daily_roster_entries"&&!r.is_archived&&!r.is_deleted&&r.payload?.work_date===date),q=normalize($("#rosterSearch")?.value||"");
   const shown=all.filter(r=>!q||normalize(r.payload?.employee_name).includes(q)||normalize(r.payload?.branch).includes(q));
   const present=all.filter(r=>r.payload?.status==="موجود").length,absent=all.filter(r=>r.payload?.status==="غائب").length;
   $("#rosterStats").innerHTML='<div class="roster-stat"><span>إجمالي الأفراد</span><strong>'+all.length+'</strong></div><div class="roster-stat"><span>موجود</span><strong>'+present+'</strong></div><div class="roster-stat"><span>غائب</span><strong>'+absent+'</strong></div>';
   $("#rosterRows").innerHTML=shifts.map((shiftName,index)=>{
    const group=shown.filter(r=>r.payload?.shift===shiftName);
    return '<section class="roster-shift-group"><h3><span>'+shiftName+'</span><small>'+group.length+' فرد</small></h3><div class="table-wrap"><table class="roster-simple-table"><thead><tr><th>الاسم</th><th>المكان</th></tr></thead><tbody>'+(group.length?group.map(r=>'<tr><td>'+esc(r.payload?.employee_name||"")+' <details class="roster-row-actions"><summary aria-label="إجراءات الموظف">•••</summary><div><button class="tiny" data-roster-edit="'+r.id+'">تعديل</button><button class="tiny danger" data-roster-remove="'+r.id+'">حذف</button></div></details></td><td>'+esc(r.payload?.branch||"")+'</td></tr>').join(""):'<tr><td colspan="2" class="muted">لا توجد أسماء مسجلة في هذه الوردية.</td></tr>')+'</tbody></table></div></section>';
   }).join("");
   $("#rosterRows").querySelectorAll("[data-roster-edit]").forEach(b=>b.onclick=()=>{const r=all.find(x=>x.id===b.dataset.rosterEdit);if(!r)return;editId=r.id;shift=r.payload?.shift||shifts[0];for(const k of ["employee_name","sap_no","phone","branch","status","notes"])form.elements.namedItem(k).value=r.payload?.[k]||"";form.elements.namedItem("shift").value=shift;$("#rosterFormTitle").textContent="تعديل "+r.payload?.employee_name;$("#rosterCancel").hidden=false;document.querySelector(".roster-manual")?.setAttribute("open","");});
   $("#rosterRows").querySelectorAll("[data-roster-remove]").forEach(b=>b.onclick=async()=>{if(!confirm("حذف هذا السطر من اليومية فقط؟"))return;await DebooDB.archive(b.dataset.rosterRemove,"حذف من يومية الموظفين");await refresh();paint();});
  };
  const findEmployee=r=>{const sap=String(r.sap_no||"").trim(),name=normalize(String(r.name||"").trim()),list=cache.filter(x=>x.entity_type==="employees"&&!x.is_archived);return (sap?list.find(x=>String(x.payload?.sap_no||"").trim()===sap):null)||list.find(x=>normalize(x.payload?.name)===name)||null;};
  const existingChoice=(r,i)=>{const found=findEmployee(r);if(!found)return '<small>موظف جديد — سيضاف</small>';const old=found.payload||{};return '<small>مسجل: '+esc([old.name,old.sap_no,old.phone,old.branch].filter(Boolean).join(" • "))+'</small><select data-imp-update data-i="'+i+'"><option value="">لا تغيّر بياناته</option><option value="yes" '+(r.update_employee===found.id?"selected":"")+'>حدّث بياناته</option></select>';};
  const preview=()=>{
   const target=$("#rosterImportPreview");if(!target)return;if(!importRows.length){target.innerHTML="";return;}
   target.innerHTML='<div class="notice">تم التعرف على '+importRows.length+' سجل. راجع وعدّل البيانات قبل الاعتماد.</div><div class="table-wrap"><table><thead><tr><th>الاسم</th><th>ساب</th><th>الهاتف</th><th>الوردية</th><th>الفرع / الموقع</th><th>بيانات الموظف</th></tr></thead><tbody>'+importRows.map((r,i)=>'<tr><td><input data-imp="name" data-i="'+i+'" value="'+esc(r.name)+'"></td><td><input data-imp="sap_no" data-i="'+i+'" value="'+esc(r.sap_no||"")+'"></td><td><input data-imp="phone" data-i="'+i+'" value="'+esc(r.phone||"")+'"></td><td><select data-imp="shift" data-i="'+i+'">'+["غير محددة",...shifts].map(x=>'<option '+(x===r.shift?'selected':'')+'>'+x+'</option>').join("")+'</select></td><td><input data-imp="branch" data-i="'+i+'" list="rosterBranchNames" value="'+esc(r.branch||"")+'"></td><td>'+existingChoice(r,i)+'</td></tr>').join("")+'</tbody></table></div><div class="actions"><button class="primary" id="rosterImportSave">اعتماد وإضافة الأسماء لليومية</button><button class="secondary" id="rosterImportCancel">إلغاء</button></div>';
   target.querySelectorAll("[data-imp]").forEach(el=>el.onchange=()=>{const row=importRows[+el.dataset.i];row[el.dataset.imp]=el.value;if(el.dataset.imp==="name"||el.dataset.imp==="sap_no"){row.update_employee="";preview();}});
   // Approval is tied to the exact employee shown on the row.
   target.querySelectorAll("[data-imp-update]").forEach(el=>el.onchange=()=>{const row=importRows[+el.dataset.i];row.update_employee=el.value?findEmployee(row)?.id||"":"";});
   $("#rosterImportCancel").onclick=()=>{importRows=[];importFile=null;preview();};
   $("#rosterImportSave").onclick=async(event)=>{
    event.preventDefault();
    const button=$("#rosterImportSave"),status=$("#rosterPdfStatus");
    const valid=importRows.filter(r=>String(r.name||"").trim().length>=3);
    const unresolved=valid.filter(r=>!shifts.includes(r.shift));if(unresolved.length){toast("حدد الوردية الصحيحة لكل اسم قبل الاعتماد؛ لم يتم تخمين الوردية.");return;}
    if(!valid.length){toast("لا توجد أسماء صالحة.");return;}
    button.disabled=true;button.textContent="جارٍ حفظ اليومية وبيانات الموظفين...";
    if(status)status.textContent="جارٍ الحفظ محليًا، لا تغلق الصفحة...";
    let savedRoster=0,savedEmployees=0;
    try{
     for(const r of valid){
      const name=String(r.name||"").trim(),sap=String(r.sap_no||"").trim(),phone=String(r.phone||"").trim(),branch=String(r.branch||"").trim();
      const employee=findEmployee(r);
      let employeeId="";
      if(employee&&r.update_employee!==employee.id){
       employeeId=employee.id;
      }else if(employee){
       const old=employee.payload||{};
       const updated=await DebooDB.save("employees",{...old,name,sap_no:sap||old.sap_no||"",phone:phone||old.phone||"",branch:branch||old.branch||""},employee.id);
       Object.assign(employee,updated);employeeId=updated.id;savedEmployees++;
      }else{
       const created=await DebooDB.save("employees",{name,sap_no:sap,phone,branch,job:""});
       cache.push(created);employeeId=created.id;savedEmployees++;
      }
      const p={employee_name:name,sap_no:sap,phone,branch:branch||"غير محدد",status:"موجود",notes:"مستخرج من "+(importFile?.name||"ملف PDF"),work_date:date,shift:r.shift||shift,source:"pdf-import",employee_id:employeeId};
      const dup=cache.find(x=>x.entity_type==="staff_daily_roster_entries"&&!x.is_archived&&!x.is_deleted&&x.payload?.work_date===date&&x.payload?.shift===p.shift&&normalize(x.payload?.employee_name)===normalize(p.employee_name));
      const saved=await DebooDB.save("staff_daily_roster_entries",p,dup?.id||null);
      const existingIndex=cache.findIndex(x=>x.id===saved.id);if(existingIndex>=0)cache[existingIndex]=saved;else cache.push(saved);
      savedRoster++;
     }
     if(importFile){
      const doc=await DebooDB.save("documents",{title:"كشف اليومية "+date,category:"ملف اليومية",reference:importFile.name,notes:"الملف الأصلي المرتبط بالاستيراد",source:"daily-roster"});
      await DebooDB.saveAttachment(doc.id,importFile);
     }
     await refresh();
     const count=savedRoster;importRows=[];importFile=null;draw();
     toast("تم الحفظ بنجاح: "+count+" سجل يومية، وتحديث/إضافة "+savedEmployees+" موظف في بيانات الموظفين.");
    }catch(err){
     await refresh().catch(()=>{});
     if(status)status.textContent="تعذر إكمال الحفظ بعد حفظ "+savedRoster+" سجل يومية و"+savedEmployees+" موظف. السبب: "+(err?.message||err);
     toast("خطأ في الحفظ: "+(err?.message||"تعذر حفظ البيانات."));
     console.error("DEEB daily roster import save failed",err,{savedRoster,savedEmployees});
    }finally{
     const current=$("#rosterImportSave");if(current){current.disabled=false;current.textContent="إعادة المحاولة / استكمال الحفظ";}
    }
   };
  };
  $("#rosterDate").onchange=e=>{date=e.target.value||today;paint();};
  $("#rosterToday").onclick=()=>{$("#rosterDate").value=today;date=today;paint();};$("#rosterSearch").oninput=paint;
  $("#rosterCancel").onclick=()=>{editId=null;draw();};
  form.onsubmit=async e=>{e.preventDefault();if(form.dataset.saving)return;const p=Object.fromEntries(new FormData(form).entries());p.work_date=date;p.shift=p.shift||shift;p.employee_id=employees.find(x=>normalize(x.payload?.name)===normalize(p.employee_name))?.id||"";const dup=cache.find(x=>x.entity_type==="staff_daily_roster_entries"&&!x.is_archived&&!x.is_deleted&&x.payload?.work_date===date&&x.payload?.shift===p.shift&&normalize(x.payload?.employee_name)===normalize(p.employee_name));if(dup&&!editId){if(!confirm("الموظف مسجل بالفعل في هذه الوردية. تحديث سجله؟"))return;editId=dup.id;}form.dataset.saving="1";try{await DebooDB.save("staff_daily_roster_entries",p,editId);editId=null;await refresh();draw();toast("تم حفظ بيانات اليومية.");}catch(err){delete form.dataset.saving;toast(err.message||"تعذر الحفظ.");}};
  const readSelectedPdf=async()=>{const file=$("#rosterPdf").files?.[0];if(!file){toast("اختر ملف PDF أولًا.");return;}if(file.size>15*1024*1024){toast("الحد الأقصى 15 ميجابايت.");return;}const status=$("#rosterPdfStatus");status.textContent="جارٍ قراءة الملف محليًا...";try{if(!window.DEEBPDFRoster)throw Error("محرك قراءة PDF غير جاهز.");const result=await window.DEEBPDFRoster.read(file,{branches,defaultShift:null});if(!result.rows.length)throw Error("لم يتم العثور على أسماء قابلة للاستخراج. تأكد أن الملف واضح ويحتوي على أسماء مقروءة.");importRows=result.rows;importFile=file;preview();status.textContent="تمت قراءة "+result.pages+" صفحة واستخراج "+importRows.length+" سجل"+(result.ocrPages?" باستخدام OCR عربي محلي":"")+". راجعها ثم اعتمدها.";}catch(err){status.textContent=err.message||"تعذرت القراءة.";toast(status.textContent);}finally{}};
  $("#rosterPdf").onchange=readSelectedPdf;
  paint();preview();
 };
 draw();
}
function generalFileVaultPage(){
 let search="",editing=null,selectedCategory="الكل";
 const today=localISODate();
 const load=async()=>{
  const rows=await DebooDB.all({archived:false});
  const docs=rows.filter(r=>r.entity_type==="documents"&&r.payload?.source==="general-vault"&&!r.is_deleted);
  const enriched=await Promise.all(docs.map(async r=>({record:r,files:await DebooDB.attachments(r.id)})));
  const categories=[...new Set(enriched.map(x=>x.record.payload?.category).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar"));
  const q=normalize(search);
  const visible=enriched.filter(x=>{
   const p=x.record.payload||{},hay=[p.title,p.category,p.reference,p.notes,...x.files.map(f=>f.name)].join(" ");
   return (!q||normalize(hay).includes(q))&&(selectedCategory==="الكل"||p.category===selectedCategory);
  });
  const categoryOptions=["الكل",...categories].map(c=>'<option value="'+esc(c)+'" '+(selectedCategory===c?'selected':'')+'>'+esc(c)+'</option>').join("");
  const cards=visible.map(x=>{
   const p=x.record.payload||{},file=x.files[0],name=file?.name||p.reference||"ملف بدون مرفق";
   return '<article class="card vault-file"><h3>'+esc(p.title||name)+'</h3><p class="muted">'+esc(p.category||"بدون تصنيف")+' · '+esc(p.document_date||"تاريخ غير محدد")+'</p><p>'+esc(name)+'</p>'+(p.notes?'<p>'+esc(p.notes)+'</p>':'')+'<div class="actions"><button type="button" class="primary" data-vault-open="'+esc(file?.id||"")+'" '+(!file?'disabled':'')+'>فتح الملف</button><button type="button" class="secondary" data-vault-download="'+esc(file?.id||"")+'" '+(!file?'disabled':'')+'>حفظ نسخة</button><button type="button" class="secondary" data-vault-edit="'+esc(x.record.id)+'">تعديل البيانات</button><button type="button" class="danger" data-vault-archive="'+esc(x.record.id)+'">أرشفة / إزالة من العرض</button><button type="button" class="danger" data-vault-delete="'+esc(x.record.id)+'">حذف نهائي</button></div></article>';
  }).join("");
  area.innerHTML=pageHead("خزنة المستندات والملفات")+
   '<div class="card"><p class="muted">أرشيف مستقل لحفظ الصور وملفات PDF وWord وExcel وغيرها. تُحفظ الملفات الأصلية محليًا على الجهاز، ولا تُقرأ محتوياتها أو تُضاف بياناتها تلقائيًا من هذا القسم.</p><div class="notice">الحد الحالي للمرفق الواحد 15 ميجابايت. الملفات لا تُرفع إلى أي خدمة خارجية.</div>'+
   '<form id="vaultUpload" class="form"><div class="field"><label>اختيار الملفات</label><input id="vaultFiles" type="file" multiple></div><div class="field"><label>عنوان الحفظ (اختياري)</label><input name="title" placeholder="مثال: كشوف أسماء الموظفين"></div><div class="field"><label>التصنيف</label><input name="category" list="vaultCategories" value="مستندات عامة"><datalist id="vaultCategories">'+categories.map(c=>'<option value="'+esc(c)+'">').join("")+'</datalist></div><div class="field"><label>تاريخ المستند</label><input name="document_date" type="date" value="'+today+'"></div><div class="field"><label>ملاحظات</label><textarea name="notes" rows="2"></textarea></div><button class="primary" type="submit">حفظ الملفات في الخزنة</button><span id="vaultUploadStatus" class="muted"></span></form></div>'+
   '<div class="card"><div class="form"><div class="field"><label>بحث</label><input id="vaultSearch" value="'+esc(search)+'" placeholder="ابحث بالعنوان أو اسم الملف أو الملاحظات"></div><div class="field"><label>التصنيف</label><select id="vaultCategory">'+categoryOptions+'</select></div></div><p class="muted">عدد الملفات المحفوظة: '+visible.length+'</p></div>'+
   (editing?'<div class="card"><h3>تعديل بيانات الملف</h3><form id="vaultEditForm" class="form"><input type="hidden" name="id" value="'+esc(editing.id)+'"><div class="field"><label>العنوان</label><input name="title" required value="'+esc(editing.payload?.title||"")+'"></div><div class="field"><label>التصنيف</label><input name="category" list="vaultCategoriesEdit" value="'+esc(editing.payload?.category||"مستندات عامة")+'"><datalist id="vaultCategoriesEdit">'+categories.map(c=>'<option value="'+esc(c)+'">').join("")+'</datalist></div><div class="field"><label>تاريخ المستند</label><input name="document_date" type="date" value="'+esc(editing.payload?.document_date||"")+'"></div><div class="field"><label>ملاحظات</label><textarea name="notes" rows="2">'+esc(editing.payload?.notes||"")+'</textarea></div><button class="primary" type="submit">حفظ التعديلات</button><button class="secondary" type="button" id="vaultCancelEdit">إلغاء</button></form></div>':'')+
   '<div class="vault-files">'+(cards||'<div class="card muted">لا توجد ملفات مطابقة. ارفع ملفًا من النموذج أعلاه للبدء.</div>')+'</div>';
  
  $("#vaultSearch").oninput=e=>{search=e.target.value;paintSoon();};
  $("#vaultCategory").onchange=e=>{selectedCategory=e.target.value;load();};
  $("#vaultUpload").onsubmit=async e=>{
   e.preventDefault();const files=[...($("#vaultFiles").files||[])];if(!files.length){toast("اختر ملفًا واحدًا على الأقل.");return;}
   const fd=new FormData(e.currentTarget),baseTitle=String(fd.get("title")||"").trim(),category=String(fd.get("category")||"مستندات عامة").trim()||"مستندات عامة",document_date=String(fd.get("document_date")||""),notes=String(fd.get("notes")||"");
   const oversized=files.find(file=>file.size>15*1024*1024);
   if(oversized){const message="الملف "+oversized.name+" أكبر من الحد المسموح (15 ميجابايت). لم يبدأ حفظ أي ملف.";$("#vaultUploadStatus").textContent=message;toast(message);return;}
   const status=$("#vaultUploadStatus");status.textContent="جارٍ حفظ الملفات...";
   const submitButton=e.currentTarget.querySelector('button[type="submit"]');
   if(submitButton){submitButton.disabled=true;submitButton.textContent="جارٍ الحفظ...";}
   try{
    for(const file of files){
     const title=baseTitle?(files.length===1?baseTitle:baseTitle+" - "+file.name.replace(/\.[^.]+$/,"")):file.name.replace(/\.[^.]+$/,"");
     const row=await DebooDB.save("documents",{title,category,reference:file.name,document_date,notes,source:"general-vault"});
     await DebooDB.saveAttachment(row.id,file);
    }
    toast("تم حفظ "+files.length+" ملف/ملفات في الخزنة محليًا.");editing=null;await load();
   }catch(error){status.textContent=error.message||"تعذر الحفظ.";toast(status.textContent);}
   finally{if(submitButton){submitButton.disabled=false;submitButton.textContent="حفظ الملفات في الخزنة";}}
  };
  $("#vaultEditForm")?.addEventListener("submit",async e=>{
   e.preventDefault();const fd=new FormData(e.currentTarget),id=String(fd.get("id")),old=editing;
   try{await DebooDB.save("documents",{...old.payload,title:String(fd.get("title")||"").trim(),category:String(fd.get("category")||"").trim(),document_date:String(fd.get("document_date")||""),notes:String(fd.get("notes")||""),source:"general-vault"},id);editing=null;toast("تم تعديل بيانات الملف.");await load();}
   catch(error){toast(error.message||"تعذر تعديل البيانات.");}
  });
  $("#vaultCancelEdit")?.addEventListener("click",()=>{editing=null;load();});
  $$("[data-vault-edit]").forEach(b=>b.onclick=async()=>{const row=await DebooDB.getRecord(b.dataset.vaultEdit);if(row){editing=row;load();}});
  $$("[data-vault-archive]").forEach(b=>b.onclick=async()=>{if(!confirm("إزالة هذا الملف من قائمة الخزنة؟ سيظل المرفق محفوظًا داخل قاعدة البيانات المحلية."))return;try{await DebooDB.archive(b.dataset.vaultArchive,"إزالة ملف من عرض خزنة المستندات");toast("تمت أرشفة الملف وإخفاؤه من القائمة.");await load();}catch(error){toast(error.message||"تعذرت الأرشفة.");}});
  $$("[data-vault-delete]").forEach(b=>b.onclick=async()=>{
   const id=b.dataset.vaultDelete;
   if(!confirm("حذف نهائي؟ سيتم حذف المستند وجميع مرفقاته من التخزين المحلي، ولن يمكن استعادته من الخزنة."))return;
   b.disabled=true;b.textContent="جارٍ الحذف...";
   try{const result=await DebooDB.deleteDocument(id,"حذف نهائي من خزنة المستندات");toast("تم حذف المستند ومرفقاته ("+result.deleted_attachments+").");if(editing?.id===id)editing=null;await load();}
   catch(error){toast(error.message||"تعذر حذف المستند.");b.disabled=false;b.textContent="حذف نهائي";}
  });
  let vaultPreviewUrl=null;
  const closeVaultPreview=()=>{
   const modal=document.getElementById("vaultPreviewModal");
   if(modal)modal.remove();
   if(vaultPreviewUrl){URL.revokeObjectURL(vaultPreviewUrl);vaultPreviewUrl=null;}
  };
  const openFile=async(id,download)=>{
   if(!id)return;
   try{
    const item=await DebooDB.getAttachment(id);
    if(!item?.blob)throw new Error("الملف الأصلي غير موجود.");
    if(download){const result=await DebooDB.downloadBlob(item.blob,item.name);if(!result.saved)toast("بدأ التنزيل؛ تأكد من حفظ الملف قبل إغلاق الصفحة.");return;}
    closeVaultPreview();
    const modal=document.createElement("div");
    modal.id="vaultPreviewModal";
    modal.style.cssText="position:fixed;inset:0;z-index:100000;background:#101820f2;display:flex;flex-direction:column;padding:10px;gap:8px";
    const bar=document.createElement("div");
    bar.style.cssText="display:flex;align-items:center;justify-content:space-between;gap:8px;color:white;min-height:44px";
    const title=document.createElement("strong");title.textContent=item.name||"معاينة الملف";title.style.cssText="overflow:hidden;text-overflow:ellipsis;white-space:nowrap";
    const close=document.createElement("button");close.type="button";close.textContent="إغلاق";close.className="primary";close.onclick=closeVaultPreview;
    bar.append(title,close);
    const body=document.createElement("div");
    body.style.cssText="background:#fff;border-radius:8px;overflow:auto;flex:1;min-height:0;text-align:center";
    modal.append(bar,body);document.body.appendChild(modal);
    modal.addEventListener("click",e=>{if(e.target===modal)closeVaultPreview();});
    const type=(item.blob.type||"").toLowerCase();
    const name=(item.name||"").toLowerCase();
    if(type==="application/pdf"||name.endsWith(".pdf")){
     if(!window.pdfjsLib)throw new Error("عارض PDF الداخلي غير جاهز.");
     const pdf=await window.pdfjsLib.getDocument({data:await item.blob.arrayBuffer()}).promise;
     for(let pageNo=1;pageNo<=pdf.numPages;pageNo++){
      if(!modal.isConnected)return;
      const page=await pdf.getPage(pageNo);
      const base=page.getViewport({scale:1});
      const scale=Math.min(2,Math.max(.7,(body.clientWidth||window.innerWidth-24)/base.width));
      const viewport=page.getViewport({scale});
      const canvas=document.createElement("canvas");
      canvas.width=Math.ceil(viewport.width*devicePixelRatio);
      canvas.height=Math.ceil(viewport.height*devicePixelRatio);
      canvas.style.cssText="display:block;margin:8px auto;max-width:100%;height:auto";
      body.appendChild(canvas);
      await page.render({canvasContext:canvas.getContext("2d"),viewport,transform:devicePixelRatio===1?null:[devicePixelRatio,0,0,devicePixelRatio,0,0]}).promise;
     }
    }else if(type.startsWith("image/")||/\.(png|jpe?g|gif|webp|bmp)$/i.test(name)){
     vaultPreviewUrl=URL.createObjectURL(item.blob);
     const img=document.createElement("img");img.src=vaultPreviewUrl;img.alt=item.name||"صورة";img.style.cssText="max-width:100%;height:auto;object-fit:contain";body.appendChild(img);
    }else{
     vaultPreviewUrl=URL.createObjectURL(item.blob);
     const frame=document.createElement("iframe");frame.src=vaultPreviewUrl;frame.title=item.name||"معاينة الملف";frame.style.cssText="width:100%;height:100%;min-height:70vh;border:0";body.appendChild(frame);
    }
   }catch(error){closeVaultPreview();toast(error.message||"تعذر فتح الملف داخل التطبيق.");}
  };
  $$("[data-vault-open]").forEach(b=>b.onclick=()=>openFile(b.dataset.vaultOpen,false));
  $$("[data-vault-download]").forEach(b=>b.onclick=()=>openFile(b.dataset.vaultDownload,true));
 };
 let paintTimer=null;const paintSoon=()=>{clearTimeout(paintTimer);paintTimer=setTimeout(()=>load(),250);};
 load().catch(error=>{console.error("DEEB file vault:",error);area.innerHTML=pageHead("خزنة المستندات والملفات")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
}
function patrolTimeMinutes(value){
 const raw=String(value||"").trim().replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g,d=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
 const match=raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(ص|م|AM|PM)?$/i);
 if(!match)return null;
 let hour=Number(match[1]),minute=Number(match[2]);const suffix=String(match[3]||"").toLowerCase();
 if(hour>23||minute>59)return null;
 if(suffix){if(hour<1||hour>12)return null;hour=hour%12+(suffix==="م"||suffix==="pm"?12:0);}
 return hour*60+minute;
}
function comparePatrolTimes(a,b){
 const av=patrolTimeMinutes(a),bv=patrolTimeMinutes(b);
 if(av!==null&&bv!==null&&av!==bv)return av-bv;
 if(av!==null&&bv===null)return -1;
 if(av===null&&bv!==null)return 1;
 return String(a||"").localeCompare(String(b||""),"ar");
}
function mapPage(){
 return (async()=>{
 const [activeMapRecords,archivedMapRecords]=await Promise.all([DebooDB.all({archived:false}),DebooDB.all({archived:true})]);
 // All map views read the complete persisted record set so daily and historical maps agree with reports.
 const mapRecords=[...activeMapRecords,...archivedMapRecords].filter(x=>!x.is_deleted);
 const today=localISODate();
 area.innerHTML=pageHead("مرور الدراجات",'<button class="primary" id="openBikePatrolRecords">تسجيل مرور جديد</button><button class="secondary" id="mapToday">اليوم</button>')+
 '<div class="card"><p class="muted">يعرض التطبيق نقاط الوصول التي تم حفظ إحداثياتها مع مرور الدراجات. اختر التاريخ والدراجة لعرض خط سير الزيارات حسب التوقيت.</p><div class="form"><div class="field"><label>تاريخ المرور</label><input id="mapDate" type="date" value="'+today+'"></div><div class="field"><label>الدراجة</label><select id="mapBike"><option value="">كل الدراجات</option>'+[...new Set(mapRecords.filter(x=>x.entity_type==="bike_patrols").map(x=>String(x.payload?.bike||"").trim()).filter(Boolean))].sort().map(v=>'<option>'+esc(v)+'</option>').join("")+'</select></div></div><div id="bikeRouteSummary"></div></div>';
 const paint=()=>{
  const date=$("#mapDate").value,bike=$("#mapBike").value;
  const visits=mapRecords.filter(x=>x.entity_type==="bike_patrols"&&String(x.payload?.patrol_date||String(x.created_at||"").slice(0,10))===date&&(!bike||String(x.payload?.bike||"")===bike)).sort((a,b)=>comparePatrolTimes(a.payload?.patrol_time,b.payload?.patrol_time));
  const points=visits.map(x=>({row:x,p:x.payload||{}}));
  const located=points.filter(x=>validCoordinatePair(x.p.lat,x.p.lng));
  const coords=located.map(x=>Number(x.p.lat)+","+Number(x.p.lng));
  const routeUrl=coords.length>1?"https://www.google.com/maps/dir/?api=1&origin="+encodeURIComponent(coords[0])+"&destination="+encodeURIComponent(coords[coords.length-1])+(coords.length>2?"&waypoints="+encodeURIComponent(coords.slice(1,-1).join("|")):"")+"&travelmode=driving":coords.length===1?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(coords[0]):"";
  $("#bikeRouteSummary").innerHTML='<div class="stats"><div class="stat"><strong>'+visits.length+'</strong><span>إجمالي الزيارات</span></div><div class="stat"><strong>'+located.length+'</strong><span>نقاط على الخريطة</span></div><div class="stat"><strong>'+new Set(visits.map(x=>x.payload?.bike||"")).size+'</strong><span>عدد الدراجات</span></div></div>'+(routeUrl?'<div class="actions"><a class="primary" target="_blank" rel="noopener" href="'+routeUrl+'">فتح خط السير على خرائط Google</a></div>':'<p class="notice">لا توجد إحداثيات محفوظة لهذه الزيارات. أضف إحداثيات الوصول أو شارك موقع واتساب مع التطبيق حتى تظهر النقاط على الخريطة.</p>')+(points.length?'<div class="table-wrap"><table><thead><tr><th>م</th><th>التوقيت</th><th>الدراجة</th><th>المكان</th><th>الإحداثيات</th><th>الخريطة</th></tr></thead><tbody>'+points.map((x,i)=>{const lat=Number(x.p.lat),lng=Number(x.p.lng),ok=String(x.p.lat??"").trim()!==""&&String(x.p.lng??"").trim()!==""&&Number.isFinite(lat)&&Number.isFinite(lng)&&lat>=-90&&lat<=90&&lng>=-180&&lng<=180;return '<tr><td>'+(i+1)+'</td><td>'+esc(x.p.patrol_time||"—")+'</td><td>'+esc(x.p.bike||"—")+'</td><td>'+esc(x.p.site||x.p.branch||"غير محدد")+'</td><td>'+(ok?lat.toFixed(6)+", "+lng.toFixed(6):"غير مسجل")+'</td><td>'+(ok?'<a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lng+'#map=16/'+lat+'/'+lng+'">عرض النقطة</a>':"—")+'</td></tr>';}).join("")+'</tbody></table></div>':'<div class="empty">لا توجد زيارات دراجات مسجلة في هذا التاريخ.</div>');
 };
 $("#openBikePatrolRecords").onclick=()=>render("bikepatrol");$("#mapDate").onchange=paint;$("#mapBike").onchange=paint;$("#mapToday").onclick=()=>{$("#mapDate").value=today;$("#mapBike").value="";paint();};paint();
 })().catch(error=>{console.error("DEEB map page load failed",error);if(area)area.innerHTML=pageHead("تعذر تحميل خريطة المرور")+'<div class="card notice">'+esc(error?.message||error)+'</div>';});
}
const ESRI_KEY_STORE="deeb_esri_key";
function esriKey(){try{return localStorage.getItem(ESRI_KEY_STORE)||"";}catch(_){return "";}}
// With the owner's own key the official Esri service is used; without one the previous source stays.
function esriImageryUrl(){const key=esriKey();return key?"https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token="+encodeURIComponent(key):"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";}
function esriLabelsUrl(){return "https://static-map-tiles-api.arcgis.com/arcgis/rest/services/static-basemap-tiles-service/v1/arcgis/imagery/labels/static/tile/{z}/{y}/{x}?token="+encodeURIComponent(esriKey());}
function googleMapsUrl(lat,lng){return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(lat+","+lng);}
function googleMapsLink(lat,lng){return '<br><a target="_blank" rel="noopener" href="'+googleMapsUrl(lat,lng)+'">افتح في خرائط جوجل</a>';}
// On-screen maps only; printed reports keep their own map settings.
// Past a source's sharpest level its tiles are enlarged, so zooming never ends on a blank map.
function addDeebBaseLayers(map,el){
 const streets=L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:21,maxNativeZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',crossOrigin:true}).addTo(map);
 const imagery=L.tileLayer(esriImageryUrl(),{maxZoom:21,maxNativeZoom:18,attribution:"Tiles © Esri — Sources: Esri, Maxar, Earthstar Geographics",crossOrigin:true});
 // Label tiles are 512px, hence the zoom offset.
 const satellite=esriKey()?L.layerGroup([imagery,L.tileLayer(esriLabelsUrl(),{tileSize:512,zoomOffset:-1,minZoom:1,maxZoom:21,maxNativeZoom:19,attribution:"Powered by Esri",crossOrigin:true})]):imagery;
 L.control.layers({"شوارع":streets,"قمر صناعي":satellite},null,{collapsed:false,position:"topright"}).addTo(map);
 const full=L.control({position:"topleft"});
 full.onAdd=()=>{
  const button=L.DomUtil.create("button","deeb-map-full");button.type="button";button.textContent="تكبير الشاشة";
  L.DomEvent.disableClickPropagation(button);
  button.onclick=()=>{const on=el.classList.toggle("deeb-map-fullscreen");button.textContent=on?"إغلاق":"تكبير الشاشة";setTimeout(()=>map.invalidateSize(),50);};
  return button;
 };
 full.addTo(map);
}
function renderBikeLeafletMap(targetId, points){
 const target=document.getElementById(targetId);if(!target)return;
 if(!points.length){target.innerHTML='<div class="empty">لا توجد إحداثيات صحيحة لعرضها على الخريطة.</div>';return;}
 const draw=()=>{
  if(!window.L||!document.getElementById(targetId))return;
  const el=document.getElementById(targetId);if(el.dataset.mapReady==="1")return;el.dataset.mapReady="1";
  const map=L.map(el,{scrollWheelZoom:false,maxZoom:21});
  addDeebBaseLayers(map,el);
  const latlngs=points.map(p=>[p.lat,p.lng]);
  const byBike=new Map();points.forEach(p=>{const key=String(p.bike||"دراجة غير محددة");if(!byBike.has(key))byBike.set(key,[]);byBike.get(key).push([p.lat,p.lng]);});
  byBike.forEach((line)=>{if(line.length>1)L.polyline(line,{color:"#8b1732",weight:4,opacity:.75,dashArray:targetId==="bikeMapReportLeafletMap"?"7 5":null}).addTo(map);});if(targetId==="bikeMapReportLeafletMap"&&points.length>1){const coords=points.map(p=>p.lng+","+p.lat).join(";");fetch("https://router.project-osrm.org/route/v1/driving/"+coords+"?overview=full&geometries=geojson&steps=false").then(r=>{if(!r.ok)throw new Error("route");return r.json();}).then(data=>{if(data.code==="Ok"&&data.routes?.[0]){const road=data.routes[0].geometry.coordinates.map(c=>[c[1],c[0]]);L.polyline(road,{color:"#8b1732",weight:5,opacity:.9}).addTo(map);const status=document.getElementById("deebRouteStatus");if(status)status.textContent="المسار مرسوم على شبكة الطرق حسب الإحداثيات المسجلة.";}}).catch(()=>{const status=document.getElementById("deebRouteStatus");if(status)status.textContent="تعذر جلب مسار الطرق؛ الخط المتقطع يوضح ترتيب نقاط المرور المسجلة فقط.";});}
  points.forEach((p,i)=>{
   const safe=v=>String(v||"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
   const popup='<b>'+(i+1)+'. '+safe(p.bike||"دراجة غير محددة")+'</b><br>'+safe(p.site||"موقع المرور")+'<br>'+safe(p.date||"")+' '+safe(p.time||"")+googleMapsLink(p.lat,p.lng);
   L.marker([p.lat,p.lng],{icon:L.divIcon({className:"deeb-map-pin",html:'<span>'+(i+1)+'</span>',iconSize:[30,30],iconAnchor:[15,15]})}).addTo(map).bindPopup(popup);
  });
  map.fitBounds(L.latLngBounds(latlngs).pad(.18),{maxZoom:16});setTimeout(()=>map.invalidateSize(),150);
 };
 if(window.L){draw();return;}
 if(!document.getElementById("deebLeafletCss")){const css=document.createElement("link");css.id="deebLeafletCss";css.rel="stylesheet";css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(css);}
 let js=document.getElementById("deebLeafletJs");if(!js){js=document.createElement("script");js.id="deebLeafletJs";js.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";document.head.appendChild(js);}js.addEventListener("load",draw,{once:true});js.addEventListener("error",()=>{const current=document.getElementById(targetId);if(current)current.innerHTML='<div class="notice">تعذر تحميل مكتبة الخرائط. تحقق من اتصال الإنترنت ثم أعد فتح القسم.</div>';},{once:true});
}
let deebFlyoverAssetPromise=null;
function loadDeebFlyoverAssets(){
 if(window.maplibregl)return Promise.resolve();
 if(deebFlyoverAssetPromise)return deebFlyoverAssetPromise;
 deebFlyoverAssetPromise=new Promise((resolve,reject)=>{
  if(!document.getElementById("deebMapLibreCss")){const css=document.createElement("link");css.id="deebMapLibreCss";css.rel="stylesheet";css.href="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css";document.head.appendChild(css);}
  const script=document.createElement("script");script.src="https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js";script.onload=()=>window.maplibregl?resolve():reject(new Error("لم يتم تحميل محرك التحليق."));script.onerror=()=>reject(new Error("تعذر تحميل محرك التحليق. تحقق من الإنترنت."));document.head.appendChild(script);
 });
 return deebFlyoverAssetPromise;
}

function renderBikeSiteHeatMap(targetId,points){
 const target=document.getElementById(targetId);if(!target)return;
 if(!points.length){target.innerHTML='<div class="empty">لا توجد إحداثيات محفوظة لزيارات هذه الفترة.</div>';return;}
 const draw=()=>{
  const el=document.getElementById(targetId);if(!window.L||!el||el.dataset.mapReady==="1")return;
  if(!window.L.heatLayer){
   if(!renderBikeSiteHeatMap.heatPromise){
    renderBikeSiteHeatMap.heatPromise=new Promise((resolve,reject)=>{
     const js=document.createElement("script");js.src="https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js";
     js.onload=()=>window.L&&window.L.heatLayer?resolve():reject(new Error("heat plugin unavailable"));
     js.onerror=()=>reject(new Error("heat plugin failed"));document.head.appendChild(js);
    });
   }
   renderBikeSiteHeatMap.heatPromise.then(draw).catch(()=>{const box=document.getElementById(targetId);if(box)box.innerHTML='<div class="notice">تعذر تحميل طبقة الكثافة الحرارية.</div>';});
   return;
  }
  el.dataset.mapReady="1";
  const map=L.map(el,{scrollWheelZoom:false,maxZoom:21});
  addDeebBaseLayers(map,el);
  const clusters=[];
  const distance=(a,b)=>{const rad=v=>v*Math.PI/180,dl=rad(a.lat-b.lat),dn=rad(a.lng-b.lng),v=Math.sin(dl/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dn/2)**2;return 6371000*2*Math.atan2(Math.sqrt(v),Math.sqrt(1-v));};
  points.forEach(p=>{let c=clusters.find(x=>distance(x,p)<=60);if(!c){c={lat:p.lat,lng:p.lng,count:0,sites:new Map(),bikes:new Map()};clusters.push(c);}c.count++;c.sites.set(p.site,(c.sites.get(p.site)||0)+1);c.bikes.set(p.bike,(c.bikes.get(p.bike)||0)+1);});
  const max=Math.max(1,...clusters.map(c=>c.count));
  const heatPoints=points.map(p=>[p.lat,p.lng,Math.max(.12,Math.min(1,(clusters.find(c=>distance(c,p)<=60)?.count||1)/max))]);
  L.heatLayer(heatPoints,{radius:34,blur:30,maxZoom:17,minOpacity:.16,gradient:{0.18:"#b9c9bb",0.38:"#8fae9b",0.62:"#d6bd78",0.82:"#bd865d",1:"#8d5260"}}).addTo(map);
  clusters.forEach(c=>{
   const siteLines=[...c.sites.entries()].sort((x,y)=>y[1]-x[1]).map(([n,v])=>'<div>'+safe(n)+' — '+v+' زيارة</div>').join("");
   const bikeLines=[...c.bikes.entries()].sort((x,y)=>y[1]-x[1]).map(([n,v])=>'<div>'+safe(n)+': '+v+'</div>').join("");
   L.marker([c.lat,c.lng],{icon:L.divIcon({className:"",html:"<span style=\"display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:#8b1429;border:3px solid #f3d37a;box-shadow:0 2px 8px #0008;color:#fff;font-size:13px;font-weight:900;line-height:1\">"+c.count+"</span>",iconSize:[34,34],iconAnchor:[17,17]})}).addTo(map).bindPopup('<b>إجمالي المرور: '+c.count+'</b>'+siteLines+'<hr><b>حسب الدراجة</b>'+bikeLines+googleMapsLink(c.lat,c.lng));
  });
  map.fitBounds(L.latLngBounds(clusters.map(c=>[c.lat,c.lng])).pad(.2),{maxZoom:15});
  setTimeout(()=>map.invalidateSize(),150);
  function safe(v){return String(v||"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");}
 };
 if(window.L){draw();return;}
 if(!document.getElementById("deebLeafletCss")){const css=document.createElement("link");css.id="deebLeafletCss";css.rel="stylesheet";css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.appendChild(css);}
 let js=document.getElementById("deebLeafletJs");if(!js){js=document.createElement("script");js.id="deebLeafletJs";js.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";document.head.appendChild(js);}
 js.addEventListener("load",draw,{once:true});
 js.addEventListener("error",()=>{const el=document.getElementById(targetId);if(el)el.innerHTML='<div class="notice">تعذر تحميل خريطة المواقع.</div>';},{once:true});
}

function renderBikeFlyoverMap(targetId,points){
 const target=document.getElementById(targetId);if(!target)return;
 if(!points.length){target.innerHTML='<div class="empty">لا توجد إحداثيات للتحليق فوقها.</div>';return;}
 target.innerHTML='<div class="actions flyover-controls"><button type="button" class="primary" id="deebFlyoverStart">ابدأ التحليق فوق المسار</button><button type="button" class="secondary" id="deebFlyoverStop" disabled>إيقاف التحليق</button><button type="button" class="secondary" id="deebFlyoverTop">عرض علوي</button></div><div id="deebFlyoverCanvas" style="height:440px;width:100%;border-radius:12px;overflow:hidden;background:#101827"></div><p class="muted">صور أقمار صناعية مع ميل ودوران الكاميرا. التحليق يتبع نقاط المرور المسجلة؛ لا يمثل بثًا مباشرًا أو تضاريس ارتفاع ثلاثية الأبعاد.</p>';
 loadDeebFlyoverAssets().then(()=>{
  const canvas=document.getElementById("deebFlyoverCanvas");if(!canvas||!window.maplibregl)return;
  if(window.__deebFlyoverMap){try{window.__deebFlyoverMap.remove();}catch(_){}window.__deebFlyoverMap=null;}
  const first=points[0],map=new maplibregl.Map({container:canvas,style:{version:8,sources:{satellite:{type:"raster",tiles:[esriImageryUrl()],tileSize:256,attribution:"Tiles © Esri — Sources: Esri, Maxar, Earthstar Geographics"}},layers:[{id:"satellite",type:"raster",source:"satellite",minzoom:0,maxzoom:19}]},center:[first.lng,first.lat],zoom:15,pitch:48,bearing:0,antialias:true, maxPitch:80});
  window.__deebFlyoverMap=map;map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),"top-left");
  let stopped=false,step=0;
  const start=document.getElementById("deebFlyoverStart"),stop=document.getElementById("deebFlyoverStop"),top=document.getElementById("deebFlyoverTop");
  map.on("load",()=>{
   points.forEach((p,i)=>{const el=document.createElement("div");el.style.cssText="width:28px;height:28px;border:2px solid white;border-radius:50%;background:#8b1732;color:white;display:flex;align-items:center;justify-content:center;font:bold 13px sans-serif;box-shadow:0 1px 6px #111";el.textContent=String(i+1);new maplibregl.Marker({element:el}).setLngLat([p.lng,p.lat]).setPopup(new maplibregl.Popup({offset:18}).setHTML("<b>"+String(p.site||"موقع المرور").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+"</b><br>"+String(p.date||"")+" "+String(p.time||""))).addTo(map);});
   if(points.length>1){const bounds=new maplibregl.LngLatBounds();points.forEach(p=>bounds.extend([p.lng,p.lat]));map.fitBounds(bounds,{padding:55,maxZoom:15,duration:900});}
  });
  start.onclick=()=>{
   if(!map.loaded())return;
   stopped=false;step=0;start.disabled=true;stop.disabled=false;
   const flyNext=()=>{
    if(stopped||step>=points.length){start.disabled=false;stop.disabled=true;return;}
    const p=points[step],bearing=(step*42)%360;step++;
    map.flyTo({center:[p.lng,p.lat],zoom:18,pitch:68,bearing,duration:4200,curve:1.35,speed:0.65});
    map.once("moveend",()=>{if(!stopped)setTimeout(flyNext,350);else{start.disabled=false;stop.disabled=true;}});
   };
   flyNext();
  };
  stop.onclick=()=>{stopped=true;map.stop();start.disabled=false;stop.disabled=true;};
  top.onclick=()=>{stopped=true;map.stop();start.disabled=false;stop.disabled=true;const b=new maplibregl.LngLatBounds();points.forEach(p=>b.extend([p.lng,p.lat]));map.fitBounds(b,{padding:55,maxZoom:16,pitch:0,bearing:0,duration:900});};
  setTimeout(()=>map.resize(),180);
 }).catch(error=>{const current=document.getElementById(targetId);if(current)current.innerHTML='<div class="notice">'+esc(error?.message||error)+'</div>';});
}
function bikeMapsPage(){
 return (async()=>{
 const [activeMapRecords,archivedMapRecords]=await Promise.all([DebooDB.all({archived:false}),DebooDB.all({archived:true})]);
 const mapRecords=[...activeMapRecords,...archivedMapRecords].filter(x=>!x.is_deleted);
 const bikeRegistry=mapRecords.filter(x=>x.entity_type==="bikes"&&!x.is_archived);
 const bikes=[...new Set(orderedBikes(bikeRegistry).map(x=>String(x.payload?.number||"").trim()).filter(Boolean).concat(mapRecords.filter(x=>x.entity_type==="bike_patrols").map(x=>String(x.payload?.bike||"").trim()).filter(Boolean)))];
 const dateValue=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
 const todayDate=new Date(),today=dateValue(todayDate),yesterdayDate=new Date(todayDate);yesterdayDate.setDate(yesterdayDate.getDate()-1);const yesterday=dateValue(yesterdayDate);
 area.innerHTML=pageHead("خرائط الدراجات",'<button class="primary" id="openBikePatrolRecords">تسجيل مرور جديد</button>')+
 '<div class="card"><p class="muted">اعرض تحركات كل الدراجات في يوم واحد أو اختر دراجة محددة. اختر نفس التاريخ في خانتي البداية والنهاية لعرض يوم بعينه. تظهر النقاط المحفوظة بإحداثياتها فقط. لا يوجد تتبع مباشر؛ المسار يعتمد على سجلات المرور التي تم حفظها.</p><div class="form"><div class="field"><label>الدراجة</label><select id="individualBikeMap"><option value="">كل الدراجات</option>'+bikes.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("")+'</select></div><div class="field"><label>من تاريخ</label><input id="bikeMapFrom" type="date" value="'+today+'"></div><div class="field"><label>إلى تاريخ</label><input id="bikeMapTo" type="date" value="'+today+'"></div></div><div class="actions"><button class="secondary" id="bikeMapYesterday">خريطة أمس</button><button class="secondary" id="bikeMapToday">خريطة اليوم</button></div><div id="individualBikeMapContent"><div class="empty">جارٍ تجهيز خريطة اليوم.</div></div></div>';
 const normalizePatrolDate=value=>{
  let raw=String(value??"").trim().replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
  if(!raw)return "";
  const iso=raw.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if(iso)return iso[1]+"-"+String(iso[2]).padStart(2,"0")+"-"+String(iso[3]).padStart(2,"0");
  const dmy=raw.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if(dmy)return dmy[3]+"-"+String(dmy[2]).padStart(2,"0")+"-"+String(dmy[1]).padStart(2,"0");
  const parsed=new Date(raw);
  return Number.isNaN(parsed.getTime())?"":dateValue(parsed);
 };
 const visitDate=x=>normalizePatrolDate(x.payload?.patrol_date)||normalizePatrolDate(x.created_at);
 const paint=()=>{
  const bike=$("#individualBikeMap").value,from=$("#bikeMapFrom").value,to=$("#bikeMapTo").value,host=$("#individualBikeMapContent");
  const visits=mapRecords.filter(x=>x.entity_type==="bike_patrols"&&(!bike||String(x.payload?.bike||"").trim()===bike)).filter(x=>{const d=visitDate(x);return (!from||d>=from)&&(!to||d<=to);}).sort((a,b)=>visitDate(a).localeCompare(visitDate(b))||comparePatrolTimes(a.payload?.patrol_time,b.payload?.patrol_time));
  const located=visits.filter(x=>validCoordinatePair(x.payload?.lat,x.payload?.lng));
  const coords=located.map(x=>Number(x.payload.lat)+","+Number(x.payload.lng));
  const routeUrl=bike?(coords.length>1?"https://www.google.com/maps/dir/?api=1&origin="+encodeURIComponent(coords[0])+"&destination="+encodeURIComponent(coords[coords.length-1])+(coords.length>2?"&waypoints="+encodeURIComponent(coords.slice(1,-1).join("|")):"")+"&travelmode=driving":coords.length===1?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(coords[0]):""):"";
  host.innerHTML='<style>.deeb-live-map{height:380px;width:100%;margin:14px 0;border:1px solid #c99a32;border-radius:10px;z-index:1}.deeb-map-pin{background:transparent;border:0}.deeb-map-pin span{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border:2px solid white;border-radius:50%;background:#8b1732;color:#fff;font-weight:bold;box-shadow:0 1px 5px #333}</style><div class="stats"><div class="stat"><strong>'+visits.length+'</strong><span>إجمالي الزيارات</span></div><div class="stat"><strong>'+located.length+'</strong><span>نقاط على الخريطة</span></div><div class="stat"><strong>'+Math.max(0,visits.length-located.length)+'</strong><span>مواقع بلا إحداثيات</span></div></div>'+(located.length?'<div class="card"><h3>التحليق فوق المسار</h3><div id="individualBikeFlyoverMap"></div></div><div id="individualBikeLeafletMap" class="deeb-live-map"></div>':'<p class="notice">'+(visits.length?'السجلات موجودة، لكن لا توجد إحداثيات محفوظة لعرضها على الخريطة.':'لا توجد زيارات مسجلة في الفترة المحددة.')+'</p>')+(routeUrl?'<div class="actions"><a class="primary" target="_blank" rel="noopener" href="'+routeUrl+'">فتح مسار الدراجة على خرائط Google</a></div>':'')+(visits.length?'<div class="table-wrap"><table><thead><tr><th>م</th><th>الدراجة</th><th>التاريخ</th><th>الوقت</th><th>الفرع / المكان</th><th>الإحداثيات</th><th>النقطة</th></tr></thead><tbody>'+visits.map((x,i)=>{const p=x.payload||{},ok=validCoordinatePair(p.lat,p.lng),lat=Number(p.lat),lng=Number(p.lng);return '<tr><td>'+(i+1)+'</td><td>'+esc(p.bike||"—")+'</td><td>'+esc(p.patrol_date||String(x.created_at||"").slice(0,10)||"—")+'</td><td>'+esc(p.patrol_time||"—")+'</td><td>'+esc(p.site||p.branch||"غير محدد")+'</td><td>'+(ok?lat.toFixed(6)+", "+lng.toFixed(6):"غير مسجل")+'</td><td>'+(ok?'<a target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat='+lat+'&mlon='+lng+'#map=16/'+lat+'/'+lng+'">عرض النقطة</a>':"—")+'</td></tr>';}).join("")+'</tbody></table></div>':'');
  if(located.length){const flyoverPoints=located.map(x=>({lat:Number(x.payload.lat),lng:Number(x.payload.lng),bike:x.payload.bike,site:x.payload.site||x.payload.branch,date:x.payload.patrol_date,time:x.payload.patrol_time}));renderBikeFlyoverMap("individualBikeFlyoverMap",flyoverPoints);renderBikeLeafletMap("individualBikeLeafletMap",flyoverPoints);}
 };
 ["individualBikeMap","bikeMapFrom","bikeMapTo"].forEach(id=>$("#"+id).onchange=paint);
 $("#bikeMapYesterday").onclick=()=>{$("#bikeMapFrom").value=yesterday;$("#bikeMapTo").value=yesterday;paint();};
 $("#bikeMapToday").onclick=()=>{$("#bikeMapFrom").value=today;$("#bikeMapTo").value=today;paint();};
 $("#openBikePatrolRecords").onclick=()=>render("bikepatrol");
 paint();
 })().catch(error=>{console.error("DEEB bike maps page load failed",error);if(area)area.innerHTML=pageHead("تعذر تحميل خرائط الدراجات")+'<div class="card notice">'+esc(error?.message||error)+'</div>';});
}
function bikeMapReportsPage(){
 return (async()=>{
 const [activeMapRecords,archivedMapRecords]=await Promise.all([DebooDB.all({archived:false}),DebooDB.all({archived:true})]);
 const mapRecords=[...activeMapRecords,...archivedMapRecords].filter(x=>!x.is_deleted);
 const bikeRegistry=mapRecords.filter(x=>x.entity_type==="bikes"&&!x.is_archived);
 const bikes=[...new Set(orderedBikes(bikeRegistry).map(x=>String(x.payload?.number||"").trim()).filter(Boolean).concat(mapRecords.filter(x=>x.entity_type==="bike_patrols").map(x=>String(x.payload?.bike||"").trim()).filter(Boolean)))];
 const today=localISODate(),monthStart=[new Date().getFullYear(),String(new Date().getMonth()+1).padStart(2,"0"),"01"].join("-");
 area.innerHTML=pageHead("خرائط الدراجات",'<button class="secondary" id="backToBikeMaps">خرائط الدراجات</button><button class="primary" id="printBikeMapReport">طباعة التقرير</button><button class="secondary" id="saveBikeMapArchive">حفظ في الأرشيف</button><button class="secondary" id="saveBikeMapReportPdf">حفظ PDF</button><button class="secondary" id="saveBikeMapReportImage">حفظ التقرير صورة</button>')+
 '<div class="card"><p class="muted">خريطة مرور مستقلة لكل دراجة، بنفس بيانات وتصميم تقرير المرور الأصلي. تظهر الخريطة بدل جدول المرور، ولا يتم تعديل التقرير الأصلي.</p><div class="form"><div class="field"><label>الدراجة</label><select id="bikeMapReportBike"><option value="">اختر الدراجة</option>'+bikes.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("")+'</select></div><div class="field"><label>من تاريخ</label><input id="bikeMapReportFrom" type="date" value="'+monthStart+'"></div><div class="field"><label>إلى تاريخ</label><input id="bikeMapReportTo" type="date" value="'+today+'"></div><div class="field hidden" id="bikeMapReportRiderField"><label>الراكب (تقرير لكل راكب)</label><select id="bikeMapReportRider"></select></div></div><div id="bikeMapReportPreview"><div class="empty">اختر الدراجة لإعداد الخريطة.</div></div></div>';
 let reportHtml="",bikeMapArchiveKey="",bikeMapArchivePromise=null,reportVisits=[];
 const archiveBikeMapReport=async()=>{const bike=$("#bikeMapReportBike").value,from=$("#bikeMapReportFrom").value,to=$("#bikeMapReportTo").value;if(!reportHtml||!bike)throw new Error("اختر الدراجة أولًا لإعداد خريطتها.");const key=[bike,from,to,reportVisits.map(x=>x.id+":"+x.updated_at).join("|")].join("|");let fingerprint=2166136261;for(let i=0;i<key.length;i++){fingerprint^=key.charCodeAt(i);fingerprint=Math.imul(fingerprint,16777619);}const dedupeKey="deeb-bike-map-"+(fingerprint>>>0).toString(16);if(key===bikeMapArchiveKey&&bikeMapArchivePromise)return bikeMapArchivePromise;bikeMapArchiveKey=key;bikeMapArchivePromise=DebooDB.archiveReport({title:"خريطة مرور الدراجة "+bike,report_type:"bike_map",from_date:from,to_date:to,html:reportHtml,dedupe_key:dedupeKey,meta:{bike,data:reportVisits.map(x=>({id:x.id,created_at:x.created_at,payload:x.payload||{}}))}}).catch(error=>{if(bikeMapArchiveKey===key){bikeMapArchiveKey="";bikeMapArchivePromise=null;}throw error;});return bikeMapArchivePromise;};
 const build=()=>{
  const bike=$("#bikeMapReportBike").value,from=$("#bikeMapReportFrom").value,to=$("#bikeMapReportTo").value,host=$("#bikeMapReportPreview");
  if(!bike){reportHtml="";host.innerHTML='<div class="empty">اختر الدراجة لإعداد الخريطة.</div>';return;}
  const visitDate=x=>String(x.payload?.patrol_date||x.created_at||"").slice(0,10);
  const bikeVisits=mapRecords.filter(x=>x.entity_type==="bike_patrols"&&String(x.payload?.bike||"").trim()===bike).filter(x=>{const d=visitDate(x);return (!from||d>=from)&&(!to||d<=to);}).sort((a,b)=>visitDate(a).localeCompare(visitDate(b))||comparePatrolTimes(a.payload?.patrol_time,b.payload?.patrol_time));
  // One map report per rider.
  const riderOf=x=>String(x.payload?.person||x.payload?.responsible||"").trim()||"غير مسجل";
  const riders=[...new Set(bikeVisits.map(riderOf))],riderSelect=$("#bikeMapReportRider");
  const rider=riders.includes(riderSelect.value)?riderSelect.value:(riders[0]||"");
  riderSelect.innerHTML=riders.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("");riderSelect.value=rider;
  $("#bikeMapReportRiderField").classList.toggle("hidden",riders.length<2);
  const visits=bikeVisits.filter(x=>riderOf(x)===rider);
  reportVisits=visits;
  const located=visits.filter(x=>validCoordinatePair(x.payload?.lat,x.payload?.lng));
  const mapPoints=located.map(x=>({number:visits.indexOf(x)+1,lat:Number(x.payload.lat),lng:Number(x.payload.lng),site:x.payload.site||x.payload.branch||x.payload.location||"موقع المرور",date:x.payload.patrol_date||visitDate(x),time:x.payload.patrol_time||""}));
  const detailPoints=visits.map((x,i)=>({site:x.payload?.site||x.payload?.branch||x.payload?.location||"موقع المرور",coordinates:validCoordinatePair(x.payload?.lat,x.payload?.lng)?Number(x.payload.lat).toFixed(6)+", "+Number(x.payload.lng).toFixed(6):"الإحداثيات غير مسجلة"}));
  const mapJson=JSON.stringify(mapPoints).replace(/</g,"\\u003c");
  const bikeRecord=bikeRegistry.find(x=>x.entity_type==="bikes"&&!x.is_archived&&String(x.payload?.number||"").trim()===bike);
  const bikeData=bikeRecord?.payload||{};
  const bikeIndex=bikes.indexOf(bike)+1;
  const person=rider||"غير مسجل";
  const code=String(bikeData.code||"").trim()||"—";
  const bikeType=String(bikeData.type||bikeData.description||"").trim()||"—";
  const latestDate=visits.map(visitDate).filter(Boolean).sort().pop()||"—";
  const reportTitle="خريطة مرور دراجة "+bikeIndex;
  const metaHtml='<h2 class="bike-section-title">بيانات التقرير</h2><div class="bike-meta"><div class="bike-meta-date"><span>التاريخ</span><b>'+esc(latestDate==="—"?"—":new Date(latestDate+"T00:00:00").toLocaleDateString("ar-EG"))+'</b></div><div><span>اسم القائم بالمرور</span><b>'+esc(person)+'</b></div><div class="bike-meta-total"><span>عدد مرات المرور</span><b>'+visits.length+' مرة</b></div><div><span>نوع الدراجة</span><b>'+esc(bikeType)+'</b></div><div><span>رقم الدراجة</span><b>'+esc(bike)+'</b></div><div><span>كود الدراجة</span><b>'+esc(code)+'</b></div></div>';
  const detailRowCount=Math.max(1,Math.ceil(detailPoints.length/3));
  const detailHtml='<div class="deeb-map-details"><h3>تفاصيل نقاط المرور ('+detailPoints.length+' نقطة)</h3><ol style="grid-template-rows:repeat('+detailRowCount+',auto)">'+detailPoints.map((p,index)=>'<li style="grid-column:'+(Math.floor(index/detailRowCount)+1)+';grid-row:'+(index%detailRowCount+1)+'"><b>الموقع / '+esc(p.site)+'</b><small>الإحداثيات / '+esc(p.coordinates)+'</small></li>').join("")+'</ol></div>';
  const mapHeight=Math.max(40,Math.min(110,138-detailRowCount*9))+"mm";
  const mapMarkup=(located.length?'<div id="deebReportMap" class="deeb-report-map" style="flex:none!important;height:'+mapHeight+'!important;min-height:0!important;max-height:'+mapHeight+'!important"></div><p id="deebRouteStatus" class="deeb-route-status">جارٍ تجهيز تفاصيل الطريق...</p>':'<div class="deeb-report-map-empty">لا توجد إحداثيات صحيحة محفوظة لهذه الدراجة في الفترة المحددة، لذلك لا يمكن رسم مسار جغرافي مؤكد.</div>')+(detailHtml||'<div class="deeb-map-details">لا توجد نقاط مرور مسجلة في الفترة المحددة.</div>');
  const routeCoords=located.map(x=>Number(x.payload.lat)+","+Number(x.payload.lng));
  const routeUrl=routeCoords.length>1?"https://www.google.com/maps/dir/?api=1&origin="+encodeURIComponent(routeCoords[0])+"&destination="+encodeURIComponent(routeCoords[routeCoords.length-1])+(routeCoords.length>2?"&waypoints="+encodeURIComponent(routeCoords.slice(1,-1).join("|")):"")+"&travelmode=driving":routeCoords.length===1?"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(routeCoords[0]):"";
  const routeLink=routeUrl?'<p><a class="route-link" target="_blank" rel="noopener" href="'+esc(routeUrl)+'">فتح خط السير على خرائط Google</a></p>':"";
  const printMapScript=located.length?"<link rel=\"stylesheet\" href=\"https://unpkg.com/leaflet@1.9.4/dist/leaflet.css\"><script src=\"https://unpkg.com/leaflet@1.9.4/dist/leaflet.js\"></script><script>(function(){var pts=MAP_JSON;function safe(v){return String(v||\"\").replace(/[&<>\"]/g,function(c){return {\"&\":\"&amp;\",\"<\":\"&lt;\",\">\":\"&gt;\",'\"':\"&quot;\"}[c];});}function draw(){var el=document.getElementById(\"deebReportMap\");if(!window.L||!el){setTimeout(draw,250);return;}if(el.dataset.mapReady===\"1\")return;el.dataset.mapReady=\"1\";var m=L.map(el,{scrollWheelZoom:false});var tiles=L.tileLayer(\"https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png\",{maxZoom:19,attribution:\"© OpenStreetMap\",crossOrigin:true}).addTo(m);var ll=pts.map(function(p){return [p.lat,p.lng];});var line=L.polyline(ll,{color:\"#8b1732\",weight:4,opacity:.65,dashArray:\"7 5\"}).addTo(m);if(pts.length>1){var coords=pts.map(function(p){return p.lng+\",\"+p.lat;}).join(\";\");fetch(\"https://router.project-osrm.org/route/v1/driving/\"+coords+\"?overview=full&geometries=geojson&steps=false\").then(function(r){if(!r.ok)throw new Error(\"route\");return r.json();}).then(function(data){if(data.code===\"Ok\"&&data.routes&&data.routes[0]){var road=data.routes[0].geometry.coordinates.map(function(c){return [c[1],c[0]];});line.setLatLngs(road);line.setStyle({color:\"#8b1732\",weight:5,opacity:.9,dashArray:null});document.getElementById(\"deebRouteStatus\").textContent=\"المسار مرسوم على شبكة الطرق حسب الإحداثيات المسجلة.\";document.documentElement.setAttribute(\"data-deeb-route-ready\",\"1\");}else{document.getElementById(\"deebRouteStatus\").textContent=\"تعذر مطابقة نقاط المرور مع طريق متصل؛ الخط المتقطع يوضح ترتيب النقاط المسجلة.\";document.documentElement.setAttribute(\"data-deeb-route-ready\",\"1\");}}).catch(function(){document.getElementById(\"deebRouteStatus\").textContent=\"تعذر جلب مسار الطرق؛ الخط المتقطع يوضح ترتيب نقاط المرور المسجلة فقط.\";document.documentElement.setAttribute(\"data-deeb-route-ready\",\"1\");});}else{document.documentElement.setAttribute(\"data-deeb-route-ready\",\"1\");}pts.forEach(function(p,i){var number=p.number||i+1;var label=number+\". \"+safe(p.site)+\" — \"+safe(p.time||\"وقت غير مسجل\");L.marker([p.lat,p.lng],{icon:L.divIcon({className:\"deeb-map-pin\",html:\"<span>\"+number+\"</span>\",iconSize:[32,32],iconAnchor:[16,16]})}).addTo(m).bindPopup(\"<b>\"+label+\"</b><br>\"+safe(p.date)+\"<br>\"+p.lat.toFixed(6)+\", \"+p.lng.toFixed(6));});m.fitBounds(L.latLngBounds(ll).pad(.2),{maxZoom:17});setTimeout(function(){m.invalidateSize();document.documentElement.setAttribute(\"data-deeb-map-ready\",\"1\");},1200);tiles.on(\"load\",function(){document.documentElement.setAttribute(\"data-deeb-map-tiles\",\"ready\");});}if(document.readyState===\"loading\")document.addEventListener(\"DOMContentLoaded\",draw);else draw();})();</script>".replace("MAP_JSON",mapJson):""
  const style='<style>*{box-sizing:border-box}html,body{margin:0;background:#fff;color:#10275b;font-family:Tahoma,Arial,sans-serif;font-size:14px;line-height:1.8;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bike-sheet-section{position:relative;box-sizing:border-box;width:100%;height:289mm;min-height:0;margin:0 auto;padding:3mm;overflow:hidden;background:#fff;border:1.5px solid #c99a32;break-inside:avoid;page-break-inside:avoid}.brand{direction:ltr!important;display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #c99a32;padding-bottom:9px;margin-bottom:14px}.brand-left{display:flex;flex-direction:column;align-items:flex-start}.brand-name{font-family:Georgia,serif;font-size:38px;font-weight:900;line-height:1.15;letter-spacing:.6px;color:#073b28;text-shadow:0 1px #c99a32}.official-tag{font-size:15px;font-weight:800;color:#10275b}.brand-tag{font-size:16px;font-weight:800;line-height:1.6;color:#073b28;text-align:right}.bike-report-heading{display:flex;flex-direction:column;align-items:center;gap:5px;margin:8px 0 12px;padding:10px 14px;border:1px solid #c99a32;background:#fbf4e6}.bike-report-heading h1{position:relative;width:100%;margin:0;padding:9px 16px;text-align:center;color:#fff;font-size:25px;font-weight:900;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c);border:3px solid #c99a32;border-radius:10px}.bike-section-title{color:#fff;background:#073b28;border-right:5px solid #c99a32;padding:7px 11px;margin:8px 0 6px;font-size:16px;font-weight:900}.bike-meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px}.bike-meta>div{display:flex;flex-direction:column;justify-content:center;min-height:55px;padding:7px 9px;background:#fbf4e6;border:1.5px solid #c99a32}.bike-meta span{font-size:12px;color:#073b28;font-weight:800}.bike-meta b{font-size:15px;color:#10275b;font-weight:900;overflow-wrap:anywhere}.deeb-report-map{flex:1 1 auto;height:auto;min-height:130mm;width:100%;margin:3px 0;border:1.5px solid #c99a32;border-radius:4px;z-index:1;background:#f6ead2}.deeb-route-status{font-size:10px;color:#073b28;font-weight:800;margin:3px 0}.deeb-map-details-page{break-before:auto;page-break-before:auto;break-inside:avoid;page-break-inside:avoid;min-height:0}.deeb-map-details{margin:0;padding:3px 5px;border:1px solid #c99a32;background:#fbf4e6;color:#10275b}.deeb-map-details h3{margin:0 0 4px;color:#073b28;font-size:13px}.deeb-map-details ol{margin:0;padding:0 20px 0 0;display:grid;direction:rtl;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:min-content;grid-auto-flow:row;align-content:start;list-style:none;gap:2px 7px}.deeb-map-details li{list-style:none;margin:0;padding:0 2px;border-bottom:1px solid #e0c98e;break-inside:avoid;page-break-inside:avoid;min-width:0}.deeb-map-details li b,.deeb-map-details li span,.deeb-map-details li small{display:block;font-size:12px;line-height:1.25;overflow-wrap:anywhere}.deeb-map-details li small{direction:ltr;text-align:right;color:#073b28}.deeb-report-map-empty{min-height:65mm;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;margin:8px 0;border:1.5px dashed #c99a32;background:#fbf4e6;color:#650b1c;font-weight:800}.deeb-map-pin{background:transparent;border:0}.deeb-map-pin span{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border:2px solid white;border-radius:50%;background:#8b1732;color:#fff;font-weight:bold;box-shadow:0 1px 5px #333}.map-note{font-size:11px;color:#073b28;font-weight:700;margin:5px 0}.route-link{font-size:11px;color:#073b28;font-weight:800}.report-foot{display:flex;justify-content:space-between;gap:8px;margin-top:8px;padding-top:6px;border-top:3px solid #c99a32;color:#10275b;font-size:11px;font-weight:800}@page{size:A4 portrait;margin:0}@media print{html,body{width:100%;margin:0;padding:0}.bike-sheet-section{height:289mm;min-height:0;max-height:289mm;padding:2mm;overflow:hidden;break-inside:avoid;page-break-inside:avoid}.brand{padding-bottom:5px;margin-bottom:6px}.bike-report-heading{margin:5px 0 6px;padding:5px 8px}.bike-report-heading h1{font-size:24px;padding:6px 10px}.bike-meta{gap:4px;margin-bottom:6px}.bike-meta>div{display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;min-height:30px;padding:4px 6px}.bike-meta span{font-size:11px;white-space:nowrap}.bike-meta b{min-width:0}.bike-meta b{font-size:13px}.deeb-report-map{height:130mm;margin:2px 0;break-inside:avoid;page-break-inside:avoid}.deeb-map-details-page{break-before:auto;page-break-before:auto;min-height:0}.deeb-map-details ol{direction:rtl;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:min-content;grid-auto-flow:row;align-content:start;list-style:none}.deeb-map-details li{list-style:none;break-inside:avoid;page-break-inside:avoid}.deeb-report-map-empty{min-height:65mm}.report-foot{margin-top:auto;padding-top:5px;font-size:10px}}@media screen and (max-width:600px){.bike-sheet-section{padding:12px}.bike-meta{grid-template-columns:repeat(2,minmax(0,1fr))}.deeb-report-map{height:380px}}</style>';
  const head='<div class="brand"><div class="brand-left"><div class="brand-name">DEEB</div><div class="official-tag">تقارير رسمي</div></div><div class="brand-tag">نظام متابعة التشغيل والدوريات</div></div><div class="bike-report-heading"><h1>'+esc(reportTitle)+'</h1></div>'+metaHtml;
  const footer='<div class="report-foot"><span>تم إنشاء التقرير بواسطة DEEB</span><span>اعتماد المسؤول: __________________</span></div>';
  const printBody='<section class="bike-sheet-section">'+head+mapMarkup+footer+'</section>';
  reportHtml='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DEEB | '+esc(reportTitle)+'</title>'+style+printMapScript+'</head><body>'+printBody+'</body></html>';
  reportHtml=elarabyReportTemplate(reportHtml);
  host.innerHTML='<style>'+style.slice(7,style.lastIndexOf("</style>"))+'</style><section class="bike-sheet-section">'+head+(located.length?'<div id="bikeMapReportLeafletMap" class="deeb-report-map"></div><p id="deebRouteStatus" class="deeb-route-status">جارٍ تجهيز تفاصيل الطريق...</p>'+mapMarkup.slice(mapMarkup.indexOf('<div class="deeb-map-details"')):'' )+routeLink+footer+'</section>';
  if(located.length)renderBikeLeafletMap("bikeMapReportLeafletMap",mapPoints);
 };
 ["bikeMapReportBike","bikeMapReportFrom","bikeMapReportTo","bikeMapReportRider"].forEach(id=>$("#"+id).onchange=build);
 $("#backToBikeMaps").onclick=()=>render("bikeMaps");
 $("#saveBikeMapArchive").onclick=async()=>{try{await archiveBikeMapReport();toast("تم حفظ خريطة الدراجة في الأرشيف.");}catch(e){toast("تعذر أرشفة خريطة الدراجة: "+e.message);}};
 const sendToPrint=async(button)=>{if(!reportHtml){toast("اختر الدراجة أولًا.");return;}if(button.disabled)return;button.disabled=true;const oldText=button.textContent;button.textContent="جارٍ تجهيز التقرير...";try{const native=window.DEEBNativePlugins?.FileExport;if(native?.printHtml){await archiveBikeMapReport();const result=await native.printHtml({html:reportHtml});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة على الجهاز.");}else{await archiveBikeMapReport();const w=window.open("","_blank");if(!w)throw new Error("تعذر فتح نافذة الطباعة؛ اسمح بالنوافذ المنبثقة.");w.document.open();w.document.write(reportHtml);w.document.close();w.focus();setTimeout(()=>w.print(),1200);}toast("في نافذة الطباعة يمكنك اختيار الطابعة أو حفظ كملف PDF.");}catch(e){toast("تعذر فتح الطباعة: "+(e?.message||e));}finally{button.disabled=false;button.textContent=oldText;}};
 $("#printBikeMapReport").onclick=()=>sendToPrint($("#printBikeMapReport"));
 $("#saveBikeMapReportPdf").onclick=async()=>{if(!reportHtml){toast("اختر الدراجة أولًا.");return;}const button=$("#saveBikeMapReportPdf"),native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsPdf){toast("حفظ PDF المباشر يحتاج تحديث نسخة التطبيق.");return;}button.disabled=true;const oldText=button.textContent;button.textContent="جارٍ حفظ PDF...";try{await archiveBikeMapReport();const result=await native.saveHtmlAsPdf({html:reportHtml,name:exportName("DEEB-bike-map-"+$("#bikeMapReportBike").value)});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ ملف PDF.");toast("تم حفظ ملف PDF في Downloads/DEEB.");}catch(e){toast("تعذر حفظ PDF: "+(e?.message||e));}finally{button.disabled=false;button.textContent=oldText;}};
 $("#saveBikeMapReportImage").onclick=async()=>{if(!reportHtml){toast("اختر الدراجة أولًا.");return;}const button=$("#saveBikeMapReportImage"),native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsImages){toast("حفظ الصور متاح من تطبيق DEEB على أندرويد.");return;}button.disabled=true;const oldText=button.textContent;button.textContent="جارٍ تجهيز الصورة...";try{await archiveBikeMapReport();const result=await native.saveHtmlAsImages({html:reportHtml,name:exportName("DEEB-bike-map-"+$("#bikeMapReportBike").value)});if(result?.saved!==true||!Number.isInteger(result.count)||result.count<1)throw new Error("لم يؤكد النظام حفظ الصور.");toast("تم حفظ "+result.count+" صورة للتقرير.");}catch(e){toast("تعذر حفظ الصور: "+(e?.message||e));}finally{button.disabled=false;button.textContent=oldText;}};
 build();
 })().catch(error=>{console.error("DEEB bike map report load failed",error);if(area)area.innerHTML=pageHead("تعذر تحميل تقرير خريطة الدراجة")+'<div class="card notice">'+esc(error?.message||error)+'</div>';});
}
const REPORT_PRESETS={reportBranches:["branch_patrols","تقارير متابعة الفروع"],reportManagers:["manager_rounds","تقارير مرور المديرين"],reportTasks:["tasks","تقارير المهام والتكليفات"],reportIncidents:["incidents","تقارير البلاغات والحوادث"],reportBikes:["bike_patrols","تقارير مرور الدراجات"],reportDaily:["written_reports","التقرير اليومي"],reportMemos:["memos","المذكرات"],reportGeneral:["general_reports","تقرير"]};
// Approving also saves to the archive; list that pair once, as the approved copy. Nothing is deleted.
function reportSignature(type,from,to,rows,bike){return [type||"all",from||"",to||"",bike,(rows||[]).map(x=>x.id+":"+x.updated_at).sort().join("|")].join("::");}
function withoutApprovedCopies(saved,approved){
 const keys=new Set();
 approved.forEach(item=>{const s=item.snapshot||{};if(!Array.isArray(s.data)||!s.data.length)return;const type=s.report_type||"all";const bike=s.selected_bike_report||(type==="bike_patrols"?null:"all");if(bike!==null)keys.add(reportSignature(type,s.from_date,s.to_date,s.data,type==="bike_patrols"?bike:"all"));});
 return saved.filter(item=>{const meta=item.meta||{},type=item.report_type||"all";if(!Array.isArray(meta.data))return true;return !keys.has(reportSignature(type,item.from_date,item.to_date,meta.data,type==="bike_patrols"?(meta.selected_bike_report||"all"):"all"));});
}
const ARCHIVE_DAY_TYPES=["branch_patrols","manager_rounds","tasks","incidents","written_reports","memos","general_reports","absences","handovers","emergencies"];
// On-screen preview only; printed and exported reports are never cut.
const PREVIEW_ROWS=300;
const SECTION_REPORT_TYPES=Object.values(REPORT_PRESETS).map(v=>v[0]);
async function reports(route){
 const archiveOnly=route==="archive";
 const preset=REPORT_PRESETS[route],reportsTitle=archiveOnly?"الأرشيف العام":preset?preset[1]:"التقرير الشامل ونهاية الشفت";
 area.innerHTML=pageHead(reportsTitle)+'<div class="card">جارٍ تحميل التقارير والسجلات...</div>';
 const [allData,approvedReports]=await Promise.all([DebooDB.allWithArchive(),DebooDB.approvedReports()]);
 // Reports must read the complete persisted record set, not the screen cache (which may contain only a working subset).
 const data=allData.filter(x=>x.entity_type!=="emergency_events");
 const nowDate=new Date(),today=localISODate(nowDate),monthStart=[nowDate.getFullYear(),String(nowDate.getMonth()+1).padStart(2,"0"),"01"].join("-");
 if(route&&currentPage!==route)return;
 area.innerHTML=pageHead(reportsTitle, '<button type="button" hidden id="showArchive">فتح الأرشيف العام</button><button class="secondary" id="saveReportArchive">حفظ التقرير في الأرشيف</button><button class="primary" id="printReport">طباعة</button><button class="secondary" id="pdfReport">تصدير PDF</button><button class="secondary" id="saveReportImage">حفظ التقرير صورة</button><button class="secondary" id="excelReport">تصدير Excel</button><button class="secondary" id="csvReport">تصدير CSV</button><button class="secondary" id="approveReport">اعتماد نسخة التقرير</button>')+
 '<div class="card"><h3>تقارير نهاية الشفت</h3><p class="muted">اختر أي قسم لإصدار تقرير منفرد، أو اختر التقرير الشامل. يمكنك تحديد يوم أو فترة زمنية.</p><div class="actions"><button class="primary" id="monthlyReport">تقرير شهري</button><span id="bikeQuickReports" class="actions" style="display:contents"></span><button class="secondary" data-report-type="branch_patrols">متابعة الفروع</button><button class="secondary" data-report-type="manager_rounds">مرور المديرين</button><button class="secondary" data-report-type="incidents">البلاغات</button><button class="secondary" data-report-type="tasks">المهام</button><button class="secondary" data-report-type="written_reports">التقرير اليومي</button><button class="secondary" data-report-type="memos">المذكرة</button><button class="secondary" data-report-type="general_reports">تقرير</button><button class="secondary" data-report-type="">التقرير الشامل</button></div><div class="form"><div class="field"><label>من تاريخ</label><input id="fromDate" type="date" value="'+monthStart+'"></div><div class="field"><label>إلى تاريخ</label><input id="toDate" type="date" value="'+today+'"></div><div class="field"><label>نوع التقرير</label><select id="reportType"><option value="">كل الأقسام</option>'+Object.entries(labels).filter(([k])=>k!=="bikes").map(([k,v])=>'<option value="'+esc(k)+'">'+esc(v)+'</option>').join("")+'</select></div><div class="field hidden" id="recordPickField"><label for="recordPick">المطلوب طباعته</label><select id="recordPick"><option value="">الكل</option></select></div><div class="field hidden" id="reportBranchFilter"><label for="reportBranch">الفرع</label><select id="reportBranch"><option value="">كل الفروع</option></select></div><div class="field hidden" id="bikeReportFilter"><label>تقرير الدراجة للطباعة</label><select id="bikeReportSelect"><option value="all">كل تقارير الدراجات</option></select></div></div><div id="reportSummary"></div></div><div id="archivePanel" class="card hidden"><div class="page-head"><h3>الأرشيف العام</h3><div class="actions"><div id="archiveReportFilterSlot"></div><button class="secondary" id="closeArchive">العودة للتقارير</button></div></div><div id="archiveContent">جارٍ تحميل الأرشيف...</div></div>';
 const dayOf=x=>{const p=x.payload||{};const specific=["bike_patrols","branch_patrols","manager_rounds"].includes(x.entity_type)?p.patrol_date:x.entity_type==="incidents"?p.incident_date:["written_reports","memos","general_reports"].includes(x.entity_type)?p.report_date:x.entity_type==="absences"?p.absence_date:x.entity_type==="handovers"?p.handover_date:x.entity_type==="emergencies"?p.emergency_date:null;return String(specific||p.work_date||x.created_at||"").slice(0,10);};
 let selectedArchiveIds=[],selectedArchivedRecordId="";
 const branchOf=x=>String(x?.payload?.branch||"").trim();
 const get=()=>{if(selectedArchivedRecordId)return data.filter(x=>x.id===selectedArchivedRecordId);if(selectedArchiveIds.length)return data.filter(x=>selectedArchiveIds.includes(x.id));const a=$("#fromDate").value,b=$("#toDate").value,t=$("#reportType").value;const br=$("#reportBranch").value;const found=data.filter(x=>(!br||branchOf(x)===br)&&(!t||x.entity_type===t)&&(!a||dayOf(x)>=a)&&(!b||dayOf(x)<=b));const pick=$("#recordPick")?.value,one=pick?found.filter(x=>x.id===pick):[];return one.length?one:found;};
 // Memos, daily reports and reports: offer one document at a time, newest first.
 const fillRecordPick=()=>{const field=$("#recordPickField"),select=$("#recordPick"),t=$("#reportType").value;if(!field||!select)return;const official=["written_reports","memos","general_reports"].includes(t);field.classList.toggle("hidden",!official);const a=$("#fromDate").value,b=$("#toDate").value,kept=select.value;const list=official?data.filter(x=>x.entity_type===t&&(!a||dayOf(x)>=a)&&(!b||dayOf(x)<=b)).sort((x,y)=>(dayOf(y)+String(y.payload?.memo_time||"")+String(y.created_at||"")).localeCompare(dayOf(x)+String(x.payload?.memo_time||"")+String(x.created_at||""))):[];select.innerHTML='<option value="">الكل ('+list.length+')</option>'+list.map(x=>'<option value="'+esc(x.id)+'">'+esc([dayOf(x),x.payload?.memo_time,String(x.payload?.report_text||"").replace(/\s+/g," ").trim().replace(/^[.\s]+/,"").slice(0,40)].filter(Boolean).join(" - "))+"</option>").join("");select.value=list.some(x=>x.id===kept)?kept:"";};
 const detailRows=x=>{const p=x.payload||{},defs=fields[x.entity_type]||[],known=defs.filter(f=>p[f[0]]!==undefined&&p[f[0]]!==null&&p[f[0]]!=="").map(f=>[f[1],String(p[f[0]])]),keys=new Set(defs.map(f=>f[0])),extra=Object.entries(p).filter(([k,v])=>!keys.has(k)&&v!==undefined&&v!==null&&v!=="").map(([k,v])=>[k,String(v)]);return known.concat(extra);};
 const reportKeyLabels={edit_reason:"سبب التعديل",created_at:"تاريخ الإنشاء",updated_at:"آخر تحديث",patrol_time:"وقت المرور",patrol_date:"تاريخ المرور",incident_time:"وقت البلاغ",incident_date:"تاريخ البلاغ",id:"رقم السجل"};
 const rowsFor=d=>d.map(x=>({section:labels[x.entity_type]||x.entity_type,date:dayOf(x),shift:(x.payload&&(x.payload.shift||x.payload.shift_name))||"—",time:(x.payload&&(x.payload.patrol_time||x.payload.incident_time))||"",details:detailRows(x).filter(v=>!["id","created_at","updated_at","is_archived","archived_at","work_date","shift_key","shift_name"].includes(v[0])&&!(x.entity_type==="bike_patrols"&&v[0]==="branch")).map(v=>(reportKeyLabels[v[0]]||v[0])+": "+v[1]).join(" | ")}));
 const bikeGroupsFor=d=>{
  const source=d.filter(x=>x.entity_type==="bike_patrols");
  const registry=data.filter(x=>x.entity_type==="bikes"&&!x.is_archived);
  const orderedRegistry=orderedBikes(registry);
  const groups=new Map();
  const addBike=(bike,bikeRecord=null)=>{
   const number=String(bike||"").trim();
   if(!number)return;
   const key=normalize(number);
   if(!groups.has(key))groups.set(key,{date:"",bike:number,bikeRecord,visits:[]});
   else if(bikeRecord&&!groups.get(key).bikeRecord)groups.get(key).bikeRecord=bikeRecord;
  };
  orderedRegistry.forEach(row=>addBike(row.payload?.number,row));
  const registrationOrder=new Map(orderedRegistry.map((row,index)=>[normalize(row.payload?.number),index+1]));
  source.forEach(x=>{
   const p=x.payload||{},bike=String(p.bike||"غير محدد").trim();
   addBike(bike);
   const group=groups.get(normalize(bike)),date=dayOf(x);
   if(date>group.date)group.date=date;
   group.visits.push(x);
  });
  const result=[...groups.values()].sort((a,b)=>{
   const ai=registrationOrder.get(normalize(a.bike))||Number.MAX_SAFE_INTEGER,bi=registrationOrder.get(normalize(b.bike))||Number.MAX_SAFE_INTEGER;
   return ai-bi||a.bike.localeCompare(b.bike,"ar",{numeric:true});
  }).flatMap((g,index)=>{
   // One report per rider: split a bike's visits by who made them.
   const byRider=new Map();
   g.visits.forEach(v=>{const rider=String(v.payload?.person||v.payload?.responsible||"").trim();if(!byRider.has(rider))byRider.set(rider,[]);byRider.get(rider).push(v);});
   return byRider.size>1?[...byRider.values()].map(visits=>({...g,visits,order:index})):[{...g,order:index}];
  }).map(g=>{
   const index=g.order;
   const bp=g.bikeRecord?.payload||{};
   const timeMinutes=value=>{const raw=String(value||"").trim().replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g,d=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));const match=raw.match(/^(\d{1,2}):(\d{2})(?::\d{2})?\s*(ص|م|AM|PM)?$/i);if(!match)return null;let hour=Number(match[1]),minute=Number(match[2]);const suffix=String(match[3]||"").toLowerCase();if(hour>23||minute>59)return null;if(suffix){if(hour<1||hour>12)return null;hour=hour%12+(suffix==="م"||suffix==="pm"?12:0);}return hour*60+minute;};
   const compareVisitTime=(a,b)=>{const av=timeMinutes(a.payload?.patrol_time),bv=timeMinutes(b.payload?.patrol_time);if(av!==null&&bv!==null&&av!==bv)return av-bv;if(av!==null&&bv===null)return -1;if(av===null&&bv!==null)return 1;return String(a.payload?.patrol_time||"").localeCompare(String(b.payload?.patrol_time||""))||String(a.created_at||"").localeCompare(String(b.created_at||""))||String(a.id||"").localeCompare(String(b.id||""));};
   g.visits.sort((a,b)=>dayOf(a).localeCompare(dayOf(b))||compareVisitTime(a,b));
   const sites=g.visits.map(v=>{
    const p=v.payload||{},site=String(p.site||p.branch||p.location||"غير محدد").trim();
    const lat=String(p.lat??"").trim(),lng=String(p.lng??"").trim(),locationUrl=String(p.location_url??"").trim();const coordinates=validCoordinatePair(lat,lng)?("خط العرض: "+lat+" | خط الطول: "+lng):(locationUrl||"—");
    const person=String(p.person||p.responsible||"").trim()||"غير مسجل";
    return {site,entries:[{date:dayOf(v),time:String(p.patrol_time||"—"),person,coordinates,notes:String(p.notes||"").trim()}],times:[String(p.patrol_time||"—")]};
   });
   const persons=[...new Set(g.visits.map(v=>String(v.payload?.person||v.payload?.responsible||"").trim()).filter(Boolean))];
   const reportPerson=persons.length?persons.join("، "):"غير مسجل";
   return {date:g.date,bike:g.bike,reportNumber:registrationOrder.get(normalize(g.bike))||index+1,person:reportPerson,code:bp.code||"—",type:bp.type||bp.description||"—",visits:g.visits,sites};
  });
  return result;
 };
 const branchGroupsFor=d=>{
  const groups=new Map();
  d.filter(x=>x.entity_type==="branch_patrols").forEach(x=>{
   const p=x.payload||{},date=dayOf(x),branch=String(p.branch||"غير محدد").trim(),key=date+"|"+branch;
   if(!groups.has(key))groups.set(key,{date,branch,visits:[]});
   groups.get(key).visits.push(x);
  });
  return [...groups.values()].map(g=>{
   g.visits.sort((a,b)=>comparePatrolTimes(a.payload?.patrol_time,b.payload?.patrol_time));
   const latest=[...g.visits].reverse().find(v=>String(v.payload?.supervisor||"").trim());
   return {...g,supervisor:String(latest?.payload?.supervisor||"—")};
  }).sort((a,b)=>(a.date+"|"+a.branch).localeCompare(b.date+"|"+b.branch,"ar")).flatMap(g=>Array.from({length:Math.max(1,Math.ceil(g.visits.length/5))},(_,i)=>({...g,continuation:i>0,visits:g.visits.slice(i*5,(i+1)*5)})));
 };
 let selectedBikeReport="all";
  const refreshReport=()=>{
  fillRecordPick();
  const d=get(),counts={};d.forEach(x=>counts[x.entity_type]=(counts[x.entity_type]||0)+1);
  if($("#reportType").value==="bike_patrols"){
   const groups=bikeGroupsFor(d),visitCount=d.length;
    const selector=$("#bikeReportSelect");selector.innerHTML='<option value="all">كل تقارير الدراجات</option>'+[...new Map(groups.map(g=>[g.bike,g])).values()].map(g=>'<option value="'+esc(g.bike)+'">تقرير مرور دراجة '+g.reportNumber+'</option>').join("");if(selectedBikeReport!=="all"&&!groups.some(g=>g.bike===selectedBikeReport))selectedBikeReport="all";selector.value=selectedBikeReport;const visibleGroups=groups.filter(g=>selectedBikeReport==="all"||g.bike===selectedBikeReport);$("#bikeReportFilter").classList.remove("hidden");
   const uniqueBikeCount=new Set(groups.map(g=>g.bike)).size;
   $("#reportSummary").innerHTML="<h3>تقارير مرور الدراجات — كل دراجة في تقرير مستقل</h3><p>الفترة: "+esc($("#fromDate").value)+" إلى "+esc($("#toDate").value)+" • إجمالي مرات المرور: "+visitCount+" • عدد الدراجات: "+uniqueBikeCount+"</p>"+visibleGroups.map(g=>{return "<section class='card bike-report-preview'><h3 class=\"report-preview-title\">"+"تقرير مرور دراجة "+g.reportNumber+"</h3><div class='stats'><div class='stat'><span>اسم القائم بالمرور</span><b>"+esc(g.person)+"</b></div><div class='stat'><span>رقم الدراجة</span><b>"+esc(g.bike)+"</b></div><div class='stat'><span>كود الدراجة</span><b>"+esc(g.code)+"</b></div><div class='stat'><span>نوع الدراجة</span><b>"+esc(g.type)+"</b></div></div><div class='table-wrap'><table><thead><tr><th>التاريخ</th><th>الفرع / المخزن / مركز الخدمة</th><th>مرور 1</th><th>مرور 2</th><th>مرور 3</th><th>مرور 4</th><th>مرور 5</th></tr></thead><tbody>"+g.sites.map(r=>"<tr><td>"+esc(r.entries?.[0]?.date||g.date||"—")+"</td><td>"+esc(r.site)+"</td>"+Array.from({length:5},(_,i)=>"<td>"+esc(r.times[i]||"—")+"</td>").join("")+"</tr>"+Array.from({length:Math.max(0,Math.ceil(r.times.length/5)-1)},(_,chunk)=>"<tr><td>"+esc(r.entries?.[0]?.date||g.date||"—")+"</td><td>"+esc(r.site)+" — استكمال</td>"+Array.from({length:5},(_,i)=>"<td>"+esc(r.times[(chunk+1)*5+i]||"—")+"</td>").join("")+"</tr>").join("")).join("")+"</tbody></table></div></section>";}).join("")||"<div class='empty'>لا توجد سجلات مرور دراجات في الفترة المحددة</div>";
   return;
  }
  $("#bikeReportFilter").classList.toggle("hidden",$("#reportType").value!=="bike_patrols");
   if($("#reportType").value==="branch_patrols"){
   const groups=branchGroupsFor(d),slots=5,displayDate=value=>{if(!value)return "—";const date=new Date(value+"T12:00:00");return Number.isNaN(date.getTime())?esc(value):esc(date.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"}));};
   $("#reportSummary").innerHTML="<h3 class=\"report-preview-title\">تقرير متابعة الفروع</h3><p>الفترة: "+esc($("#fromDate").value)+" إلى "+esc($("#toDate").value)+" • عدد الفروع/الأيام: "+groups.length+" • إجمالي المتابعات: "+d.length+"</p><div class='table-wrap'><table><thead><tr><th>الفرع</th><th>المشرف</th>"+Array.from({length:slots},(_,i)=>"<th>متابعة "+(i+1)+"</th>").join("")+"</tr></thead><tbody>"+groups.map(g=>"<tr><td>"+esc(g.branch+(g.continuation?" — استكمال":""))+"</td><td>"+esc(g.supervisor)+"</td>"+Array.from({length:slots},(_,i)=>"<td>"+esc(g.visits[i]?.payload?.patrol_time||"—")+"</td>").join("")+"</tr>").join("")+"</tbody></table></div><p class='muted'>المُعد: DEEB • التوقيع والاعتماد: __________________</p>";
   return;
  }
  const rows=rowsFor(d);
  $("#reportSummary").innerHTML="<h3>تقرير "+esc($("#reportType").selectedOptions[0].textContent)+"</h3><p>الفترة: "+esc($("#fromDate").value)+" إلى "+esc($("#toDate").value)+" • عدد السجلات: "+d.length+" • تاريخ الإصدار: "+new Date().toLocaleString("ar-EG")+"</p><div class='stats'>"+Object.entries(counts).map(([k,v])=>"<div class='stat'><b>"+v+"</b><span>"+esc(labels[k]||k)+"</span></div>").join("")+"</div>"+(rows.length>PREVIEW_ROWS?"<p class='notice'>المعاينة تعرض أول "+PREVIEW_ROWS+" سجل من "+rows.length+" حتى لا يتوقف التطبيق. الطباعة والتصدير يشملان كل السجلات.</p>":"")+"<div class='table-wrap'><table><thead><tr><th>القسم</th><th>التاريخ</th><th>الوقت</th><th>تفاصيل السجل</th></tr></thead><tbody>"+rows.slice(0,PREVIEW_ROWS).map(x=>"<tr><td>"+esc(x.section)+"</td><td>"+esc(x.date)+"</td><td>"+esc(x.time)+"</td><td>"+esc(x.details)+"</td></tr>").join("")+"</tbody></table></div><p class='muted'>المُعد: DEEB • التوقيع: __________________</p>";
 };
 ["fromDate","toDate","reportType","reportBranch","recordPick"].forEach(id=>$("#"+id).onchange=()=>{selectedBikeReport="all";selectedArchiveIds=[];selectedArchivedRecordId="";refreshReport();refreshBikeQuickReports();});
 const refreshBikeQuickReports=()=>{const groups=bikeGroupsFor(data),host=$("#bikeQuickReports");host.innerHTML=[...new Map(groups.map(g=>[g.bike,g])).values()].map(g=>'<button type="button" class="secondary" data-bike-number="'+esc(g.bike)+'">تقرير مرور دراجة '+g.reportNumber+'</button>').join("");host.onclick=e=>{const btn=e.target.closest("[data-bike-number]");if(!btn)return;selectedBikeReport=btn.dataset.bikeNumber;$("#reportType").value="bike_patrols";refreshReport();$("#bikeReportSelect").value=selectedBikeReport;};};
  $("#bikeReportSelect").onchange=()=>{selectedBikeReport=$("#bikeReportSelect").value;refreshReport();};
 document.querySelectorAll("[data-report-type]").forEach(btn=>btn.onclick=()=>{selectedBikeReport="all";selectedArchiveIds=[];selectedArchivedRecordId="";$("#reportType").value=btn.dataset.reportType;refreshReport();refreshBikeQuickReports();});
 if(preset){
  // A section screen offers its own report only; other sections are reached from the reports center.
  $("#reportType").value=preset[0];$("#reportType").closest(".field").style.display="none";
  area.querySelectorAll("[data-report-type]").forEach(b=>b.remove());
  if(preset[0]!=="bike_patrols")$("#bikeQuickReports").style.display="none";
  const card=$("#monthlyReport").closest(".card");card.querySelector("h3").textContent="فترة التقرير";card.querySelector("p.muted").textContent="حدد يومًا أو فترة زمنية، أو اختر التقرير الشهري.";
 }
 if(!preset&&route!=="archive"){
  // The comprehensive screen keeps only reports that have no screen of their own.
  $$("#reportType option").forEach(o=>{if(SECTION_REPORT_TYPES.includes(o.value))o.remove();});
  area.querySelectorAll("[data-report-type]").forEach(b=>{if(SECTION_REPORT_TYPES.includes(b.dataset.reportType))b.remove();});
  $("#bikeQuickReports").style.display="none";
  $("#monthlyReport").closest(".card").querySelector("p.muted").textContent="التقرير الشامل يجمع كل الأقسام. تقرير كل قسم من شاشته داخل مركز التقارير. يمكنك تحديد يوم أو فترة زمنية.";
 }
 if(!archiveOnly&&(!preset||["branch_patrols","manager_rounds","incidents"].includes(preset[0]))){
  const names=[...new Set(data.filter(x=>!preset||x.entity_type===preset[0]).map(branchOf).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar"));
  if(names.length){$("#reportBranch").insertAdjacentHTML("beforeend",names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join(""));$("#reportBranchFilter").classList.remove("hidden");}
 }
 $("#monthlyReport").onclick=()=>{selectedBikeReport="all";$("#fromDate").value=monthStart;$("#toDate").value=today;$("#reportType").value=preset?preset[0]:"";refreshReport();refreshBikeQuickReports();};
 {
  const more=document.createElement("details");more.id="reportMore";more.innerHTML='<summary class="secondary">المزيد ▾</summary><div class="actions"></div>';
  ["saveReportArchive","saveReportImage","excelReport","csvReport","approveReport"].forEach(id=>{const b=$("#"+id);if(b)more.lastElementChild.appendChild(b);});
  $("#pdfReport").after(more);
 }
 // The archive screen only borrows the report builders; it needs no on-screen report.
 if(!archiveOnly){refreshReport();refreshBikeQuickReports();}
 const rowsForExport=d=>{
  if($("#reportType").value==="branch_patrols"){
   const groups=branchGroupsFor(d),slots=5;
   return [["الموقع","المشرف",...Array.from({length:slots},(_,i)=>"متابعة "+(i+1))],...groups.map(g=>[g.branch+(g.continuation?" — استكمال":""),g.supervisor,...Array.from({length:slots},(_,i)=>g.visits[i]?.payload?.patrol_time||"")])];
  }
  if($("#reportType").value==="bike_patrols"){
   const out=[["التاريخ","اسم القائم بالمرور","رقم الدراجة","كود الدراجة","نوع الدراجة","الفرع / المخزن / مركز الخدمة","مرور","الإحداثيات / رابط الموقع"]];
   bikeGroupsFor(d).filter(g=>selectedBikeReport==="all"||g.bike===selectedBikeReport).forEach(g=>g.visits.forEach(v=>{
    const p=v.payload||{};
    const site=String(p.site||p.branch||p.location||"غير محدد");
    const coordinates=validCoordinatePair(p.lat,p.lng)?("خط العرض: "+String(p.lat).trim()+" | خط الطول: "+String(p.lng).trim()):String(p.location_url||"").trim();
    out.push([dayOf(v),String(p.person||p.responsible||"—"),g.bike,g.code,g.type,site,String(p.patrol_time||""),coordinates]);
   }));
   return out;
  }
  return [["القسم","التاريخ","الوقت","تفاصيل السجل"],...rowsFor(d).map(x=>[x.section,x.date,x.time,x.details])];
 };
 const saveFile=async(name,mime,content)=>{try{const result=await DebooDB.downloadBlob(new Blob([content],{type:mime}),name);toast(result.saved?"تم حفظ الملف في "+(result.path||"التنزيلات/DEEB"):"بدأ تنزيل الملف؛ تأكد من ظهوره في التنزيلات.");}catch(e){toast("تعذر حفظ الملف: "+(e.message||e));}};
 const saveBinaryFile=async(name,mime,bytes)=>{try{const result=await DebooDB.downloadBlob(new Blob([bytes],{type:mime}),name);toast(result.saved?"تم حفظ ملف Excel في "+(result.path||"التنزيلات/DEEB"):"بدأ تنزيل ملف Excel؛ تأكد من ظهوره في التنزيلات.");}catch(e){toast("تعذر حفظ ملف Excel: "+(e.message||e));}};
 const createXlsx=rows=>{
  const enc=new TextEncoder(),xmlEscape=v=>String(v??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
  const colName=n=>{let out="";while(n){const r=(n-1)%26;out=String.fromCharCode(65+r)+out;n=Math.floor((n-1)/26);}return out;};
  const colWidths=[16,24,16,16,18,34,18,42,30];
  const rowHeight=(row,ri)=>{if(ri===0)return 30;const lineCounts=row.map((value,ci)=>String(value??"").split(/\r?\n/).reduce((count,line)=>count+Math.max(1,Math.ceil([...line].length/(colWidths[ci]||22))),0));return Math.min(409.5,Math.max(24,...lineCounts.map(lines=>lines*16+8)));};
  const sheetRows=rows.map((row,ri)=>'<row r="'+(ri+1)+'" ht="'+rowHeight(row,ri)+'" customHeight="1">'+row.map((value,ci)=>'<c r="'+colName(ci+1)+(ri+1)+'" s="'+(ri===0?1:2)+'" t="inlineStr"><is><t xml:space="preserve">'+xmlEscape(value)+'</t></is></c>').join("")+'</row>').join("");
  const columnWidths=Array.from({length:Math.max(1,...rows.map(r=>r.length))},(_,i)=>'<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+(colWidths[i]||22)+'" customWidth="1"/>').join("");
  const sheet='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="22"/><cols>'+columnWidths+'</cols><sheetData>'+sheetRows+'</sheetData><autoFilter ref="A1:'+colName(Math.max(1,...rows.map(r=>r.length)))+Math.max(1,rows.length)+'"/><pageMargins left="0.25" right="0.25" top="0.5" bottom="0.5" header="0.2" footer="0.2"/></worksheet>';
  const files={
   "[Content_Types].xml":'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
   "_rels/.rels":'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
   "xl/workbook.xml":'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets><sheet name="DEEB" sheetId="1" r:id="rId1"/></sheets></workbook>',
   "xl/_rels/workbook.xml.rels":'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
   "xl/styles.xml":'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Arial"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Arial"/></font><font><sz val="11"/><color rgb="FF202938"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF243B53"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFD5DCE5"/></left><right style="thin"><color rgb="FFD5DCE5"/></right><top style="thin"><color rgb="FFD5DCE5"/></top><bottom style="thin"><color rgb="FFD5DCE5"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1" horizontal="right"/></xf><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1" horizontal="center"/></xf><xf numFmtId="0" fontId="2" fillId="0" borderId="1" xfId="0" applyAlignment="1"><alignment vertical="center" wrapText="1" horizontal="right"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
   "xl/worksheets/sheet1.xml":sheet
  };
  const crc32=data=>{let c=0xffffffff;for(let i=0;i<data.length;i++){c^=data[i];for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;};
  const u16=n=>[n&255,(n>>>8)&255],u32=n=>[n&255,(n>>>8)&255,(n>>>16)&255,(n>>>24)&255],join=parts=>{const size=parts.reduce((n,p)=>n+p.length,0),out=new Uint8Array(size);let at=0;for(const p of parts){out.set(p,at);at+=p.length;}return out;};
  const local=[],central=[];let offset=0;
  Object.entries(files).forEach(([name,content])=>{const filename=enc.encode(name),data=enc.encode(content),crc=crc32(data);
   const header=new Uint8Array([0x50,0x4b,0x03,0x04,...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(data.length),...u32(data.length),...u16(filename.length),...u16(0)]);
   local.push(header,filename,data);
   const centralHeader=new Uint8Array([0x50,0x4b,0x01,0x02,...u16(20),...u16(20),...u16(0x0800),...u16(0),...u16(0),...u16(0),...u32(crc),...u32(data.length),...u32(data.length),...u16(filename.length),...u16(0),...u16(0),...u16(0),...u32(0),...u32(offset)]);
   central.push(centralHeader,filename);offset+=header.length+filename.length+data.length;
  });
  const centralBytes=join(central),localBytes=join(local),end=new Uint8Array([0x50,0x4b,0x05,0x06,...u16(0),...u16(0),...u16(Object.keys(files).length),...u16(Object.keys(files).length),...u32(centralBytes.length),...u32(localBytes.length),...u16(0)]);
  return join([localBytes,centralBytes,end]);
 };
 // Report location display: valid coordinates take priority over the shared map URL.
 // Apply consistently to image export, print/PDF, and approved snapshots.
 const reportCoordinatesOnly=(html,d)=>{
  if($("#reportType").value!=="bike_patrols")return html;
  const groups=bikeGroupsFor(d).filter(g=>selectedBikeReport==="all"||g.bike===selectedBikeReport);
  const visits=groups.flatMap(g=>g.visits);
  let index=0;
  return html.replace(/(<td class="bike-coordinates">)[\s\S]*?(<\/td>)/g,(match,open,close)=>{
   const visit=visits[index++];
   if(!visit)return match;
   const p=visit.payload||{};
   const location=validCoordinatePair(p.lat,p.lng)
    ? "خط العرض: "+String(p.lat).trim()+" | خط الطول: "+String(p.lng).trim()
    : String(p.location_url||"").trim();
   return open+esc(location||"—").replace(/\n/g,"<br>")+close;
  });
 };
/* Memo, daily report and report: one official A4 document. Pages are laid out here, at real size,
   so long text continues on a new page with the same margins in print, PDF and image output. */
const OFFICIAL_CSS='@page{size:A4 portrait!important;margin:0!important}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,html body{margin:0!important;padding:0!important;width:794px!important;background:#fff!important}'
 +'html body .doc-page{position:relative;width:794px;height:1123px;overflow:hidden;background:#fff;direction:rtl;font-family:"Noto Naskh Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif;color:#000}'
 +'@media only print{html body .doc-page{height:1040px;break-after:page;page-break-after:always}html body .doc-page:last-child{break-after:auto;page-break-after:auto}}'
 +'html body .doc-flow{position:absolute;top:40px;left:72px;right:72px}'
 +'html body .doc-page .elaraby-official-header{margin:0!important;padding:0!important}html body .doc-page .elaraby-wordmark{flex:0 0 50mm!important;width:50mm!important;height:13mm!important}html body .doc-page .elaraby-wordmark img{width:100%!important;height:100%!important;object-fit:contain!important;object-position:left center!important}'
 +'html body .doc-page p{margin:0}'
 +'html body .doc-top{position:relative;height:118px;margin-top:-34px;direction:ltr}html body .doc-when{position:absolute;left:0;top:0;direction:rtl;text-align:right;color:#0b3d91;font-size:13pt;font-weight:700;line-height:1.55}html body .doc-title{position:absolute;left:0;right:0;top:80px;text-align:center;font-size:20pt;font-weight:700;line-height:1.5}'
 +'html body .doc-body{padding-top:14px;text-align:right}html body .doc-body p{font-size:14pt;font-weight:400;line-height:1.75;white-space:pre-wrap;overflow-wrap:anywhere;margin:0 0 6px}html body .doc-body p.doc-gap{height:14px;margin:0}'
 +'html body .doc-foot{position:absolute;left:72px;right:72px;display:flex;flex-direction:row;justify-content:space-between;align-items:flex-start;color:#0b3d91;font-weight:700;line-height:1.7}html body .doc-staff{font-size:13pt}html body .doc-approve{font-size:14pt;text-align:center;margin-right:auto}';
function officialDocument(records,type){
 const title=type==="memos"?"مذكــــــرة":type==="general_reports"?"تقرير":"تقرير يومي",dots="............";
 const dateText=(value,options)=>{const date=new Date(String(value||"")+"T12:00:00");return Number.isNaN(date.getTime())?"":date.toLocaleDateString("ar-EG",options);};
 const numeric={day:"2-digit",month:"2-digit",year:"numeric"};
 const line=(label,sep,value)=>"<p>"+label+" "+sep+" "+(value?esc(value):dots)+"</p>";
 const BOTTOM=1028; // lowest point for content, inside what a phone's system print keeps on one sheet
 const shell=elarabyReportTemplate('<!doctype html><html lang="ar" dir="rtl" data-official-doc="1"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ELARABY</title></head><body><div class="brand"><div class="brand-left"><div class="brand-name">DEEB</div><div class="official-tag">تقارير رسمي</div></div><div class="brand-tag">نظام متابعة التشغيل والدوريات</div></div></body></html>')
  .replace("</head>",()=>"<style>"+OFFICIAL_CSS+"</style></head>");
 const frame=document.createElement("iframe");
 frame.style.cssText="position:fixed;left:-10000px;top:0;width:794px;height:1122px;border:0;visibility:hidden";
 document.body.appendChild(frame);
 try{
  const doc=frame.contentDocument;doc.open();doc.write(shell);doc.close();
  const header=doc.querySelector(".elaraby-official-header")?.outerHTML||"";
  const pages=[];
  const ordered=[...records].sort((a,b)=>String(a.payload?.report_date||a.created_at||"").localeCompare(String(b.payload?.report_date||b.created_at||""))||String(a.created_at||"").localeCompare(String(b.created_at||"")));
  for(const record of ordered){
   const p=record.payload||{},iso=p.report_date||String(record.created_at||"").slice(0,10);
   const when='<div class="doc-when">'+line("اليــوم","/",dateText(iso,{weekday:"long"}))+line("التاريخ","/",dateText(iso,numeric))+line("الوردية","/",p.shift)+line("الساعة","/",p.memo_time)+"</div>";
   const staff=type==="memos"?'<div class="doc-staff">'+line("تحرير في",":",dateText(p.written_on||iso,numeric))+line("مسؤول الأمن",":",p.officer_name)+line("مشرف الأمن",":",p.supervisor_name)+line("مدير قسم الأمن",":",p.section_manager_name)+"</div>":"";
   const approve='<div class="doc-approve"><p>يعتمد ،،،</p><p>مدير نشاط الأمن بمجموعة العربي</p><p class="doc-approver">'+esc(approverName())+"</p></div>";
   const firstTop=header+'<div class="doc-top">'+when+'<div class="doc-title">'+title+"</div></div>";
   let page,body;
   const openPage=()=>{page=doc.createElement("section");page.className="doc-page";page.innerHTML='<div class="doc-flow">'+(body?"":firstTop)+'<div class="doc-body"></div></div>';doc.body.appendChild(page);body=page.querySelector(".doc-body");};
   const fits=limit=>body.getBoundingClientRect().bottom-page.getBoundingClientRect().top<=limit;
   // Places as much of the queue as fits above `limit`; returns what is left.
   const fill=(queue,limit)=>{
    const rest=queue.slice();
    while(rest.length){
     const paragraph=doc.createElement("p"),text=rest[0];
     if(!text){paragraph.className="doc-gap";body.appendChild(paragraph);if(!fits(limit)){paragraph.remove();break;}rest.shift();continue;}
     paragraph.textContent=text;body.appendChild(paragraph);
     if(fits(limit)){rest.shift();continue;}
     const words=text.split(/(\s+)/);let low=0,high=words.length;
     while(low<high){const middle=Math.ceil((low+high)/2);paragraph.textContent=words.slice(0,middle).join("");if(fits(limit))low=middle;else high=middle-1;}
     const kept=words.slice(0,low).join("").trim();
     if(!kept)paragraph.remove();else{paragraph.textContent=kept;paragraph.dataset.split="1";rest[0]=words.slice(low).join("").trim();}
     break;
    }
    return rest;
   };
   const footHTML='<div class="doc-foot">'+staff+approve+"</div>";
   const probe=doc.createElement("section");probe.className="doc-page";probe.innerHTML=footHTML;doc.body.appendChild(probe);
   const footHeight=probe.firstChild.getBoundingClientRect().height;probe.remove();
   const footTop=Math.floor(BOTTOM-footHeight);
   let queue=String(p.report_text||"").replace(/\r/g,"").trim().split("\n").map(t=>t.trim()),placed=false;
   body=null;
   while(!placed){
    openPage();
    let rest=fill(queue,BOTTOM);
    if(!rest.length){
     if(!fits(footTop-16)){body.innerHTML="";rest=fill(queue,footTop-16);} // carry some text over with the signatures
     if(!rest.length){page.insertAdjacentHTML("beforeend",footHTML);page.lastElementChild.style.top=footTop+"px";placed=true;}
    }
    if(!placed&&rest.join("").length>=queue.join("").length&&body.childElementCount===0&&queue.join(""))throw new Error("تعذر توزيع نص التقرير على الصفحات.");
    queue=rest;
    pages.push(page);page.remove();
   }
  }
  doc.body.innerHTML="";pages.forEach(node=>doc.body.appendChild(node));
  return "<!doctype html>"+doc.documentElement.outerHTML;
 }finally{frame.remove();}
}
 const printHtml=d=>{
    if(["written_reports","memos","general_reports"].includes($("#reportType").value))return officialDocument(d,$("#reportType").value);
  if($("#reportType").value==="branch_patrols"){
   const groups=branchGroupsFor(d),slots=5,title="تقرير متابعة الفروع",formatDate=value=>value?new Date(value+"T12:00:00").toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"}):"—",formatDayDate=value=>{if(!value)return "—";const date=new Date(value+"T12:00:00");return Number.isNaN(date.getTime())?esc(value):esc(date.toLocaleDateString("ar-EG",{weekday:"long",day:"numeric",month:"long",year:"numeric"}));},fromDate=$("#fromDate").value,toDate=$("#toDate").value,period=fromDate===toDate?"التاريخ: "+formatDate(fromDate):"الفترة: "+formatDate(fromDate)+" — "+formatDate(toDate);
   const pageSize=10,reportPages=Array.from({length:Math.max(1,Math.ceil(groups.length/pageSize))},(_,i)=>groups.slice(i*pageSize,(i+1)*pageSize)),branchSheets=reportPages.map((page,pageIndex)=>{
    const continuation=pageIndex>0,pageTitle=continuation?"باقي "+title:title;
    const rows=page.map(g=>'<tr><td>'+esc(g.branch+(g.continuation?" — استكمال":""))+'</td><td>'+esc(g.supervisor)+'</td>'+Array.from({length:slots},(_,i)=>'<td>'+esc(g.visits[i]?.payload?.patrol_time||"")+'</td>').join("")+'</tr>').join("")+Array.from({length:Math.max(0,pageSize-page.length)},()=>'<tr class="branch-empty-row">'+Array.from({length:2+slots},()=>'<td></td>').join("")+'</tr>').join("");
    const pageFooter="";
    const approval=pageIndex===reportPages.length-1?'<span>اعتماد المسؤول: __________________</span>':"";
    return '<main class="sheet branch-sheet-section"><div class="brand"><div class="brand-left"><div class="brand-name">DEEB</div><div class="official-tag">تقارير رسمي</div></div><div class="brand-tag">نظام متابعة التشغيل والدوريات</div></div><div class="bike-report-heading"><span class="bike-report-kicker">تقرير رسمي • متابعة ميدانية</span><h1 class="report-print-title">'+pageTitle+'</h1></div><p class="period">'+esc(period)+' • إجمالي المتابعات: '+groups.length+'</p><div class="branch-table-wrap"><table class="branch-table"><thead><tr><th>الموقع</th><th>المشرف</th>'+Array.from({length:slots},(_,i)=>'<th>متابعة '+(i+1)+'</th>').join("")+'</tr></thead><tbody>'+rows+'</tbody></table></div><div class="foot"><span>تم إنشاء التقرير بواسطة DEEB</span>'+pageFooter+approval+'</div></main>';
   }).join("");

   return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DEEB | '+title+'</title><style>*{box-sizing:border-box}body{margin:0;background:#fff;color:#000;font:16px/1.85 Tahoma,Arial,sans-serif}.sheet{width:100%;max-width:none;min-height:0;height:auto;margin:0;padding:0;background:#fff;border:0;box-sizing:border-box}.branch-sheet-section{break-after:page;page-break-after:always}.branch-sheet-section:last-of-type{break-after:auto;page-break-after:auto}.branch-sheet-section .branch-table tr{break-inside:avoid;page-break-inside:avoid}.brand{direction:ltr!important;display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #bfc3c8;padding-bottom:15px;margin-bottom:21px}.brand-name{font-size:38px;font-weight:900;line-height:1.2;color:#000;letter-spacing:.4px}.brand-tag{font-size:16px;font-weight:600;line-height:1.7;color:#073b28}h1{text-align:center;color:#000;font-size:26px;margin:13px 0}.period{text-align:center;color:#000;font-size:22px;font-weight:800;line-height:2.1;margin:0 0 23px;padding:19px 28px;min-height:76px;width:100%;background:#fbf4e6;border:1px solid #bfc3c8;border-radius:0;letter-spacing:.1px}.branch-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:17px}.branch-table th{background:#073b28;color:#fff;font-size:16px;font-weight:800;padding:19px 6px;min-height:76px;line-height:2.1;border:1.5px solid #b88a2b;white-space:nowrap}.branch-table td{padding:19px 6px;min-height:76px;line-height:2.1;border:1.5px solid #b88a2b;text-align:center;font-size:16px;font-weight:600;color:#000;min-width:0;overflow-wrap:anywhere}.branch-table th:first-child,.branch-table td:first-child{width:18%;min-width:0}.branch-table th:nth-child(2),.branch-table td:nth-child(2){width:16%;min-width:0}.branch-table th:nth-child(n+3),.branch-table td:nth-child(n+3){width:13.2%;min-width:0}.branch-table td:first-child{font-weight:800;font-size:17px;text-align:right}.branch-table tbody tr:nth-child(even){background:#f6ead2}.foot{display:flex;justify-content:space-between;margin-top:24px;padding-top:12px;border-top:1px solid #bfc3c8;color:#222}@page{size:A4 portrait;margin:1mm 1mm 1mm 0}@media print{html{display:block!important;width:100%!important;min-width:0!important;max-width:none!important;height:auto!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important}body{display:block!important;width:209mm!important;min-width:209mm!important;max-width:209mm!important;height:auto!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important;font-size:14px!important;line-height:1.45!important;direction:rtl!important}.bike-sheet-section{display:block!important;box-sizing:border-box!important;width:208mm!important;min-width:208mm!important;max-width:208mm!important;min-height:0!important;height:auto!important;margin:0!important;padding:4mm!important;border:1.5px solid #c99a32!important;border-radius:0!important;overflow:visible!important;break-inside:avoid!important;page-break-inside:avoid!important;break-after:page!important;page-break-after:always!important}.bike-sheet-section:last-child{break-after:auto!important;page-break-after:auto!important}.brand{padding-bottom:5px!important;margin-bottom:6px!important}.brand-name{font-size:38px!important;line-height:1.2!important}.official-tag{font-size:16px!important;line-height:1.5!important}.brand-tag{font-size:18px!important;line-height:1.7!important}.bike-report-heading{gap:2px!important;margin:5px 0 6px!important;padding:5px 8px!important}.bike-report-kicker{font-size:12px!important}.bike-report-heading h1{font-size:26px!important;padding:5px 10px!important;line-height:1.35!important}.bike-report-date{margin:0 0 6px!important;padding:4px 8px!important;line-height:1.35!important}.bike-section-title{font-size:16px!important;line-height:1.4!important;padding:5px 8px!important;margin:6px 0 4px!important}.bike-meta{gap:4px!important;margin-bottom:6px!important}.bike-meta>div{padding:4px 6px!important;line-height:1.25!important}.bike-meta span{font-size:12px!important;line-height:1.25!important}.bike-meta b{font-size:14px!important;line-height:1.25!important;margin-top:1px!important}.bike-table{width:100%!important;table-layout:fixed!important;border-collapse:collapse!important;font-size:13px!important}.bike-table th{font-size:14px!important;line-height:1.35!important;padding:5px 3px!important}.bike-table td{font-size:12px!important;line-height:1.25!important;padding:3px 2px!important}.bike-table td.bike-coordinates,.bike-table td.bike-notes{font-size:12px!important;line-height:1.25!important;padding:3px 2px!important;overflow-wrap:anywhere}.bike-table td.bike-patrol-times{font-size:11px!important;line-height:1.35!important}.report-foot,.report-page-note{margin-top:6px!important;padding-top:5px!important;font-size:10px!important;line-height:1.3!important} .bike-table thead{display:table-header-group!important}.bike-table tr{break-inside:avoid!important;page-break-inside:avoid!important}}.sheet{width:100%;max-width:none;min-height:210mm;margin:0;padding:0;border:0}.brand{padding-bottom:8px;margin-bottom:10px}.brand-name{font-size:30px}.brand-tag{font-size:13px}h1{font-size:21px;margin:7px 0}.period{font-size:17px;line-height:1.8;min-height:64px;margin:0 0 15px;padding:11px 16px;width:100%}.branch-table-wrap{break-inside:avoid;page-break-inside:avoid}.branch-table{font-size:13px}.branch-table th{font-size:12px;padding:8px 2px;min-height:0;line-height:1.5}.branch-table td{font-size:12px;padding:8px 2px;min-height:0;line-height:1.5}.branch-table td:first-child{font-size:12px}.branch-table td.branch-date{font-size:10px;line-height:1.4}.foot{margin-top:12px;padding-top:7px;font-size:11px}.branch-table{break-inside:avoid;page-break-inside:avoid}.branch-table thead{display:table-header-group}.branch-table-wrap,.branch-table,.branch-table tbody,main.sheet{break-inside:auto!important;page-break-inside:auto!important;overflow:visible!important}.branch-table tr{break-inside:avoid!important;page-break-inside:avoid!important}.foot{break-inside:avoid!important;page-break-inside:avoid!important}main.sheet{break-after:auto;page-break-after:auto}.branch-sheet-section{break-after:page!important;page-break-after:always!important}.branch-sheet-section:last-of-type{break-after:auto!important;page-break-after:auto!important}@media print{.branch-sheet-section{display:flex!important;flex-direction:column!important;box-sizing:border-box!important;width:209mm!important;height:285mm!important;min-height:285mm!important;max-height:none!important;margin:0!important;padding:2mm 1mm 2mm 0!important;border:1.5px solid #c99a32!important;overflow:visible!important;break-inside:avoid!important;page-break-inside:avoid!important}.branch-sheet-section .brand{flex:0 0 auto!important;padding-bottom:5px!important;margin-bottom:6px!important}.branch-sheet-section .bike-report-heading{flex:0 0 auto!important;margin:5px 0 6px!important;padding:5px 8px!important}.branch-sheet-section .period{display:flex!important;flex:0 0 22mm!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:100%!important;height:22mm!important;min-height:22mm!important;margin:0 0 6px!important;padding:4mm 6mm!important;background:#fff4d8!important;border:2px solid #b88a2b!important;color:#10275b!important;text-align:center!important;font-family:Tahoma,Arial,sans-serif!important;font-size:22px!important;font-weight:900!important;line-height:1.5!important;letter-spacing:0!important;white-space:normal!important;overflow:visible!important}.branch-table-wrap{display:flex!important;flex:1 1 auto!important;min-height:0!important;width:100%!important;overflow:visible!important}.branch-table{width:100%!important;height:auto!important;table-layout:fixed!important;border-collapse:collapse!important}.branch-table thead{display:table-header-group!important;height:auto!important}.branch-table tbody{height:auto!important}.branch-table tbody tr{height:19mm!important;min-height:19mm!important;break-inside:avoid!important;page-break-inside:avoid!important}.branch-table tbody td{height:auto!important;min-height:19mm!important;vertical-align:middle!important;padding:5px 3px!important;line-height:1.4!important;overflow-wrap:anywhere!important;overflow:visible!important}.branch-table th{padding:6px 3px!important;font-size:14px!important;line-height:1.35!important}.branch-table td,.branch-table td:first-child{font-size:14px!important;line-height:1.4!important}.branch-empty-row td{color:transparent!important}.branch-sheet-section .foot{flex:0 0 auto!important;margin-top:5px!important;padding-top:5px!important;font-size:10px!important}}}.branch-table th{font-size:14px!important;font-weight:900!important;border:2px solid #b88a2b!important;background:#073b28!important;color:#fff!important;padding:14px 5px!important}.branch-table td{font-size:14px!important;font-weight:700!important;border:1.7px solid #b88a2b!important;padding:16px 5px!important;line-height:1.9!important;color:#10275b!important}.branch-table tbody tr:nth-child(even){background:#f6ead2!important}.brand{direction:ltr!important;border-bottom:3px solid #c99a32!important}.brand-name{color:#073b28!important}.period{border:1.7px solid #c99a32!important;background:#fbf4e6!important;color:#10275b!important;font-weight:900!important}.foot{border-top:3px solid #c99a32!important;color:#10275b!important;font-weight:800!important}h1{text-align:center!important;color:#fff!important;background:linear-gradient(90deg,#650b1c,#8b1429,#650b1c)!important;border:3px solid #c99a32!important;border-radius:28px!important;padding:8px 16px!important}.brand{direction:ltr!important;border-bottom:3px solid #c99a32!important}.brand-name{color:#073b28!important;text-shadow:0 1px #c99a32!important}.brand-tag{color:#073b28!important;font-weight:800!important}h1{color:#fff!important;background:linear-gradient(90deg,#650b1c,#8b1429,#650b1c)!important;border:3px solid #c99a32!important;border-radius:28px!important;padding:8px 16px!important;text-align:center!important}.overview-item,.metric{background:#fbf4e6!important;border:1.5px solid #c99a32!important;color:#10275b!important}.overview-item span,.metric span{color:#073b28!important}.overview-item b,.metric b{color:#10275b!important}.section-title,.bike-section-title{color:#fff!important;background:#073b28!important;border-right:5px solid #c99a32!important;border-bottom:0!important;padding:7px 11px!important}.report-table th,.branch-table th,.bike-table th{background:#073b28!important;color:#fff!important;border:1.5px solid #c99a32!important}.report-table td,.branch-table td,.bike-table td{border:1.5px solid #c99a32!important;color:#10275b!important}.report-table tbody tr:nth-child(even),.branch-table tbody tr:nth-child(even),.bike-table tbody tr:nth-child(even){background:#f6ead2!important}.bike-meta>div{border:1.5px solid #c99a32!important;background:#fbf4e6!important}.report-foot,.footer,.foot{border-top:3px solid #c99a32!important;color:#10275b!important}.bike-continuation h1{background:linear-gradient(90deg,#650b1c,#8b1429,#650b1c)!important;border:3px solid #c99a32!important}.report-page-note{border-color:#c99a32!important;color:#10275b!important}/* DEEB shared reference identity */.brand{direction:ltr!important;border-bottom:3px solid #c99a32!important;padding-bottom:9px!important;margin-bottom:14px!important}.brand-name{font-family:Georgia,serif!important;font-size:38px!important;font-weight:900!important;letter-spacing:.6px!important;color:#073b28!important;text-shadow:0 1px #c99a32!important}.brand-name:after{content:""!important;display:block!important;width:92%!important;height:4px!important;margin-top:2px!important;background:linear-gradient(90deg,#c99a32 0%,#f3d77e 45%,#c99a32 100%)!important;transform:skewY(-5deg)!important}.brand-tag{font-size:16px!important;font-weight:800!important;line-height:1.6!important;color:#073b28!important}.official-tag{font-size:15px!important;font-weight:800!important;color:#10275b!important}h1{position:relative!important;isolation:isolate!important;text-align:center!important;color:#fff!important;font-weight:900!important;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c)!important;border:3px solid #c99a32!important;border-radius:32px!important;padding:9px 18px!important;box-shadow:0 2px 0 #8a641d!important}h1:before,h1:after{content:""!important;position:absolute!important;top:50%!important;width:clamp(22px,8%,76px)!important;height:28px!important;background:repeating-linear-gradient(180deg,#f7df91 0 4px,#b88622 5px 8px,#f7df91 9px 11px)!important;transform:translateY(-50%)!important;z-index:-1!important}h1:before{right:100%!important;border-radius:3px 0 0 3px!important}h1:after{left:100%!important;border-radius:0 3px 3px 0!important}h2,.section-title,.bike-section-title{color:#fff!important;background:#073b28!important;border:0!important;border-right:5px solid #c99a32!important;border-radius:0 18px 0 0!important;padding:8px 12px!important;font-weight:900!important}.meta>div,.overview-item,.metric,.bike-meta>div{background:#fbf4e6!important;border:1.5px solid #c99a32!important;color:#10275b!important}.meta b,.overview-item span,.metric span,.bike-meta span{color:#073b28!important;font-weight:800!important}.meta span,.overview-item b,.metric b,.bike-meta b{color:#10275b!important}.report-table th,.branch-table th,.bike-table th{background:#073b28!important;color:#fff!important;border:1.5px solid #c99a32!important}.report-table td,.branch-table td,.bike-table td{border:1.5px solid #c99a32!important;color:#10275b!important}.report-table tbody tr:nth-child(even),.branch-table tbody tr:nth-child(even),.bike-table tbody tr:nth-child(even){background:#f6ead2!important}.report-body{background:#fffaf0!important;border:2px solid #c99a32!important;border-radius:16px!important}.foot,.footer,.report-foot{border-top:3px solid #c99a32!important;color:#10275b!important;font-weight:800!important}</style></head><body>'+branchSheets+'</body>'+'</html>';
  }
  if($("#reportType").value==="bike_patrols"){
   const allGroups=bikeGroupsFor(d),groups=allGroups.filter(g=>selectedBikeReport==="all"||g.bike===selectedBikeReport),title=selectedBikeReport==="all"?"تقرير مرور الدراجات":("تقرير مرور دراجة "+(groups.find(g=>g.bike===selectedBikeReport)?.reportNumber||"")),period=[$("#fromDate").value,$("#toDate").value].filter(Boolean).sort().join(" — "),reportDate=new Date().toLocaleDateString("ar-EG");
       const totalBikePages=groups.reduce((sum,g)=>sum+Math.max(1,Math.ceil(g.sites.reduce((n,r)=>n+r.entries.length,0)/20)),0);let pageCursor=0;const sections=groups.map((g,gi)=>{
    const sectionTitle="تقرير مرور دراجة "+g.reportNumber;
    const entries=g.sites.flatMap(r=>r.entries.map(v=>({...v,site:r.site})));
    const maxRowsPerPage=20,pageCount=Math.max(1,Math.ceil(entries.length/maxRowsPerPage));
    const pages=Array.from({length:pageCount},(_,page)=>entries.slice(page*maxRowsPerPage,(page+1)*maxRowsPerPage));
    return pages.map((pageRows,pageIndex)=>{
     const siteRows=pageRows.map(v=>{
      const patrol=esc(v.time||"—");
      const coordinates=esc(v.coordinates||"—").replace(/\n/g,"<br>");
      return '<tr><td>'+esc(v.site)+'</td><td class="bike-patrol-times">'+patrol+'</td><td class="bike-coordinates">'+coordinates+'</td></tr>';
     }).join("")+Array.from({length:Math.max(0,20-pageRows.length)},()=>'<tr class="bike-empty-row"><td> </td><td> </td><td> </td></tr>').join("");
     const continuation=pageIndex>0;
     const pageTitle=continuation?"باقي "+sectionTitle:sectionTitle;
     const meta=continuation?"":'<h2 class="bike-section-title">بيانات التقرير</h2><div class="bike-meta"><div class="bike-meta-date"><span>التاريخ</span><b>'+esc(g.date?g.date.replaceAll("-","/"):reportDate)+'</b></div><div><span>اسم القائم بالمرور</span><b>'+esc(g.person)+'</b></div><div class="bike-meta-total"><span>عدد مرات المرور</span><b>'+g.visits.length+' مرة</b></div><div><span>نوع الدراجة</span><b>'+esc(g.type)+'</b></div><div><span>رقم الدراجة</span><b>'+esc(g.bike)+'</b></div><div><span>كود الدراجة</span><b>'+esc(g.code)+'</b></div></div>';
     const pageNumber="";
     const footer=pageIndex===pages.length-1?'<div class="report-foot"><span>تم الانتهاء بالتقرير بواسطة DEEB</span><span>اعتماد المسؤول: __________________</span></div>':'<div class="report-page-note"><span>يتبع في الصفحة التالية</span></div>';
     return '<section class="bike-sheet-section '+(continuation?"bike-continuation":"")+'"><div class="brand"><div class="brand-left"><div class="brand-name">DEEB</div><div class="official-tag">تقارير رسمي</div></div><div class="brand-tag">نظام متابعة التشغيل والدوريات</div></div><div class="bike-report-heading"><h1 class="report-print-title">'+pageTitle+'</h1></div>'+meta+'<table class="bike-table"><thead><tr><th>الموقع</th><th>توقيت المرور</th><th>الإحداثيات</th></tr></thead><tbody>'+(siteRows||'<tr><td colspan="3">لا توجد مرات مرور مسجلة لهذه الدراجة في الفترة المحددة</td></tr>')+'</tbody></table>'+footer+'</section>';
    }).join("");
   }).join("");;
   return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DEEB | '+title+'</title><style>*{box-sizing:border-box}html,body{margin:0;background:#fff;color:#000;font-family:Tahoma,Arial,sans-serif;font-size:14px;line-height:1.8;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sheet{max-width:1100px;min-height:75vh;margin:20px auto;padding:28px;background:#fff;border:1px solid #bfc3c8}.brand{direction:ltr!important;display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #c99a32;padding-bottom:12px;margin-bottom:15px}.brand-left{display:flex;flex-direction:column;align-items:flex-start}.brand-name{font-size:38px;font-weight:900;line-height:1.2;color:#073b28;letter-spacing:.5px}.official-tag{font-size:16px;font-weight:800;line-height:1.5;color:#10275b}.brand-tag{font-size:18px;font-weight:800;line-height:1.7;color:#073b28;text-align:right}h1{position:relative;overflow:visible;text-align:center;font-size:26px;margin:18px 12% 16px;color:#fff;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c);border:3px solid #c99a32;border-radius:28px;padding:8px 16px;box-shadow:0 2px 0 #f5df9a inset,0 2px 5px #8b6a25}h1:before,h1:after{content:"";position:absolute;top:16%;width:22%;height:68%;z-index:-1;background:repeating-linear-gradient(180deg,#f7dc83 0 4px,#bd8627 5px 8px,#fff0b2 9px 11px);border:1px solid #a97820}h1:before{right:91%;clip-path:polygon(0 0,100% 12%,100% 88%,0 100%)}h1:after{left:91%;clip-path:polygon(0 12%,100% 0,100% 100%,0 88%)}.bike-report-heading{position:relative;display:flex;flex-direction:column;align-items:center;gap:5px;margin:12px 0 14px;padding:12px 16px;border:1px solid #c99a32;background:#fbf4e6}.bike-report-kicker{display:block;color:#073b28;font-size:13px;font-weight:900;letter-spacing:.2px}.bike-report-heading h1{width:100%;margin:0;padding:10px 16px;border-radius:8px;background:linear-gradient(90deg,#650b1c,#8b1429,#650b1c);box-shadow:none}.period{text-align:center;color:#073b28;margin:0 0 12px;padding:9px 14px;min-height:0;width:100%;font-size:17px;font-weight:800;line-height:1.7;border:1.5px solid #c99a32;background:#fbf4e6}.bike-sheet-section{position:relative;box-sizing:border-box;width:100%;min-height:141.4vw;margin:0 auto 16px;padding:4vw;background:#fff;border:1.5px solid #c99a32;border-radius:10px;break-inside:avoid;page-break-inside:avoid;break-after:page;page-break-after:always;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bike-sheet-section:last-child{break-after:auto;page-break-after:auto}.bike-section-title{font-size:16px;font-weight:800;color:#fff;border-right:4px solid #c99a32;padding:10px 10px;margin:13px 0 8px;background:#073b28}.bike-report-date{display:flex;justify-content:flex-start;align-items:center;gap:12px;margin:0 0 12px;padding:8px 12px;background:#fbf4e6;border:1.5px solid #c99a32;color:#10275b;font-weight:800}.bike-report-date span{color:#073b28}.bike-meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:12px}.bike-meta-total,.bike-meta-date{grid-column:span 1}.bike-meta-date{direction:rtl;text-align:center}.bike-meta>div{border:1.5px solid #b88a2b;border-radius:0;padding:7px 8px;background:#fbf4e6;min-height:0;line-height:1.35}.bike-meta span{display:block;font-size:12px;line-height:1.35;color:#222}.bike-meta b{display:block;margin-top:2px;font-size:14px;line-height:1.35;color:#10275b;overflow-wrap:anywhere}.bike-report-date{display:flex;justify-content:center;align-items:center;gap:12px;margin:8px auto 12px;padding:5px 14px;width:max-content;min-width:180px;border:1.5px solid #b88a2b;background:#fbf4e6;color:#10275b;font-size:14px;line-height:1.4}.bike-report-date span{font-weight:700}.bike-report-date b{font-weight:900}.bike-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:15px;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bike-table th{background:#073b28;color:#fff;font-size:14px;font-weight:800;padding:16px 5px;line-height:1.8;border:1.5px solid #b88a2b}.bike-table td{padding:12px 5px;line-height:1.5;border:1.5px solid #b88a2b;text-align:center;font-size:13px;font-weight:600;color:#000;overflow-wrap:anywhere}.bike-table th:first-child,.bike-table td:first-child{width:30%;text-align:center}.bike-table th:nth-child(2),.bike-table td:nth-child(2){width:16%}.bike-table th:nth-child(3),.bike-table td:nth-child(3){width:40%}.bike-table th:nth-child(4),.bike-table td:nth-child(4){width:14%}.bike-table tbody tr:nth-child(even){background:#f6ead2}.bike-table td.bike-coordinates,.bike-table td.bike-notes,.bike-table td.bike-patrol-times{text-align:right;font-size:11px;line-height:1.7;overflow-wrap:anywhere}.bike-table td.bike-coordinates{direction:ltr;text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap;overflow-wrap:normal;font-size:10px;line-height:1.2;padding:3px 2px}.bike-table td.bike-patrol-times{text-align:center!important;direction:ltr;font-variant-numeric:tabular-nums;white-space:nowrap}.bike-table td.bike-coordinates>div+div,.bike-table td.bike-notes>div+div,.bike-table td.bike-patrol-times>div+div{border-top:1px dotted #999;padding-top:3px;margin-top:3px}.bike-table td.bike-notes>div+div{border-top:1px dotted #999;padding-top:3px;margin-top:3px}.bike-table td:first-child{font-weight:800}.bike-table tbody tr:nth-child(even){background:#f6ead2}.report-foot{display:flex;justify-content:space-between;border-top:3px solid #c99a32;padding-top:10px;margin-top:18px;color:#222;font-size:11px}@page{size:A4 portrait;margin:8mm 1mm}@media print{html,body{display:block!important;width:208mm!important;min-width:208mm!important;max-width:208mm!important;height:auto!important;margin:0 auto!important;padding:0!important;overflow:visible!important;background:#fff;font-size:12px;line-height:1.45;direction:rtl!important}.sheet{display:block!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;min-height:0!important;height:auto!important;overflow:visible!important;margin:0!important;padding:0!important;border:0!important;float:none!important;position:static!important}.bike-fit-content{display:block!important;box-sizing:border-box!important;width:100%!important;min-width:0!important;max-width:100%!important;height:auto!important;margin:0!important;padding:0!important;transform:none!important;float:none!important}.brand{padding-bottom:8px;margin-bottom:10px}.brand-name{font-size:34px;line-height:1.15}.official-tag{font-size:13px;line-height:1.4}.brand-tag{font-size:14px;line-height:1.5}h1{font-size:21px;margin:7px 0}.period{font-size:17px;line-height:1.8;min-height:64px;padding:11px 16px;margin:0 0 15px}.bike-sheet-section{box-sizing:border-box!important;width:100%!important;height:auto!important;max-height:none!important;min-height:0!important;margin:0!important;padding:0!important;display:block!important;overflow:visible!important;break-inside:auto!important;page-break-inside:auto!important;break-after:page!important;page-break-after:always!important;zoom:1}.bike-sheet-section:last-child{break-after:auto!important;page-break-after:auto!important}.bike-section-title{font-size:12px;padding:5px 8px;margin:7px 0 5px;border-right:3px solid #888;background:#073b28}.bike-meta{grid-template-columns:repeat(3,minmax(0,1fr));gap:3px;margin:0 0 3mm!important}.bike-meta>div{min-height:0!important;padding:2px 5px!important;line-height:1.15!important;border:1px solid #c99a32;background:#fbf4e6;break-inside:avoid;page-break-inside:avoid}.bike-meta span{font-size:10px;line-height:1.3}.bike-meta b{font-size:12px;line-height:1.3;margin-top:1px}.bike-section-title{font-size:10px;color:#fff!important;padding:2px 6px;margin:2mm 0 1mm;border-right:2px solid #c99a32;background:#073b28}.bike-table{font-size:13px;break-inside:auto;page-break-inside:auto;width:100%;height:auto}.bike-table{display:table!important;flex:none!important;min-height:0!important;height:auto!important;font-size:13px!important}.bike-table th{background:#073b28;color:#fff;font-size:13px;font-weight:900;padding:8px 4px;line-height:1.45;border:1.5px solid #c99a32;white-space:normal}.bike-table td{font-size:12px;padding:7px 4px;line-height:1.45;border:1.5px solid #c99a32;text-align:center;font-weight:700;overflow-wrap:anywhere}.bike-table th:first-child,.bike-table td:first-child{width:12%;text-align:center}.bike-table th:nth-child(2),.bike-table td:nth-child(2){width:18%}.bike-table th:nth-child(3),.bike-table td:nth-child(3){width:14%}.bike-table th:nth-child(4),.bike-table td:nth-child(4){width:42%}.bike-table th:nth-child(5),.bike-table td:nth-child(5){width:14%}.bike-table td.bike-coordinates,.bike-table td.bike-notes,.bike-table td.bike-patrol-times{font-size:11.5px;line-height:1.45;overflow-wrap:anywhere}.bike-table td.bike-coordinates{direction:ltr;text-align:center;font-variant-numeric:tabular-nums;white-space:nowrap;overflow-wrap:normal;font-size:10px;line-height:1.2;padding:3px 2px}.bike-table td.bike-patrol-times{text-align:center!important;direction:ltr;font-variant-numeric:tabular-nums;white-space:nowrap}.bike-table thead{display:table-header-group}.bike-table tr{break-inside:avoid;page-break-inside:avoid}.report-foot{padding-top:7px;margin-top:12px;font-size:11px;break-inside:avoid;page-break-inside:avoid}}@media screen and (max-width:640px){.sheet{margin:0;padding:14px}.bike-meta{grid-template-columns:repeat(2,minmax(0,1fr))}.bike-table{font-size:10px}.bike-table th,.bike-table td{padding:8px 3px;font-size:10px}}.brand{direction:ltr!important;border-bottom:3px solid #c99a32!important}.brand-name{color:#073b28!important;text-shadow:0 1px #c99a32!important}.brand-tag{color:#073b28!important;font-weight:800!important}h1{color:#fff!important;background:linear-gradient(90deg,#650b1c,#8b1429,#650b1c)!important;border:3px solid #c99a32!important;border-radius:28px!important;padding:8px 16px!important}.bike-section-title{color:#fff!important;background:#073b28!important;border-right:5px solid #c99a32!important}.bike-meta>div{border:1.5px solid #c99a32!important;background:#fbf4e6!important}.bike-table th{background:#073b28!important;color:#fff!important;border:1.5px solid #c99a32!important}.bike-table td{border:1.5px solid #c99a32!important;color:#10275b!important}.bike-table tbody tr:nth-child(even){background:#f6ead2!important}.report-foot,.report-page-note{border-color:#c99a32!important;color:#10275b!important}.bike-continuation h1{background:linear-gradient(90deg,#650b1c,#8b1429,#650b1c)!important;border:3px solid #c99a32!important}/* DEEB shared reference identity */.brand{direction:ltr!important;border-bottom:3px solid #c99a32!important;padding-bottom:9px!important;margin-bottom:14px!important}.brand-name{font-family:Georgia,serif!important;font-size:38px!important;font-weight:900!important;letter-spacing:.6px!important;color:#073b28!important;text-shadow:0 1px #c99a32!important}.brand-name:after{content:""!important;display:block!important;width:92%!important;height:4px!important;margin-top:2px!important;background:linear-gradient(90deg,#c99a32 0%,#f3d77e 45%,#c99a32 100%)!important;transform:skewY(-5deg)!important}.brand-tag{font-size:16px!important;font-weight:800!important;line-height:1.6!important;color:#073b28!important}.official-tag{font-size:15px!important;font-weight:800!important;color:#10275b!important}h1{position:relative!important;isolation:isolate!important;text-align:center!important;color:#fff!important;font-weight:900!important;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c)!important;border:3px solid #c99a32!important;border-radius:32px!important;padding:9px 18px!important;box-shadow:0 2px 0 #8a641d!important}h1:before,h1:after{content:""!important;position:absolute!important;top:50%!important;width:clamp(22px,8%,76px)!important;height:28px!important;background:repeating-linear-gradient(180deg,#f7df91 0 4px,#b88622 5px 8px,#f7df91 9px 11px)!important;transform:translateY(-50%)!important;z-index:-1!important}h1:before{right:100%!important;border-radius:3px 0 0 3px!important}h1:after{left:100%!important;border-radius:0 3px 3px 0!important}h2,.section-title,.bike-section-title{color:#fff!important;background:#073b28!important;border:0!important;border-right:5px solid #c99a32!important;border-radius:0 18px 0 0!important;padding:8px 12px!important;font-weight:900!important}.meta>div,.overview-item,.metric,.bike-meta>div{background:#fbf4e6!important;border:1.5px solid #c99a32!important;color:#10275b!important}.meta b,.overview-item span,.metric span,.bike-meta span{color:#073b28!important;font-weight:800!important}.meta span,.overview-item b,.metric b,.bike-meta b{color:#10275b!important}.report-table th,.branch-table th,.bike-table th{background:#073b28!important;color:#fff!important;border:1.5px solid #c99a32!important}.report-table td,.branch-table td,.bike-table td{border:1.5px solid #c99a32!important;color:#10275b!important}.report-table tbody tr:nth-child(even),.branch-table tbody tr:nth-child(even),.bike-table tbody tr:nth-child(even){background:#f6ead2!important}.report-body{background:#fffaf0!important;border:2px solid #c99a32!important;border-radius:16px!important}.foot,.footer,.report-foot{border-top:3px solid #c99a32!important;color:#10275b!important;font-weight:800!important}/* Bike patrol reference proportions: preserve all original font sizes; reduce notes width and compact cell padding */.bike-table{width:100%!important;table-layout:fixed!important}.bike-table th:nth-child(1),.bike-table td:nth-child(1){width:22%!important}.bike-table th:nth-child(2),.bike-table td:nth-child(2){width:16%!important}.bike-table th:nth-child(3),.bike-table td:nth-child(3){width:48%!important}.bike-table th:nth-child(4),.bike-table td:nth-child(4){width:14%!important}.bike-table td.bike-coordinates{direction:ltr!important;text-align:center!important;white-space:nowrap!important;overflow-wrap:normal!important;word-break:normal!important;font-size:13px!important;line-height:1.25!important;padding:3px 2px!important}.bike-table td.bike-notes{font-size:13px!important;line-height:1.25!important;padding:3px 2px!important;overflow-wrap:anywhere!important;white-space:normal!important}.bike-table th{padding:5px 3px!important}.bike-table td{padding:3px 2px!important}.bike-report-date{grid-column:1/-1!important;display:flex!important;justify-content:center!important;align-items:center!important;gap:12px!important;border:1.5px solid #c99a32!important;background:#fbf4e6!important;padding:6px 10px!important;text-align:center!important}.bike-report-date span{font-size:12px!important;color:#073b28!important;font-weight:800!important}.bike-report-date b{font-size:14px!important;color:#10275b!important}/* Shared DEEB brand and readable layout for preview and PNG export. */ .brand{direction:ltr!important;display:flex!important;justify-content:space-between!important;align-items:center!important;width:100%!important;border-bottom:2px solid #c99a32!important} .brand-left{display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;min-width:35mm!important} .brand-name{display:block!important;font-family:Georgia,serif!important;font-size:38px!important;font-weight:900!important;line-height:1.15!important;letter-spacing:1px!important;color:#073b28!important;text-shadow:0 1px #c99a32!important} .brand-name:after{display:block!important;width:100%!important;height:4px!important;margin-top:2px!important;background:linear-gradient(90deg,#c99a32,#f3d77e,#c99a32)!important} .bike-table{width:100%!important;table-layout:fixed!important;border-collapse:collapse!important} .bike-table th:first-child,.bike-table td:first-child{width:34%!important} .bike-table th:nth-child(2),.bike-table td:nth-child(2){width:18%!important} .bike-table th:nth-child(3),.bike-table td:nth-child(3){width:48%!important} .bike-table td,.bike-table td.bike-coordinates,.bike-table td.bike-patrol-times{font-size:13px!important;line-height:1.4!important} .report-page-number{display:none!important} /* DEEB print finishing rules: keep wordmark visible at upper-left and preserve readable A4 columns. */ @media print{ .brand{direction:ltr!important;display:flex!important;justify-content:space-between!important;align-items:center!important;width:100%!important;min-height:18mm!important;padding:3mm 2mm 2mm!important;margin:0 0 4mm!important;border-bottom:2px solid #c99a32!important;break-inside:avoid!important;page-break-inside:avoid!important} .brand-left{display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;min-width:35mm!important} .brand-name{display:block!important;font-family:Georgia,serif!important;font-size:38px!important;font-weight:900!important;line-height:1.15!important;letter-spacing:1px!important;color:#073b28!important;text-shadow:0 1px #c99a32!important} .brand-name:after{display:block!important;width:100%!important;height:4px!important;margin-top:2px!important;background:linear-gradient(90deg,#c99a32,#f3d77e,#c99a32)!important} .official-tag{font-size:14px!important;font-weight:800!important;color:#10275b!important} .brand-tag{font-size:14px!important;font-weight:800!important;color:#073b28!important;text-align:right!important} .bike-table{width:100%!important;table-layout:fixed!important;border-collapse:collapse!important} .bike-table th:first-child,.bike-table td:first-child{width:34%!important} .bike-table th:nth-child(2),.bike-table td:nth-child(2){width:18%!important} .bike-table th:nth-child(3),.bike-table td:nth-child(3){width:48%!important} .bike-table th{font-size:13px!important;line-height:1.45!important;padding:7px 4px!important} .bike-table td,.bike-table td.bike-coordinates,.bike-table td.bike-notes,.bike-table td.bike-patrol-times{font-size:13px!important;line-height:1.4!important;padding:5px 3px!important;white-space:normal!important;overflow-wrap:anywhere!important} .bike-table td.bike-coordinates{direction:ltr!important;text-align:center!important;font-variant-numeric:tabular-nums!important} .bike-table td.bike-patrol-times{direction:ltr!important;text-align:center!important;font-variant-numeric:tabular-nums!important} .report-foot{display:flex!important;justify-content:space-between!important;align-items:center!important;gap:8px!important;margin-top:5mm!important;padding-top:3mm!important;border-top:2px solid #c99a32!important;break-inside:avoid!important;page-break-inside:avoid!important} .report-page-number{display:none!important} } /* Bike patrol print: preserve report typography and fill one A4 page with all 20 rows. */@page bike-report{size:A4 portrait;margin:3mm!important}@media print{html,body{width:204mm!important;min-width:204mm!important;max-width:204mm!important;margin:0 auto!important;padding:0!important;overflow:visible!important}.bike-fit-content{display:block!important;width:204mm!important;margin:0!important;padding:0!important}.bike-sheet-section{display:flex!important;flex-direction:column!important;box-sizing:border-box!important;width:204mm!important;height:285mm!important;min-height:285mm!important;max-height:285mm!important;margin:0!important;padding:3mm!important;overflow:hidden!important;break-inside:avoid!important;page-break-inside:avoid!important;break-after:page!important;page-break-after:always!important}.bike-sheet-section:last-child{break-after:auto!important;page-break-after:auto!important}.bike-sheet-section .bike-table{display:table!important;flex:1 1 1px!important;width:100%!important;height:1px!important;min-height:0!important;max-height:none!important;table-layout:fixed!important;border-collapse:collapse!important}.bike-sheet-section .bike-table thead{display:table-header-group!important;height:9mm!important}.bike-sheet-section .bike-table thead tr,.bike-sheet-section .bike-table thead th{height:9mm!important;max-height:9mm!important;padding:1mm 2px!important;font-size:10px!important;line-height:1.1!important;white-space:nowrap!important;vertical-align:middle!important}.bike-sheet-section .bike-table tbody{height:calc(100% - 9mm)!important}.bike-sheet-section .bike-table tbody tr{height:calc((100% - 9mm)/20)!important;break-inside:avoid!important;page-break-inside:avoid!important}.bike-sheet-section .bike-table tbody td{height:calc((100% - 9mm)/20)!important;min-height:0!important;max-height:none!important;padding:1mm 2px!important;font-size:10px!important;line-height:1.15!important;white-space:normal!important;overflow:visible!important;overflow-wrap:anywhere!important;text-overflow:clip!important;vertical-align:middle!important}.bike-sheet-section .bike-table td.bike-coordinates,.bike-sheet-section .bike-table td.bike-patrol-times{font-size:10px!important;line-height:1.15!important;white-space:normal!important;overflow:visible!important;text-overflow:clip!important}.bike-sheet-section .report-foot,.bike-sheet-section .report-page-note{margin-top:auto!important;padding-top:2mm!important;font-size:9px!important;line-height:1.1!important;flex-shrink:0!important}} </style></head><body><main class=\"sheet\"><div class=\"bike-fit-content\">'+(sections||'<section class=\"bike-sheet-section\"><div class=\"brand\"><div><div class=\"brand-name\">DEEB</div><div class=\"brand-tag\">نظام متابعة التشغيل والدوريات</div></div><div class=\"brand-tag\">تقرير رسمي</div></div><h1>'+title+'</h1><p class=\"period\">الفترة: '+esc(period)+'</p><p>لا توجد سجلات في الفترة المحددة</p></section>')+'</div></main></body></html>';
  }
  const rows=rowsFor(d),counts={};
  rows.forEach(x=>counts[x.section]=(counts[x.section]||0)+1);
  const reportTitle=$("#reportType").selectedOptions[0].textContent;
  const period=$("#fromDate").value+" — "+$("#toDate").value;
  const tableRows=rows.map((x,i)=>'<tr><td class="row-number">'+(i+1)+'</td><td>'+esc(x.section)+'</td><td>'+esc(x.time||"—")+'</td><td class="details-cell">'+esc(x.details||"—")+'</td></tr>').join("");
  const summary=Object.entries(counts).map(([k,v])=>'<div class="metric"><b>'+v+'</b><span>'+esc(k)+'</span></div>').join("");
  return '<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DEEB | '+esc(reportTitle)+'</title><style>*{box-sizing:border-box}html,body{margin:0;background:#fff;color:#000;font-family:Tahoma,Arial,sans-serif;font-size:14px;line-height:1.8;-webkit-print-color-adjust:exact;print-color-adjust:exact}.sheet{width:100%;max-width:none;min-height:0;height:auto;margin:0;padding:0;background:#fff;border:0;box-sizing:border-box}.brand{direction:ltr!important;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #bfc3c8;padding-bottom:12px;margin-bottom:16px}.brand-name{font-size:38px;font-weight:900;line-height:1.2;letter-spacing:.4px;color:#000}.brand-tag{font-size:16px;font-weight:600;line-height:1.7;color:#073b28}h1{font-size:26px;margin:13px 0;color:#000;text-align:center}.subtitle{margin:0;color:#222;font-size:13px;text-align:center}.overview{display:flex;gap:8px;flex-wrap:wrap;margin:15px 0}.overview-item{flex:1;min-width:150px;background:#fbf4e6;border:1px solid #bfc3c8;border-radius:0;padding:19px 16px;min-height:76px;line-height:2.1}.overview-item span{display:block;color:#222;font-size:13px}.overview-item b{display:block;font-size:16px;margin-top:3px;color:#000}.metrics{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 18px}.metric{display:flex;align-items:center;gap:8px;padding:10px 12px;min-height:58px;line-height:1.8;border-radius:0;background:#f6ead2;border:1px solid #bfc3c8;font-size:12px;color:#000}.metric b{color:#000;font-size:15px}.section-title{font-size:16px;color:#000;border-bottom:1px solid #bfc3c8;padding-bottom:8px;margin:18px 0 10px}.report-table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:17px;color:#000}.report-table th{background:#073b28;color:#000;font-size:16px;font-weight:800;padding:19px 6px;line-height:2.1;border:1.5px solid #b88a2b}.report-table td{padding:19px 6px;line-height:2.1;border:1.5px solid #b88a2b;text-align:right;font-size:16px;font-weight:600;color:#000;vertical-align:top;overflow-wrap:anywhere}.report-table th:first-child,.report-table td:first-child{width:5%;text-align:center}.report-table th:nth-child(2),.report-table td:nth-child(2){width:17%}.report-table th:nth-child(3),.report-table td:nth-child(3){width:12%;text-align:center}.report-table th:last-child,.report-table td:last-child{width:66%}.report-table tbody tr:nth-child(even){background:#f6ead2}.footer{margin-top:22px;padding-top:12px;border-top:1px solid #bfc3c8;display:flex;justify-content:space-between;gap:20px;color:#222;font-size:11px}.signature{min-width:190px;text-align:center;color:#111}.empty{padding:12px;color:#333}@page{size:A4 portrait;margin:10mm 1mm}@media print{html,body{background:#fff}.sheet{max-width:none;margin:0;padding:0;border:0}.overview-item{min-height:64px;padding:11px 12px}.metric{min-height:54px;padding:8px 10px}.report-table th,.report-table td{padding:11px 3px;font-size:12px;line-height:1.8}.report-table tr{break-inside:avoid;page-break-inside:avoid}.report-table thead{display:table-header-group}}@media screen and (max-width:600px){.sheet{margin:0;padding:14px}.report-table{font-size:11px}.report-table th,.report-table td{padding:8px 4px;font-size:11px}}.bike-section-title{border-right:5px solid #555!important;background:#dfe3e9!important;font-size:17px!important;font-weight:900!important}.bike-meta>div{border:2px solid #555!important;background:#f0f0f0!important;padding:13px 9px!important}.bike-meta span{font-size:13px!important;font-weight:700!important}.bike-meta b{font-size:17px!important;font-weight:900!important}.bike-table th{border:2px solid #333!important;background:#dfe3e9!important;font-size:15px!important;font-weight:900!important;padding:12px 5px!important}.bike-table td{border:1.7px solid #444!important;font-size:14px!important;font-weight:700!important;padding:11px 5px!important;line-height:1.55!important}.bike-table td.bike-coordinates,.bike-table td.bike-notes{font-size:14px!important;line-height:1.55!important;padding:3px 2px!important}.bike-table td.bike-patrol-times{font-size:12px!important;line-height:1.5!important}.report-foot{border-top:2px solid #555!important;font-size:12px!important;font-weight:700!important}.bike-table th:nth-child(1),.bike-table td:nth-child(1){width:22%!important}.bike-table th:nth-child(2),.bike-table td:nth-child(2){width:15%!important}.bike-table th:nth-child(3),.bike-table td:nth-child(3){width:37%!important}.bike-table th:nth-child(4),.bike-table td:nth-child(4){width:26%!important}.bike-date{font-size:12px!important;font-weight:800!important;text-align:center!important;line-height:1.5!important;white-space:normal!important}.report-page-note{display:flex;justify-content:space-between;align-items:center;gap:12px;text-align:left;border-top:2px solid #555;padding-top:7px;margin-top:12px;font-size:11px;font-weight:700}.report-page-number{white-space:nowrap;font-weight:800;color:#10275b}.bike-continuation h1{background:#e7e9ed;border-right:5px solid #555;padding:8px}.bike-sheet-section{break-inside:avoid!important;page-break-inside:avoid!important}.bike-sheet-section+.bike-sheet-section{break-before:auto!important;page-break-before:auto!important}@media print{.bike-sheet-section{display:flex!important;flex-direction:column!important;height:281mm!important;min-height:281mm!important;max-height:281mm!important;box-sizing:border-box!important;overflow:hidden!important;break-after:page!important;page-break-after:always!important}.bike-sheet-section:last-child{break-after:auto!important;page-break-after:auto!important}.bike-table{flex:1 1 auto!important;height:1px!important;min-height:0!important;table-layout:fixed!important}.bike-table th,.bike-table td{overflow-wrap:anywhere!important;white-space:normal!important}.bike-date{font-size:10px!important}.report-page-note{font-size:10px!important;margin-top:8px!important;padding-top:5px!important}.report-page-number{display:none!important}}.brand{direction:ltr!important;border-bottom:3px solid #c99a32!important}.brand-name{color:#073b28!important;text-shadow:0 1px #c99a32!important}.brand-tag{color:#073b28!important;font-weight:800!important}h1{color:#fff!important;background:linear-gradient(90deg,#650b1c,#8b1429,#650b1c)!important;border:3px solid #c99a32!important;border-radius:28px!important;padding:8px 16px!important;text-align:center!important}.overview-item,.metric{background:#fbf4e6!important;border:1.5px solid #c99a32!important;color:#10275b!important}.overview-item span,.metric span{color:#073b28!important}.overview-item b,.metric b{color:#10275b!important}.section-title,.bike-section-title{color:#fff!important;background:#073b28!important;border-right:5px solid #c99a32!important;border-bottom:0!important;padding:7px 11px!important}.report-table th,.branch-table th,.bike-table th{background:#073b28!important;color:#fff!important;border:1.5px solid #c99a32!important}.report-table td,.branch-table td,.bike-table td{border:1.5px solid #c99a32!important;color:#10275b!important}.report-table tbody tr:nth-child(even),.branch-table tbody tr:nth-child(even),.bike-table tbody tr:nth-child(even){background:#f6ead2!important}.bike-meta>div{border:1.5px solid #c99a32!important;background:#fbf4e6!important}.report-foot,.footer,.foot{border-top:3px solid #c99a32!important;color:#10275b!important}.bike-continuation h1{background:linear-gradient(90deg,#650b1c,#8b1429,#650b1c)!important;border:3px solid #c99a32!important}.report-page-note{border-color:#c99a32!important;color:#10275b!important}/* DEEB shared reference identity */.brand{direction:ltr!important;border-bottom:3px solid #c99a32!important;padding-bottom:9px!important;margin-bottom:14px!important}.brand-name{font-family:Georgia,serif!important;font-size:38px!important;font-weight:900!important;letter-spacing:.6px!important;color:#073b28!important;text-shadow:0 1px #c99a32!important}.brand-name:after{content:""!important;display:block!important;width:92%!important;height:4px!important;margin-top:2px!important;background:linear-gradient(90deg,#c99a32 0%,#f3d77e 45%,#c99a32 100%)!important;transform:skewY(-5deg)!important}.brand-tag{font-size:16px!important;font-weight:800!important;line-height:1.6!important;color:#073b28!important}.official-tag{font-size:15px!important;font-weight:800!important;color:#10275b!important}h1{position:relative!important;isolation:isolate!important;text-align:center!important;color:#fff!important;font-weight:900!important;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c)!important;border:3px solid #c99a32!important;border-radius:32px!important;padding:9px 18px!important;box-shadow:0 2px 0 #8a641d!important}h1:before,h1:after{content:""!important;position:absolute!important;top:50%!important;width:clamp(22px,8%,76px)!important;height:28px!important;background:repeating-linear-gradient(180deg,#f7df91 0 4px,#b88622 5px 8px,#f7df91 9px 11px)!important;transform:translateY(-50%)!important;z-index:-1!important}h1:before{right:100%!important;border-radius:3px 0 0 3px!important}h1:after{left:100%!important;border-radius:0 3px 3px 0!important}h2,.section-title,.bike-section-title{color:#fff!important;background:#073b28!important;border:0!important;border-right:5px solid #c99a32!important;border-radius:0 18px 0 0!important;padding:8px 12px!important;font-weight:900!important}.meta>div,.overview-item,.metric,.bike-meta>div{background:#fbf4e6!important;border:1.5px solid #c99a32!important;color:#10275b!important}.meta b,.overview-item span,.metric span,.bike-meta span{color:#073b28!important;font-weight:800!important}.meta span,.overview-item b,.metric b,.bike-meta b{color:#10275b!important}.report-table th,.branch-table th,.bike-table th{background:#073b28!important;color:#fff!important;border:1.5px solid #c99a32!important}.report-table td,.branch-table td,.bike-table td{border:1.5px solid #c99a32!important;color:#10275b!important}.report-table tbody tr:nth-child(even),.branch-table tbody tr:nth-child(even),.bike-table tbody tr:nth-child(even){background:#f6ead2!important}.report-body{background:#fffaf0!important;border:2px solid #c99a32!important;border-radius:16px!important}.foot,.footer,.report-foot{border-top:3px solid #c99a32!important;color:#10275b!important;font-weight:800!important}</style></head><body><main class="sheet"><div class="brand"><div class="brand-left"><div class="brand-name">DEEB</div><div class="official-tag">تقارير رسمي</div></div><div class="brand-tag">نظام متابعة التشغيل والدوريات</div></div><h1>تقرير '+esc(reportTitle)+'</h1><p class="subtitle">ملخص السجلات خلال الفترة المحددة</p><div class="overview"><div class="overview-item"><span>الفترة</span><b>'+esc(period)+'</b></div><div class="overview-item"><span>إجمالي السجلات</span><b>'+rows.length+'</b></div><div class="overview-item"><span>تاريخ ووقت الإصدار</span><b>'+esc(new Date().toLocaleString("ar-EG"))+'</b></div></div><div class="metrics">'+summary+'</div><h2 class="section-title">تفاصيل السجلات</h2><table class="report-table"><thead><tr><th>م</th><th>القسم</th><th>الوقت</th><th>تفاصيل السجل</th></tr></thead><tbody>'+(tableRows||'<tr><td colspan="4" class="empty">لا توجد سجلات في الفترة المحددة</td></tr>')+'</tbody></table><div class="footer"><span>تم إنشاء هذا التقرير بواسطة DEEB</span><span class="signature">اعتماد المسؤول: __________________</span></div></main>'+'</body></html>';
}

 // Improve contrast and legibility consistently across every standalone report
 // (screen preview, Android PNG export, and print/PDF) without changing layout.
 const readableReportHtml=html=>html.includes("data-official-doc")?html:elarabyReportTemplate(html.replaceAll("DEEB","ELARABY").replace("</style>",`
  /* White paper only; preserve the original report colors, typography, tables and spacing. */
  html,body,.sheet,.written-page,.written-inner,.bike-sheet-section,.branch-sheet-section{background:#fff!important}
  @media print{html,body{background:#fff!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}}
 
 /* Branch follow-up: remove CSS page margins, compensate left offset, and enlarge the 10 follow-up rows. */
 @page{size:A4 portrait;margin:0}
 @media print{
  .branch-sheet-section{position:relative!important;left:0!important;right:auto!important;display:flex!important;flex-direction:column!important;box-sizing:border-box!important;width:208mm!important;min-width:208mm!important;max-width:208mm!important;height:auto!important;min-height:297mm!important;max-height:none!important;margin-left:auto!important;margin-right:auto!important;margin-top:0!important;margin-bottom:0!important;padding:0!important;overflow:visible!important;break-inside:avoid!important;page-break-inside:avoid!important;break-after:page!important;page-break-after:always!important}
  .branch-sheet-section:last-of-type{break-after:auto!important;page-break-after:auto!important}
  .branch-sheet-section .brand{flex:0 0 auto!important;padding-bottom:3px!important;margin-bottom:4px!important}
  .branch-sheet-section .bike-report-heading{flex:0 0 auto!important;margin:3px 0 4px!important;padding:2px 5px!important}
  .branch-sheet-section .bike-report-heading h1{font-size:22px!important;line-height:1.25!important;padding:3px 8px!important;margin:2px 0!important}
  .branch-sheet-section .period{display:block!important;flex:0 0 auto!important;width:100%!important;height:auto!important;min-height:18mm!important;margin:0 0 3px!important;padding:3mm 4mm!important;font-size:20px!important;line-height:1.35!important}
  .branch-sheet-section .branch-table-wrap{display:block!important;flex:1 1 auto!important;width:100%!important;height:auto!important;min-height:0!important;overflow:visible!important}
  .branch-sheet-section .branch-table{display:table!important;width:100%!important;height:100%!important;table-layout:fixed!important;border-collapse:collapse!important}
  .branch-sheet-section .branch-table thead{display:table-header-group!important}
  .branch-sheet-section .branch-table thead tr{height:12mm!important;min-height:12mm!important}
  .branch-sheet-section .branch-table thead th{height:12mm!important;min-height:12mm!important;padding:8px 4px!important;font-size:15px!important;line-height:1.3!important;vertical-align:middle!important}
  .branch-sheet-section .branch-table tbody tr{height:22mm!important;min-height:22mm!important;break-inside:avoid!important;page-break-inside:avoid!important}
  .branch-sheet-section .branch-table tbody td{height:22mm!important;min-height:22mm!important;padding:3px 4px!important;font-size:11pt!important;line-height:1.25!important;vertical-align:middle!important;overflow:visible!important}
  .branch-sheet-section .branch-table th{padding:8px 4px!important;font-size:15px!important;line-height:1.3!important;min-height:12mm!important}
  .branch-sheet-section .foot{flex:0 0 auto!important;margin-top:auto!important;padding-top:3px!important;font-size:10px!important;line-height:1.2!important}
 }
 .report-body{color:#000!important;font-size:20px!important;font-weight:800!important;line-height:1.85!important;-webkit-text-fill-color:#000!important}
 .meta b,.meta span,.overview-item span,.overview-item b,.metric span,.metric b,.bike-meta span,.bike-meta b{color:#000!important;-webkit-text-fill-color:#000!important}
 .meta b,.overview-item span,.metric span,.bike-meta span{font-size:16px!important;font-weight:800!important}
 .meta span,.overview-item b,.metric b,.bike-meta b{font-size:20px!important;font-weight:800!important;line-height:1.5!important}
 .report-table td,.branch-table td,.bike-table td{color:#000!important;-webkit-text-fill-color:#000!important;font-size:19px!important;font-weight:800!important;line-height:1.5!important;overflow-wrap:anywhere}
 .report-table th,.branch-table th,.bike-table th{font-size:16px!important;font-weight:900!important;line-height:1.4!important}
 .bike-table td.bike-coordinates,.bike-table td.bike-patrol-times{font-size:16px!important;font-weight:800!important;line-height:1.4!important;overflow-wrap:anywhere}
 .foot,.report-foot,.report-page-note{color:#000!important;-webkit-text-fill-color:#000!important;font-size:13px!important;font-weight:700!important}
 .written-page,.written-inner,.sheet{color:#000}
 /* Center branch follow-up sheets on the full A4 page: equal 1mm left/right margins. */
 @media print{
  html,body{width:210mm!important;min-width:210mm!important;max-width:210mm!important;margin:0!important;padding:0!important;position:static!important;transform:none!important;overflow:visible!important}
  .branch-sheet-section{box-sizing:border-box!important;width:208mm!important;min-width:208mm!important;max-width:208mm!important;margin-left:auto!important;margin-right:auto!important;left:auto!important;right:auto!important;transform:none!important}
 }
 /* Keep the original compact typography of bike patrol reports; the larger shared report rules apply only to other report types. */
 .bike-sheet-section .bike-report-kicker{font-size:12px!important;line-height:1.35!important}
 .bike-sheet-section .bike-report-heading h1{font-size:26px!important;line-height:1.35!important}
 .bike-sheet-section .bike-section-title{font-size:16px!important;line-height:1.4!important}
 .bike-sheet-section .bike-meta span{font-size:14px!important;line-height:1.3!important}
 .bike-sheet-section .bike-meta b{font-size:16px!important;line-height:1.3!important}
 /* Motorcycle report metadata: keep each label and its value side by side to reclaim vertical space. */
 .bike-sheet-section .bike-meta>div{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:7px!important;min-width:0!important}
 .bike-sheet-section .bike-meta span{display:inline!important;flex:0 0 auto!important;white-space:nowrap!important}
 .bike-sheet-section .bike-meta b{display:inline!important;min-width:0!important;margin:0!important;overflow-wrap:anywhere!important}

 .bike-sheet-section .bike-table th{font-size:14px!important;line-height:1.35!important}
 .bike-sheet-section .bike-table td{font-size:12px!important;line-height:1.25!important}
 .bike-sheet-section .bike-table td.bike-coordinates,.bike-sheet-section .bike-table td.bike-notes{font-size:12px!important;line-height:1.25!important}
 .bike-sheet-section .bike-table td.bike-patrol-times{font-size:11px!important;line-height:1.35!important}
 .bike-sheet-section .report-foot,.bike-sheet-section .report-page-note{font-size:10px!important;line-height:1.3!important}
 /* Branch follow-up PDF only: centered A4 page with equal side margins and ten rows. */
  @page branch-followup{size:A4 portrait;margin:2mm 3mm 1mm 3mm!important}
  @media print{
   .branch-pdf-mode .branch-sheet-section{page:branch-followup!important;box-sizing:border-box!important;width:204mm!important;min-width:204mm!important;max-width:204mm!important;height:294mm!important;min-height:294mm!important;max-height:294mm!important;margin:0!important;padding:2mm 0!important;left:auto!important;right:auto!important;transform:none!important;overflow:visible!important}
   .branch-pdf-mode .branch-sheet-section .branch-table-wrap{flex:1 1 auto!important;min-height:0!important;width:100%!important}
   .branch-pdf-mode .branch-sheet-section .branch-table{width:100%!important;height:100%!important;table-layout:fixed!important}
   .branch-pdf-mode .branch-sheet-section .branch-table tbody tr{height:19mm!important;min-height:19mm!important;break-inside:avoid!important;page-break-inside:avoid!important}
   .branch-pdf-mode .branch-sheet-section .branch-table tbody td{height:19mm!important;min-height:19mm!important;padding:3px 4px!important;vertical-align:middle!important}
  }
 /* Unified A4 print safe area: symmetric side margins and visible breathing room above the DEEB masthead. */
 @page{size:A4 portrait;margin:2mm 3mm 1mm!important}
 @media print{
  html,body{width:auto!important;min-width:0!important;max-width:none!important;margin:0!important;padding:0!important;overflow:visible!important}
  .branch-sheet-section,.bike-sheet-section,.written-page,main.sheet{box-sizing:border-box!important;width:204mm!important;min-width:204mm!important;max-width:204mm!important;margin-left:auto!important;margin-right:auto!important}
  .branch-sheet-section{padding-top:4mm!important}
  .bike-sheet-section{padding-top:6mm!important}
  .written-page{padding-top:0!important}
  main.sheet{padding:4mm 3mm 0!important}
  .brand{margin-top:2mm!important}
 }
  /* Final branch-follow-up layout: reserve footer space and fit ten body rows inside its named A4 page. */
 @page branch-followup{size:A4 portrait;margin:1mm!important}
 .branch-sheet-section{
  display:flex!important;flex-direction:column!important;box-sizing:border-box!important;
  width:208mm!important;min-width:208mm!important;max-width:208mm!important;
  height:295mm!important;min-height:295mm!important;max-height:295mm!important;
  margin:0 auto!important;padding:1mm 0!important;overflow:hidden!important;
  page:branch-followup!important;break-inside:avoid!important;page-break-inside:avoid!important;
 }
 .branch-sheet-section .brand{flex:0 0 auto!important;margin:2mm 0 3mm!important;padding-bottom:2mm!important}
 .branch-sheet-section .bike-report-heading{flex:0 0 auto!important;margin:2mm 0 3mm!important;padding:1mm 2mm!important}
 .branch-sheet-section .bike-report-heading h1{margin:1mm 0!important;padding:2mm 5mm!important;line-height:1.25!important}
 .branch-sheet-section .period{display:flex!important;flex:0 0 17mm!important;align-items:center!important;justify-content:center!important;box-sizing:border-box!important;width:100%!important;height:17mm!important;min-height:17mm!important;margin:0 0 2mm!important;padding:2mm!important;line-height:1.3!important;overflow:hidden!important}
 .branch-sheet-section .branch-table-wrap{display:block!important;flex:1 1 auto!important;width:100%!important;min-height:0!important;overflow:hidden!important}
 .branch-sheet-section .branch-table{display:table!important;width:100%!important;height:100%!important;table-layout:fixed!important;border-collapse:collapse!important}
 .branch-sheet-section .branch-table thead{display:table-header-group!important}
 .branch-sheet-section .branch-table thead tr,.branch-sheet-section .branch-table thead th{height:11mm!important;min-height:11mm!important;padding:2mm 1mm!important;line-height:1.25!important;vertical-align:middle!important}
 .branch-sheet-section .branch-table tbody tr{height:18mm!important;min-height:18mm!important;break-inside:avoid!important;page-break-inside:avoid!important}
 .branch-sheet-section .branch-table tbody td{height:18mm!important;min-height:18mm!important;padding:1mm!important;line-height:1.3!important;vertical-align:middle!important;overflow-wrap:anywhere!important}
 .branch-sheet-section .foot{display:flex!important;flex:0 0 auto!important;align-items:center!important;justify-content:space-between!important;min-height:7mm!important;margin:2mm 0 0!important;padding:1.5mm 0 0!important;line-height:1.2!important;break-inside:avoid!important;page-break-inside:avoid!important}

/* Daily and memo: true edge-to-edge A4, natural content height, no forced stretching. */
  @page deeb-written-report{size:A4 portrait!important;margin:0!important}
  @media print{
   html,body{box-sizing:border-box!important;width:210mm!important;min-width:210mm!important;max-width:210mm!important;margin:0!important;padding:0!important;position:static!important;transform:none!important;overflow:visible!important}
   html body .written-page{page:deeb-written-report!important;box-sizing:border-box!important;width:210mm!important;min-width:210mm!important;max-width:210mm!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:0!important;position:static!important;left:auto!important;right:auto!important;transform:none!important;overflow:visible!important;break-inside:auto!important;page-break-inside:auto!important;break-after:page!important;page-break-after:always!important}
   html body .written-page:last-child{break-after:auto!important;page-break-after:auto!important}
   html body .written-page .written-inner{display:block!important;box-sizing:border-box!important;width:210mm!important;height:auto!important;min-height:0!important;max-height:none!important;padding:0!important;margin:0!important}
   html body .written-page .report-body{display:block!important;box-sizing:border-box!important;flex:none!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:3mm!important;font-size:14pt!important;line-height:1.55!important}
   html body .written-page .foot{display:flex!important;flex:none!important;margin:3mm 0 0!important;padding:2mm 0 0!important}
   html body .elaraby-official-header{box-sizing:border-box!important;width:210mm!important;min-height:0!important;height:auto!important;padding:2mm 0 3mm!important;margin:0 0 2mm!important}
   html body .written-page h1{margin:2mm 0 3mm!important}
   html body .written-page .meta{margin:0 0 3mm!important}
  }
`+"</style>"));

 $("#saveReportImage").onclick=async()=>{const d=get(),hasBikeReport=$("#reportType").value==="bike_patrols"&&cache.some(x=>x.entity_type==="bikes"&&!x.is_archived);if(!d.length&&!hasBikeReport){toast("لا توجد سجلات في الفترة المحددة");return;}const native=window.DEEBNativePlugins?.FileExport;if(!native||!native.saveHtmlAsImages){toast("حفظ التقرير في معرض الصور متاح من تطبيق DEEB على أندرويد");return;}const button=$("#saveReportImage");button.disabled=true;button.textContent="جارٍ تجهيز الصورة...";try{await archiveCurrentReport();const result=$("#reportType").value==="incidents"?(await prepareReport(d),await native.saveHtmlAsImages({html:finalReportHtml(d),name:"DEEB-report"})):await native.saveHtmlAsImages({html:reportCoordinatesOnly(readableReportHtml(printHtml(d)),d),name:"DEEB-report"});if(result?.saved!==true||!Number.isInteger(result.count)||result.count<1)throw new Error("لم يؤكد النظام حفظ صورة واحدة على الأقل.");toast("تم حفظ "+result.count+" صورة في معرض الصور داخل Pictures/DEEB");}catch(e){toast("تعذر حفظ صورة التقرير: "+(e.message||e));}finally{button.disabled=false;button.textContent="حفظ التقرير صورة";}};
 let archivedReportKey="",archivedReportPromise=null;
 const archiveCurrentReport=async()=>{
  const d=get(),type=$("#reportType").value||"all",from=$("#fromDate").value,to=$("#toDate").value;
  await prepareReport(d);
  const html=finalReportHtml(d,false);
  const key=[type,from,to,selectedBikeReport||"all",selectedArchivedRecordId||"",selectedArchiveIds.slice().sort().join(","),d.map(x=>x.id+":"+x.updated_at).join("|")].join("::");
  let fingerprint=2166136261;
  for(let i=0;i<key.length;i++){fingerprint^=key.charCodeAt(i);fingerprint=Math.imul(fingerprint,16777619);}
  const dedupeKey="deeb-report-"+(fingerprint>>>0).toString(16);
  if(key===archivedReportKey&&archivedReportPromise)return archivedReportPromise;
  archivedReportKey=key;
  archivedReportPromise=DebooDB.archiveReport({title:(type==="all"?"التقرير الشامل":labels[type]||type),report_type:type,from_date:from,to_date:to,html,dedupe_key:dedupeKey,meta:{record_count:d.length,data:d,selected_bike_report:selectedBikeReport}}).catch(error=>{if(archivedReportKey===key){archivedReportKey="";archivedReportPromise=null;}throw error;});
  return archivedReportPromise;
 };
 // The incidents report uses the emergency report design; its photos must be read first.
 const prepareReport=async d=>{if($("#reportType").value==="incidents")await window.EmergencyReports.prepareIncidents(d);};
 const finalReportHtml=(d,withPhotos=true)=>$("#reportType").value==="incidents"?window.EmergencyReports.incidentsHtml(d,withPhotos):reportCoordinatesOnly(readableReportHtml(printHtml(d)),d);
 const buildArchivedReportHtml=async item=>{
  const snapshot=item?.snapshot||item||{},meta=snapshot.meta||{};
  const type=String(snapshot.report_type||item?.report_type||"all");
  if(type==="bike_map"){
   let html=String(snapshot.html||item?.html||"");
   const bike=String(meta.bike||"");
   const from=String(snapshot.from_date||item?.from_date||"");
   const to=String(snapshot.to_date||item?.to_date||"");
   const visits=Array.isArray(meta.data)?meta.data.filter(x=>{const p=x.payload||{},d=String(p.patrol_date||x.created_at||"").slice(0,10);return String(p.bike||"").trim()===bike&&(!from||d>=from)&&(!to||d<=to);}).sort((a,b)=>String(a.payload?.patrol_date||a.created_at||"").localeCompare(String(b.payload?.patrol_date||b.created_at||""))||comparePatrolTimes(a.payload?.patrol_time,b.payload?.patrol_time)):[];
   if(!Array.isArray(meta.data))return html;
   const points=visits.filter(x=>validCoordinatePair(x.payload?.lat,x.payload?.lng)).map(x=>({lat:Number(x.payload.lat),lng:Number(x.payload.lng),site:x.payload.site||x.payload.branch||x.payload.location||"موقع المرور",date:x.payload.patrol_date||String(x.created_at||"").slice(0,10),time:x.payload.patrol_time||""}));
   const json=JSON.stringify(points).replace(/</g,"\\u003c");
   if(html.includes("var pts="))html=html.replace(/var pts=\[[\s\S]*?\];function safe/, "var pts="+json+";function safe");
   const detailList=points.map((p,i)=>'<li><b>'+(i+1)+'. '+esc(p.site)+'</b><span>'+esc(p.date)+' — '+esc(p.time||"وقت غير مسجل")+'</span><small>'+p.lat.toFixed(6)+", "+p.lng.toFixed(6)+'</small></li>').join("");
   if(html.includes('<div class="deeb-map-details">'))html=html.replace(/<ol>[\s\S]*?<\/ol>/,'<ol>'+detailList+'</ol>');
   return html;
  }
  let source=Array.isArray(snapshot.data)?snapshot.data:Array.isArray(meta.data)?meta.data:null;
  if(!source){
   const from=String(snapshot.from_date||item?.from_date||""),to=String(snapshot.to_date||item?.to_date||"");
   source=data.filter(x=>(!type||type==="all"||x.entity_type===type)&&(!from||dayOf(x)>=from)&&(!to||dayOf(x)<=to));
   if(Number.isFinite(Number(meta.record_count))&&source.length!==Number(meta.record_count))return snapshot.html||item?.html||"";
  }
  if(type==="incidents")await window.EmergencyReports.prepareIncidents(source);
  const oldType=$("#reportType").value,oldFrom=$("#fromDate").value,oldTo=$("#toDate").value,oldBike=selectedBikeReport;
  try{
   $("#reportType").value=type==="all"?"":type;
   $("#fromDate").value=String(snapshot.from_date||item?.from_date||"");
   $("#toDate").value=String(snapshot.to_date||item?.to_date||"");
   selectedBikeReport=String(meta.selected_bike_report||"all");
   return type==="incidents"?finalReportHtml(source):reportCoordinatesOnly(readableReportHtml(printHtml(source)),source);
  }finally{
   $("#reportType").value=oldType;$("#fromDate").value=oldFrom;$("#toDate").value=oldTo;selectedBikeReport=oldBike;
  }
 };
 const openArchivedReportViewer=(item,html)=>{
  if(!item||!html){toast("بيانات التقرير المحفوظ غير متاحة.");return;}
  area.querySelector("#archiveReportViewer")?.remove();
  const viewer=document.createElement("div");
  viewer.id="archiveReportViewer";
  viewer.style.cssText="position:fixed;inset:0;z-index:99999;background:#f3f0e8;display:flex;flex-direction:column;padding:10px;gap:8px";
  viewer.innerHTML='<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:10px;background:#fff;border:1px solid #c9c1b2;border-radius:12px"><strong>'+esc(item.title||item.snapshot?.title||"التقرير المحفوظ")+'</strong><div style="display:flex;gap:7px;flex-wrap:wrap"><button type="button" class="primary" id="archiveViewerPrint">طباعة التقرير</button><button type="button" class="secondary" id="archiveViewerPdf">حفظ PDF</button><button type="button" class="secondary" id="archiveViewerImage">حفظ صورة</button><button type="button" class="secondary" id="archiveViewerClose">رجوع للأرشيف</button></div></div><iframe title="معاينة التقرير المحفوظ" style="width:100%;flex:1;min-height:0;background:#fff;border:1px solid #c9c1b2;border-radius:8px"></iframe>';
  area.appendChild(viewer);
  viewer.querySelector("iframe").srcdoc=html;
  const runPrint=async()=>{const native=window.DEEBNativePlugins?.FileExport;if(native?.printHtml){const result=await native.printHtml({html});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة.");}else{const w=window.open("","_blank");if(!w)throw new Error("تعذر فتح نافذة الطباعة.");w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(()=>w.print(),700);}toast("تم إرسال التقرير للطباعة.");};
  viewer.querySelector("#archiveViewerPrint").onclick=async()=>{try{await runPrint();}catch(e){toast("تعذرت الطباعة: "+(e?.message||e));}};
  viewer.querySelector("#archiveViewerPdf").onclick=async()=>{const native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsPdf){toast("حفظ PDF المباشر غير متاح في هذه النسخة.");return;}const b=viewer.querySelector("#archiveViewerPdf");b.disabled=true;try{const result=await native.saveHtmlAsPdf({html,name:exportName("DEEB-archive-"+item.id)});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ PDF.");toast("تم حفظ PDF في Downloads/DEEB.");}catch(e){toast("تعذر حفظ PDF: "+(e?.message||e));}finally{b.disabled=false;}};
  viewer.querySelector("#archiveViewerImage").onclick=async()=>{const native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsImages){toast("حفظ الصور غير متاح في هذه النسخة.");return;}const b=viewer.querySelector("#archiveViewerImage");b.disabled=true;try{const result=await native.saveHtmlAsImages({html,name:"DEEB-archive-"+item.id});if(result?.saved!==true||!Number.isInteger(result.count)||result.count<1)throw new Error("لم يؤكد النظام حفظ الصور.");toast("تم حفظ صور التقرير في Pictures/DEEB.");}catch(e){toast("تعذر حفظ الصور: "+(e?.message||e));}finally{b.disabled=false;}};
  viewer.querySelector("#archiveViewerClose").onclick=()=>viewer.remove();
 };
 $("#saveReportArchive").onclick=async()=>{try{await archiveCurrentReport();toast("تم حفظ التقرير في الأرشيف بنجاح.");}catch(e){toast("تعذر حفظ التقرير في الأرشيف: "+e.message);}};
 const sendReportToPrinter=async()=>{
  const button=$("#printReport");if(button.disabled)return;
  const d=get(),hasBikeReport=$("#reportType").value==="bike_patrols"&&cache.some(x=>x.entity_type==="bikes"&&!x.is_archived);
  if(!d.length&&!hasBikeReport){toast("لا توجد سجلات في الفترة المحددة");return;}
  button.disabled=true;const oldText=button.textContent;button.textContent="جارٍ تجهيز الطباعة...";
  try{
   await archiveCurrentReport();
   let outputHtml;
   if($("#reportType").value==="incidents"){await prepareReport(d);outputHtml=finalReportHtml(d);}
   else{
   const html=readableReportHtml(printHtml(d));
   outputHtml=reportCoordinatesOnly(html,d);}
   const printHtmlOutput=$("#reportType").value==="branch_patrols"?outputHtml.replace("<body>","<body class=\"branch-pdf-mode\">"):outputHtml;
   const native=window.DEEBNativePlugins?.FileExport;
   if(native?.printHtml){const result=await native.printHtml({html:printHtmlOutput});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة على الجهاز.");}
   else{const w=window.open("","_blank");if(!w)throw new Error("تعذر فتح نافذة الطباعة؛ اسمح بالنوافذ المنبثقة.");w.document.open();w.document.write(printHtmlOutput);w.document.close();w.focus();setTimeout(()=>w.print(),700);}
   toast("تم إرسال التقرير إلى خدمة الطباعة.");
  }catch(e){toast("تعذرت طباعة التقرير: "+(e?.message||e));}
  finally{button.disabled=false;button.textContent=oldText;}
 };
 $("#pdfReport").onclick=async()=>{const d=get(),hasBikeReport=$("#reportType").value==="bike_patrols"&&cache.some(x=>x.entity_type==="bikes"&&!x.is_archived);if(!d.length&&!hasBikeReport){toast("لا توجد سجلات في الفترة المحددة");return;}const button=$("#pdfReport"),native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsPdf){toast("حفظ PDF المباشر يحتاج تحديث نسخة التطبيق.");return;}button.disabled=true;const oldText=button.textContent;button.textContent="جارٍ حفظ PDF...";try{await archiveCurrentReport();await prepareReport(d);const html=$("#reportType").value==="incidents"?finalReportHtml(d):reportCoordinatesOnly(readableReportHtml(printHtml(d)),d);const result=await native.saveHtmlAsPdf({html,name:exportName("DEEB-report")});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ ملف PDF.");toast("تم حفظ ملف PDF في Downloads/DEEB.");}catch(e){toast("تعذر حفظ PDF: "+(e?.message||e));}finally{button.disabled=false;button.textContent=oldText;}};
 $("#printReport").onclick=async()=>sendReportToPrinter();
 $("#excelReport").onclick=async()=>{const d=get();if(!d.length){toast("لا توجد سجلات للتصدير");return;}const button=$("#excelReport");button.disabled=true;const oldText=button.textContent;button.textContent="جارٍ إنشاء Excel...";try{await archiveCurrentReport();const bytes=createXlsx(rowsForExport(d));await saveBinaryFile("DEEB-report.xlsx","application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",bytes);}catch(e){toast("تعذر إنشاء ملف Excel: "+(e.message||e));}finally{button.disabled=false;button.textContent=oldText;}};
 $("#csvReport").onclick=async()=>{const d=get();if(!d.length){toast("لا توجد سجلات للتصدير");return;}try{await archiveCurrentReport();}catch(e){toast("تعذر حفظ التقرير في الأرشيف: "+e.message);return;}const q=v=>"\""+String(v??"").replace(/"/g,'""')+"\"";const csv=rowsForExport(d).map(row=>row.map(q).join(",")).join("\r\n");saveFile("DEEB-report.csv","text/csv;charset=utf-8","\ufeff"+csv);};
 $("#approveReport").onclick=async()=>{try{const d=get();if(!d.length){toast("لا توجد سجلات لاعتمادها");return;}await archiveCurrentReport();await DebooDB.approve({title:"تقرير معتمد",created_at:new Date().toISOString(),report_type:$("#reportType").value,selected_bike_report:selectedBikeReport,from_date:$("#fromDate").value,to_date:$("#toDate").value,html:$("#reportType").value==="incidents"?finalReportHtml(d,false):reportCoordinatesOnly(readableReportHtml(printHtml(d)),d),data:d});toast("تم حفظ نسخة التقرير المعتمدة محليًا");}catch(e){toast("تعذر اعتماد التقرير: "+e.message);}};
 let archiveDateSelection="",archiveShiftSelection="",archiveTypeSelection="",archiveBranchSelection="",archiveBikeSelection="",archiveReportSelection="categories",archiveReportDateSelection="",archiveSearchText="",archiveDayBranch="";
 const showArchive=async()=>{
  $("#archivePanel")?.classList.remove("hidden");$("#reportSummary")?.parentElement?.classList.add("hidden");
  const [archived,approved,reportArchives]=await Promise.all([DebooDB.all({archived:true}),DebooDB.approvedReports(),DebooDB.reportArchives().then(async rows=>withoutApprovedCopies(rows,await DebooDB.approvedReports()))]),host=$("#archiveContent");
  reportArchives.forEach(item=>{const snapshot=item.snapshot||item,meta=snapshot.meta||(snapshot.meta={});if(String(snapshot.report_type||item.report_type)==="bike_map"&&!Array.isArray(meta.data)){const bike=String(meta.bike||"").trim(),from=String(snapshot.from_date||item.from_date||""),to=String(snapshot.to_date||item.to_date||""),records=[...data,...archived],seen=new Set();meta.data=records.filter(x=>x.entity_type==="bike_patrols"&&!x.is_deleted&&String(x.payload?.bike||"").trim()===bike).filter(x=>{const d=String(x.payload?.patrol_date||x.created_at||"").slice(0,10);return (!from||d>=from)&&(!to||d<=to)&&!seen.has(x.id)&&seen.add(x.id);}).map(x=>({id:x.id,created_at:x.created_at,payload:x.payload||{}}));}});
  const typeTitle=type=>({all:"التقرير الشامل",emergency_events:"تقرير حدث طارئ",archived_records:"السجلات المؤرشفة",written_reports:"التقرير اليومي",memos:"المذكرة",general_reports:"تقرير",branch_patrols:"متابعة الفروع",manager_rounds:"مرور المديرين",bike_map:"خرائط الدراجات",bike_patrols:"متابعة مرور الدراجات",bike_custom_gaps:"فترات عدم تسجيل المرور",bike_custom_hours:"أقل ساعات المرور",bike_custom_heat:"الخريطة الحرارية لساعات الذروة",bike_custom_site:"متابعة موقع حسب الساعة",bike_custom_bike:"نشاط دراجة محددة",bike_custom_all:"ملخص شاشة المتابعة الرقابية"}[type]||labels[type]||type);
  const getReportType=item=>String(item.snapshot?.report_type||item.report_type||"all");
  if(archiveReportSelection==="categories"){
   // كل نوع يمكن اختياره في مركز التقارير له قسم مقابل هنا، بالإضافة إلى خرائط الدراجات.
   const reportTypes=[...new Set([...ARCHIVE_DAY_TYPES,...reportArchives.map(getReportType),...approved.map(getReportType),"all","archived_records","bike_map","bike_patrols","emergency_events"])].filter(type=>type&&type!=="bikes").sort((a,b)=>typeTitle(a).localeCompare(typeTitle(b),"ar"));
   host.innerHTML=reportTypes.length?'<p class="muted archive-instruction">اختار نوع التقرير، وبعدها حدد التاريخ لعرض التقارير الخاصة باليوم المطلوب.</p><div class="archive-category-grid">'+reportTypes.map(type=>
    '<button type="button" class="archive-category" data-archive-category="'+esc(type)+'"><strong>'+esc(typeTitle(type))+'</strong><span>عرض التقارير حسب التاريخ</span></button>'
   ).join("")+'</div>':'<div class="empty">لا توجد تقارير أو سجلات مؤرشفة حتى الآن.</div>';
   host.querySelectorAll("[data-archive-category]").forEach(button=>button.onclick=()=>{archiveReportSelection=button.dataset.archiveCategory;showArchive();});
   return;
  }
  if(archiveReportSelection==="emergency_events"){
   const events=(await DebooDB.allWithArchive()).filter(x=>x.entity_type==="emergency_events"&&!x.is_deleted);
   const day=archiveReportDateSelection,found=events.filter(x=>String(x.payload?.event_at||"").slice(0,10)===day);
   const days=[...new Set(events.map(x=>String(x.payload?.event_at||"").slice(0,10)).filter(Boolean))].sort().reverse();
   host.innerHTML='<div class="archive-category-back"><button type="button" class="secondary" id="archiveBackToTypes">العودة لأنواع التقارير</button></div>'+
    '<div class="field archive-date-picker"><label for="archiveReportDate">اختار تاريخ التقرير المطلوب</label><input id="archiveReportDate" type="date" value="'+esc(day)+'"></div>'+
    (days.length?'<p class="muted">أيام فيها تقارير: '+days.slice(0,10).map(d=>'<bdi>'+esc(d)+'</bdi>').join(" • ")+'</p>':'')+
    (found.length?found.map(x=>'<div class="er-row"><div><b>'+esc(x.payload.report_no)+'</b><br>'+esc(x.payload.event_type)+' — '+esc(x.payload.branch)+'</div><div class="actions"><button type="button" class="primary" data-open-event="'+esc(x.id)+'">فتح التقرير</button></div></div>').join("")
     :'<div class="empty">'+(day?'لا توجد تقارير حدث طارئ في التاريخ المحدد.':'اختار التاريخ علشان تظهر تقارير اليوم ده.')+'</div>');
   $("#archiveBackToTypes").onclick=()=>{archiveReportSelection="categories";archiveReportDateSelection="";showArchive();};
   $("#archiveReportDate").onchange=e=>{archiveReportDateSelection=e.target.value;showArchive();};
   host.querySelectorAll("[data-open-event]").forEach(b=>b.onclick=()=>window.EmergencyReports.view(b.dataset.openEvent));
   return;
  }
  if(archiveReportSelection!=="archived_records"){
   const type=archiveReportSelection;
   const saved=reportArchives.filter(x=>String(x.snapshot?.report_type||x.report_type||"all")===type);
   const approvedForType=approved.filter(x=>getReportType(x)===type);
   const selectedDate=archiveReportDateSelection;
   const inSelectedDate=item=>{
    if(!selectedDate)return false;
    const snapshot=item.snapshot||item,meta=snapshot.meta||item.meta||{};
    const from=String(item.from_date||snapshot.from_date||"").slice(0,10);
    const to=String(item.to_date||snapshot.to_date||"").slice(0,10);
    if(from||to)if((!from||selectedDate>=from)&&(!to||selectedDate<=to))return true;
    const rows=Array.isArray(meta.data)?meta.data:(Array.isArray(snapshot.data)?snapshot.data:[]);const dates=rows.map(row=>String(row.payload?.work_date||row.payload?.patrol_date||row.payload?.incident_date||row.payload?.report_date||row.payload?.absence_date||row.payload?.handover_date||row.payload?.emergency_date||row.created_at||"").slice(0,10)).filter(Boolean);
    return dates.includes(selectedDate)||String(item.created_at||"").slice(0,10)===selectedDate;
   };
   const search=archiveSearchText.trim().toLocaleLowerCase("ar");
   const matches=item=>inSelectedDate(item)&&(!search||[item.title,item.report_type,item.created_at,item.from_date,item.to_date,JSON.stringify(item.snapshot||{}),JSON.stringify(item.meta||{})].join(" ").toLocaleLowerCase("ar").includes(search));
   const rowsOf=item=>{const s=item.snapshot||item,m=s.meta||item.meta||{};return Array.isArray(m.data)?m.data:Array.isArray(s.data)?s.data:[];};
   const inBranch=item=>!archiveDayBranch||rowsOf(item).some(row=>branchOf(row)===archiveDayBranch);
   const savedOfDay=saved.filter(matches),approvedOfDay=approvedForType.filter(matches);
   const recordsOfDay=selectedDate?archived.filter(x=>x.entity_type===type&&dayOf(x)===selectedDate):[];
   const dayBranches=[...new Set([...recordsOfDay,...savedOfDay.flatMap(rowsOf),...approvedOfDay.flatMap(rowsOf)].map(branchOf).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar"));
   if(!dayBranches.includes(archiveDayBranch))archiveDayBranch="";
   const savedForDate=savedOfDay.filter(inBranch);
   const approvedForDate=approvedOfDay.filter(inBranch);
   const archivedForDate=recordsOfDay.filter(x=>!archiveDayBranch||branchOf(x)===archiveDayBranch);
   const savedRows=savedForDate.map(x=>'<tr><td>'+esc(x.title||typeTitle(type))+'</td><td>'+esc(String(x.created_at||"").replace("T"," ").slice(0,16))+'</td><td>'+esc((x.from_date||"—")+" — "+(x.to_date||"—"))+'</td><td><button class="tiny primary" data-print-report-archive="'+esc(x.id)+'">فتح التقرير</button> <button class="tiny" data-pdf-report-archive="'+esc(x.id)+'">حفظ PDF</button> <button class="tiny" data-image-report-archive="'+esc(x.id)+'">حفظ صورة</button></td></tr>').join("");
   const approvedRows=approvedForDate.map(x=>'<tr><td>'+esc(x.snapshot?.title||x.title||"تقرير DEEB")+' <strong>✓ معتمد</strong></td><td>'+esc(String(x.created_at||"").replace("T"," ").slice(0,16))+'</td><td><button class="tiny primary" data-print-approved="'+esc(x.id)+'">فتح التقرير</button> <button class="tiny" data-pdf-approved="'+esc(x.id)+'">حفظ PDF</button> <button class="tiny" data-image-approved="'+esc(x.id)+'">حفظ صورة</button></td></tr>').join("");
   host.innerHTML='<div class="archive-category-back"><button type="button" class="secondary" id="archiveBackToTypes">العودة لأنواع التقارير</button></div>'+
    '<div class="field archive-date-picker"><label for="archiveReportDate">اختار تاريخ التقرير المطلوب</label><input id="archiveReportDate" type="date" value="'+esc(selectedDate)+'"></div>'+
    (dayBranches.length?'<div class="field"><label for="archiveDayBranch">الفرع</label><select id="archiveDayBranch"><option value="">كل الفروع</option>'+dayBranches.map(n=>'<option value="'+esc(n)+'"'+(n===archiveDayBranch?' selected':'')+'>'+esc(n)+'</option>').join("")+'</select></div>':'')+
    (selectedDate?
      (savedForDate.length||approvedForDate.length||archivedForDate.length?
       (savedForDate.length?'<h4>التقارير المحفوظة</h4><div class="table-wrap"><table><thead><tr><th>التقرير</th><th>تاريخ الحفظ</th><th>الفترة</th><th>الإجراءات</th></tr></thead><tbody>'+savedRows+'</tbody></table></div>':'')+
       (approvedForDate.length?'<h4>نسخ التقارير المعتمدة</h4><div class="table-wrap"><table><thead><tr><th>التقرير</th><th>تاريخ الاعتماد</th><th>الإجراءات</th></tr></thead><tbody>'+approvedRows+'</tbody></table></div>':'')+
       (archivedForDate.length?'<h4>السجلات المؤرشفة في التاريخ المحدد</h4><div class="table-wrap"><table><thead><tr><th>القسم</th><th>عدد السجلات</th><th>التاريخ</th><th>الإجراء</th></tr></thead><tbody><tr><td>'+esc(typeTitle(type))+'</td><td>'+archivedForDate.length+'</td><td>'+esc(selectedDate)+'</td><td><button type="button" class="tiny primary" id="openArchivedDateReport">فتح التقرير</button> <button type="button" class="tiny" id="pdfArchivedDateReport">حفظ PDF</button> <button type="button" class="tiny" id="imageArchivedDateReport">حفظ صورة</button></td></tr></tbody></table></div>':'')
       :'<div class="empty">لا توجد بيانات محفوظة من هذا النوع في التاريخ المحدد.</div>')
      :'<div class="empty">اختار التاريخ علشان تظهر التقارير والسجلات الخاصة باليوم ده.</div>');
   $("#archiveBackToTypes").onclick=()=>{archiveReportSelection="categories";archiveReportDateSelection="";archiveSearchText="";showArchive();};
   $("#archiveDayBranch")?.addEventListener("change",e=>{archiveDayBranch=e.target.value;showArchive();});
   $("#archiveReportDate").onchange=e=>{archiveReportDateSelection=e.target.value;showArchive();};
   const buildArchivedRecordsReport=async()=>{
    if(!archivedForDate.length)return "";
    if(type==="incidents")await window.EmergencyReports.prepareIncidents(archivedForDate);
    const oldType=$("#reportType").value,oldFrom=$("#fromDate").value,oldTo=$("#toDate").value,oldBike=selectedBikeReport;
    try{$("#reportType").value=type;$("#fromDate").value=selectedDate;$("#toDate").value=selectedDate;selectedBikeReport="all";return finalReportHtml(archivedForDate);}
    finally{$("#reportType").value=oldType;$("#fromDate").value=oldFrom;$("#toDate").value=oldTo;selectedBikeReport=oldBike;}
   };
   const exportArchivedRecords=async(kind)=>{
    const html=await buildArchivedRecordsReport();if(!html){toast("لا توجد بيانات لإنشاء التقرير.");return;}
    const native=window.DEEBNativePlugins?.FileExport;if(!native){toast("خدمة حفظ الملفات غير متاحة.");return;}
    try{if(kind==="pdf"&&native.saveHtmlAsPdf){const result=await native.saveHtmlAsPdf({html,name:exportName("DEEB-archive-"+type+"-"+selectedDate)});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ PDF.");toast("تم حفظ PDF في Downloads/DEEB.");}
    else if(kind==="image"&&native.saveHtmlAsImages){const result=await native.saveHtmlAsImages({html,name:"DEEB-archive-"+type+"-"+selectedDate});if(result?.saved!==true||!Number.isInteger(result.count)||result.count<1)throw new Error("لم يؤكد النظام حفظ الصور.");toast("تم حفظ صور التقرير في Pictures/DEEB.");}
    else if(native.printHtml){const result=await native.printHtml({html});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة.");toast("تم إرسال التقرير للطباعة.");}else throw new Error("ميزة الحفظ غير متاحة.");}catch(e){toast("تعذر تجهيز التقرير: "+(e?.message||e));}
   };
   $("#openArchivedDateReport")?.addEventListener("click",async()=>openArchivedReportViewer({title:typeTitle(type)+" - "+selectedDate,report_type:type,from_date:selectedDate,to_date:selectedDate,meta:{data:archivedForDate}},await buildArchivedRecordsReport()));
   $("#pdfArchivedDateReport")?.addEventListener("click",()=>exportArchivedRecords("pdf"));
   $("#imageArchivedDateReport")?.addEventListener("click",()=>exportArchivedRecords("image"));
   const exportItem=async(item,kind,button)=>{
    const html=await buildArchivedReportHtml(item);
    if(!html){toast("بيانات التقرير المؤرشف غير متاحة.");return;}
    const native=window.DEEBNativePlugins?.FileExport;
    if(!native){toast("خدمة حفظ الملفات غير متاحة.");return;}
    button.disabled=true;const old=button.textContent;button.textContent="جارٍ التجهيز...";
    try{
     if(kind==="pdf"&&native.saveHtmlAsPdf){const result=await native.saveHtmlAsPdf({html,name:exportName("DEEB-archive-"+item.id)});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ PDF.");toast("تم حفظ PDF في Downloads/DEEB.");}
     else if(kind==="image"&&native.saveHtmlAsImages){const result=await native.saveHtmlAsImages({html,name:"DEEB-archive-"+item.id});if(result?.saved!==true||!Number.isInteger(result.count)||result.count<1)throw new Error("لم يؤكد النظام حفظ الصور.");toast("تم حفظ صور التقرير في Pictures/DEEB.");}
     else if(native.printHtml){const result=await native.printHtml({html});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة.");toast("اختر حفظ PDF من نافذة الطباعة.");}
     else throw new Error("ميزة الحفظ غير متاحة.");
    }catch(e){toast("تعذر الحفظ: "+(e?.message||e));}
    finally{button.disabled=false;button.textContent=old;}
   };
   host.querySelectorAll("[data-print-report-archive]").forEach(btn=>btn.onclick=async()=>{const item=savedForDate.find(x=>String(x.id)===btn.dataset.printReportArchive);openArchivedReportViewer(item,await buildArchivedReportHtml(item));});
   host.querySelectorAll("[data-pdf-report-archive]").forEach(btn=>btn.onclick=()=>exportItem(savedForDate.find(x=>String(x.id)===btn.dataset.pdfReportArchive),"pdf",btn));
   host.querySelectorAll("[data-image-report-archive]").forEach(btn=>btn.onclick=()=>exportItem(savedForDate.find(x=>String(x.id)===btn.dataset.imageReportArchive),"image",btn));
   host.querySelectorAll("[data-print-approved]").forEach(btn=>btn.onclick=async()=>{const item=approvedForDate.find(x=>String(x.id)===btn.dataset.printApproved);openArchivedReportViewer(item,await buildArchivedReportHtml(item));});
   host.querySelectorAll("[data-pdf-approved]").forEach(btn=>btn.onclick=()=>{const item=approvedForDate.find(x=>String(x.id)===btn.dataset.pdfApproved);exportItem(item||null,"pdf",btn);});
   host.querySelectorAll("[data-image-approved]").forEach(btn=>btn.onclick=()=>{const item=approvedForDate.find(x=>String(x.id)===btn.dataset.imageApproved);exportItem(item||null,"image",btn);});
   return;
  }
  const dates=[...new Set(archived.map(dayOf).filter(Boolean))].sort((a,b)=>b.localeCompare(a));
  const shifts=[...new Set(archived.map(x=>String(x.payload?.shift||x.payload?.shift_name||"غير محدد")))].sort();
const branches=[...new Set(archived.map(x=>String(x.payload?.branch||x.branch_id||"غير محدد"))) ].sort();
  const bikes=[...new Set([...data.filter(x=>x.entity_type==="bikes").map(x=>String(x.payload?.number||"").trim()),...archived.filter(x=>x.entity_type==="bike_patrols").map(x=>String(x.payload?.bike||"").trim())].filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar",{numeric:true}));
  const searchNeedle=archiveSearchText.trim().toLocaleLowerCase("ar");
  const matchesArchiveSearch=x=>!searchNeedle||[x.title,x.report_type,x.entity_type,x.created_at,x.from_date,x.to_date,JSON.stringify(x.payload||{}),JSON.stringify(x.meta||{})].join(" ").toLocaleLowerCase("ar").includes(searchNeedle);
  const filtered=archived.filter(x=>(!archiveDateSelection||dayOf(x)===archiveDateSelection)&&(!archiveShiftSelection||String(x.payload?.shift||x.payload?.shift_name||"غير محدد")===archiveShiftSelection)&&(!archiveTypeSelection||x.entity_type===archiveTypeSelection)&&(!archiveBranchSelection||String(x.payload?.branch||x.branch_id||"غير محدد")===archiveBranchSelection)&&(!archiveBikeSelection||(x.entity_type==="bike_patrols"&&String(x.payload?.bike||"").trim()===archiveBikeSelection))&&matchesArchiveSearch(x));
  host.innerHTML=(archived.length||approved.length||reportArchives.length)?`<div class="field archive-search"><label for="archiveSearchInput">بحث في الأرشيف</label><input id="archiveSearchInput" type="search" value="${esc(archiveSearchText)}" placeholder="ابحث باسم التقرير أو التاريخ أو الدراجة أو التفاصيل"></div>${reportArchives.length?`<div class="field"><label>اختيار أرشيف التقارير</label><select id="archiveReportFilter"><option value="all" ${archiveReportSelection==="all"?"selected":""}>كل التقارير</option>${[...new Set(reportArchives.map(x=>String(x.report_type||"all")).filter(type=>type!=="all"))].sort().map(type=>`<option value="${esc(type)}" ${archiveReportSelection===type?"selected":""}>${esc(type==="bike_map"?"خرائط الدراجات":labels[type]||type)}</option>`).join("")}</select></div>${(archiveReportSelection==="all"||archiveReportSelection==="bike_map")&&reportArchives.some(x=>x.report_type==="bike_map")?`<h4>أرشيف خرائط الدراجات</h4><div class="table-wrap"><table><thead><tr><th>التقرير</th><th>تاريخ الحفظ</th><th>الفترة</th><th>إجراء</th></tr></thead><tbody>${reportArchives.filter(x=>x.report_type==="bike_map"&&matchesArchiveSearch(x)).map(x=>`<tr><td>${esc(x.title)}</td><td>${esc(String(x.created_at||"").replace("T"," ").slice(0,16))}</td><td>${esc((x.from_date||"—")+" — "+(x.to_date||"—"))}</td><td><button class="tiny" data-print-report-archive="${x.id}">عرض / طباعة</button> <button class="tiny" data-pdf-report-archive="${x.id}">حفظ PDF</button> <button class="tiny" data-image-report-archive="${x.id}">حفظ صورة</button></td></tr>`).join("")}</tbody></table></div>`:""}${reportArchives.some(x=>x.report_type!=="bike_map"&&(archiveReportSelection==="all"||x.report_type===archiveReportSelection))?`<h4>التقارير المحفوظة</h4><div class="table-wrap"><table><thead><tr><th>التقرير</th><th>تاريخ الحفظ</th><th>الفترة</th><th>إجراء</th></tr></thead><tbody>${reportArchives.filter(x=>x.report_type!=="bike_map"&&(archiveReportSelection==="all"||x.report_type===archiveReportSelection)&&matchesArchiveSearch(x)).map(x=>`<tr><td>${esc(x.title)}</td><td>${esc(String(x.created_at||"").replace("T"," ").slice(0,16))}</td><td>${esc((x.from_date||"—")+" — "+(x.to_date||"—"))}</td><td><button class="tiny" data-print-report-archive="${x.id}">عرض / طباعة</button> <button class="tiny" data-pdf-report-archive="${x.id}">حفظ PDF</button> <button class="tiny" data-image-report-archive="${x.id}">حفظ صورة</button></td></tr>`).join("")}</tbody></table></div>`:""}`:""}${approved.length?`<h4>التقارير المعتمدة المحفوظة</h4><div class="table-wrap"><table><thead><tr><th>التقرير</th><th>تاريخ الحفظ</th><th>إجراء</th></tr></thead><tbody>${approved.filter(matchesArchiveSearch).slice().sort((a,b)=>String(b.created_at||"").localeCompare(String(a.created_at||""))).map(x=>`<tr><td>${esc(x.snapshot?.title||x.title||"تقرير DEEB")}</td><td>${esc(String(x.created_at||"").replace("T"," ").slice(0,16))}</td><td><button class="tiny" data-print-approved="${x.id}">عرض / طباعة</button> <button class="tiny" data-pdf-approved="${x.id}">حفظ PDF</button> <button class="tiny" data-image-approved="${x.id}">حفظ صورة</button></td></tr>`).join("")}</tbody></table></div>`:""}${archived.length?`<h4>أرشيف المتابعات والسجلات</h4><div class="actions"><button type="button" class="primary" id="createSelectedArchiveReport">إنشاء تقرير بالمتابعات المحددة</button><span class="muted">يمكنك تحديد سجلات من تواريخ مختلفة.</span></div><div class="inline archive-filters"><div class="field"><label>تصفية بالتاريخ</label><select id="archiveDateFilter"><option value="">كل التواريخ</option>${dates.map(v=>`<option value="${esc(v)}" ${v===archiveDateSelection?"selected":""}>${esc(v)}</option>`).join("")}</select></div><div class="field"><label>تصفية بالشفت</label><select id="archiveShiftFilter"><option value="">كل الشفتات</option>${shifts.map(v=>`<option value="${esc(v)}" ${v===archiveShiftSelection?"selected":""}>${esc(v)}</option>`).join("")}</select></div><div class="field"><label>تصفية بنوع المتابعة</label><select id="archiveTypeFilter"><option value="">كل الأنواع</option>${Object.entries(labels).map(([k,v])=>`<option value="${esc(k)}" ${k===archiveTypeSelection?"selected":""}>${esc(v)}</option>`).join("")}</select></div><div class="field"><label>تصفية بالفرع</label><select id="archiveBranchFilter"><option value="">كل الفروع</option>${branches.map(v=>`<option value="${esc(v)}" ${v===archiveBranchSelection?"selected":""}>${esc(v)}</option>`).join("")}</select></div><div class="field"><label>اختيار الدراجة</label><select id="archiveBikeFilter"><option value="">كل الدراجات</option>${bikes.map(v=>`<option value="${esc(v)}" ${v===archiveBikeSelection?"selected":""}>الدراجة ${esc(v)}</option>`).join("")}</select></div></div><p class="muted">عدد السجلات المعروضة: ${filtered.length} — كل سجل مرتبط بتاريخ وشفت محددين.</p><div class="table-wrap"><table><thead><tr><th>اختيار</th><th>القسم</th><th>التاريخ</th><th>الشفت</th><th>التفاصيل</th><th>إجراء</th></tr></thead><tbody>${filtered.map(x=>'<tr><td><input type="checkbox" data-select-archive="'+x.id+'" '+(selectedArchiveIds.includes(x.id)?"checked":"")+'></td><td>'+esc(labels[x.entity_type]||x.entity_type)+'</td><td>'+esc(dayOf(x))+'</td><td>'+esc(x.payload?.shift||x.payload?.shift_name||"غير محدد")+'</td><td>'+esc(detailRows(x).map(v=>v.join(": ")).join(" | "))+'</td><td><button class="tiny" data-print-archived="'+x.id+'">طباعة التقرير</button> <button class="tiny" data-edit-archived="'+x.id+'">مراجعة / تعديل</button> <button class="tiny" data-restore-record="'+x.id+'">استعادة</button></td></tr>').join("")||'<tr><td colspan="6">لا توجد سجلات لهذا التاريخ والشفت.</td></tr>'}</tbody></table></div>`:""}`:"<div class=\"empty\">لا توجد تقارير أو سجلات مؤرشفة حتى الآن.</div>";
  host.insertAdjacentHTML("afterbegin", '<div class="card archive-overview"><h3>ملخص الأرشيف</h3>'+stats([["التقارير المحفوظة",reportArchives.length],["خرائط الدراجات",reportArchives.filter(x=>x.report_type==="bike_map").length],["النسخ المعتمدة",approved.length],["السجلات المؤرشفة",archived.length]])+'</div>');
  if(!$("#archiveReportFilter"))host.insertAdjacentHTML("afterbegin", `<div class="field"><label>اختيار أرشيف التقارير</label><select id="archiveReportFilter"><option value="all" ${archiveReportSelection==="all"?"selected":""}>كل التقارير</option>${[...new Set(reportArchives.map(x=>String(x.report_type||"all")).filter(type=>type!=="all"))].sort().map(type=>`<option value="${esc(type)}" ${archiveReportSelection===type?"selected":""}>${esc(type==="bike_map"?"خرائط الدراجات":labels[type]||type)}</option>`).join("")}</select></div>`);
   const archiveFilter=host.querySelector("#archiveReportFilter")?.closest(".field");const archiveFilterSlot=$("#archiveReportFilterSlot");if(archiveFilter&&archiveFilterSlot)archiveFilterSlot.replaceChildren(archiveFilter);
  if(archiveReportSelection==="bike_map"&&!reportArchives.some(x=>x.report_type==="bike_map"))host.insertAdjacentHTML("beforeend", '<div class="empty">لا توجد خرائط دراجات محفوظة حتى الآن. احفظ تقرير الخريطة أولًا.</div>');
  if(archiveReportSelection!=="all"&&archiveReportSelection!=="bike_map"&&!reportArchives.some(x=>x.report_type===archiveReportSelection))host.insertAdjacentHTML("beforeend", '<div class="empty">لا توجد تقارير من النوع المحدد محفوظة حتى الآن.</div>');
  host.querySelectorAll("[data-print-report-archive]").forEach(btn=>btn.onclick=async()=>{const item=reportArchives.find(x=>x.id===btn.dataset.printReportArchive),html=await buildArchivedReportHtml(item);if(!html){toast("بيانات التقرير المؤرشف غير متاحة للطباعة.");return;}try{const native=window.DEEBNativePlugins?.FileExport;if(native?.printHtml){const result=await native.printHtml({html});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة على الجهاز.");}else{const w=window.open("","_blank");if(!w)throw new Error("تعذر فتح نافذة الطباعة.");w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(()=>w.print(),700);}toast("تم تجهيز التقرير من قالب الطباعة الحالي وإرساله للطباعة.");}catch(e){toast("تعذرت طباعة التقرير المؤرشف: "+(e?.message||e));}});
   $("#archiveReportFilter")?.addEventListener("change",e=>{archiveReportSelection=e.target.value;showArchive();});
   $("#archiveSearchInput")?.addEventListener("input",async e=>{const position=e.target.selectionStart;archiveSearchText=e.target.value;await showArchive();const next=$("#archiveSearchInput");next?.focus();next?.setSelectionRange(position,position);});
   const saveArchivedImage=async(item,button)=>{const html=await buildArchivedReportHtml(item);if(!html){toast("بيانات التقرير المؤرشف غير متاحة.");return;}const native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsImages){toast("حفظ الصور متاح من تطبيق DEEB على أندرويد.");return;}button.disabled=true;const oldText=button.textContent;button.textContent="جارٍ حفظ الصور...";try{const result=await native.saveHtmlAsImages({html,name:"DEEB-archive-"+item.id});if(result?.saved!==true||!Number.isInteger(result.count)||result.count<1)throw new Error("لم يؤكد النظام حفظ الصور.");toast("تم حفظ "+result.count+" صورة في Pictures/DEEB.");}catch(e){toast("تعذر حفظ صور التقرير: "+(e?.message||e));}finally{button.disabled=false;button.textContent=oldText;}};
  const saveArchivedPdf=async(item,button)=>{const html=await buildArchivedReportHtml(item);if(!html){toast("بيانات التقرير المؤرشف غير متاحة.");return;}button.disabled=true;const oldText=button.textContent;button.textContent="جارٍ حفظ PDF...";try{const native=window.DEEBNativePlugins?.FileExport;if(native?.saveHtmlAsPdf){const result=await native.saveHtmlAsPdf({html,name:exportName("DEEB-archive-"+item.id)});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ PDF.");toast("تم حفظ PDF في Downloads/DEEB.");}else if(native?.printHtml){const result=await native.printHtml({html});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة.");toast("اختر حفظ PDF من نافذة الطباعة.");}else{const w=window.open("","_blank");if(!w)throw new Error("تعذر فتح نافذة الطباعة.");w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(()=>w.print(),700);toast("اختر حفظ PDF من نافذة الطباعة.");}}catch(e){toast("تعذر حفظ PDF: "+(e?.message||e));}finally{button.disabled=false;button.textContent=oldText;}};
  host.querySelectorAll("[data-pdf-report-archive]").forEach(btn=>btn.onclick=()=>saveArchivedPdf(reportArchives.find(x=>x.id===btn.dataset.pdfReportArchive),btn));
  host.querySelectorAll("[data-image-report-archive]").forEach(btn=>btn.onclick=()=>saveArchivedImage(reportArchives.find(x=>x.id===btn.dataset.imageReportArchive),btn));
  host.querySelectorAll("[data-pdf-approved]").forEach(btn=>{const item=approved.find(x=>x.id===btn.dataset.pdfApproved);const html=item?.snapshot?.html||(Array.isArray(item?.snapshot?.data)?readableReportHtml(reportHTML(item.snapshot.data)):"");btn.onclick=async()=>saveArchivedPdf(item?(String(item.snapshot?.report_type||item.report_type)==="incidents"?item:{...item,html}):null,btn);});
  host.querySelectorAll("[data-image-approved]").forEach(btn=>{const item=approved.find(x=>x.id===btn.dataset.imageApproved);const html=item?.snapshot?.html||(Array.isArray(item?.snapshot?.data)?readableReportHtml(reportHTML(item.snapshot.data)):"");btn.onclick=async()=>saveArchivedImage(item?(String(item.snapshot?.report_type||item.report_type)==="incidents"?item:{...item,html}):null,btn);});
  host.querySelectorAll("[data-print-approved]").forEach(btn=>btn.onclick=async()=>{const item=approved.find(x=>x.id===btn.dataset.printApproved),html=await buildArchivedReportHtml(item);if(!html){toast("لا توجد بيانات قابلة للطباعة في هذه النسخة المحفوظة.");return;}try{const native=window.DEEBNativePlugins?.FileExport;if(native?.printHtml){const result=await native.printHtml({html});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة على الجهاز.");}else{const w=window.open("","_blank");if(!w)throw new Error("تعذر فتح نافذة الطباعة؛ اسمح بالنوافذ المنبثقة.");w.document.open();w.document.write(html);w.document.close();w.focus();setTimeout(()=>w.print(),700);}toast("تم إرسال النسخة المحفوظة للطباعة.");}catch(e){toast("تعذرت طباعة النسخة المحفوظة: "+(e?.message||e));}});
  host.querySelectorAll("[data-select-archive]").forEach(input=>input.addEventListener("change",()=>{const id=input.dataset.selectArchive;if(input.checked&&!selectedArchiveIds.includes(id))selectedArchiveIds.push(id);else selectedArchiveIds=selectedArchiveIds.filter(x=>x!==id);}));
  $("#createSelectedArchiveReport")?.addEventListener("click",()=>{if(!selectedArchiveIds.length){toast("حدد متابعة واحدة على الأقل أولًا.");return;}const selected=archived.filter(x=>selectedArchiveIds.includes(x.id)),dates=selected.map(dayOf).filter(Boolean).sort();selectedArchivedRecordId="";$("#archivePanel").classList.add("hidden");$("#reportSummary").parentElement.classList.remove("hidden");$("#reportType").value="";if(dates.length){$("#fromDate").value=dates[0];$("#toDate").value=dates[dates.length-1];}refreshReport();toast("تم تجهيز تقرير بالمتابعات التي اخترتها.");});
  host.querySelectorAll("[data-print-archived]").forEach(btn=>btn.onclick=()=>{const record=archived.find(x=>x.id===btn.dataset.printArchived);if(!record)return;selectedArchiveIds=[];selectedArchivedRecordId=record.id;const date=dayOf(record);$("#fromDate").value=date;$("#toDate").value=date;$("#reportType").value=record.entity_type;$("#archivePanel").classList.add("hidden");$("#reportSummary").parentElement.classList.remove("hidden");refreshReport();$("#printReport").click();selectedArchivedRecordId="";});
  $("#archiveDateFilter")?.addEventListener("change",e=>{archiveDateSelection=e.target.value;showArchive();});
  $("#archiveShiftFilter")?.addEventListener("change",e=>{archiveShiftSelection=e.target.value;showArchive();});
  $("#archiveTypeFilter")?.addEventListener("change",e=>{archiveTypeSelection=e.target.value;showArchive();});
  $("#archiveBranchFilter")?.addEventListener("change",e=>{archiveBranchSelection=e.target.value;showArchive();});
  $("#archiveBikeFilter")?.addEventListener("change",e=>{archiveBikeSelection=e.target.value;showArchive();});
  host.querySelectorAll("[data-edit-archived]").forEach(btn=>btn.onclick=async()=>{const record=archived.find(x=>x.id===btn.dataset.editArchived);if(!record)return;const type=record.entity_type;$("#archivePanel").classList.add("hidden");$("#reportSummary").parentElement.classList.remove("hidden");render(["written_reports","memos","general_reports"].includes(type)?"writing":"follow");const tab=document.querySelector('.subnav [data-type="'+type+'"]');if(tab)tab.click();else{currentType=type;currentEdit=record;renderEntity(type);}currentEdit=record;renderEntity(type);$("#editor")?.scrollIntoView({behavior:"smooth",block:"start"});toast("تعديل السجل المؤرشف لن يلغي أرشفته أو يغيّر تاريخه.");});
  host.insertAdjacentHTML("afterbegin", '<div class="archive-category-back"><button type="button" class="secondary" id="archiveBackToTypes">العودة لأنواع التقارير</button></div>');
  $("#archiveBackToTypes").onclick=()=>{archiveReportSelection="categories";showArchive();};
  host.querySelectorAll("[data-restore-record]").forEach(btn=>btn.onclick=async()=>{if(!confirm("استعادة السجل إلى قائمة العمل؟"))return;try{await DebooDB.unarchive(btn.dataset.restoreRecord);await refresh();toast("تمت استعادة السجل");await showArchive();}catch(e){toast("تعذرت الاستعادة: "+e.message);}});
 };
 window.DEebOpenArchive=showArchive;
 $("#showArchive").onclick=()=>window.DEebOpenArchive();$("#closeArchive").onclick=()=>{$("#archivePanel").classList.add("hidden");$("#reportSummary").parentElement.classList.remove("hidden");};
}
// Android does not reliably rename a second file with the same name, so each export gets its own.
function exportName(base){const d=new Date(),n=v=>String(v).padStart(2,"0");return base+"-"+d.getFullYear()+n(d.getMonth()+1)+n(d.getDate())+"-"+n(d.getHours())+n(d.getMinutes())+n(d.getSeconds())+"-"+String(d.getMilliseconds()).padStart(3,"0");}
function reportHTML(d){const by={};d.forEach(x=>by[x.entity_type]=(by[x.entity_type]||0)+1);return `<h3>تقرير DEEB</h3><p class="muted">تاريخ الإنشاء: ${new Date().toLocaleString("ar-EG")} • عدد السجلات: ${d.length}</p>${stats(Object.entries(by).map(([k,v])=>[labels[k]||k,v]))}<div class="table-wrap"><table><thead><tr><th>القسم</th><th>التاريخ</th><th>ملخص</th></tr></thead><tbody>${d.map(x=>`<tr><td>${labels[x.entity_type]||x.entity_type}</td><td>${new Date(x.created_at).toLocaleString("ar-EG")}</td><td>${esc(Object.values(x.payload||{}).filter(Boolean).slice(0,4).join(" • "))}</td></tr>`).join("")}</tbody></table></div><p class="muted">المُعد: المستخدم المسجل حاليًا • الاعتماد والتوقيع: __________________</p>`}
async function settings(){area.innerHTML=`${pageHead("الإعدادات")}<div class="card"><h3>النسخ الاحتياطي والاستعادة</h3><p class="muted">إنشاء نسخة خارجية أو استعادة نسخة سابقة، وإدارة النسخ التلقائية من مكان واحد.</p><button class="secondary" type="button" id="settingsBackup">فتح النسخ الاحتياطي والاستعادة</button></div><div class="card"><h3>خريطة القمر الصناعي (Esri)</h3><p class="muted">اختياري: الصق مفتاح API من حسابك المجاني على location.arcgis.com لاستخدام خدمة Esri الرسمية مع أسماء الأماكن. المفتاح يُحفظ على هذا الجهاز فقط.</p><div class="field"><label for="esriKeyInput">مفتاح Esri</label><input id="esriKeyInput" type="password" autocomplete="off"></div><div class="actions"><button type="button" class="primary" id="esriKeySave">حفظ المفتاح</button><button type="button" class="secondary" id="esriKeyRemove">إزالة المفتاح</button></div><p id="esriKeyStatus" class="muted" role="status"></p></div><div class="card"><h3>وضع التشغيل الفردي</h3><p class="muted">يعمل DEEB محليًا على جهاز واحد دون حساب أو إنترنت. يظل هذا الوضع متاحًا حتى عند عدم إعداد اتصال الإدارة.</p><span class="pill">تخزين محلي IndexedDB</span><div class="actions"><button class="secondary" id="installAppBtn">تثبيت التطبيق على الجهاز</button><button class="secondary" id="storageCheckBtn">فحص مساحة التخزين</button><button class="secondary" id="storagePersistBtn">طلب حماية البيانات من الإزالة التلقائية</button></div><div id="deviceStatus" class="muted" aria-live="polite">جارٍ فحص حالة الجهاز...</div></div>
<div class="card" id="teamSetupCard" hidden><h3>تشغيل الإدارة على عدة أجهزة</h3><p class="muted">اربط الأجهزة بإدارة واحدة لمزامنة السجلات. الاتصال لا يبدأ إلا بعد إعداد مشروع Supabase وإنشاء حساب المدير الأول من لوحة Auth ثم تسجيل الدخول. لا تضع هنا أي مفتاح service-role؛ استخدم anon/public فقط.</p>
<div class="field"><label for="teamSupabaseUrl">رابط مشروع Supabase</label><input id="teamSupabaseUrl" type="url" placeholder="https://your-project.supabase.co" autocomplete="url"></div>
<div class="field"><label for="teamAnonKey">مفتاح anon / publishable</label><input id="teamAnonKey" type="password" placeholder="المفتاح العام للمشروع" autocomplete="off"></div>
<div class="actions"><button class="secondary" id="teamSaveConfig">حفظ إعداد الاتصال</button></div>
<div class="field"><label for="teamEmail">البريد الإلكتروني لحساب الإدارة</label><input id="teamEmail" type="email" autocomplete="username"></div>
<div class="field"><label for="teamPassword">كلمة المرور</label><input id="teamPassword" type="password" autocomplete="current-password"></div>
<div class="actions"><button class="primary" id="teamSignIn">تسجيل الدخول</button><button class="secondary" id="teamSignOut">تسجيل الخروج</button></div>
<p class="muted">إنشاء الإدارة لأول مرة متاح فقط لحساب المالك المعتمد مسبقًا من إعدادات Supabase، لمنع أي مستخدم عادي من الاستحواذ على الإدارة.</p><div class="field"><label for="teamOrganizationName">اسم الإدارة (لإنشاء الإدارة لأول مرة فقط)</label><input id="teamOrganizationName" placeholder="اسم إدارة الأمن"></div>
<div class="field"><label for="teamDisplayName">اسم مدير النظام</label><input id="teamDisplayName" placeholder="الاسم الظاهر"></div>
<div class="actions"><button class="secondary" id="teamBootstrap">إنشاء الإدارة لأول مرة</button><button class="secondary" id="teamPreviewMigration">معاينة البيانات المحلية</button><button class="primary" id="teamMigrateLocal">نقل البيانات المحلية ثم المزامنة</button><button class="primary" id="teamSyncNow">مزامنة الآن</button><button class="secondary" id="teamLocalMode">العودة للوضع الفردي</button></div>
<div id="teamSyncStatus" class="notice" aria-live="polite">الوضع الفردي هو الوضع الافتراضي. لم يتم تشغيل المزامنة.</div>
</div>
<div class="card"><h3>إنشاء رمز QR دون إنترنت</h3><p class="muted">أنشئ رمزًا نصيًا أو لرابط أو رقم سجل، ثم احفظه كصورة PNG. لا تُدخل بيانات سرية في رمز يمكن لأي شخص مسحه.</p><div class="field"><label for="qrText">النص أو الرابط</label><textarea id="qrText" rows="3" placeholder="اكتب النص أو الرابط المراد تحويله إلى QR"></textarea></div><div class="actions"><button class="secondary" id="makeQR">إنشاء QR</button><button class="secondary" id="downloadQR" disabled>تنزيل صورة PNG</button></div><div id="qrOutput" class="qr-output hidden"><canvas id="qrCanvas" width="320" height="320" aria-label="رمز QR"></canvas><div class="muted" id="qrStatus"></div></div></div><div class="card"><h3>تنبيهات المهام والبلاغات</h3><p class="muted">يمكن إرسال تنبيه أثناء فتح التطبيق عند وجود مهام متأخرة أو بلاغات عاجلة. التنبيه الخلفي الدائم غير مضمون على كل الأجهزة.</p><div class="actions"><button class="secondary" id="enableNotifications">تفعيل التنبيهات</button><button class="secondary" id="checkNotifications">فحص الآن</button></div><div id="notificationStatus" class="muted"></div></div><div class="card"><h3>سجل الأحداث</h3><div id="auditArea">جارٍ التحميل...</div></div><div class="card"><h3>قفل التطبيق برمز PIN</h3><p class="muted">التطبيق يفتح مباشرة دون PIN افتراضيًا. احفظ رمزًا أولًا، ثم فعّل القفل بنفسك عند الحاجة. الرمز محلي من 4 إلى 8 أرقام وتُخزّن بصمته باستخدام PBKDF2. هذا القفل لا يشفر قاعدة البيانات ولا يغني عن حماية الجهاز.</p><div class="form"><div class="field"><label>رمز PIN جديد</label><input id="newPin" type="password" inputmode="numeric" maxlength="8" placeholder="4 إلى 8 أرقام"></div><div class="field"><label>تأكيد رمز PIN</label><input id="confirmPin" type="password" inputmode="numeric" maxlength="8" placeholder="أعد كتابة الرمز"></div></div><div class="actions"><button class="secondary" id="savePin">حفظ / تغيير PIN</button><button class="primary" id="enablePinLock">تفعيل طلب PIN عند الفتح</button><button class="secondary" id="disablePinLock">تعطيل طلب PIN مع الاحتفاظ بالرمز</button><button class="secondary" id="disablePin">حذف رمز PIN نهائيًا</button></div><div id="pinStatus" class="muted" aria-live="polite"></div></div>
<div class="card">
<h3>فتح التطبيق بالبصمة</h3>
<p class="muted">فعّل البصمة لفتح التطبيق بسرعة، مع الاحتفاظ برمز PIN كطريقة بديلة.</p>
<div class="actions">
<button class="primary" id="enableBiometric">تفعيل البصمة</button>
<button class="secondary" id="disableBiometric">إلغاء البصمة</button>
</div>
<div id="biometricStatus" class="muted"></div>
</div>
<div class="card"><h3>ملاحظات</h3><p class="muted">الطقس يحتاج الإنترنت. الوضع الفردي لا يحتاج حسابًا. مزامنة الإدارة تتطلب إعداد Supabase وتطبيق ملفات قاعدة البيانات على مشروع السيرفر قبل استخدامها. البصمة متاحة عند بناء نسخة Android المدعومة.</p></div>`;
 $("#settingsBackup").onclick=()=>render("backup");
 const esriStatus=$("#esriKeyStatus");
 esriStatus.textContent=esriKey()?"يوجد مفتاح محفوظ.":"لا يوجد مفتاح؛ الخريطة تعمل بالمصدر السابق.";
 $("#esriKeySave").onclick=async()=>{
  const key=$("#esriKeyInput").value.trim(),button=$("#esriKeySave");
  if(!key){esriStatus.textContent="الصق المفتاح أولًا.";return;}
  button.disabled=true;esriStatus.textContent="جارٍ التحقق من المفتاح...";
  try{
   const response=await fetch("https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/1/0/1?token="+encodeURIComponent(key));
   if(!response.ok||!String(response.headers.get("content-type")||"").startsWith("image/"))throw new Error("rejected");
   localStorage.setItem(ESRI_KEY_STORE,key);$("#esriKeyInput").value="";esriStatus.textContent="تم التحقق وحفظ المفتاح.";
  }catch(_){esriStatus.textContent="لم يتم الحفظ: تأكد من المفتاح ومن اتصال الإنترنت.";}
  finally{button.disabled=false;}
 };
 $("#esriKeyRemove").onclick=()=>{localStorage.removeItem(ESRI_KEY_STORE);esriStatus.textContent="تمت إزالة المفتاح؛ الخريطة تعمل بالمصدر السابق.";};
 
 const teamStatus=$("#teamSyncStatus");
 const teamConfig=window.DEEBTeamSync;
 const teamSetStatus=(message)=>{if(teamStatus)teamStatus.textContent=message;};
 if(teamConfig){
  const savedTeamConfig=teamConfig.status?await teamConfig.status():{configured:false};
  // Cloud sync is not part of normal use: show it only on a device that already set it up.
  if(savedTeamConfig.configured){$("#teamSetupCard").hidden=false;$("#teamSupabaseUrl").value=savedTeamConfig.url||"";}
  const refreshTeamStatus=async()=>{
   try{const [auth,dbStatus]=await Promise.all([teamConfig.status(),DebooDB.syncStatus()]);
    teamSetStatus(`الاتصال: ${auth.configured?"مُعد":"غير مُعد"} • الحساب: ${auth.signedIn?"مسجل":"غير مسجل"} • الوضع: ${dbStatus.mode==="team"?"إدارة متعددة الأجهزة":"فردي"} • معلّق: ${dbStatus.pending} • تمت مزامنته: ${dbStatus.synced} • تعارضات: ${dbStatus.open_conflicts}`);
   }catch(error){teamSetStatus("تعذر قراءة حالة المزامنة: "+error.message);}
  };
  $("#teamSaveConfig").onclick=()=>{try{const saved=teamConfig.configure({url:$("#teamSupabaseUrl").value,anonKey:$("#teamAnonKey").value});teamSetStatus("تم حفظ إعداد الاتصال: "+saved.url+" — لم يتم تسجيل الدخول بعد.");}catch(error){teamSetStatus(error.message);}};
  $("#teamSignIn").onclick=async()=>{const btn=$("#teamSignIn");btn.disabled=true;try{const result=await teamConfig.signIn($("#teamEmail").value,$("#teamPassword").value);$("#teamPassword").value="";teamSetStatus("تم تسجيل الدخول بالحساب: "+(result.user.email||result.user.id)+". إذا كانت هذه أول مرة، أنشئ الإدارة أولًا.");await refreshTeamStatus();}catch(error){teamSetStatus("فشل تسجيل الدخول: "+error.message);}finally{btn.disabled=false;}};
  $("#teamBootstrap").onclick=async()=>{const btn=$("#teamBootstrap");btn.disabled=true;try{await teamConfig.bootstrapOrganization($("#teamOrganizationName").value,$("#teamDisplayName").value);const p=await DebooDB.previewLocalTeamMigration();teamSetStatus("تم إنشاء الإدارة. قبل أول مزامنة، راجع معاينة النقل: سجلات "+p.records+" • تقارير معتمدة "+p.approved_reports+" • مرفقات "+p.attachments+" • سجل أحداث تاريخي "+p.audit_logs+" • أرشيف تقارير سيظل محليًا "+p.report_archives_local_only+".");}catch(error){teamSetStatus("تعذر إنشاء الإدارة: "+error.message);}finally{btn.disabled=false;}};
  $("#teamPreviewMigration").onclick=async()=>{const btn=$("#teamPreviewMigration");btn.disabled=true;try{const p=await DebooDB.previewLocalTeamMigration();teamSetStatus("معاينة النقل — سجلات: "+p.records+" • تقارير معتمدة: "+p.approved_reports+" • مرفقات: "+p.attachments+" • سجل أحداث تاريخي: "+p.audit_logs+" • أرشيف تقارير محلي فقط: "+p.report_archives_local_only+" • سجلات إجمالية: "+p.total_records+". لن تُحذف البيانات المحلية.");}catch(error){teamSetStatus("تعذرت معاينة البيانات: "+error.message);}finally{btn.disabled=false;}};
  $("#teamMigrateLocal").onclick=async()=>{const btn=$("#teamMigrateLocal");btn.disabled=true;try{await teamConfig.prepareLocalMigration();const moved=await DebooDB.migrateLocalDataToTeam();teamSetStatus("تم تجهيز قائمة النقل دون حذف المحلي. سجلات: "+moved.records+" • تقارير معتمدة: "+moved.approved_reports+" • مرفقات: "+moved.attachments+" • سجل أحداث تاريخي: "+moved.audit_logs+" • جاري المزامنة...");const synced=await teamConfig.syncNow();teamSetStatus("انتهت محاولة النقل والمزامنة. أُضيفت للقائمة — سجلات: "+moved.records+" • تقارير: "+moved.approved_reports+" • مرفقات: "+moved.attachments+" • سجل أحداث تاريخي: "+moved.audit_logs+" • أُرسل: "+synced.pushed.sent+" • تعارضات: "+synced.pushed.conflicts+" • أخطاء: "+synced.pushed.failed+". البيانات المحلية لم تُحذف.");}catch(error){teamSetStatus("لم يكتمل النقل/المزامنة: "+error.message+" — البيانات المحلية محفوظة ويمكن إعادة المحاولة.");}finally{btn.disabled=false;await refreshTeamStatus();}};
  $("#teamSyncNow").onclick=async()=>{const btn=$("#teamSyncNow");btn.disabled=true;try{const result=await teamConfig.syncNow();teamSetStatus("اكتملت دورة المزامنة. مرسل: "+result.pushed.sent+" • تعارضات: "+result.pushed.conflicts+" • أخطاء: "+result.pushed.failed+" • مستلم: "+result.pulled.records+" • متروك لحماية تعديلاتك المحلية: "+result.pulled.skipped_local);}catch(error){teamSetStatus("تعذرت المزامنة: "+error.message);}finally{btn.disabled=false;await refreshTeamStatus();}};
  $("#teamSignOut").onclick=async()=>{try{await teamConfig.signOut();teamSetStatus("تم تسجيل الخروج. البيانات المحلية وقائمة المزامنة محفوظة كما هي.");await refreshTeamStatus();}catch(error){teamSetStatus("تعذر تسجيل الخروج: "+error.message);}};
  $("#teamLocalMode").onclick=async()=>{try{const result=await DebooDB.clearTeamContext();teamSetStatus("عاد التطبيق للوضع الفردي. العمليات غير المرسلة ما زالت محفوظة: "+result.pending_mutations+".");await refreshTeamStatus();}catch(error){teamSetStatus(error.message);}};
  await refreshTeamStatus();
 }
 const deviceStatus=$("#deviceStatus"),installBtn=$("#installAppBtn");
 const showDeviceStatus=async()=>{const online=navigator.onLine;let usage="غير متاح";try{if(navigator.storage?.estimate){const e=await navigator.storage.estimate();usage=`${(e.usage||0)/1048576|0} ميجابايت مستخدمة من ${(e.quota||0)/1048576|0} ميجابايت تقريبًا`;}}catch{}const persisted=navigator.storage?.persisted?await navigator.storage.persisted():null;deviceStatus.textContent=`الاتصال: ${online?"متصل":"غير متصل"} • التخزين: ${usage} • حماية البيانات: ${persisted===null?"غير مدعومة":persisted?"مفعّلة":"غير مفعّلة"}`};
 const isInstalled=window.matchMedia("(display-mode: standalone)").matches||window.navigator.standalone===true;
 installBtn.disabled=false;
 installBtn.textContent=isInstalled?"التطبيق مثبت بالفعل":"تثبيت التطبيق على الجهاز";
 installBtn.onclick=async()=>{if(isInstalled){deviceStatus.textContent="تطبيق DEEB مثبت بالفعل على هذا الجهاز.";return;}if(!deferredInstallPrompt){deviceStatus.textContent="التثبيت متاح من قائمة المتصفح: افتح قائمة Chrome ثم اختر إضافة إلى الشاشة الرئيسية أو تثبيت التطبيق. إذا لم يظهر الخيار، افتح الموقع عبر HTTPS.";return;}try{deferredInstallPrompt.prompt();const choice=await deferredInstallPrompt.userChoice;deviceStatus.textContent=choice.outcome==="accepted"?"تم قبول طلب تثبيت DEEB.":"تم إلغاء طلب التثبيت.";deferredInstallPrompt=null;installBtn.textContent="تم إرسال طلب التثبيت";}catch(e){deviceStatus.textContent="تعذر بدء التثبيت: "+(e.message||e);}};
 $("#storageCheckBtn").onclick=showDeviceStatus;
 $("#storagePersistBtn").onclick=async()=>{if(!navigator.storage?.persist){deviceStatus.textContent="المتصفح لا يدعم طلب حماية التخزين الدائم.";return;}try{const ok=await navigator.storage.persist();deviceStatus.textContent=ok?"وافق المتصفح على حماية التخزين من الإزالة التلقائية.":"لم يمنح المتصفح الحماية الدائمة؛ احتفظ بنسخة احتياطية خارج الجهاز.";await showDeviceStatus();}catch(e){deviceStatus.textContent="تعذر طلب الحماية: "+e.message;}};
 showDeviceStatus();
 const qrText=$("#qrText"),qrCanvas=$("#qrCanvas"),qrOut=$("#qrOutput"),qrDownload=$("#downloadQR"),qrStatus=$("#qrStatus");let qrReady=false;
 $("#makeQR").onclick=()=>{const value=qrText.value.trim();if(!value){qrStatus.textContent="اكتب نصًا أو رابطًا أولًا.";qrOut.classList.remove("hidden");return;}try{if(!window.DebooQRCode)throw Error("مكتبة QR غير محملة.");const qr=new DebooQRCode(0,DebooQRErrorCorrectLevel.M);qr.addData(value);qr.make();const count=qr.getModuleCount(),ctx=qrCanvas.getContext("2d"),quiet=4,scale=Math.floor(320/(count+quiet*2)),size=scale*(count+quiet*2),offset=Math.floor((320-size)/2);ctx.fillStyle="#ffffff";ctx.fillRect(0,0,320,320);ctx.fillStyle="#050c19";for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(qr.isDark(row,col))ctx.fillRect(offset+(col+quiet)*scale,offset+(row+quiet)*scale,scale,scale);qrOut.classList.remove("hidden");qrDownload.disabled=false;qrReady=true;qrStatus.textContent=`تم إنشاء الرمز بنجاح (${count} × ${count}) — يعمل دون اتصال.`;}catch(e){qrReady=false;qrDownload.disabled=true;qrOut.classList.remove("hidden");qrStatus.textContent="تعذر إنشاء الرمز: "+e.message;}};
 qrDownload.onclick=async()=>{if(!qrReady)return;qrDownload.disabled=true;try{const data=qrCanvas.toDataURL("image/png"),raw=atob(data.split(",")[1]),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);const result=await DebooDB.downloadBlob(new Blob([bytes],{type:"image/png"}),"DEEB-QR.png");qrStatus.textContent=result.saved?"تم حفظ صورة QR في "+(result.path||"التنزيلات/DEEB"):"بدأ تنزيل صورة QR؛ تأكد من ظهورها في التنزيلات."; }catch(error){qrStatus.textContent="تعذر حفظ صورة QR: "+(error.message||error);}finally{qrDownload.disabled=false;}};
;
 const pinStatus=$("#pinStatus");
 $("#savePin").onclick=async()=>{const a=$("#newPin").value,b=$("#confirmPin").value;if(a!==b){pinStatus.textContent="الرمزان غير متطابقين.";return;}try{await storePin(a);pinStatus.textContent="تم حفظ رمز PIN فقط. التطبيق ما زال يفتح مباشرة؛ فعّل طلب PIN بزر التفعيل إذا أردت.";
 $("#newPin").value=$("#confirmPin").value="";}catch(e){pinStatus.textContent=e.message;}};
 $("#enablePinLock").onclick=()=>{if(!localStorage.getItem("deboo16_pin_v1")){pinStatus.textContent="احفظ رمز PIN أولًا، ثم فعّل القفل.";return;}localStorage.setItem(PIN_LOCK_KEY,"1");pinStatus.textContent="تم تفعيل قفل PIN. سيُطلب الرمز عند فتح التطبيق وبعد انتقاله للخلفية.";};
 $("#disablePinLock").onclick=()=>{localStorage.removeItem(PIN_LOCK_KEY);localStorage.removeItem(BIOMETRIC_KEY);pinStatus.textContent="تم تعطيل طلب PIN. سيظل الرمز محفوظًا ويمكنك تفعيل القفل مرة أخرى وقتما تريد.";setupBiometricLogin();};
 $("#disablePin").onclick=()=>{if(!confirm("هل تريد حذف رمز PIN نهائيًا؟ سيُفتح التطبيق مباشرة."))return;localStorage.removeItem(PIN_LOCK_KEY);localStorage.removeItem("deboo16_pin_v1");localStorage.removeItem("deboo16_pin_attempts");localStorage.removeItem(BIOMETRIC_KEY);pinStatus.textContent="تم إلغاء القفل؛ سيفتح التطبيق مباشرة دون PIN أو بصمة.";};
 const biometricStatus=$("#biometricStatus");
 $("#enableBiometric").onclick=async()=>{
  if(!pinLockEnabled()){biometricStatus.textContent="فعّل قفل PIN أولًا؛ البصمة تعمل كطريقة فتح بديلة عند تفعيل القفل.";return;}
  try{await checkBiometricAvailability();localStorage.setItem(BIOMETRIC_KEY,"1");biometricStatus.textContent="تم تفعيل البصمة. ستظهر بجوار زر فتح PIN عند قفل التطبيق.";setupBiometricLogin();}
  catch(e){localStorage.removeItem(BIOMETRIC_KEY);biometricStatus.textContent=e.message||"تعذر تفعيل البصمة على هذا الجهاز.";setupBiometricLogin();}
 };
 $("#disableBiometric").onclick=()=>{localStorage.removeItem(BIOMETRIC_KEY);biometricStatus.textContent="تم إلغاء فتح التطبيق بالبصمة. "+(pinLockEnabled()?"يمكنك استخدام PIN.":"التطبيق يفتح مباشرة دون PIN.");setupBiometricLogin();};
 pinStatus.textContent=pinLockEnabled()?"قفل PIN مفعّل؛ سيُطلب الرمز عند فتح التطبيق.":(localStorage.getItem("deboo16_pin_v1")?"قفل PIN غير مفعّل؛ التطبيق يفتح مباشرة.":"لا يوجد رمز PIN محفوظ؛ التطبيق يفتح مباشرة.");
 biometricStatus.textContent=localStorage.getItem(BIOMETRIC_KEY)==="1"&&pinLockEnabled()?"البصمة مفعّلة؛ PIN يظل متاحًا كبديل.":"البصمة غير مفعّلة.";
 const status=$("#notificationStatus");
 const checkAlerts=notify=>{const nowDate=new Date(),today=[nowDate.getFullYear(),String(nowDate.getMonth()+1).padStart(2,"0"),String(nowDate.getDate()).padStart(2,"0")].join("-");const late=cache.filter(x=>x.entity_type==="tasks"&&!x.is_archived&&x.payload?.due_date&&x.payload.due_date<today&&x.payload.status!=="مكتملة"&&x.payload.status!=="ملغاة");const urgent=cache.filter(x=>x.entity_type==="incidents"&&!x.is_archived&&["عاجل","مرتفع"].includes(x.payload?.priority)&&x.payload?.status!=="مغلق");const message=`مهام متأخرة: ${late.length} — بلاغات عاجلة/مرتفعة مفتوحة: ${urgent.length}`;status.textContent=message;if(notify&&"Notification" in window&&Notification.permission==="granted"&&(late.length||urgent.length))new Notification("تنبيهات DEEB",{body:message,icon:"./icon.svg"});};
 $("#enableNotifications").onclick=async()=>{if(!("Notification" in window)){status.textContent="هذا المتصفح لا يدعم إشعارات النظام.";return;}const permission=await Notification.requestPermission();status.textContent=permission==="granted"?"تم السماح بالإشعارات. اضغط فحص الآن لإرسال التنبيه عند وجود عناصر.":"لم يتم منح إذن الإشعارات.";};
 $("#checkNotifications").onclick=()=>checkAlerts(true);checkAlerts(false);
 try{const a=await DebooDB.audit();$("#auditArea").innerHTML=a.map(x=>`<div class="notice">${esc(x.action)} — ${esc(x.reason||"")} <small>${new Date(x.created_at).toLocaleString("ar-EG")}</small></div>`).join("")||"لا توجد أحداث"}catch(e){$("#auditArea").textContent=e.message}
}
function bikePatrolPage(){singleSectionPage("مرور الدراجات","bike_patrols");}
function bikePatrolDeletedPage(){
 area.innerHTML=pageHead("محذوفات مرور الدراجات",'')+'<div id="bikeDeletedContent" class="card"><div class="muted">جارٍ تحميل المحذوفات...</div></div>';
 DebooDB.all({deleted:true}).then(items=>{
  const deleted=items.filter(x=>x.entity_type==="bike_patrols").sort((a,b)=>String(b.deleted_at||"").localeCompare(String(a.deleted_at||"")));
  const host=$("#bikeDeletedContent");if(!host)return;
  if(!deleted.length){host.innerHTML='<div class="empty">لا توجد بنود مرور دراجات في المحذوفات.</div>';return;}
  host.innerHTML='<div class="notice">تُحذف البنود نهائيًا تلقائيًا بعد مرور 30 يومًا من تاريخ نقلها إلى المحذوفات.</div><div class="table-wrap"><table><thead><tr><th>الدراجة</th><th>الفرد</th><th>المكان</th><th>تاريخ المرور</th><th>المتبقي</th><th>إجراء</th></tr></thead><tbody>'+deleted.map(row=>{
   const p=row.payload||{},deletedAt=Date.parse(row.deleted_at||row.updated_at||row.created_at),days=Math.max(0,30-Math.floor((Date.now()-deletedAt)/86400000));
   return '<tr><td>'+esc(p.bike||"—")+'</td><td>'+esc(p.person||"—")+'</td><td>'+esc(p.site||"—")+'</td><td>'+esc(p.patrol_date||"—")+'</td><td>'+days+' يوم</td><td><button type="button" class="tiny" data-restore-deleted="'+esc(row.id)+'">استعادة</button></td></tr>';
  }).join("")+'</tbody></table></div>';
  host.querySelectorAll("[data-restore-deleted]").forEach(button=>button.onclick=async()=>{
   if(!confirm("استعادة بند المرور إلى سجل مرور الدراجات؟"))return;
   button.disabled=true;
   try{await DebooDB.restoreDeleted(button.dataset.restoreDeleted);await refresh();bikePatrolDeletedPage();toast("تمت استعادة بند المرور.");}
   catch(error){toast(error.message||"تعذرت استعادة بند المرور.");button.disabled=false;}
  });
 }).catch(error=>{const host=$("#bikeDeletedContent");if(host)host.textContent="تعذر تحميل المحذوفات: "+(error.message||error);});
}
function singleSectionPage(title,type){
 area.innerHTML=`${pageHead(title,type==="bike_patrols"?'<button class="secondary" type="button" id="openBikePatrolDeleted">المحذوفات</button>':"")}<div id="groupContent"></div>`;
 currentEdit=null;currentEmployeeDetailId=null;searchTerm="";
 if(type==="bike_patrols")$("#openBikePatrolDeleted")?.addEventListener("click",()=>render("bikePatrolDeleted"));
 renderEntity(type);
}
function statisticsPage(){
 const count=t=>rows(t).length;
 const openInc=rows("incidents").filter(x=>x.payload?.status!=="مغلق").length;
 const openTasks=rows("tasks").filter(x=>x.payload?.status!=="مكتملة"&&x.payload?.status!=="ملغاة").length;
 const lateTasks=rows("tasks").filter(x=>x.payload?.due_date&&x.payload.due_date<localISODate()&&x.payload?.status!=="مكتملة"&&x.payload?.status!=="ملغاة").length;
 const today=localISODate();
 const todayVisits=rows("branch_patrols").filter(x=>String(x.payload?.patrol_date||"").slice(0,10)===today).length;
 const bikeVisits=rows("bike_patrols").filter(x=>String(x.payload?.patrol_date||"").slice(0,10)===today).length;
 area.innerHTML=`${pageHead("الإحصائيات")}
 <div class="card"><h2>ملخص التشغيل</h2>${stats([["الفروع",count("branches")],["متابعات الفروع اليوم",todayVisits],["مرور الدراجات اليوم",bikeVisits],["الموظفون المسجلون",count("employees")],["البلاغات المفتوحة",openInc],["المهام المفتوحة",openTasks],["المهام المتأخرة",lateTasks],["حالات الطوارئ",count("emergencies")]])}</div>
 <div class="card"><h2>السجلات حسب القسم</h2>${stats(Object.entries(labels).filter(([type])=>count(type)>0).map(([type,label])=>[label,count(type)]))}</div>`;
}
async function openArchivePage(){
 await reports("archive");
 if(currentPage!=="archive")return;
 const archivePanel=$("#archivePanel");
 if(!archivePanel)throw new Error("تعذر فتح الأرشيف العام.");
 // The report controls stay in a hidden holder: the print and export builders read them.
 const engine=document.createElement("div");
 engine.id="reportEngine";engine.hidden=true;
 [...area.children].filter(node=>node!==archivePanel).forEach(node=>engine.appendChild(node));
 area.appendChild(engine);
 archivePanel.classList.remove("hidden");
 if(typeof window.DEebOpenArchive!=="function")throw new Error("تعذر تجهيز وظيفة عرض الأرشيف.");
 await window.DEebOpenArchive();
 const back=$("#closeArchive");
 if(back){back.textContent="رجوع للقائمة الرئيسية";back.onclick=()=>render("landing");}
}
async function openBackupPage(){
 area.innerHTML=pageHead("النسخ الاحتياطي والاستعادة")+`
 <div class="card"><h3>نسخة احتياطية خارجية</h3><p class="muted">نزّل ملف JSON يحتوي على بيانات التطبيق ومرفقاته، واحتفظ به خارج الهاتف في مكان آمن.</p><div class="actions"><button class="primary" id="backupBtn">إنشاء وتنزيل نسخة احتياطية</button><label class="secondary">استعادة نسخة JSON من ملف <input id="restoreFile" type="file" accept="application/json" hidden></label></div><p id="backupStatus" class="notice" role="status" aria-live="polite" hidden></p><p class="muted">الاستعادة تستبدل البيانات الحالية بمحتويات النسخة المختارة. أنشئ نسخة حديثة أولًا.</p></div>
 <div class="card"><h3>النسخ التلقائية على هذا الجهاز</h3><p class="muted">يحاول التطبيق إنشاء نسخة تلقائية يوميًا ويحتفظ بآخر 3 نسخ. النسخ المحلية لا تحمي عند فقد الهاتف أو حذف بيانات التطبيق.</p><div id="autoBackupArea" class="muted">جارٍ تحميل النسخ التلقائية...</div></div>`;
 $("#backupBtn").onclick=async()=>{const button=$("#backupBtn"),status=$("#backupStatus"),original=button.textContent;const show=message=>{if(status){status.hidden=false;status.textContent=message;}};button.disabled=true;button.textContent="جارٍ تجهيز النسخة...";show("بدأ إنشاء النسخة الاحتياطية. لا تغلق التطبيق حتى يكتمل الحفظ.");try{if(!window.DEEBNativePlugins?.FileExport)throw new Error("خدمة حفظ الملفات في أندرويد غير متاحة داخل التطبيق.");const result=await DebooDB.exportBackupToFile("DEEB-backup-"+new Date().toISOString().slice(0,10)+".json",progress=>{const mb=(progress.bytes/1048576).toFixed(2);show("جارٍ حفظ البيانات... تم تجهيز "+mb+" ميجابايت.");});localStorage.setItem("deeb_last_external_backup",String(Date.now()));document.getElementById("weeklyBackupBanner")?.remove();show("تم حفظ النسخة الاحتياطية بنجاح في "+(result.path||"التنزيلات/DEEB")+".");toast("تم حفظ النسخة الاحتياطية في "+(result.path||"التنزيلات/DEEB"));}catch(e){console.error("DEEB backup export failed:",e);const message="تعذر إنشاء النسخة الاحتياطية: "+(e.message||e);show(message);toast(message);}finally{button.disabled=false;button.textContent=original;}};
 $("#restoreFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const obj=JSON.parse(await f.text());if(!confirm("سيتم استبدال السجلات الحالية بالنسخة المختارة. هل تريد المتابعة؟"))return;await DebooDB.restore(obj);await refresh();toast("اكتملت الاستعادة");openBackupPage();}catch(err){toast("فشلت الاستعادة: "+err.message)}};
 const host=$("#autoBackupArea");
 try{
  const latest=await DebooDB.createAutoBackup();
  const backups=await DebooDB.automaticBackups();
  const status=latest.reason==="attachments-over-limit"?"تخطى التطبيق النسخة التلقائية اليوم لأن حجم المرفقات تجاوز 30 ميجابايت.":latest.updated?"تم تحديث النسخة التلقائية لهذا اليوم.":latest.created?"تم إنشاء النسخة التلقائية لهذا اليوم.":"لم يتم تأكيد تحديث نسخة جديدة.";
  host.innerHTML='<div class="notice">'+esc(status)+'</div>'+(backups.length?'<b>النسخ المحفوظة:</b>'+backups.map(x=>'<div class="notice">'+esc(x.date)+' — '+x.record_count+' سجل — '+x.attachment_count+' مرفق <button class="tiny" data-auto-restore="'+x.id+'">استعادة هذه النسخة</button></div>').join(""):"لا توجد نسخ تلقائية محفوظة.");
  host.querySelectorAll("[data-auto-restore]").forEach(btn=>btn.onclick=async()=>{if(!confirm("سيتم استبدال بيانات العمل الحالية بهذه النسخة. هل لديك نسخة خارجية حديثة؟"))return;btn.disabled=true;try{await DebooDB.restoreAutoBackup(btn.dataset.autoRestore);await refresh();toast("تمت استعادة النسخة التلقائية.");openBackupPage();}catch(e){toast("تعذرت الاستعادة: "+e.message);}finally{btn.disabled=false;}});
 }catch(e){console.error("DEEB automatic backup status failed:",e);host.textContent="تعذر تحميل النسخ التلقائية: "+e.message;}
}
async function bikeAnalyticsPage(){
 area.innerHTML=pageHead("إحصائيات وتحليل مرور الدراجات")+'<div class="card">جارٍ تحليل سجلات المرور المحفوظة...</div>';
 const [active,archived]=await Promise.all([DebooDB.all({archived:false}),DebooDB.all({archived:true})]);
 const records=[...active,...archived].filter(r=>!r.is_deleted);
 const registry=orderedBikes(records.filter(r=>r.entity_type==="bikes"&&!r.is_archived));
 const isValidPatrolDate=value=>{
  const date=String(value||"").slice(0,10);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
  const [y,m,d]=date.split("-").map(Number),check=new Date(y,m-1,d);
  return check.getFullYear()===y&&check.getMonth()===m-1&&check.getDate()===d;
 };
 const uniqueRecords=new Map();
 records.filter(r=>r.entity_type==="bike_patrols"&&r.payload?.patrol_date&&r.payload?.patrol_time).forEach(r=>{
  const key=String(r.id||"").trim();
  if(!key){uniqueRecords.set("missing:"+uniqueRecords.size,r);return;}
  const previous=uniqueRecords.get(key);
  if(!previous||String(r.updated_at||r.created_at||"")>=String(previous.updated_at||previous.created_at||""))uniqueRecords.set(key,r);
 });
 const visits=[...uniqueRecords.values()];
 const today=localISODate();
 const validDates=visits.map(r=>String(r.payload.patrol_date||"").slice(0,10)).filter(isValidPatrolDate).sort();
 const initialFrom=validDates[0]||today;
 let selectedFrom=initialFrom,selectedTo=today;
 const normalizeDigits=value=>String(value??"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d));
 const timeParts=value=>{
  const raw=normalizeDigits(value).trim(),m=raw.match(/(\d{1,2}):(\d{2})/);
  if(!m)return null;
  let hour=Number(m[1]),minute=Number(m[2]);
  if(hour>23||minute>59)return null;
  const pm=/(م|مساء|pm)/i.test(raw),am=/(ص|صباح|am)/i.test(raw);
  if(pm&&hour<12)hour+=12;if(am&&hour===12)hour=0;
  return {hour,minute,total:hour*60+minute};
 };
 const dateTimeOf=row=>{
  const date=String(row.payload?.patrol_date||"").slice(0,10),t=timeParts(row.payload?.patrol_time);
  if(!isValidPatrolDate(date)||!t)return null;
  const [y,m,d]=date.split("-").map(Number),value=new Date(y,m-1,d,t.hour,t.minute,0,0);
  return Number.isFinite(value.getTime())?value:null;
 };
 const dayNames=["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"];
 const renderStats=()=>{
  const from=selectedFrom,to=selectedTo;
  const filtered=visits.filter(r=>{const date=String(r.payload?.patrol_date||"").slice(0,10);return isValidPatrolDate(date)&&date>=from&&date<=to;});
  const bikeKey=value=>normalize(value).replace(/\s+/g," ");
  const bikeNames=new Map();
  registry.forEach(r=>{const n=String(r.payload?.number||"").trim();if(n)bikeNames.set(bikeKey(n),n);});
  filtered.forEach(r=>{const n=String(r.payload?.bike||"").trim();if(n&&!bikeNames.has(bikeKey(n)))bikeNames.set(bikeKey(n),n);});
  const names=[...bikeNames.values()];
  const perBike=names.map(name=>{
   const list=filtered.filter(r=>bikeKey(r.payload?.bike)===bikeKey(name)).sort((a,b)=>(dateTimeOf(a)?.getTime()??0)-(dateTimeOf(b)?.getTime()??0));
   const hours=Array(24).fill(0);
   list.forEach(r=>{const t=timeParts(r.payload.patrol_time);if(t)hours[t.hour]++;});
   const peak=Math.max(0,...hours),peakHour=peak?hours.indexOf(peak):null,gaps=[];
   for(let i=1;i<list.length;i++){const a=dateTimeOf(list[i-1]),b=dateTimeOf(list[i]);if(a&&b&&b>=a)gaps.push((b-a)/60000);}
   const avg=gaps.length?gaps.reduce((x,y)=>x+y,0)/gaps.length:null,max=gaps.length?Math.max(...gaps):null;
   return {name,count:list.length,peakHour,peak,avg,max};
  });
  const peakHours=Array(24).fill(0),heat=Array.from({length:7},()=>Array(24).fill(0));
  filtered.forEach(r=>{const t=timeParts(r.payload.patrol_time),dt=dateTimeOf(r);if(t){peakHours[t.hour]++;if(dt)heat[dt.getDay()][t.hour]++;}});
  const allPeak=Math.max(0,...peakHours),allPeakHour=allPeak?peakHours.indexOf(allPeak):null;
  const fmt=m=>{if(m===null||m===undefined||!Number.isFinite(Number(m)))return "—";const total=Math.max(0,Math.round(Number(m))),hours=Math.floor(total/60),minutes=total%60;if(!hours)return minutes+" دقيقة";const hourLabel=hours===1?"ساعة":hours===2?"ساعتان":hours<=10?"ساعات":"ساعة";return hours+" "+hourLabel+(minutes?" و"+minutes+" دقيقة":"");};
  const siteMap=new Map();
  filtered.forEach(r=>{
   const site=String(r.payload?.site||r.payload?.branch||r.payload?.location||"موقع غير محدد").trim()||"موقع غير محدد";
   const key=normalize(site).replace(/\s+/g," ");
   if(!siteMap.has(key))siteMap.set(key,{name:site,count:0,byBike:new Map(),types:new Set()});
   const item=siteMap.get(key);item.count++;
   const bike=String(r.payload?.bike||"غير محددة").trim()||"غير محددة";
   item.byBike.set(bike,(item.byBike.get(bike)||0)+1);
   if(r.payload?.site_type)item.types.add(String(r.payload.site_type));
  });
  const siteRows=[...siteMap.values()].sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,"ar"));
  const siteTable=siteRows.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+[...x.types].map(esc).join("، ")+'</td><td><b>'+x.count+'</b></td><td>'+[...x.byBike.entries()].sort((a,b)=>b[1]-a[1]).map(([n,c])=>esc(n)+": "+c).join(" — ")+'</td></tr>').join("");
  const rowsHtml=perBike.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+x.count+'</td><td>'+(x.peakHour===null?"—":String(x.peakHour).padStart(2,"0")+":00 ("+x.peak+")")+'</td><td>'+fmt(x.avg)+'</td><td>'+fmt(x.max)+'</td></tr>').join("");
  const maxCount=Math.max(1,...perBike.map(x=>x.count));
  const bars=perBike.map(x=>'<div class="notice" style="margin:8px 0"><b>'+esc(x.name)+'</b> — '+x.count+' زيارة<div style="height:8px;background:var(--border);border-radius:8px;overflow:hidden;margin-top:6px"><div style="height:8px;width:'+Math.round(x.count/maxCount*100)+'%;background:var(--primary);border-radius:8px"></div></div></div>').join("");
  const maxHeat=Math.max(1,...heat.flat());
  const heatRows=heat.map((row,day)=>'<tr><th style="position:sticky;right:0;background:var(--card);white-space:nowrap">'+dayNames[day]+'</th>'+row.map((count,h)=>'<td title="'+dayNames[day]+' '+String(h).padStart(2,"0")+':00 — '+count+' زيارة" style="min-width:24px;text-align:center;padding:5px 2px;background:rgba(190,45,55,'+(count?(.12+.78*count/maxHeat):.025)+');color:'+(count/maxHeat>.55?'white':'var(--text)')+'">'+(count||"·")+'</td>').join("")+'</tr>').join("");
  const hourly=peakHours.map((count,h)=>'<div title="'+String(h).padStart(2,"0")+':00 — '+count+' زيارة" style="flex:1;min-width:0;text-align:center"><div style="height:110px;display:flex;align-items:end;background:var(--surface);border-radius:4px;overflow:hidden"><div style="width:100%;height:'+(count?Math.max(4,count/Math.max(1,...peakHours)*100):0)+'%;background:rgba(190,45,55,.82)"></div></div><small style="font-size:9px">'+String(h).padStart(2,"0")+'</small></div>').join("");
  const geoPoints=filtered.filter(r=>validCoordinatePair(r.payload?.lat,r.payload?.lng)).map(r=>({lat:Number(r.payload.lat),lng:Number(r.payload.lng),site:String(r.payload.site||r.payload.branch||r.payload.location||"موقع غير محدد"),bike:String(r.payload.bike||"غير محددة"),date:String(r.payload.patrol_date||""),time:String(r.payload.patrol_time||"")}));
  const host=$("#bikeAnalyticsContent");if(!host)return;
  host.innerHTML='<div class="stats-grid">'+stats([["إجمالي الزيارات",filtered.length],["عدد الدراجات",names.length],["ساعة الذروة للأسطول",allPeakHour===null?"—":String(allPeakHour).padStart(2,"0")+":00"],["زيارات ساعة الذروة",allPeak]])+'</div><div class="card"><h3>الخريطة الجغرافية الحرارية للمواقع الأكثر مرورًا</h3><p class="muted">حجم ودرجة لون الدائرة يوضحان كثافة المرور المسجل في الموقع. اضغط على الدائرة لعرض التفاصيل.</p><div class="actions"><button class="primary" id="printBikeHeatMapReport">طباعة التقرير الحراري</button><button class="secondary" id="saveBikeHeatMapPdf">حفظ PDF</button><button class="secondary" id="saveBikeHeatMapImage">حفظ صورة</button><button class="secondary" id="archiveBikeHeatMapReport">حفظ في الأرشيف</button></div><div id="bikeSiteHeatMap" style="height:390px;width:100%;border-radius:12px;overflow:hidden"></div><p id="bikeHeatMapReportStatus" class="muted">التقرير المطبوع يستخدم قالب تقرير الخرائط المعتمد.</p></div><div class="card"><h3>الخريطة الحرارية لساعات الذروة</h3><p class="muted">كل خلية تعرض عدد الزيارات المسجلة في يوم الأسبوع والساعة. كلما زادت كثافة اللون زاد المرور الفعلي المسجل.</p><div style="overflow-x:auto"><table id="bikeHourlyHeatmapTable" style="border-collapse:separate;border-spacing:2px;min-width:760px"><thead><tr><th>اليوم / الساعة</th>'+Array.from({length:24},(_,h)=>'<th style="font-size:10px;min-width:24px">'+String(h).padStart(2,"0")+'</th>').join("")+'</tr></thead><tbody>'+heatRows+'</tbody></table></div><div style="display:flex;justify-content:space-between;gap:8px;margin-top:10px;font-size:12px"><span>لون خفيف: نشاط أقل</span><span>لون داكن: ذروة أعلى</span></div><h4 style="margin-top:18px">حجم المرور حسب الساعة</h4><div style="display:flex;gap:3px;align-items:end;overflow-x:auto">'+hourly+'</div></div><div class="card"><h3>تقرير عدد مرات المرور على كل موقع</h3><p class="muted">الفترة: '+from+' إلى '+to+'</p><div class="table-wrap"><table><thead><tr><th>الموقع</th><th>النوع</th><th>إجمالي مرات المرور</th><th>التوزيع حسب الدراجة</th></tr></thead><tbody>'+(siteTable||'<tr><td colspan="4">لا توجد زيارات مسجلة للمواقع في هذه الفترة.</td></tr>')+'</tbody></table></div><p class="muted">الترتيب من أكثر المواقع مرورًا إلى أقلها، ويُحتسب كل سجل وصول محفوظ كزيارة مستقلة.</p></div><div class="card"><h3>مقارنة عدد الزيارات بين الدراجات</h3>'+(bars||'<p class="muted">لا توجد زيارات في الفترة المحددة.</p>')+'</div><div class="card"><h3>تحليل كل دراجة</h3><div class="table-wrap"><table><thead><tr><th>الدراجة</th><th>الزيارات</th><th>ساعة الذروة</th><th>متوسط الفاصل بين الزيارات</th><th>أطول فترة بين زيارتين</th></tr></thead><tbody>'+(rowsHtml||'<tr><td colspan="5">لا توجد سجلات مرور في الفترة.</td></tr>')+'</tbody></table></div><p class="muted">الفواصل محسوبة بين زيارتين مسجلتين متتاليتين فقط؛ لا تُحتسب فترات ما قبل أول زيارة أو بعد آخر زيارة كخمول. يُعرض الشهر الحالي من أوله حتى اليوم.</p></div>';
  // Live-style monitoring and selectable print report (screen-only; existing report templates stay unchanged).
  const sameDayGaps=[];
  const allTimeline=filtered.map(r=>({row:r,dt:dateTimeOf(r),bike:String(r.payload?.bike||"غير محددة"),site:String(r.payload?.site||r.payload?.branch||r.payload?.location||"موقع غير محدد")})).filter(x=>x.dt).sort((a,b)=>a.dt-b.dt);
  const byBikeTimeline=new Map();
  allTimeline.forEach(x=>{const k=bikeKey(x.bike);if(!byBikeTimeline.has(k))byBikeTimeline.set(k,[]);byBikeTimeline.get(k).push(x);});
  byBikeTimeline.forEach(list=>{for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i];if(a.dt.toDateString()!==b.dt.toDateString())continue;const mins=(b.dt-a.dt)/60000;if(mins>=30)sameDayGaps.push({bike:b.bike,from:a.dt,to:b.dt,minutes:mins,fromSite:a.site,site:b.site});}});
  sameDayGaps.sort((a,b)=>b.minutes-a.minutes);
  const fleetGaps=[];
  const fleetByDay=new Map();
  allTimeline.forEach(x=>{const day=localISODate(x.dt);if(!fleetByDay.has(day))fleetByDay.set(day,[]);fleetByDay.get(day).push(x);});
  fleetByDay.forEach(list=>{list.sort((a,b)=>a.dt-b.dt);for(let i=1;i<list.length;i++){const a=list[i-1],b=list[i],mins=(b.dt-a.dt)/60000;if(mins>=30)fleetGaps.push({bike:"كل الدراجات",from:a.dt,to:b.dt,minutes:mins,fromSite:a.site,site:b.site});}});
  fleetGaps.sort((a,b)=>b.minutes-a.minutes);
  const lowHours=peakHours.map((count,h)=>({hour:h,count})).sort((a,b)=>a.count-b.count).slice(0,5);
  const siteHourRows=[];
  siteRows.forEach(site=>{const matching=filtered.filter(r=>normalize(String(r.payload?.site||r.payload?.branch||r.payload?.location||"موقع غير محدد"))===normalize(site.name));const counts=Array(24).fill(0);matching.forEach(r=>{const t=timeParts(r.payload?.patrol_time);if(t)counts[t.hour]++;});counts.forEach((count,h)=>{if(count===0)siteHourRows.push({site:site.name,hour:h,count});});});
  const fmtDateTime=d=>d.toLocaleString("ar-EG",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hour12:true});
  const monitoringAlerts=[
   ...fleetGaps.slice(0,6).map(g=>({kind:"fleet-gap",title:"فاصل عدم تسجيل للأسطول",detail:"كل الدراجات — من "+fmtDateTime(g.from)+" إلى "+fmtDateTime(g.to)+" ("+fmt(g.minutes)+")"})),
   ...sameDayGaps.slice(0,8).map(g=>({kind:"gap",title:"فاصل عدم تسجيل لدراجة",detail:"الدراجة "+g.bike+" — من "+fmtDateTime(g.from)+" إلى "+fmtDateTime(g.to)+" ("+fmt(g.minutes)+")"})),
   ...lowHours.filter(x=>x.count===0).slice(0,4).map(x=>({kind:"hour",title:"ساعة بلا زيارات مسجلة",detail:"الساعة "+String(x.hour).padStart(2,"0")+":00 — لا توجد زيارات مسجلة في الفترة"})),
   ...siteHourRows.slice(0,12).map(x=>({kind:"site",title:"لا يوجد تسجيل للموقع في ساعة محددة",detail:x.site+" — الساعة "+String(x.hour).padStart(2,"0")+":00"}))
  ];
  const monitorHtml='<div class="card"><h3>شاشة المتابعة الرقابية</h3><p class="muted">مؤشرات مبنية على الزيارات المحفوظة فقط. عبارة «لم يُسجل» لا تعني بالضرورة عدم حدوث مرور فعلي.</p><div class="stats-grid">'+stats([["فواصل بين زيارات الدراجة",sameDayGaps.length],["فواصل للأسطول",fleetGaps.length],["أقل ساعة تسجيلًا",lowHours.length?String(lowHours[0].hour).padStart(2,"0")+":00":"—"],["مواقع ضمن التحليل",siteRows.length],["ملاحظات رقابية",monitoringAlerts.length]])+'</div><h4>الملاحظات والتنبيهات</h4><div class="notice-list">'+(monitoringAlerts.length?monitoringAlerts.map(x=>'<div class="notice" style="margin:7px 0"><b>'+esc(x.title)+'</b><div>'+esc(x.detail)+'</div></div>').join(""):'<p class="muted">لا توجد ملاحظات ضمن البيانات المسجلة لهذه الفترة.</p>')+'</div><h4>أقل ساعات التسجيل</h4><div class="table-wrap"><table><thead><tr><th>الساعة</th><th>عدد الزيارات المسجلة</th></tr></thead><tbody>'+lowHours.map(x=>'<tr><td>'+String(x.hour).padStart(2,"0")+':00</td><td>'+x.count+'</td></tr>').join("")+'</tbody></table></div><h4>المواقع التي لا يظهر لها مرور مسجل في ساعات معينة</h4><div class="table-wrap"><table><thead><tr><th>الموقع</th><th>الساعة</th><th>الزيارات</th></tr></thead><tbody>'+(siteHourRows.slice(0,30).map(x=>'<tr><td>'+esc(x.site)+'</td><td>'+String(x.hour).padStart(2,"0")+':00</td><td>0</td></tr>').join("")||'<tr><td colspan="3">لا توجد بيانات كافية.</td></tr>')+'</tbody></table></div><p class="muted">فواصل عدم التسجيل محسوبة بين زيارتين متتاليتين في اليوم نفسه للدراجة نفسها، ولا تشمل ما قبل أول زيارة أو بعد آخر زيارة.</p></div>';
  host.insertAdjacentHTML("beforeend",monitorHtml+'<div class="card" id="bikeCustomReportCard"><h3>طباعة تقرير مخصص</h3><p class="muted">اختَر المعلومة التي تريد طباعتها والفترة المطلوبة. لن يتغير أي قالب تقرير موجود.</p><div class="form-grid"><div class="field"><label>نوع التقرير</label><select id="bikeCustomReportType"><option value="gaps">فترات عدم تسجيل المرور</option><option value="hours">أقل ساعات المرور</option><option value="heat">الخريطة الحرارية لساعات الذروة</option><option value="site">متابعة موقع حسب الساعة</option><option value="bike">نشاط دراجة محددة</option><option value="all">ملخص شاشة المتابعة</option></select></div><div class="field"><label>الدراجة</label><select id="bikeCustomReportBike"><option value="">كل الدراجات</option>'+names.map(n=>'<option value="'+esc(n)+'">'+esc(n)+'</option>').join("")+'</select></div><div class="field"><label>الموقع</label><select id="bikeCustomReportSite"><option value="">كل المواقع</option>'+siteRows.map(x=>'<option value="'+esc(x.name)+'">'+esc(x.name)+'</option>').join("")+'</select></div><div class="field"><label>من ساعة</label><select id="bikeCustomReportFromHour">'+Array.from({length:25},(_,h)=>'<option value="'+h+'">'+String(h).padStart(2,"0")+':00</option>').join("")+'</select></div><div class="field"><label>إلى ساعة</label><select id="bikeCustomReportToHour">'+Array.from({length:25},(_,h)=>'<option value="'+h+'">'+String(h).padStart(2,"0")+':00</option>').join("")+'</select></div></div><div class="actions"><button class="primary" id="printBikeCustomReport">طباعة التقرير</button><button class="secondary" id="pdfBikeCustomReport">حفظ PDF</button><button class="secondary" id="imageBikeCustomReport">حفظ صورة</button><button class="secondary" id="archiveBikeCustomReport">حفظ في الأرشيف</button></div></div>');
  let customReportHtml="",customReportArchivePromise=null,customReportArchiveKey="";
  let customReportBuildStep="بدء بناء التقرير";
  const buildBikeCustomReport=()=>{
   customReportBuildStep="قراءة اختيارات التقرير";
   const type=$("#bikeCustomReportType").value,bike=$("#bikeCustomReportBike").value,site=$("#bikeCustomReportSite").value;
   const fromHour=Number($("#bikeCustomReportFromHour").value),toHour=Number($("#bikeCustomReportToHour").value);
   const startHour=fromHour===24?0:fromHour,endHour=toHour===24?0:toHour;
   const inHours=t=>t&&(startHour===endHour||(startHour<endHour?(t.hour>=startHour&&t.hour<endHour):(t.hour>=startHour||t.hour<endHour)));
   const matchesFilters=r=>{const p=r.payload||{},t=timeParts(p.patrol_time),rowBike=String(p.bike||"").trim(),rowSite=String(p.site||p.branch||p.location||"موقع غير محدد").trim();return !!t&&inHours(t)&&(!bike||rowBike===bike)&&(!site||normalize(rowSite)===normalize(site));};
   customReportBuildStep="فلترة سجلات المرور المحفوظة";
   const selected=filtered.filter(matchesFilters);
   const customHourCounts=Array(24).fill(0);selected.forEach(r=>{const t=timeParts(r.payload?.patrol_time);if(t)customHourCounts[t.hour]++;});
   const hourRows=customHourCounts.map((count,h)=>({hour:h,count})).filter(x=>inHours({hour:x.hour})).sort((a,b)=>a.count-b.count||a.hour-b.hour);
   const lowHourRows=hourRows;
   const stamp=new Date().toLocaleDateString("ar-EG",{day:"2-digit",month:"long",year:"numeric"});
   const fmtDateTime=d=>d.toLocaleString("ar-EG",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hour12:true});
   let title="",sectionTitle="",columns=[],rows=[],summary=[];
   customReportBuildStep="حساب تفاصيل التقرير";
   if(type==="gaps"){
    title="تقرير فترات عدم تسجيل المرور";sectionTitle="الفواصل الزمنية بين الزيارات المسجلة";
    const gapMatches=g=>inHours({hour:g.from.getHours()})&&(!site||(normalize(g.fromSite)===normalize(site)&&normalize(g.site)===normalize(site)));
    const data=bike?sameDayGaps.filter(g=>g.bike===bike&&gapMatches(g)).map(g=>({...g,scope:g.bike})):([...fleetGaps.map(g=>({...g,scope:"الأسطول"})),...sameDayGaps.map(g=>({...g,scope:g.bike}))]).filter(gapMatches);
    columns=["النطاق","من","إلى","مدة عدم التسجيل"];
    rows=data.map(g=>[g.scope,fmtDateTime(g.from),fmtDateTime(g.to),fmt(g.minutes)]);
    const fleetCount=bike?0:data.filter(g=>g.scope==="الأسطول").length, bikeCount=data.length-fleetCount;
    summary=[["فواصل الدراجات",bikeCount],["فواصل الأسطول",bike?"—":fleetCount],["أطول فاصل",data.length?fmt(Math.max(...data.map(x=>x.minutes))):"—"]];
   }else if(type==="hours"){
    title="تقرير أقل ساعات المرور";sectionTitle="جميع الساعات حسب عدد الزيارات المسجلة";
    columns=["الساعة","عدد الزيارات المسجلة"];
    rows=lowHourRows.map(x=>[String(x.hour).padStart(2,"0")+":00",x.count]);
    summary=[["عدد الساعات المطبوعة",lowHourRows.length],["أقل عدد زيارات",lowHourRows.length?Math.min(...lowHourRows.map(x=>x.count)):"—"],["أعلى عدد زيارات ضمن الساعات المطبوعة",lowHourRows.length?Math.max(...lowHourRows.map(x=>x.count)):"—"]];
   }else if(type==="heat"){
    title="تقرير الخريطة الحرارية لساعات الذروة";sectionTitle="عدد الزيارات المسجلة حسب الساعة واليوم";
    columns=["الساعة","عدد الزيارات المسجلة"];
    rows=hourRows.map(x=>[String(x.hour).padStart(2,"0")+":00",x.count]);
    summary=[];
   }else if(type==="site"){
    title="تقرير متابعة موقع حسب الساعة";sectionTitle="تفاصيل المرور المسجل للموقع";
    const data=selected.filter(r=>!site||normalize(String(r.payload?.site||r.payload?.branch||r.payload?.location||""))===normalize(site)).sort((a,b)=>(dateTimeOf(a)||0)-(dateTimeOf(b)||0));
    columns=["التاريخ","الوقت","الموقع","الدراجة","القائم بالمرور"];
    rows=data.map(r=>[r.payload.patrol_date||"",r.payload.patrol_time||"",r.payload.site||r.payload.branch||r.payload.location||"",r.payload.bike||"",r.payload.person||"غير مسجل"]);
    summary=[["عدد الزيارات",data.length],["الموقع",site||"كل المواقع"],["الدراجة",bike||"كل الدراجات"]];
   }else if(type==="bike"){
    title="تقرير نشاط الدراجة";sectionTitle="سجل الزيارات المسجلة";
    const data=selected.sort((a,b)=>(dateTimeOf(a)||0)-(dateTimeOf(b)||0));
    columns=["التاريخ","الوقت","الدراجة","الموقع","القائم بالمرور"];
    rows=data.map(r=>[r.payload.patrol_date||"",r.payload.patrol_time||"",r.payload.bike||"",r.payload.site||r.payload.branch||r.payload.location||"",r.payload.person||"غير مسجل"]);
    summary=[["عدد الزيارات",data.length],["الدراجة",bike||"كل الدراجات"],["الفترة",from+" إلى "+to]];
   }else{
    title="ملخص شاشة المتابعة الرقابية";sectionTitle="الملاحظات والتنبيهات";
    columns=["نوع الملاحظة","التفاصيل"];
    rows=monitoringAlerts.map(x=>[x.title,x.detail]);
    summary=[["فواصل 30 دقيقة فأكثر",sameDayGaps.length],["مواقع ضمن التحليل",siteRows.length],["ملاحظات رقابية",monitoringAlerts.length]];
   }
   if(!rows.length)rows=[["لا توجد بيانات مسجلة ضمن الفلاتر المحددة"]];
   const cell=v=>esc(String(v??"—"));
   const period=from+" إلى "+to,range=String(fromHour).padStart(2,"0")+":00 إلى "+String(toHour).padStart(2,"0")+":00";
   let hoursHeatmapHtml="",lowHourNumbers="";let hoursChartHtml="";
   customReportBuildStep="تجهيز أعمدة تقرير أقل ساعات المرور";
   if(type==="hours"){
    const hourTableRows=lowHourRows.map(x=>'<tr><td>'+String(x.hour).padStart(2,"0")+':00</td><td>'+x.count+'</td></tr>').join("");
    lowHourNumbers='<section class="low-hours-numbers"><h2 class="section-title">أقل ساعات التسجيل</h2><div class="table-wrap"><table class="report-table"><thead><tr><th>الساعة</th><th>عدد الزيارات المسجلة</th></tr></thead><tbody>'+hourTableRows+'</tbody></table></div></section>';
   }
   if(type==="heat"){
    customReportBuildStep="حساب الخريطة الحرارية";
    const periodDates=[];
    const cursor=new Date(from+"T12:00:00"),lastDay=new Date(to+"T12:00:00");
    for(;cursor<=lastDay;cursor.setDate(cursor.getDate()+1)){
     const date=localISODate(cursor),day=cursor.getDay(),[year,month,dayOfMonth]=date.split("-");
     periodDates.push({date,day,label:dayNames[day]+" "+String(Number(dayOfMonth))+(date.slice(0,7)!==from.slice(0,7)?"/"+month:"")});
    }
    const dateIndexes=new Map(periodDates.map((item,index)=>[item.date,index]));
    const selectedHeat=Array.from({length:periodDates.length},()=>Array(24).fill(0));
    let excludedHeatRecords=0;
    selected.forEach(r=>{const p=r.payload||{},t=timeParts(p.patrol_time),date=String(p.patrol_date||"").slice(0,10),index=dateIndexes.get(date);if(!isValidPatrolDate(date)||!t||index===undefined||!inHours(t)){excludedHeatRecords++;return;}selectedHeat[index][t.hour]++;});
    const shiftHours=[];
    if(startHour===endHour){for(let offset=0;offset<24;offset++)shiftHours.push((startHour+offset)%24);}else if(startHour<endHour){for(let h=startHour;h<endHour;h++)shiftHours.push(h);}else{for(let h=startHour;h<24;h++)shiftHours.push(h);for(let h=0;h<endHour;h++)shiftHours.push(h);}
    const dateIndexesInPeriod=periodDates.map((_,index)=>index);
    const heatGrandTotal=selectedHeat.reduce((sum,day)=>sum+shiftHours.reduce((daySum,h)=>daySum+day[h],0),0);
    const dayTotals=selectedHeat.map(day=>shiftHours.reduce((sum,h)=>sum+day[h],0));
    const hourTotals=shiftHours.map(h=>({hour:h,count:dateIndexesInPeriod.reduce((sum,index)=>sum+selectedHeat[index][h],0)}));
    const maxSelectedHeat=Math.max(1,...selectedHeat.flatMap(day=>shiftHours.map(h=>day[h])));
    summary=[["عدد الأيام",periodDates.length],["سجلات المرور المطابقة",selected.length],["إجمالي الزيارات المعروضة",heatGrandTotal],["سجلات مستبعدة لعدم صلاحية التاريخ أو الساعة",excludedHeatRecords]];
    if(heatGrandTotal+excludedHeatRecords!==selected.length)throw new Error("تعذر مطابقة عدد السجلات مع مجموع الخريطة الحرارية؛ أوقفنا إنشاء التقرير لمنع عرض أرقام غير دقيقة.");
    const hourHead=shiftHours.map(h=>'<th style="min-width:9mm;padding:3px 2px;background:#073b28;color:#fff;font-size:8px">'+String(h).padStart(2,"0")+":00</th>").join("")+'<th style="min-width:11mm;padding:3px 2px;background:#073b28;color:#fff;font-size:8px">إجمالي اليوم</th>';
    const hourBody=periodDates.map((item,index)=>'<tr><th style="white-space:nowrap;padding:4px 6px;background:#073b28;color:#fff;font-size:9px">'+cell(item.label)+'</th>'+shiftHours.map(h=>{const count=selectedHeat[index][h];return '<td style="min-width:0;padding:3px 1px;text-align:center;border:1px solid #c99a32;font-size:8px;font-weight:800;overflow-wrap:anywhere;background:rgba(190,45,55,'+(count?(.12+.78*count/maxSelectedHeat):.025)+')!important;color:'+(count/maxSelectedHeat>.55?'#fff':'#10275b')+'!important;-webkit-print-color-adjust:exact;print-color-adjust:exact">'+count+'</td>';}).join("")+'<td style="padding:3px 2px;text-align:center;border:1px solid #c99a32;background:#fbf4e6;color:#10275b;font-size:8px;font-weight:900">'+dayTotals[index]+'</td></tr>').join("");
    hoursHeatmapHtml='<section class="heatmap-print" style="margin:12px 0 16px;page-break-inside:avoid;break-inside:avoid"><h2 style="margin:0 0 6px;padding:7px 10px;background:#073b28;color:#fff;border-right:5px solid #c99a32;font-size:14px">ساعات المرور ومربعات كثافة التسجيل</h2><p style="margin:0 0 6px;color:#073b28;font-size:10px">أيام الفترة المختارة فقط: '+cell(period)+' — ساعات الشفت: '+cell(range)+'؛ كل خلية تعرض عدد الزيارات المسجلة، واللون الأغمق يعني كثافة أعلى.</p><div style="width:100%;overflow:visible"><table style="width:100%;table-layout:fixed;border-collapse:collapse;direction:rtl"><thead><tr><th style="width:14mm;min-width:14mm;padding:3px 2px;background:#073b28;color:#fff;font-size:7px">اليوم / الساعة</th>'+hourHead+'</tr></thead><tbody>'+hourBody+'</tbody></table></div><p style="margin:5px 0 0;color:#073b28;font-size:9px">الجدول يعرض الأيام الواقعة داخل الفترة المحددة وساعات الشفت المحددة فقط. المربعات الحمراء الأغمق تعني عدد زيارات مسجلة أعلى.</p></section>'; 
    const maxHourTotal=Math.max(1,...hourTotals.map(x=>x.count));
    const chartRows=hourTotals.map(x=>'<div class="heat-chart-row"><b>'+String(x.hour).padStart(2,"0")+':00</b><div class="heat-chart-track"><i style="width:'+(x.count/maxHourTotal*100)+'%"></i></div><strong>'+x.count+'</strong></div>').join("");
    hoursChartHtml='<section class="heat-chart"><h2 class="section-title">مخطط كثافة المرور خلال الشفت</h2><div class="heat-chart-grid">'+chartRows+'</div></section>';
    if(type==="heat")hoursChartHtml="";
   }
   customReportBuildStep="تجميع جدول التقرير";
   const table='<table class="report-table"><thead><tr>'+columns.map(x=>'<th>'+cell(x)+'</th>').join("")+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(v=>'<td>'+cell(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table>';
   const metrics=summary.map(x=>'<div class="metric"><span>'+cell(x[0])+'</span><b>'+cell(x[1])+'</b></div>').join("");
   const meta=type==="hours"?'<div class="overview" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="overview-item"><span>الفترة</span><b>'+cell(period)+'</b></div><div class="overview-item"><span>الساعات المحددة</span><b>'+cell(range)+'</b></div></div>':'<div class="overview"><div class="overview-item"><span>الفترة</span><b>'+cell(period)+'</b></div><div class="overview-item"><span>نطاق الساعات</span><b>'+cell(range)+'</b></div><div class="overview-item"><span>الدراجة</span><b>'+cell(bike||"كل الدراجات")+'</b></div><div class="overview-item"><span>الموقع</span><b>'+cell(site||"كل المواقع")+'</b></div></div>';
   customReportBuildStep="إنشاء صفحة التقرير وتنسيقها";
   customReportHtml='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DEEB | '+cell(title)+'</title><style>*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}html,body{margin:0;background:#fff;color:#10275b;font:14px/1.8 Tahoma,Arial,sans-serif;direction:rtl}.sheet{width:204mm;max-width:100%;margin:0 auto;padding:4mm 3mm 0}.brand{direction:ltr!important;display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #c99a32;padding:4px 0 8px;margin:2mm 0 12px}.brand-left{display:flex;align-items:center;gap:12px}.brand-name{font:bold 34px Georgia;color:#073b28}.official-tag{font-size:15px;font-weight:800;color:#10275b}.brand-tag{font-weight:800;color:#073b28}h1.report-title{display:block;position:relative;width:100%;height:auto;min-height:0;max-height:none;overflow:visible;white-space:normal;overflow-wrap:anywhere;word-break:normal;box-sizing:border-box;text-align:center;color:#fff;font-size:23px;line-height:1.55;font-weight:900;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c);border:3px solid #c99a32;border-radius:18px;padding:10px 14px;margin:12px 0;break-inside:avoid;page-break-inside:avoid}.subtitle{text-align:center;color:#073b28;font-weight:700}.overview{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px;margin:7px 0}.overview-item,.metric{background:#fbf4e6;border:1.5px solid #c99a32;padding:5px 4px;text-align:center;border-radius:5px;min-width:0}.overview-item span{font-size:10px;line-height:1.3}.overview-item b{font-size:11px;line-height:1.35}.overview-item span,.metric span{display:block;color:#073b28;font-weight:800}.overview-item b,.metric b{display:block;color:#10275b;font-weight:800;overflow-wrap:anywhere}.metrics{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:10px 0}.sheet:has(.heatmap-print) .metrics{grid-template-columns:repeat(4,minmax(0,1fr))}.section-title{color:#fff;background:#073b28;border-right:5px solid #c99a32;padding:8px 12px;margin:14px 0 8px;font-weight:900}.report-table{width:100%;border-collapse:collapse;table-layout:auto;margin:8px 0}.report-table th{background:#073b28;color:#fff;border:1.5px solid #c99a32;padding:7px 5px}.report-table td{border:1.5px solid #c99a32;padding:7px 5px;text-align:center;color:#000;font-weight:700;overflow-wrap:anywhere}.report-table tbody tr:nth-child(even){background:#f6ead2}.footer{display:flex;justify-content:space-between;gap:10px;border-top:3px solid #c99a32;margin-top:14px;padding-top:8px;color:#10275b;font-weight:800}.note{margin-top:10px;color:#073b28;font-size:12px}@page{size:A4 portrait!important;margin:3mm 3mm 2mm!important}@media print{html,body{width:204mm!important;min-width:204mm!important;max-width:204mm!important;margin:0!important;padding:0!important}.sheet{width:204mm!important;min-width:204mm!important;max-width:204mm!important;margin:0 auto!important;padding:3mm 2mm 0!important}.sheet:has(.heatmap-print){width:204mm!important;min-width:204mm!important;max-width:204mm!important;height:291mm!important;min-height:0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important}.sheet:has(.heatmap-print) .heatmap-print{width:100%!important;max-width:100%!important;height:auto!important;min-height:0!important;flex:1 1 0!important;display:flex!important;flex-direction:column!important;overflow:hidden!important;break-inside:auto!important;page-break-inside:auto!important}.sheet:has(.heatmap-print) .heatmap-print>div{width:100%!important;min-height:0!important;flex:1 1 auto!important;display:flex!important;overflow:hidden!important}.sheet:has(.heatmap-print) .heatmap-print table{width:100%!important;min-width:0!important;max-width:100%!important;height:100%!important;min-height:0!important;flex:1 1 auto!important;table-layout:fixed!important;border-collapse:collapse!important}.heatmap-print th,.heatmap-print td{min-width:0!important;max-width:none!important;overflow:hidden!important;padding:9px 1px!important;font-size:12px!important;line-height:1.35!important;white-space:normal!important}.heatmap-print tbody td{font-size:13px!important;line-height:1.25!important;font-weight:900!important}.sheet:has(.heatmap-print) .footer{margin-top:auto!important}.heatmap-print thead th:not(:first-child),.heatmap-print tbody td{width:auto!important}.overview{grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin:5px 0}.overview-item{padding:4px 3px}.heatmap-print,.heat-chart{break-inside:avoid;page-break-inside:avoid}.heat-chart{margin:8px 0}.heat-chart-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:5px 10px}.heat-chart-row{display:grid;grid-template-columns:12mm 1fr 8mm;align-items:center;gap:4px;font-size:9px;color:#10275b}.heat-chart-track{height:7px;background:#f2dfbd;border:1px solid #c99a32;border-radius:4px;overflow:hidden}.heat-chart-track i{display:block;height:100%;background:linear-gradient(90deg,#e7b4bd,#8b1429)}.low-hours-visual{margin:5px 0 8px!important}.low-hours-visual table{height:72mm!important}.low-hours-visual th{height:16mm!important;font-size:16px!important}.low-hours-visual td{height:56mm!important;font-size:30px!important}.report-table tr{break-inside:avoid;page-break-inside:avoid}}@media(max-width:600px){.overview,.metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.brand-tag{font-size:11px}.report-table th,.report-table td{font-size:11px;padding:5px 3px}}</style></head><body><main class="sheet"><div class="brand"><div class="brand-left"><div class="brand-name">DEEB</div><div class="official-tag">تقارير رسمي</div></div><div class="brand-tag">نظام متابعة التشغيل والدوريات</div></div><h1 class="report-title">'+cell(title)+'</h1><p class="subtitle">'+cell(sectionTitle)+'</p>'+meta+'<div class="metrics">'+metrics+'</div>'+hoursHeatmapHtml+hoursChartHtml+(type==="hours"?lowHourNumbers:(type==="heat"?"":'<h2 class="section-title">تفاصيل التقرير</h2>'+table))+'<p class="note">يعرض التقرير ما هو محفوظ في سجلات DEEB فقط. «لم يُسجل مرور» لا تعني الجزم بعدم حدوثه.</p><div class="footer"><span>تم إنشاء هذا التقرير بواسطة DEEB</span><span>اعتماد المسؤول: __________________</span></div></main></body></html>';
  customReportHtml=elarabyReportTemplate(customReportHtml);
   customReportBuildStep="اكتمل بناء التقرير";
   return {type,bike,site,fromHour,toHour,title,html:customReportHtml,selected};
  };
  const archiveBikeCustomReport=async(reportData=null)=>{
   const data=reportData||buildBikeCustomReport();
   const key=[data.type,data.bike,data.site,from,to,data.fromHour,data.toHour,data.selected.map(r=>r.id+":"+r.updated_at).join("|")].join("::");
   if(key===customReportArchiveKey&&customReportArchivePromise)return customReportArchivePromise;
   let hash=2166136261;for(let i=0;i<key.length;i++){hash^=key.charCodeAt(i);hash=Math.imul(hash,16777619);}
   customReportArchiveKey=key;
   customReportArchivePromise=DebooDB.archiveReport({title:data.title,report_type:"bike_custom_"+data.type,from_date:from,to_date:to,html:data.html,dedupe_key:"deeb-bike-custom-"+(hash>>>0).toString(16),meta:{bike:data.bike,site:data.site,from_hour:data.fromHour,to_hour:data.toHour,record_count:data.selected.length,records:data.selected.map(r=>({id:r.id,created_at:r.created_at,payload:r.payload||{}}))}}).catch(error=>{customReportArchiveKey="";customReportArchivePromise=null;throw error;});
   return customReportArchivePromise;
  };
  const withCustomReportButton=async(buttonId,action)=>{
   const button=$("#"+buttonId);if(!button)return;const old=button.textContent;button.disabled=true;
   let stage="بناء بيانات التقرير";
   try{
    const data=buildBikeCustomReport();
    let archiveWarning="";
    stage="حفظ نسخة الأرشيف";
    try{await archiveBikeCustomReport(data);}
    catch(archiveError){console.error("DEEB custom report archive failed; continuing with requested export",archiveError);archiveWarning=" التقرير جاهز، لكن تعذر حفظه في الأرشيف.";}
    stage="تنفيذ التصدير";
    await action(data);
    toast(archiveWarning?"تم تجهيز التقرير بنجاح؛"+archiveWarning:"تم تجهيز التقرير بنجاح.");
   }catch(error){
    console.error("DEEB custom report failed at "+stage,error);
    const detail=error?.message||String(error||"خطأ غير محدد");
    toast("تعذر التقرير في مرحلة "+stage+" ("+customReportBuildStep+"): "+detail);
   }finally{button.disabled=false;button.textContent=old;}
  };
  $("#printBikeCustomReport").onclick=()=>withCustomReportButton("printBikeCustomReport",async data=>{
   const native=window.DEEBNativePlugins?.FileExport;if(!native?.printHtml)throw new Error("خدمة الطباعة الأصلية غير متاحة في هذه النسخة.");
   const result=await native.printHtml({html:data.html});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة على الجهاز.");
  });
  $("#pdfBikeCustomReport").onclick=()=>withCustomReportButton("pdfBikeCustomReport",async data=>{
   const native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsPdf)throw new Error("حفظ PDF المباشر غير متاح في هذه النسخة.");
   const result=await native.saveHtmlAsPdf({html:data.html,name:exportName("DEEB-bike-custom-"+data.type+"-"+from+"-"+to)});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ ملف PDF.");
  });
  $("#imageBikeCustomReport").onclick=()=>withCustomReportButton("imageBikeCustomReport",async data=>{
   const native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsImages)throw new Error("حفظ الصورة متاح من تطبيق DEEB على أندرويد.");
   let html=data.html,name="DEEB-bike-custom-"+data.type+"-"+from+"-"+to;
   const result=await native.saveHtmlAsImages({html,name});if(result?.saved!==true||!Number.isInteger(result.count)||result.count<1)throw new Error("لم يؤكد النظام حفظ الصورة.");
  });
  $("#archiveBikeCustomReport").onclick=async()=>{
   const button=$("#archiveBikeCustomReport"),old=button.textContent;button.disabled=true;
   try{await archiveBikeCustomReport();toast("تم حفظ التقرير المحدد في الأرشيف.");}
   catch(error){toast("تعذر حفظ التقرير: "+(error?.message||error));}
   finally{button.disabled=false;button.textContent=old;}
  };
  renderBikeSiteHeatMap("bikeSiteHeatMap",geoPoints);
  let heatReportHtml="",heatArchivePromise=null,heatArchiveKey="";
  const buildHeatReport=()=>{
   const groups=[];
   const meters=(a,b)=>{const rad=v=>v*Math.PI/180,dl=rad(a.lat-b.lat),dn=rad(a.lng-b.lng),v=Math.sin(dl/2)**2+Math.cos(rad(a.lat))*Math.cos(rad(b.lat))*Math.sin(dn/2)**2;return 6371000*2*Math.atan2(Math.sqrt(v),Math.sqrt(1-v));};
   geoPoints.forEach(p=>{let g=groups.find(x=>meters(x,p)<=60);if(!g){g={lat:p.lat,lng:p.lng,count:0,sites:new Map(),bikes:new Map()};groups.push(g);}g.count++;g.sites.set(p.site,(g.sites.get(p.site)||0)+1);g.bikes.set(p.bike,(g.bikes.get(p.bike)||0)+1);});
   const points=groups.map(g=>({lat:g.lat,lng:g.lng,count:g.count,sites:[...g.sites.entries()].sort((a,b)=>b[1]-a[1]),bikes:[...g.bikes.entries()].sort((a,b)=>b[1]-a[1])}));
   const safe=v=>esc(v);
   const details=points.map((p,i)=>'<li style="grid-column:'+ (Math.floor(i/Math.max(1,Math.ceil(points.length/3)))+1)+';grid-row:'+(i%Math.max(1,Math.ceil(points.length/3))+1)+'"><b>'+safe(p.sites[0]?.[0]||"موقع غير محدد")+' — '+p.count+' زيارة</b><small>'+p.bikes.map(x=>safe(x[0])+': '+x[1]).join('، ')+'</small></li>').join("");
   const mapJson=JSON.stringify(points).replace(/</g,"\\u003c");
   const total=geoPoints.length,siteCount=new Set(geoPoints.map(p=>normalize(p.site))).size;
   const style='<style>*{box-sizing:border-box}html,body{margin:0;background:#fff;color:#10275b;font-family:Tahoma,Arial,sans-serif;font-size:14px;line-height:1.8;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bike-sheet-section{direction:rtl;display:flex;flex-direction:column;width:100%;height:289mm;margin:0 auto;padding:3mm;overflow:hidden;background:#fff;border:1.5px solid #c99a32;break-inside:avoid;page-break-inside:avoid}.brand{direction:ltr!important;display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #c99a32;padding-bottom:9px;margin-bottom:14px}.brand-left{display:flex;flex-direction:column;align-items:flex-start}.brand-name{font-family:Georgia,serif;font-size:38px;font-weight:900;line-height:1.15;color:#073b28;text-shadow:0 1px #c99a32}.official-tag{font-size:15px;font-weight:800;color:#10275b}.brand-tag{font-size:16px;font-weight:800;line-height:1.6;color:#073b28;text-align:right}.bike-report-heading{display:flex;flex-direction:column;align-items:center;gap:5px;margin:8px 0 12px;padding:10px 14px;border:1px solid #c99a32;background:#fbf4e6}.bike-report-heading h1{width:100%;margin:0;padding:9px 16px;text-align:center;color:#fff;font-size:25px;font-weight:900;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c);border:3px solid #c99a32;border-radius:10px}.bike-section-title{color:#fff;background:#073b28;border-right:5px solid #c99a32;padding:7px 11px;margin:8px 0 6px;font-size:16px}.bike-meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px}.bike-meta>div{display:flex;flex-direction:column;justify-content:center;min-height:55px;padding:7px 9px;background:#fbf4e6;border:1.5px solid #c99a32}.bike-meta span{font-size:12px;color:#073b28;font-weight:800}.bike-meta b{font-size:15px;color:#10275b;font-weight:900}.deeb-report-map{height:120mm;width:100%;margin:3px 0;border:1.5px solid #c99a32;border-radius:4px;background:#f6ead2}.deeb-map-details{margin:0;padding:3px 5px;border:1px solid #c99a32;background:#fbf4e6;color:#10275b}.deeb-map-details h3{margin:0 0 4px;color:#073b28;font-size:13px}.deeb-map-details ol{margin:0;padding:0 20px 0 0;display:grid;direction:rtl;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:min-content;align-content:start;list-style:none;gap:2px 7px}.deeb-map-details li{margin:0;padding:0 2px;border-bottom:1px solid #e0c98e;break-inside:avoid;min-width:0}.deeb-map-details li b,.deeb-map-details li small{display:block;font-size:12px;line-height:1.3;overflow-wrap:anywhere}.deeb-map-details li small{color:#073b28}.report-foot{display:flex;justify-content:space-between;gap:8px;margin-top:8px;padding-top:6px;border-top:3px solid #c99a32;color:#10275b;font-size:11px;font-weight:800}.deeb-hotspot{stroke:#fff;stroke-width:2}@page{size:A4 portrait;margin:0}@media print{.bike-sheet-section{display:flex;flex-direction:column;height:289mm;padding:2mm}.deeb-report-map{flex:1 1 auto;height:auto;min-height:130mm}.bike-meta>div{min-height:30px;display:flex;flex-direction:row;gap:8px;align-items:center}.report-foot{margin-top:auto}}@media screen and (max-width:600px){.bike-sheet-section{height:auto;padding:12px}.deeb-report-map{height:380px}}</style>';
   const script='<script src="https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js"></script><script>(function(){var pts='+mapJson+';function draw(){var el=document.getElementById("deebReportMap");if(!window.L||!el){setTimeout(draw,200);return;}var map=L.map(el,{scrollWheelZoom:false});L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap"}).addTo(map);var max=Math.max(1,...pts.map(p=>p.count));var heat=pts.map(function(p){return [p.lat,p.lng,Math.max(.12,p.count/max)];});L.heatLayer(heat,{radius:34,blur:30,maxZoom:17,minOpacity:.16,gradient:{0.18:"#b9c9bb",0.38:"#8fae9b",0.62:"#d6bd78",0.82:"#bd865d",1:"#8d5260"}}).addTo(map);pts.forEach(function(p){var popup="<b>إجمالي المرور: "+p.count+"</b><br>"+p.sites.map(x=>x[0]+" — "+x[1]+" زيارة").join("<br>")+"<hr><b>حسب الدراجة</b><br>"+p.bikes.map(x=>x[0]+": "+x[1]).join("<br>");L.marker([p.lat,p.lng],{icon:L.divIcon({className:"",html:"<span style=\"display:flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:50%;background:#8b1429;border:3px solid #f3d37a;box-shadow:0 2px 8px #0008;color:#fff;font-size:14px;font-weight:900;line-height:1\">"+p.count+"</span>",iconSize:[36,36],iconAnchor:[18,18]})}).addTo(map).bindPopup(popup);});map.fitBounds(L.latLngBounds(pts.map(p=>[p.lat,p.lng])).pad(.2),{maxZoom:15});setTimeout(function(){map.invalidateSize();document.documentElement.setAttribute("data-deeb-map-ready","1");},1000);}if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",draw);else draw();})();</script>';
   const head='<div class="brand"><div class="brand-left"><div class="brand-name">DEEB</div><div class="official-tag">تقارير رسمي</div></div><div class="brand-tag">نظام متابعة التشغيل والدوريات</div></div><div class="bike-report-heading"><h1>خريطة كثافة المرور الجغرافية</h1></div><div class="bike-meta"><div><span>الفترة</span><b>'+from+' إلى '+to+'</b></div><div><span>إجمالي الزيارات ذات الإحداثيات</span><b>'+total+' زيارة</b></div><div><span>عدد المواقع المميزة</span><b>'+siteCount+' موقع</b></div><div><span>عدد نقاط التجميع</span><b>'+groups.length+'</b></div><div><span>نطاق التجميع</span><b>60 مترًا</b></div><div><span>مصدر البيانات</span><b>سجلات المرور المحفوظة</b></div></div>';
   const detail='<div class="deeb-map-details"><h3>تفاصيل المواقع الأكثر مرورًا ('+groups.length+' نقطة)</h3><ol>'+details+'</ol></div>';
   heatReportHtml='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DEEB | خريطة كثافة المرور</title>'+style+'<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>'+script+'</head><body><section class="bike-sheet-section">'+head+(points.length?'<div id="deebReportMap" class="deeb-report-map"></div>':'<div class="deeb-report-map">لا توجد إحداثيات صحيحة في الفترة المحددة.</div>')+detail+'<div class="report-foot"><span>تم إنشاء التقرير بواسطة DEEB</span><span>اعتماد المسؤول: __________________</span></div></section></body></html>';
  heatReportHtml=elarabyReportTemplate(heatReportHtml);
   return {points,groups,from,to,total};
  };
  const archiveHeatReport=async()=>{const data=buildHeatReport();if(!data.total)throw new Error("لا توجد إحداثيات محفوظة لأرشفة خريطة حرارية.");const key=[data.from,data.to,geoPoints.map(p=>[p.lat,p.lng,p.site,p.bike,p.date,p.time].join(",")).join("|")].join("|");if(key===heatArchiveKey&&heatArchivePromise)return heatArchivePromise;heatArchiveKey=key;heatArchivePromise=DebooDB.archiveReport({title:"خريطة كثافة المرور الجغرافية",report_type:"bike_heatmap_map",from_date:data.from,to_date:data.to,html:heatReportHtml,dedupe_key:"deeb-bike-heatmap-"+String(Math.abs(key.split("").reduce((h,c)=>(h*31+c.charCodeAt(0))|0,7))),meta:{total_visits:data.total,clusters:data.groups.length,sites:data.points.map(p=>({lat:p.lat,lng:p.lng,count:p.count,sites:p.sites,bikes:p.bikes}))}}).catch(e=>{heatArchiveKey="";heatArchivePromise=null;throw e;});return heatArchivePromise;};
  const openHeatPrint=async()=>{if(!geoPoints.length){toast("لا توجد إحداثيات صحيحة لطباعة الخريطة الحرارية.");return;}buildHeatReport();try{await archiveHeatReport();const native=window.DEEBNativePlugins?.FileExport;if(native?.printHtml){const result=await native.printHtml({html:heatReportHtml});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة.");}else{const w=window.open("","_blank");if(!w)throw new Error("اسمح بالنوافذ المنبثقة للطباعة.");w.document.open();w.document.write(heatReportHtml);w.document.close();w.focus();setTimeout(()=>w.print(),1200);}toast("تم تجهيز تقرير الخريطة الحرارية للطباعة.");}catch(e){toast("تعذر تجهيز التقرير: "+(e?.message||e));}};
  $("#printBikeHeatMapReport").onclick=openHeatPrint;
  $("#archiveBikeHeatMapReport").onclick=async()=>{try{await archiveHeatReport();toast("تم حفظ التقرير الحراري في الأرشيف.");}catch(e){toast("تعذر حفظ التقرير: "+e.message);}};
  $("#saveBikeHeatMapPdf").onclick=async()=>{const native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsPdf){toast("حفظ PDF المباشر يحتاج نسخة أندرويد تدعم التصدير.");return;}if(!geoPoints.length){toast("لا توجد إحداثيات صحيحة.");return;}buildHeatReport();const b=$("#saveBikeHeatMapPdf");b.disabled=true;try{await archiveHeatReport();const result=await native.saveHtmlAsPdf({html:heatReportHtml,name:exportName("DEEB-bike-heatmap-"+from+"-"+to)});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ الملف.");toast("تم حفظ PDF في Downloads/DEEB.");}catch(e){toast("تعذر حفظ PDF: "+e.message);}finally{b.disabled=false;}};
  $("#saveBikeHeatMapImage").onclick=async()=>{const native=window.DEEBNativePlugins?.FileExport;if(!native?.saveHtmlAsImages){toast("حفظ الصورة متاح من تطبيق DEEB على أندرويد.");return;}if(!geoPoints.length){toast("لا توجد إحداثيات صحيحة.");return;}buildHeatReport();const b=$("#saveBikeHeatMapImage");b.disabled=true;try{await archiveHeatReport();const result=await native.saveHtmlAsImages({html:heatReportHtml,name:exportName("DEEB-bike-heatmap-"+from+"-"+to)});if(result?.saved!==true||!Number.isInteger(result.count)||result.count<1)throw new Error("لم يؤكد النظام حفظ الصورة.");toast("تم حفظ "+result.count+" صورة للتقرير.");}catch(e){toast("تعذر حفظ الصورة: "+e.message);}finally{b.disabled=false;}};

 };
 area.innerHTML=pageHead("إحصائيات وتحليل مرور الدراجات")+'<div class="card"><h3>تحديد فترة التحليل</h3><p class="muted">اختر تاريخ البداية والنهاية لعرض كل الإحصائيات داخل الفترة التي تحددها.</p><div class="form-grid"><div class="field"><label for="bikeAnalyticsFrom">من تاريخ</label><input id="bikeAnalyticsFrom" type="date" value="'+initialFrom+'" max="'+today+'"></div><div class="field"><label for="bikeAnalyticsTo">إلى تاريخ</label><input id="bikeAnalyticsTo" type="date" value="'+today+'" max="'+today+'"></div></div><div class="actions"><button class="primary" id="applyBikeAnalyticsRange">تطبيق الفترة</button></div><p id="bikeAnalyticsRangeStatus" class="muted">الفترة الحالية: '+initialFrom+' إلى '+today+'</p><div id="bikeAnalyticsContent"></div></div>';
 $("#applyBikeAnalyticsRange").addEventListener("click",()=>{const from=$("#bikeAnalyticsFrom").value,to=$("#bikeAnalyticsTo").value;if(!from||!to){toast("حدد تاريخ البداية والنهاية.");return;}if(from>to){toast("تاريخ البداية يجب أن يسبق تاريخ النهاية أو يساويه.");return;}selectedFrom=from;selectedTo=to;$("#bikeAnalyticsRangeStatus").textContent="الفترة الحالية: "+from+" إلى "+to;renderStats();});
 renderStats();
}
function sectionPage(key){const section=sectionMenus[key];if(!section)throw new Error("القسم غير معروف: "+key);const icons={reportBranches:"🏢",reportManagers:"👔",reportTasks:"📋",reportIncidents:"🚨",eventReports:"⚠️",reportBikes:"🏍️",reportsGroup:"📄",archive:"🗄️",bikeMapsGroup:"🗺️",documentsGroup:"📁",writing:"📝",bikeData:"🏍️",bikeShiftAssignments:"👥",bikepatrol:"📍",bikeMaps:"🗺️",bikeMapReports:"📑",bikeAnalytics:"📊",bikeAnalyticsGroup:"📊",bikeStatBike:"🏍️",bikeStatPerson:"👤",bikeStatSite:"🏢",bikeStatTime:"🕒",bikeStatShift:"👥",bikeStatCompare:"📈",bikeStatQuality:"🔍",bikeStatOverall:"📑",bikePatrolDeleted:"🗑️",branches:"🏢",patrol_people:"👥",bikes:"🏍️",patrol_sites:"📍",managers:"👔",employees:"🪪",emergency_people:"🚑",documents:"📁",custom_data:"🗂️",staffDailyRoster:"📋",generalFileVault:"🗃️",follow:"🏢",map:"🧭",managerRounds:"👔",tasks:"📋",handovers:"🔄",attendance:"🕒",incidents:"🚨",emergency:"🆘",reports:"📄",stats:"📈"};area.innerHTML=pageHead(section.title)+(key==="dataGroup"?"<p class=\"muted\">كل أنواع البيانات الأساسية في بطاقات مستقلة، بنفس شكل وترتيب بطاقات قسم الدراجات.</p>":"")+"<div class=\"tiles section-tiles\">"+section.items.map(item=>"<button class=\"tile section-tile\" type=\"button\" data-subpage=\""+item[0]+"\"><span class=\"section-tile-icon\" aria-hidden=\"true\">"+(icons[item[0]]||"◆")+"</span><b>"+item[1]+"</b></button>").join("")+"</div>";area.querySelectorAll("[data-subpage]").forEach(button=>button.addEventListener("click",()=>render(button.dataset.subpage)));}
function render(p){
 currentPage=p;currentType=null;const globalHomeBack=$("#globalHomeBack");if(globalHomeBack)globalHomeBack.classList.add("hidden");
 try{
  if(!area)throw new Error("منطقة عرض الأقسام غير موجودة في الصفحة.");
  document.querySelector(".app-shell")?.classList.toggle("page-open",p!=="landing");
  document.querySelectorAll(".tile").forEach(b=>b.classList.toggle("active",b.dataset.page===(p==="landing"?"home":p)));
  searchTerm=$("#globalSearch")?.value||"";
  if(p==="landing")landing();
  else if(p==="home")home();
  else if(p==="tasksGroup"){render("operations");return;}
  else if(p==="reportsGroup")sectionPage(p);
  else if(p==="eventReports"||p==="eventArchive"){pageParents.eventView=p;window.EmergencyReports.open(p);}
  else if(p==="eventForm"||p==="eventView")window.EmergencyReports.open(p);
  else if(p==="bikeAnalyticsGroup"||p==="bikeMapsGroup"||p==="documentsGroup")sectionPage(p);
  else if(sectionMenus[p])sectionPage(p);
  else if(p==="follow"||p==="writing")groupPage(p);
  else if(p==="emergency")singleSectionPage("حالات الطوارئ","emergencies");
  else if(p==="emergencyPeople")singleSectionPage("أفراد الطوارئ","emergency_people");
  else if(p==="shiftFormation")singleSectionPage("تشكيل الشفت اليومي","daily_rosters");
  else if(p==="map")mapPage();
  else if(p==="bikePatrolDeleted")bikePatrolDeletedPage();
  else if(p==="bikeMaps")bikeMapsPage();
  else if(p==="bikeShiftAssignments")singleSectionPage("توزيع شفت مرور الدراجات","bike_shift_assignments");
  else if(p==="bikeMapReports")bikeMapReportsPage();
  else if(p==="bikeData")singleSectionPage("بيانات الدراجات","bikes");
  else if(p==="bikeAnalytics")bikeAnalyticsPage().catch(error=>{console.error(error);area.innerHTML=pageHead("تعذر تحليل مرور الدراجات")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
  else if(p==="bikeStatBike")bikeAnalyticsDetailPage("bikeStatBike").catch(error=>{console.error(error);area.innerHTML=pageHead("تعذر إنشاء التقرير")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
  else if(p==="bikeStatPerson")bikeAnalyticsDetailPage("bikeStatPerson").catch(error=>{console.error(error);area.innerHTML=pageHead("تعذر إنشاء التقرير")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
  else if(p==="bikeStatSite")bikeAnalyticsDetailPage("bikeStatSite").catch(error=>{console.error(error);area.innerHTML=pageHead("تعذر إنشاء التقرير")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
  else if(p==="bikeStatTime")bikeAnalyticsDetailPage("bikeStatTime").catch(error=>{console.error(error);area.innerHTML=pageHead("تعذر إنشاء التقرير")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
  else if(p==="bikeStatShift")bikeAnalyticsDetailPage("bikeStatShift").catch(error=>{console.error(error);area.innerHTML=pageHead("تعذر إنشاء التقرير")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
  else if(p==="bikeStatCompare")bikeAnalyticsDetailPage("bikeStatCompare").catch(error=>{console.error(error);area.innerHTML=pageHead("تعذر إنشاء التقرير")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
  else if(p==="bikeStatQuality")bikeAnalyticsDetailPage("bikeStatQuality").catch(error=>{console.error(error);area.innerHTML=pageHead("تعذر إنشاء التقرير")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
  else if(p==="bikeStatOverall")bikeAnalyticsDetailPage("bikeStatOverall").catch(error=>{console.error(error);area.innerHTML=pageHead("تعذر إنشاء التقرير")+'<div class="card notice">'+esc(error.message||error)+'</div>';});
  else if(p==="bikepatrol")bikePatrolPage();
  else if(p==="reportBranches"||p==="reportManagers"||p==="reportTasks"||p==="reportIncidents"||p==="reportBikes"||p==="reportDaily"||p==="reportMemos"||p==="reportGeneral")reports(p).catch(error=>{console.error("DEEB report load failed:",error);area.innerHTML=pageHead("تعذر تحميل التقرير")+'<div class="card notice">'+esc(error?.message||error)+'</div>';});
  else if(p==="reports")reports().catch(error=>{console.error("DEEB reports load failed:",error);area.innerHTML=pageHead("تعذر تحميل التقارير والسجلات")+'<div class="card notice">'+esc(error?.message||error)+'</div>';});
  else if(p==="employees")singleSectionPage("سجل الموظفين","employees");
  else if(p==="managerRounds")singleSectionPage("مرور المديرين","manager_rounds");
  else if(p==="handovers")singleSectionPage("تسليم واستلام الشفت","handovers");
  else if(p==="data")dataManagementPage();
  else if(p==="custom_data")singleSectionPage(labels[p],"custom_data");
  else if(p==="documents")singleSectionPage(labels[p],"documents");
  else if(p==="managers")singleSectionPage(labels[p],"managers");
  else if(p==="patrol_sites")singleSectionPage(labels[p],"patrol_sites");
  else if(p==="bikes")singleSectionPage(labels[p],"bikes");
  else if(p==="patrol_people")singleSectionPage(labels[p],"patrol_people");
  else if(p==="branches")singleSectionPage(labels[p],"branches");
  else if(p==="branches"||p==="patrol_people"||p==="bikes"||p==="patrol_sites"||p==="managers"||p==="employees"||p==="emergency_people"||p==="documents"||p==="custom_data")singleSectionPage(labels[p],p);
  else if(p==="staffDailyRoster")staffDailyRosterPage();
  else if(p==="generalFileVault")generalFileVaultPage();
  else if(p==="attendance")singleSectionPage("سجل الغياب والاستئذان","absences");
  else if(p==="incidents")singleSectionPage("الحوادث والبلاغات","incidents");
  else if(p==="tasks")singleSectionPage("المهام والتكليفات","tasks");
  else if(p==="stats")statisticsPage();
  else if(p==="archive")openArchivePage().catch(error=>{console.error("DEEB archive navigation failed:",error);if(area)area.innerHTML=pageHead("تعذر فتح الأرشيف العام")+'<div class="card"><p class="notice">'+esc(error?.message||String(error))+'</p><button class="primary" type="button" data-back-home>العودة للرئيسية</button></div>';});
  else if(p==="backup")openBackupPage();
  else if(p==="settings")settings();
  else throw new Error("القسم المطلوب غير مربوط بصفحة داخل التطبيق: "+p);
  if(p!=="home"&&!area.innerHTML.trim())throw new Error("القسم لم يُنشئ محتوى للعرض.");
  window.scrollTo({top:area.offsetTop-12,behavior:"smooth"});
 }catch(error){
  console.error("DEEB section navigation failed:",p,error);
  if(area)area.innerHTML=pageHead("تعذر فتح القسم")+ '<div class="card"><h3>حدث خطأ أثناء فتح هذا القسم</h3><p class="notice">'+esc(error?.message||String(error))+'</p><button class="primary" type="button" data-back-home>العودة للرئيسية</button></div>';
 }
}
window.DEebRender=render;
window.DEEBShell={pageHead,esc,toast,reportTemplate:elarabyReportTemplate};
document.addEventListener("click",event=>{const button=event.target.closest("#mainTiles [data-page], .stories [data-page]");if(!button)return;event.preventDefault();render(button.dataset.page);});
document.addEventListener("click",e=>{if(e.target.closest("#globalHomeBack")){render("landing");return;}const parentButton=e.target.closest("[data-back-section]");if(parentButton){render(parentButton.dataset.backSection);return;}if(e.target.closest("[data-back-home]"))render("landing")});
bindGlobalSearchSuggestions();$("#globalSearch").addEventListener("input",e=>{const value=e.target.value,caret=e.target.selectionStart;searchTerm=value;if(currentType){renderEntity(currentType);const next=$("#globalSearch");if(next){next.focus();next.setSelectionRange(caret,caret)}}});
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstallPrompt=e;if(currentPage==="settings")settings();});
window.addEventListener("appinstalled",()=>{deferredInstallPrompt=null;toast("تم تثبيت DEEB على الجهاز.");if(currentPage==="settings")settings();});
window.addEventListener("online",()=>{const el=$("#deviceStatus");if(el)el.textContent="عاد الاتصال بالإنترنت.";if(["home","landing"].includes(currentPage)){const city=$("#weatherCity")?.value||localStorage.getItem("deboo_weather_city")||"Cairo";weather(city);}});
window.addEventListener("offline",()=>{const el=$("#deviceStatus");if(el)el.textContent="أنت تعمل دون اتصال؛ البيانات المحلية تظل متاحة.";const desc=$("#weatherDesc"),extra=$("#weatherExtra");if(desc)desc.textContent="لا يوجد اتصال بالإنترنت";if(extra)extra.textContent="سيتم تحديث الطقس تلقائيًا عند عودة الاتصال.";});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&["home","landing"].includes(currentPage)&&navigator.onLine){const city=$("#weatherCity")?.value||localStorage.getItem("deboo_weather_city")||"Cairo";weather(city);}});
// Auto-lock the local interface whenever the app is backgrounded, but only when PIN protection is enabled.
function lockApplication(){if(!pinLockEnabled())return;const root=$("#appRoot"),auth=$("#authPanel");if(root&&!root.classList.contains("hidden")){root.classList.add("hidden");auth?.classList.remove("hidden");$("#authPassword").value="";$("#authMessage").textContent="تم قفل التطبيق تلقائيًا. أدخل رمز PIN للمتابعة.";}}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")lockApplication();});
window.addEventListener("pagehide",lockApplication);
dateText();
if("serviceWorker" in navigator){
 let previousController=navigator.serviceWorker.controller;
 navigator.serviceWorker.addEventListener("controllerchange",()=>{
  if(previousController)window.location.reload();
  previousController=navigator.serviceWorker.controller;
 });
 window.addEventListener("load",async()=>{
  try{
   const registration=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});
   await registration.update();
  }catch(error){console.warn("DEEB service-worker update check failed:",error);}
 });
}
authState().catch(e=>toast(e.message));

async function bikeAnalyticsDetailPage(kind){
 const titles={bikeStatBike:"تقرير أداء كل دراجة",bikeStatPerson:"تقرير أداء كل مسؤول قائم بالمرور",bikeStatSite:"تقرير عدد زيارات كل موقع خلال فترة",bikeStatTime:"تقرير أوقات المرور والنشاط",bikeStatShift:"تقرير إحصائيات الورديات",bikeStatCompare:"تقرير المقارنات والتحليلات",bikeStatQuality:"تقرير جودة واكتمال البيانات",bikeStatOverall:"التقرير الإجمالي لإحصائيات الدراجات"};
 const title=titles[kind];if(!title)throw new Error("نوع التقرير غير معروف.");
 // Read active and archived rows independently. A failed archived-store read must not blank every detailed report.
 let active=[],archived=[];
 try{active=await DebooDB.all({archived:false});}catch(error){
  console.error("DEEB bike analytics: active records read failed; using the current local cache.",error);
  active=Array.isArray(cache)?cache.filter(r=>!r.is_archived&&!r.is_deleted):[];
 }
 try{archived=await DebooDB.all({archived:true});}catch(error){
  console.error("DEEB bike analytics: archived records read failed; continuing with active records.",error);
  archived=[];
 }
 if(!Array.isArray(active))active=[];
 if(!Array.isArray(archived))archived=[];
 const all=[...active,...archived].filter(r=>r&&!r.is_deleted&&r.payload&&typeof r.payload==="object");
 const visits=all.filter(r=>r.entity_type==="bike_patrols"&&r.payload?.patrol_date);
 const shiftAssignments=all.filter(r=>r.entity_type==="bike_shift_assignments"&&!r.is_archived);
 const bikeNamesById=new Map(all.filter(r=>r.entity_type==="bikes").map(r=>[r.id,String(r.payload?.number||"").trim()]));
 const personNamesById=new Map(all.filter(r=>r.entity_type==="patrol_people").map(r=>[r.id,String(r.payload?.name||"").trim()]));
 const shiftForVisit=r=>{const p=r.payload||{};const explicit=String(p.shift||p.shift_name||p.work_shift||"").trim();if(explicit)return explicit;const matches=[];shiftAssignments.filter(x=>String(x.payload?.work_date||"").slice(0,10)===String(p.patrol_date||"").slice(0,10)).forEach(x=>(Array.isArray(x.payload?.assignments)?x.payload.assignments:[]).forEach(a=>{const bn=bikeNamesById.get(a.bike_id)||"",pn=personNamesById.get(a.person_id)||"";if(bn&&pn&&normalize(bn)===normalize(String(p.bike||""))&&normalize(pn)===normalize(String(p.person||"")))matches.push(String(x.payload?.shift||"").trim());}));const unique=[...new Set(matches.filter(Boolean))];return unique.length===1?unique[0]:"وردية غير محددة";};
 const today=localISODate(),monthStart=today.slice(0,8)+"01";
 const dateVal=v=>String(v||"").slice(0,10);
 const isValidISODate=v=>{const x=String(v||"");if(!/^\d{4}-\d{2}-\d{2}$/.test(x))return false;const [y,m,d]=x.split("-").map(Number),dt=new Date(y,m-1,d,12);return dt.getFullYear()===y&&dt.getMonth()===m-1&&dt.getDate()===d;};
 const escHtml=v=>esc(String(v??""));
 const fromDefault=monthStart,toDefault=today;
 const defaultPeriodDays=Math.floor((new Date(toDefault+"T12:00:00")-new Date(fromDefault+"T12:00:00"))/86400000)+1;
 const compareToDefault=dateVal(new Date(new Date(fromDefault+"T12:00:00").getTime()-86400000).toISOString());
 const compareFromDefault=dateVal(new Date(new Date(fromDefault+"T12:00:00").getTime()-defaultPeriodDays*86400000).toISOString());
 const rowsFor=(list,field,label)=>{const m=new Map();list.forEach(r=>{const v=String(field(r)||"غير مسجل").trim()||"غير مسجل";m.set(v,(m.get(v)||0)+1);});return [...m.entries()].sort((a,b)=>b[1]-a[1]).map(x=>[x[0],x[1]]);};
 const table=(headers,rows)=>'<div class="table-wrap"><table class="bike-table"><thead><tr>'+headers.map(x=>'<th>'+x+'</th>').join("")+'</tr></thead><tbody>'+(rows.length?rows.map(row=>'<tr>'+row.map(cell=>'<td>'+escHtml(cell)+'</td>').join("")+'</tr>').join(""):'<tr><td colspan="'+headers.length+'">لا توجد سجلات في الفترة المحددة.</td></tr>')+'</tbody></table></div>';
 const bikeChoices=[...new Set([...all.filter(r=>r.entity_type==="bikes"&&!r.is_archived).map(r=>String(r.payload?.number||"").trim()),...visits.map(r=>String(r.payload?.bike||"").trim())].filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar",{numeric:true}));
 const bikeSelector=kind==="bikeStatBike" ? '<div class="field"><label for="bikeStatBikeSelect">اختار الدراجة</label><select id="bikeStatBikeSelect"><option value="__all__">كل الدراجات</option>'+bikeChoices.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("")+'</select></div>' : "";
 const compareSelector=kind==="bikeStatCompare" ? '<div class="field"><label for="bikeCompareType">نوع المقارنة</label><select id="bikeCompareType"><option value="bike">دراجة ضد دراجة</option><option value="person">مسؤول ضد مسؤول</option><option value="site">فرع / موقع ضد فرع / موقع</option></select></div><div class="field"><label for="bikeCompareA">الطرف الأول</label><select id="bikeCompareA"></select></div><div class="field"><label for="bikeCompareB">الطرف الثاني</label><select id="bikeCompareB"></select></div><div class="field"><label for="bikeStatCompareFrom">بداية فترة المقارنة</label><input id="bikeStatCompareFrom" type="date" value="'+compareFromDefault+'"></div><div class="field"><label for="bikeStatCompareTo">نهاية فترة المقارنة</label><input id="bikeStatCompareTo" type="date" value="'+compareToDefault+'"></div>' : "";
 const personChoices=[...new Set([...all.filter(r=>r.entity_type==="patrol_people"&&!r.is_archived).map(r=>String(r.payload?.name||"").trim()),...visits.map(r=>String(r.payload?.person||"").trim())].filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar"));
 const siteChoices=[...new Set([...all.filter(r=>["branches","patrol_sites"].includes(r.entity_type)&&!r.is_archived).map(r=>String(r.payload?.name||"").trim()),...visits.map(r=>String(r.payload?.site||r.payload?.branch||r.payload?.location||"").trim())].filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar"));
 const shiftChoices=[...new Set(visits.map(shiftForVisit).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar"));
 const filterSelectors=kind==="bikeStatSite"?"":'<div class="field"><label for="bikeStatPersonFilter">المسؤول</label><select id="bikeStatPersonFilter"><option value="">كل المسؤولين</option>'+personChoices.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("")+'</select></div><div class="field"><label for="bikeStatSiteFilter">الفرع / الموقع</label><select id="bikeStatSiteFilter"><option value="">كل المواقع</option>'+siteChoices.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("")+'</select></div><div class="field"><label for="bikeStatShiftFilter">الوردية</label><select id="bikeStatShiftFilter"><option value="">كل الورديات</option>'+shiftChoices.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("")+'</select></div>';
 area.innerHTML=pageHead(title)+'<div class="card"><div class="form-grid">'+bikeSelector+compareSelector+filterSelectors+'<div class="field"><label for="bikeStatFrom">من تاريخ</label><input id="bikeStatFrom" type="date" value="'+fromDefault+'"></div><div class="field"><label for="bikeStatTo">إلى تاريخ</label><input id="bikeStatTo" type="date" value="'+toDefault+'"></div></div><div class="actions no-print"><button class="primary" id="bikeStatApply">عرض التقرير</button><button class="secondary" id="bikeStatPrint">طباعة</button><button class="secondary" id="bikeStatPdf">حفظ PDF</button><button class="secondary" id="bikeStatImage">حفظ صورة</button><button class="secondary" id="bikeStatCsv">تصدير Excel (CSV)</button><button class="secondary" id="bikeStatArchive">حفظ في الأرشيف</button></div><div id="bikeStatOutput" class="card">جارٍ تجهيز التقرير...</div></div>';
 const host=$("#bikeStatOutput");
 if(kind==="bikeStatCompare"){
  const fieldFor={bike:r=>String(r.payload?.bike||"").trim(),person:r=>String(r.payload?.person||"").trim(),site:r=>String(r.payload?.site||r.payload?.branch||r.payload?.location||"").trim()};
  const labels={bike:"الدراجات",person:"المسؤولون",site:"الفروع والمواقع"};
  const refreshCompareOptions=()=>{
   const type=$("#bikeCompareType").value,field=fieldFor[type],values=[...new Set(visits.map(field).filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ar",{numeric:true}));
   ["#bikeCompareA","#bikeCompareB"].forEach((selector,index)=>{const el=$(selector),previous=el.value;el.innerHTML=values.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join("");if(values.includes(previous))el.value=previous;else if(index===1&&values.length>1)el.selectedIndex=1;});
   if(values.length<2)host.innerHTML='<p class="notice">يلزم وجود طرفين مختلفين على الأقل في السجلات المحفوظة لإجراء مقارنة صحيحة.</p>';
  };
  $("#bikeCompareType").addEventListener("change",refreshCompareOptions);refreshCompareOptions();
 }
 let reportHtml="",filtered=[],exportCsvText="";
  const toHour=value=>{let raw=String(value??"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d));const m=raw.match(/(\d{1,2}):(\d{2})/);if(!m)return null;let h=Number(m[1]),mi=Number(m[2]);if(h>23||mi>59)return null;if(/(م|مساء|pm)/i.test(raw)&&h<12)h+=12;if(/(ص|صباح|am)/i.test(raw)&&h===12)h=0;return h;};
 const build=()=>{
  const from=$("#bikeStatFrom").value,to=$("#bikeStatTo").value;
  if(!from||!to||from>to){toast("راجع تاريخ البداية والنهاية.");return false;}
  const selectedBike=kind==="bikeStatBike"?($("#bikeStatBikeSelect")?.value||"__all__"):"__all__";
  const selectedPerson=$("#bikeStatPersonFilter")?.value||"",selectedSite=$("#bikeStatSiteFilter")?.value||"",selectedShift=$("#bikeStatShiftFilter")?.value||"";
  const matchesDimensions=r=>(kind!=="bikeStatBike"||selectedBike==="__all__"||normalize(r.payload?.bike)===normalize(selectedBike))&&(!selectedPerson||normalize(r.payload?.person)===normalize(selectedPerson))&&(!selectedSite||normalize(r.payload?.site||r.payload?.branch||r.payload?.location)===normalize(selectedSite))&&(!selectedShift||normalize(shiftForVisit(r))===normalize(selectedShift));
  filtered=visits.filter(r=>dateVal(r.payload?.patrol_date)>=from&&dateVal(r.payload?.patrol_date)<=to&&matchesDimensions(r));
  const p=r=>r.payload||{},bike=r=>p(r).bike,person=r=>p(r).person,site=r=>p(r).site||p(r).branch||p(r).location;
  const days=Math.floor((new Date(to+"T12:00:00")-new Date(from+"T12:00:00"))/86400000)+1;
  const visitTimestamp=r=>{const date=String((r.payload||{}).patrol_date||"").slice(0,10),raw=String((r.payload||{}).patrol_time||"").replace(/[٠-٩]/g,d=>"٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/[۰-۹]/g,d=>"۰۱۲۳۴۵۶۷۸۹".indexOf(d)),m=raw.match(/(\d{1,2}):(\d{2})/);if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!m)return null;let h=Number(m[1]),mi=Number(m[2]);if(h>23||mi>59)return null;if(/(م|مساء|pm)/i.test(raw)&&h<12)h+=12;if(/(ص|صباح|am)/i.test(raw)&&h===12)h=0;const [y,mo,d]=date.split("-").map(Number);return new Date(y,mo-1,d,h,mi).getTime();};
  const gapSummary=records=>{const t=records.map(visitTimestamp).filter(Number.isFinite).sort((a,b)=>a-b);let count=0,total=0,min=Infinity,max=-Infinity;for(let i=1;i<t.length;i++){if(t[i]<=t[i-1])continue;const gap=(t[i]-t[i-1])/60000;count++;total+=gap;if(gap<min)min=gap;if(gap>max)max=gap;}const fmt=n=>n===null?"—":n<60?Math.round(n)+" دقيقة":n<1440?(n/60).toFixed(1)+" ساعة":(n/1440).toFixed(1)+" يوم";return {avg:count?fmt(total/count):"—",min:count?fmt(min):"—",max:count?fmt(max):"—"};};
  let headers=["البيان","العدد"],rows=[],timeGapRows=[];
  if(kind==="bikeStatBike"){
   headers=["الدراجة","مرات المرور","أيام النشاط","عدد المواقع","عدد المسؤولين","الساعات التي سُجل بها مرور","ساعة الذروة","زيارات ساعة الذروة","متوسط المرور/يوم نشط","أيام التكليف","تكليفات نُفذت","نسبة تنفيذ التكليف","متوسط الفاصل","أقصر فاصل","أطول فاصل"];
   const map=new Map();all.filter(r=>r.entity_type==="bikes"&&!r.is_archived).forEach(r=>{const k=String(r.payload?.number||"").trim();if(k&&!map.has(k))map.set(k,{n:0,days:new Set(),sites:new Set(),people:new Set(),records:[],hours:new Set(),hourCounts:new Map(),assignedKeys:new Set(),visitedKeys:new Set()});});filtered.forEach(r=>{const k=String(bike(r)||"دراجة غير محددة");if(!map.has(k))map.set(k,{n:0,days:new Set(),sites:new Set(),people:new Set(),records:[],hours:new Set(),hourCounts:new Map(),assignedKeys:new Set(),visitedKeys:new Set()});const x=map.get(k);x.records.push(r);x.n++;const patrolHour=toHour(p(r).patrol_time);if(patrolHour!==null){x.hours.add(patrolHour);x.hourCounts.set(patrolHour,(x.hourCounts.get(patrolHour)||0)+1);}if(p(r).patrol_date)x.days.add(dateVal(p(r).patrol_date));if(site(r))x.sites.add(String(site(r)));if(person(r))x.people.add(String(person(r)));const sh=shiftForVisit(r),dt=dateVal(p(r).patrol_date),pn=String(person(r)||"");if(sh!=="وردية غير محددة"&&dt&&pn)x.visitedKeys.add([dt,sh,pn].map(normalize).join("|"));});
   shiftAssignments.filter(a=>dateVal(a.payload?.work_date)>=from&&dateVal(a.payload?.work_date)<=to).forEach(a=>{const dt=dateVal(a.payload?.work_date),sh=String(a.payload?.shift||"").trim();if(!dt||!sh)return;(Array.isArray(a.payload?.assignments)?a.payload.assignments:[]).forEach(item=>{const bn=bikeNamesById.get(item.bike_id)||"",pn=personNamesById.get(item.person_id)||"";if(!bn||!pn||(selectedPerson&&normalize(pn)!==normalize(selectedPerson))||(selectedShift&&normalize(sh)!==normalize(selectedShift)))return;const x=map.get(bn);if(x)x.assignedKeys.add([dt,sh,pn].map(normalize).join("|"));});});
   rows=[...map.entries()].filter(([k])=>kind!=="bikeStatBike"||selectedBike==="__all__"||normalize(k)===normalize(selectedBike)).sort((a,b)=>b[1].n-a[1].n).map(([k,x])=>{const completed=[...x.assignedKeys].filter(key=>x.visitedKeys.has(key)).length;const peak=[...x.hourCounts.entries()].sort((a,b)=>b[1]-a[1])[0]||null;return [k,x.n,x.days.size,x.sites.size,x.people.size,x.hours.size,peak?String(peak[0]).padStart(2,"0")+":00":"—",peak?peak[1]:0,x.days.size?(x.n/x.days.size).toFixed(2):"0",x.assignedKeys.size,completed,x.assignedKeys.size?(completed/x.assignedKeys.size*100).toFixed(1)+"%":"غير متاح",gapSummary(x.records).avg,gapSummary(x.records).min,gapSummary(x.records).max];});
  }else if(kind==="bikeStatOverall"){
   headers=["المؤشر","القيمة"];
   rows=[["إجمالي مرات المرور",filtered.length],["عدد الدراجات المستخدمة",new Set(filtered.map(r=>String(p(r).bike||"").trim()).filter(Boolean)).size],["عدد المسؤولين",new Set(filtered.map(r=>String(p(r).person||"").trim()).filter(Boolean)).size],["عدد المواقع",new Set(filtered.map(r=>String(site(r)||"").trim()).filter(Boolean)).size],["عدد أيام النشاط",new Set(filtered.map(r=>dateVal(p(r).patrol_date))).size],["متوسط المرور اليومي",days?Math.round(filtered.length/days*100)/100:0]];
  }else if(kind==="bikeStatCompare"){
   const compareType=$("#bikeCompareType")?.value||"bike",field=compareType==="person"?person:compareType==="site"?site:bike;
   const first=String($("#bikeCompareA")?.value||""),second=String($("#bikeCompareB")?.value||"");
   headers=["مؤشر المقارنة","الطرف الأول: "+(first||"غير محدد"),"الطرف الثاني: "+(second||"غير محدد"),"الفرق العددي","فرق النسبة"];
   const metric=(list,fn)=>{const selected=list.filter(r=>normalize(String(field(r)||""))===normalize(fn));const active=new Set(selected.map(r=>dateVal(p(r).patrol_date)).filter(Boolean));const sites=new Set(selected.map(site).filter(Boolean));const bikes=new Set(selected.map(bike).filter(Boolean));const people=new Set(selected.map(person).filter(Boolean));const hours=Array(24).fill(0);selected.forEach(r=>{const h=toHour(p(r).patrol_time);if(h!==null)hours[h]++;});const peak=Math.max(0,...hours),peakHour=peak?String(hours.indexOf(peak)).padStart(2,"0")+":00":"—";return {visits:selected.length,days:active.size,sites:sites.size,bikes:bikes.size,people:people.size,avg:active.size?selected.length/active.size:0,calendarAvg:days?selected.length/days:0,peakHour,peak};};
   const left=metric(filtered,first),right=metric(filtered,second),delta=(a,b)=>a-b,percent=(a,b)=>b?((a-b)/b*100).toFixed(1)+"%":a?"غير قابل للحساب":"0%";
   const cmpRow=(label,a,b)=>[label,a,b,delta(Number(a),Number(b)),percent(Number(a),Number(b))];
   rows=[cmpRow("إجمالي مرات المرور",left.visits,right.visits),cmpRow("أيام النشاط",left.days,right.days),cmpRow("متوسط المرور في اليوم النشط",left.avg.toFixed(2),right.avg.toFixed(2)),cmpRow("متوسط المرور في كل أيام الفترة",left.calendarAvg.toFixed(2),right.calendarAvg.toFixed(2)),cmpRow("عدد المواقع التي تمت زيارتها",left.sites,right.sites),cmpRow("عدد الدراجات المستخدمة",left.bikes,right.bikes),cmpRow("عدد المسؤولين المشاركين",left.people,right.people),["ساعة الذروة",left.peakHour,right.peakHour,"—","—"],cmpRow("مرات المرور في ساعة الذروة",left.peak,right.peak)];
   if(!first||!second||normalize(first)===normalize(second))rows=[["تنبيه","اختر طرفين مختلفين","—","—","—"]];
  }else if(kind==="bikeStatPerson"){
   headers=["المسؤول القائم بالمرور","مرات المرور","أيام النشاط","عدد الدراجات","عدد المواقع","متوسط المرور/يوم نشط","متوسط الفاصل","أقصر فاصل","أطول فاصل"];
   const map=new Map();all.filter(r=>r.entity_type==="patrol_people"&&!r.is_archived).forEach(r=>{const k=String(r.payload?.name||"").trim();if(k&&!map.has(k))map.set(k,{n:0,days:new Set(),bikes:new Set(),sites:new Set(),records:[]});});filtered.forEach(r=>{const k=String(person(r)||"اسم غير مسجل");if(!map.has(k))map.set(k,{n:0,days:new Set(),bikes:new Set(),sites:new Set(),records:[]});const x=map.get(k);x.records.push(r);x.n++;x.days.add(dateVal(p(r).patrol_date));if(bike(r))x.bikes.add(String(bike(r)));if(site(r))x.sites.add(String(site(r)));});
   rows=[...map.entries()].sort((a,b)=>b[1].n-a[1].n).map(([k,x])=>[k,x.n,x.days.size,x.bikes.size,x.sites.size,x.days.size?(x.n/x.days.size).toFixed(2):"0",gapSummary(x.records).avg,gapSummary(x.records).min,gapSummary(x.records).max]);
  }else if(kind==="bikeStatSite"){
   headers=["الفرع / الموقع","عدد الزيارات خلال الفترة","أيام النشاط","عدد الدراجات","عدد المسؤولين","نسبة من المرور"];
   const map=new Map();all.filter(r=>["branches","patrol_sites"].includes(r.entity_type)).forEach(r=>{const k=String(r.payload?.name||"").trim();if(k&&!map.has(k))map.set(k,{n:0,days:new Set(),bikes:new Set(),people:new Set()});});filtered.forEach(r=>{const k=String(site(r)||"موقع غير مسجل");if(!map.has(k))map.set(k,{n:0,days:new Set(),bikes:new Set(),people:new Set()});const x=map.get(k);x.n++;x.days.add(dateVal(p(r).patrol_date));if(bike(r))x.bikes.add(String(bike(r)));if(person(r))x.people.add(String(person(r)));});
   rows=[...map.entries()].sort((a,b)=>b[1].n-a[1].n).map(([k,x])=>[k,x.n,x.days.size,x.bikes.size,x.people.size,filtered.length?Math.round(x.n/filtered.length*100)+"%":"0%"]);
  }else if(kind==="bikeStatTime"){
   headers=["الساعة","مرات المرور"];const hours=Array(24).fill(0);filtered.forEach(r=>{const h=toHour(p(r).patrol_time);if(h!==null)hours[h]++;});rows=hours.map((n,h)=>[String(h).padStart(2,"0")+":00",n]).filter(x=>x[1]>0);
   const byBike=new Map();filtered.forEach(r=>{const name=String(bike(r)||"دراجة غير محددة").trim();if(!byBike.has(name))byBike.set(name,[]);byBike.get(name).push(r);});
   timeGapRows=[...byBike.entries()].map(([name,records])=>{const gaps=gapSummary(records);return [name,records.length,gaps.avg,gaps.min,gaps.max];}).sort((a,b)=>b[1]-a[1]);
  }else if(kind==="bikeStatShift"){
   headers=["الوردية","مرات المرور","المسؤولون الذين مرّوا","الدراجات التي مرّت","التكليفات المسجلة","تكليفات بلا مرور مطابق","نسبة المرور"];
   const map=new Map();
   const getShift=k=>{if(!map.has(k))map.set(k,{n:0,people:new Set(),bikes:new Set(),assigned:new Set(),visited:new Set()});return map.get(k);};
   filtered.forEach(r=>{const k=shiftForVisit(r),x=getShift(k),b=String(bike(r)||"").trim(),pname=String(person(r)||"").trim(),dt=dateVal(p(r).patrol_date);x.n++;if(pname)x.people.add(pname);if(b)x.bikes.add(b);if(b&&pname&&dt&&k!=="وردية غير محددة")x.visited.add([dt,k,b,pname].map(normalize).join("|"));});
   shiftAssignments.filter(x=>dateVal(x.payload?.work_date)>=from&&dateVal(x.payload?.work_date)<=to).forEach(x=>{
    const dt=dateVal(x.payload?.work_date),k=String(x.payload?.shift||"وردية غير محددة").trim()||"وردية غير محددة",target=getShift(k);
    (Array.isArray(x.payload?.assignments)?x.payload.assignments:[]).forEach(a=>{
     const b=bikeNamesById.get(a.bike_id)||"",pname=personNamesById.get(a.person_id)||"";
     if(b&&pname&&dt)target.assigned.add([dt,k,b,pname].map(normalize).join("|"));
    });
   });
   rows=[...map.entries()].sort((a,b)=>b[1].n-a[1].n||a[0].localeCompare(b[0],"ar")).map(([k,x])=>{const completed=[...x.assigned].filter(key=>x.visited.has(key)).length;return [k,x.n,x.people.size,x.bikes.size,x.assigned.size,Math.max(0,x.assigned.size-completed),filtered.length?Math.round(x.n/filtered.length*100)+"%":"0%"];});
  }else if(kind==="bikeStatQuality"){
   headers=["عنصر البيانات","عدد السجلات","النسبة من التقرير"];const seen=new Set();let duplicateCount=0;filtered.forEach(r=>{const x=p(r),parts=[x.bike,x.person,x.patrol_date,x.patrol_time,x.site||x.branch].map(v=>String(v||"").trim());if(parts.every(Boolean)&&isValidISODate(x.patrol_date)&&Number.isFinite(visitTimestamp(r))){const key=parts.map(v=>normalize(v)).join("|");if(seen.has(key))duplicateCount++;else seen.add(key);}});const qualityItems=[["اسم المسؤول ناقص",filtered.filter(r=>!person(r)).length],["الدراجة ناقصة",filtered.filter(r=>!bike(r)).length],["وقت المرور ناقص",filtered.filter(r=>!p(r).patrol_time).length],["الموقع ناقص",filtered.filter(r=>!site(r)).length],["الإحداثيات ناقصة",filtered.filter(r=>p(r).lat==null||p(r).lat===""||p(r).lng==null||p(r).lng==="").length],["الإحداثيات غير صحيحة",filtered.filter(r=>{const a=Number(p(r).lat),b=Number(p(r).lng);return p(r).lat!==""&&p(r).lng!==""&&p(r).lat!=null&&p(r).lng!=null&&(!Number.isFinite(a)||!Number.isFinite(b)||Math.abs(a)>90||Math.abs(b)>180);}).length],["التاريخ ناقص أو غير صالح تقويميًا",filtered.filter(r=>!isValidISODate(p(r).patrol_date)).length],["الوقت غير صالح",filtered.filter(r=>!Number.isFinite(visitTimestamp(r))).length],["وردية غير محددة",filtered.filter(r=>shiftForVisit(r)==="وردية غير محددة").length],["تكرارات محتملة (سجلات مكتملة فقط)",duplicateCount]];rows=qualityItems.map(([label,count])=>[label,count,filtered.length?(count/filtered.length*100).toFixed(1)+"%":"0%"]);
  }else{
   headers=["المؤشر","القيمة"];rows=[["إجمالي مرات المرور",filtered.length],["عدد الدراجات المستخدمة",new Set(filtered.map(bike).filter(Boolean)).size],["عدد المسؤولين",new Set(filtered.map(person).filter(Boolean)).size],["عدد المواقع",new Set(filtered.map(site).filter(Boolean)).size],["عدد الأيام في الفترة",days],["عدد أيام بها سجلات",new Set(filtered.map(r=>dateVal(p(r).patrol_date))).size]];
  }
  const detailSource=kind==="bikeStatCompare"?filtered.filter(r=>{const type=$("#bikeCompareType")?.value||"bike",field=type==="person"?person:type==="site"?site:bike,a=String($("#bikeCompareA")?.value||""),b=String($("#bikeCompareB")?.value||"");return a&&b&&(normalize(String(field(r)||""))===normalize(a)||normalize(String(field(r)||""))===normalize(b));}):filtered;
  const detailRows=detailSource.slice().sort((a,b)=>dateVal(p(a).patrol_date).localeCompare(dateVal(p(b).patrol_date))||((toHour(p(a).patrol_time)??-1)-(toHour(p(b).patrol_time)??-1))||String(p(a).patrol_time||"").localeCompare(String(p(b).patrol_time||""))).map(r=>[dateVal(p(r).patrol_date),p(r).patrol_time||"—",bike(r)||"غير مسجل",person(r)||"غير مسجل",site(r)||"غير مسجل",shiftForVisit(r)]);const detailHeaders=["التاريخ","الوقت","الدراجة","القائم بالمرور","الموقع","الوردية"];const detailTable=table(detailHeaders,detailRows);const csvQuote=value=>String(value??"").replace(/"/g,'""');exportCsvText="\uFEFF"+[["تقرير DEEB",title],["الفترة",from+" إلى "+to],[],headers,...rows,[],["تفاصيل سجلات المرور"],detailHeaders,...detailRows].map(row=>(Array.isArray(row)?row:[row]).map(v=>'"'+csvQuote(v)+'"').join(",")).join("\r\n");const statsHtml=stats([["إجمالي الزيارات",filtered.length],["من تاريخ",from],["إلى تاريخ",to],["أيام الفترة",days]]);
  const notes=kind==="bikeStatShift"?"يتم تحديد الوردية من سجل توزيع الدراجات والأفراد المطابق للتاريخ والدراجة والمسؤول. إذا لم يوجد تطابق وحيد، تظهر «وردية غير محددة» لتجنب التخمين.":kind==="bikeStatTime"?"التوزيع مبني على وقت الوصول المحفوظ فقط؛ الساعات التي لا تظهر لا تحتوي على زيارات مسجلة في هذه الفترة.":"كل صف مبني على سجلات مرور الدراجات المحفوظة فقط، وعدم وجود سجل لا يثبت عدم حدوث مرور فعلي.";
  const hourCounts=Array(24).fill(0),weekdayHour=Array.from({length:7},()=>Array(24).fill(0)),dailyCounts=new Map();
  const compareKind=$("#bikeCompareType")?.value||"bike";const compareField=compareKind==="person"?r=>p(r).person:compareKind==="site"?r=>site(r):r=>p(r).bike;const rankFields=kind==="bikeStatBike"?["الدراجات",r=>p(r).bike]:kind==="bikeStatPerson"?["المسؤولون",r=>p(r).person]:kind==="bikeStatSite"?["المواقع",r=>site(r)]:kind==="bikeStatShift"?["الورديات",r=>shiftForVisit(r)]:kind==="bikeStatCompare"?["طرفا المقارنة",compareField]:["الدراجات",r=>p(r).bike];
  const rankMap=new Map();
  const compareNames=kind==="bikeStatCompare"?[String($("#bikeCompareA")?.value||""),String($("#bikeCompareB")?.value||"")]:[];
  filtered.forEach(r=>{const date=dateVal(p(r).patrol_date),hour=toHour(p(r).patrol_time);if(date){dailyCounts.set(date,(dailyCounts.get(date)||0)+1);if(hour!==null){const parts=date.split("-").map(Number);const weekday=new Date(parts[0],parts[1]-1,parts[2],12).getDay();hourCounts[hour]++;weekdayHour[weekday][hour]++;}}const label=String(rankFields[1](r)||"غير مسجل").trim()||"غير مسجل";if(kind!=="bikeStatCompare"||compareNames.some(n=>n&&normalize(n)===normalize(label)))rankMap.set(label,(rankMap.get(label)||0)+1);});
  const activeDayCount=dailyCounts.size,peakHourCount=Math.max(0,...hourCounts),peakHourIndex=peakHourCount?hourCounts.indexOf(peakHourCount):-1;
  const peakDay=[...dailyCounts.entries()].sort((a,b)=>b[1]-a[1])[0]||null;
  const siteActivityMap=new Map();
  all.filter(r=>["branches","patrol_sites"].includes(r.entity_type)&&!r.is_archived).forEach(r=>{const n=String(r.payload?.name||"").trim();if(n&&!siteActivityMap.has(n))siteActivityMap.set(n,[]);});
  filtered.forEach(r=>{const n=String(site(r)||"").trim();if(n){if(!siteActivityMap.has(n))siteActivityMap.set(n,[]);const ts=visitTimestamp(r);if(ts!==null)siteActivityMap.get(n).push(ts);}});
  const rangeStart=new Date(from+"T00:00:00").getTime(),rangeEnd=new Date(to+"T23:59:59").getTime();
  const siteRiskRows=[...siteActivityMap.entries()].map(([name,times])=>{const sorted=[...new Set(times)].sort((a,b)=>a-b);let maxGap=sorted.length?Math.max(sorted[0]-rangeStart,rangeEnd-sorted[sorted.length-1]):rangeEnd-rangeStart;for(let i=1;i<sorted.length;i++)maxGap=Math.max(maxGap,sorted[i]-sorted[i-1]);return {name,count:times.length,last:sorted.length?new Date(sorted[sorted.length-1]).toLocaleString("ar-EG"):"لم تتم الزيارة",gapDays:Math.max(0,Math.floor(maxGap/86400000)),never:!sorted.length};}).sort((a,b)=>b.gapDays-a.gapDays||a.count-b.count);
  const uncoveredSites=siteRiskRows.filter(x=>x.never).length;
  if(kind==="bikeStatSite"){headers=[...headers,"آخر زيارة مسجلة","أطول فجوة دون زيارة (يوم)","حالة التغطية"];rows=rows.map(row=>{const risk=siteRiskRows.find(x=>normalize(x.name)===normalize(row[0]));return [...row,risk?.last||"لا توجد زيارة مسجلة",risk?.gapDays??days,risk?.never?"لا يوجد مرور مسجل":"يوجد مرور مسجل"];});}
  if(kind==="bikeStatOverall"){rows.push(["الفروع والمواقع المسجلة",siteRiskRows.length],["فروع بلا سجل مرور خلال الفترة",uncoveredSites],["أكثر فرع انقطاعًا",siteRiskRows[0]?.name||"—"],["أطول فجوة دون مرور (يوم)",siteRiskRows[0]?.gapDays??0]);}
  const completeness=filtered.length?Math.round(filtered.filter(r=>bike(r)&&person(r)&&p(r).patrol_time&&site(r)).length/filtered.length*100):0;
  const inactiveDays=Math.max(0,days-activeDayCount);
  const barRows=(items,max)=>items.map(([label,value])=>'<div style="display:grid;grid-template-columns:minmax(75px,1fr) minmax(70px,2fr) 42px;gap:8px;align-items:center;margin:6px 0"><b style="font-size:12px;overflow-wrap:anywhere">'+escHtml(label)+'</b><div style="height:11px;background:#eee5d2;border-radius:8px;overflow:hidden"><div style="height:100%;width:'+Math.max(value?2:0,value/Math.max(1,max)*100)+'%;background:linear-gradient(90deg,#c99a32,#8b1429);border-radius:8px"></div></div><strong style="text-align:left">'+value+'</strong></div>').join("");
  const topRanks=[...rankMap.entries()].sort((a,b)=>b[1]-a[1]).slice(0,8);
  const hourBars=hourCounts.map((value,h)=>[String(h).padStart(2,"0")+":00",value]);
  const dayBars=[...dailyCounts.entries()].sort((a,b)=>a[0].localeCompare(b[0])).slice(-14);
  const heatTable='<div style="overflow-x:auto;margin-top:10px"><table style="border-collapse:separate;border-spacing:2px;min-width:760px;width:100%"><thead><tr><th style="background:#073b28;color:#fff;padding:5px">اليوم / الساعة</th>'+Array.from({length:24},(_,h)=>'<th style="background:#073b28;color:#fff;padding:4px 2px;font-size:10px">'+String(h).padStart(2,"0")+'</th>').join("")+'</tr></thead><tbody>'+weekdayHour.map((values,day)=>'<tr><th style="background:#073b28;color:#fff;padding:5px;white-space:nowrap">'+["الأحد","الإثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"][day]+'</th>'+values.map(value=>'<td style="text-align:center;padding:5px 2px;border:1px solid #d9c79f;background:rgba(139,20,41,'+(value?(.12+.78*value/Math.max(1,...weekdayHour.flat())):.025)+');color:'+(value/Math.max(1,...weekdayHour.flat())>.55?'#fff':'#10275b')+'">'+(value||"·")+'</td>').join("")+'</tr>').join("")+'</tbody></table></div>';
  let periodCompareHtml="";
  if(kind==="bikeStatCompare"){
   const compareFrom=$("#bikeStatCompareFrom")?.value||"",compareTo=$("#bikeStatCompareTo")?.value||"";
   if(compareFrom&&compareTo&&compareFrom<=compareTo){
    const periodRows=visits.filter(r=>dateVal(r.payload?.patrol_date)>=compareFrom&&dateVal(r.payload?.patrol_date)<=compareTo&&matchesDimensions(r));
    const active=new Set(periodRows.map(r=>dateVal(r.payload?.patrol_date)).filter(Boolean)).size;
    const baseActive=activeDayCount,baseAvg=baseActive?filtered.length/baseActive:0,periodAvg=active?periodRows.length/active:0;
    const delta=(a,b)=>a-b,percent=(a,b)=>b?((a-b)/b*100).toFixed(1)+"%":a?"جديد":"0%";
    const metricRows=[["إجمالي الزيارات",filtered.length,periodRows.length],["أيام النشاط",baseActive,active],["متوسط المرور / يوم نشط",baseAvg.toFixed(2),periodAvg.toFixed(2)],["عدد المواقع",new Set(filtered.map(site).filter(Boolean)).size,new Set(periodRows.map(site).filter(Boolean)).size],["عدد الدراجات",new Set(filtered.map(bike).filter(Boolean)).size,new Set(periodRows.map(bike).filter(Boolean)).size],["عدد المسؤولين",new Set(filtered.map(person).filter(Boolean)).size,new Set(periodRows.map(person).filter(Boolean)).size]];
    periodCompareHtml='<h3 style="margin:14px 0 6px;color:#073b28">مقارنة الفترة الأساسية بفترة المقارنة</h3>'+table(["المؤشر","الفترة الأساسية","فترة المقارنة","الفرق","التغير"],metricRows.map(([n,a,b])=>[n,a,b,delta(Number(b),Number(a)),percent(Number(b),Number(a))]));
   }else periodCompareHtml='<div class="notice">أدخل تاريخي بداية ونهاية صحيحين لفترة المقارنة.</div>';
  }
  const analysisHtml='<section style="margin:14px 0;padding:12px;border:1.5px solid #c99a32;border-radius:8px;background:#fffdf8"><h2 style="margin:0 0 10px;padding:8px 10px;background:#073b28;color:#fff;border-right:5px solid #c99a32;font-size:16px">التحليل الفعلي للفترة المختارة</h2><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(125px,1fr));gap:7px;margin-bottom:12px">'+[['أيام بها مرور',activeDayCount],['أيام بلا مرور',inactiveDays],['فروع بلا سجل مرور',uncoveredSites],['متوسط الزيارات / يوم نشط',activeDayCount?(filtered.length/activeDayCount).toFixed(2):"0"],['ساعة الذروة',peakHourIndex<0?"—":String(peakHourIndex).padStart(2,"0")+":00"],['زيارات الذروة',peakHourCount],['اكتمال البيانات الأساسية',completeness+"%"],['أكثر يوم مرور',peakDay?peakDay[0]:"—"]].map(x=>'<div style="padding:8px 5px;text-align:center;background:#fbf4e6;border:1px solid #c99a32"><span style="display:block;color:#073b28;font-size:11px;font-weight:800">'+x[0]+'</span><b style="display:block;color:#10275b;font-size:16px">'+x[1]+'</b></div>').join("")+'</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:14px"><div><h3 style="margin:4px 0;color:#073b28">ترتيب '+rankFields[0]+' حسب المرور</h3>'+(topRanks.length?barRows(topRanks,Math.max(1,...topRanks.map(x=>x[1]))):'<p>لا توجد بيانات كافية.</p>')+'</div><div><h3 style="margin:4px 0;color:#073b28">نشاط آخر 14 يومًا بها سجلات</h3>'+(dayBars.length?barRows(dayBars,Math.max(1,...dayBars.map(x=>x[1]))):'<p>لا توجد بيانات كافية.</p>')+'</div></div><h3 style="margin:14px 0 5px;color:#073b28">توزيع الزيارات على مدار اليوم</h3>'+barRows(hourBars,Math.max(1,...hourCounts))+('<h3 style="margin:14px 0 5px;color:#073b28">الخريطة الحرارية: يوم الأسبوع × الساعة</h3>'+heatTable)+(siteRiskRows.length?'<h3 style="margin:14px 0 5px;color:#073b28">متابعة تغطية الفروع وفترات الانقطاع</h3>'+table(["الفرع / الموقع","مرات المرور","آخر زيارة مسجلة","أطول فجوة داخل الفترة (يوم)","الحالة"],siteRiskRows.slice(0,15).map(x=>[x.name,x.count,x.last,x.gapDays,x.never?"لا يوجد مرور مسجل":"يوجد مرور مسجل"])):"")+periodCompareHtml+'</section>';

  const timeGapHtml=kind==="bikeStatTime"?'<div class="bike-section-title">تحليل فواصل المرور حسب كل دراجة</div>'+table(["الدراجة","مرات المرور","متوسط الفاصل","أقصر فاصل","أطول فاصل"],timeGapRows):"";
  const reportCss=`<style>*{box-sizing:border-box}html,body{margin:0;background:#fff;color:#10275b;font-family:Tahoma,Arial,sans-serif;font-size:14px;line-height:1.8;-webkit-print-color-adjust:exact;print-color-adjust:exact}.bike-sheet-section{position:relative;box-sizing:border-box;width:100%;height:289mm;min-height:0;margin:0 auto;padding:3mm;overflow:hidden;background:#fff;border:1.5px solid #c99a32;break-inside:avoid;page-break-inside:avoid}.brand{direction:ltr!important;display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #c99a32;padding-bottom:9px;margin-bottom:14px}.brand-left{display:flex;flex-direction:column;align-items:flex-start}.brand-name{font-family:Georgia,serif;font-size:38px;font-weight:900;line-height:1.15;letter-spacing:.6px;color:#073b28;text-shadow:0 1px #c99a32}.official-tag{font-size:15px;font-weight:800;color:#10275b}.brand-tag{font-size:16px;font-weight:800;line-height:1.6;color:#073b28;text-align:right}.bike-report-heading{display:flex;flex-direction:column;align-items:center;gap:5px;margin:8px 0 12px;padding:10px 14px;border:1px solid #c99a32;background:#fbf4e6}.bike-report-heading h1{position:relative;width:100%;margin:0;padding:9px 16px;text-align:center;color:#fff;font-size:25px;font-weight:900;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c);border:3px solid #c99a32;border-radius:10px}.bike-section-title{color:#fff;background:#073b28;border-right:5px solid #c99a32;padding:7px 11px;margin:8px 0 6px;font-size:16px;font-weight:900}.bike-meta{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-bottom:10px}.bike-meta>div{display:flex;flex-direction:column;justify-content:center;min-height:55px;padding:7px 9px;background:#fbf4e6;border:1.5px solid #c99a32}.bike-meta span{font-size:12px;color:#073b28;font-weight:800}.bike-meta b{font-size:15px;color:#10275b;font-weight:900;overflow-wrap:anywhere}.deeb-report-map{height:120mm;width:100%;margin:3px 0;border:1.5px solid #c99a32;border-radius:4px;z-index:1;background:#f6ead2}.deeb-route-status{font-size:10px;color:#073b28;font-weight:800;margin:3px 0}.deeb-map-details-page{break-before:auto;page-break-before:auto;break-inside:avoid;page-break-inside:avoid;min-height:0}.deeb-map-details{margin:0;padding:3px 5px;border:1px solid #c99a32;background:#fbf4e6;color:#10275b}.deeb-map-details h3{margin:0 0 4px;color:#073b28;font-size:13px}.deeb-map-details ol{margin:0;padding:0 20px 0 0;display:grid;direction:rtl;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:min-content;grid-auto-flow:row;align-content:start;list-style:none;gap:2px 7px}.deeb-map-details li{list-style:none;margin:0;padding:0 2px;border-bottom:1px solid #e0c98e;break-inside:avoid;page-break-inside:avoid;min-width:0}.deeb-map-details li b,.deeb-map-details li span,.deeb-map-details li small{display:block;font-size:12px;line-height:1.25;overflow-wrap:anywhere}.deeb-map-details li small{direction:ltr;text-align:right;color:#073b28}.deeb-report-map-empty{min-height:65mm;display:flex;align-items:center;justify-content:center;text-align:center;padding:20px;margin:8px 0;border:1.5px dashed #c99a32;background:#fbf4e6;color:#650b1c;font-weight:800}.deeb-map-pin{background:transparent;border:0}.deeb-map-pin span{display:flex;align-items:center;justify-content:center;width:28px;height:28px;border:2px solid white;border-radius:50%;background:#8b1732;color:#fff;font-weight:bold;box-shadow:0 1px 5px #333}.map-note{font-size:11px;color:#073b28;font-weight:700;margin:5px 0}.route-link{font-size:11px;color:#073b28;font-weight:800}.report-foot{display:flex;justify-content:space-between;gap:8px;margin-top:8px;padding-top:6px;border-top:3px solid #c99a32;color:#10275b;font-size:11px;font-weight:800}@page{size:A4 portrait;margin:0}@media print{html,body{width:100%;margin:0;padding:0}.bike-sheet-section{height:289mm;min-height:0;max-height:289mm;padding:2mm;overflow:hidden;break-inside:avoid;page-break-inside:avoid}.brand{padding-bottom:5px;margin-bottom:6px}.bike-report-heading{margin:5px 0 6px;padding:5px 8px}.bike-report-heading h1{font-size:24px;padding:6px 10px}.bike-meta{gap:4px;margin-bottom:6px}.bike-meta>div{display:flex;flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;min-height:30px;padding:4px 6px}.bike-meta span{font-size:11px;white-space:nowrap}.bike-meta b{min-width:0}.bike-meta b{font-size:13px}.deeb-report-map{height:130mm;margin:2px 0;break-inside:avoid;page-break-inside:avoid}.deeb-map-details-page{break-before:auto;page-break-before:auto;min-height:0}.deeb-map-details ol{direction:rtl;grid-template-columns:repeat(3,minmax(0,1fr));grid-auto-rows:min-content;grid-auto-flow:row;align-content:start;list-style:none}.deeb-map-details li{list-style:none;break-inside:avoid;page-break-inside:avoid}.deeb-report-map-empty{min-height:65mm}.report-foot{margin-top:auto;padding-top:5px;font-size:10px}}@media screen and (max-width:600px){.bike-sheet-section{padding:12px}.bike-meta{grid-template-columns:repeat(2,minmax(0,1fr))}.deeb-report-map{height:380px}}
.brand-name:after{content:""!important;display:block!important;width:92%!important;height:4px!important;margin-top:2px!important;background:linear-gradient(90deg,#c99a32 0%,#f3d77e 45%,#c99a32 100%)!important;transform:skewY(-5deg)!important}
h1{position:relative!important;isolation:isolate!important;text-align:center!important;color:#fff!important;font-weight:900!important;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c)!important;border:3px solid #c99a32!important;border-radius:32px!important;padding:9px 18px!important;box-shadow:0 2px 0 #8a641d!important}
h1:before,h1:after{content:""!important;position:absolute!important;top:50%!important;width:clamp(22px,8%,76px)!important;height:28px!important;background:repeating-linear-gradient(180deg,#f7df91 0 4px,#b88622 5px 8px,#f7df91 9px 11px)!important;transform:translateY(-50%)!important;z-index:-1!important}
h1:before{right:100%!important;border-radius:3px 0 0 3px!important}
h1:after{left:100%!important;border-radius:0 3px 3px 0!important}
.report-print-title{display:block!important;width:100%!important;max-width:100%!important;font-size:30px!important;font-weight:900!important;line-height:1.5!important;letter-spacing:0!important;text-align:center!important;margin:12px auto 18px!important;padding:12px 18px!important;color:#fff!important;background:linear-gradient(90deg,#650b1c,#8b1429 50%,#650b1c)!important;border:3px solid #c99a32!important;border-radius:18px!important;box-shadow:0 2px 0 #8a641d!important;overflow-wrap:anywhere!important}
.bike-analytics-report{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;padding:3mm!important;break-inside:auto!important;page-break-inside:auto!important}
.bike-analytics-report .stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:8px 0 12px}
.bike-analytics-report .stat{display:flex;flex-direction:column;justify-content:center;min-height:48px;padding:7px 9px;text-align:center;background:#fbf4e6;border:1.5px solid #c99a32}
.bike-analytics-report .stat strong{font-size:19px;color:#10275b}
.bike-analytics-report .stat span{font-size:12px;color:#073b28;font-weight:800}
.bike-analytics-report .table-wrap{width:100%;overflow:visible}
.bike-analytics-report .bike-table{width:100%;border-collapse:collapse;table-layout:auto;font-size:13px;margin:5px 0 12px}
.bike-analytics-report .bike-table thead{display:table-header-group}
.bike-analytics-report .bike-table th{background:#073b28;color:#fff;border:1.5px solid #c99a32;padding:7px 5px;font-size:13px;font-weight:900;text-align:center}
.bike-analytics-report .bike-table td{border:1.5px solid #c99a32;padding:6px 5px;color:#10275b;text-align:center;font-size:12px;font-weight:700;overflow-wrap:anywhere}
.bike-analytics-report .bike-table tbody tr:nth-child(even){background:#fbf4e6}
.bike-analytics-report .note{margin-top:10px;padding:8px 10px;border-right:4px solid #c99a32;background:#fbf4e6;color:#073b28;font-size:12px;font-weight:700}
@media print{
.bike-analytics-report{width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;margin:0!important;padding:2mm!important;overflow:visible!important;break-inside:auto!important;page-break-inside:auto!important}
.bike-analytics-report .brand{padding-bottom:5px;margin-bottom:6px}
.bike-analytics-report .bike-report-heading{margin:5px 0 6px;padding:5px 8px}
.bike-analytics-report .bike-meta{gap:4px;margin-bottom:6px}
.bike-analytics-report .bike-meta>div{min-height:30px;padding:4px 6px}
.bike-analytics-report .stats{gap:4px;margin:5px 0 8px}
.bike-analytics-report .stat{min-height:38px;padding:4px}
.bike-analytics-report .stat strong{font-size:16px}
.bike-analytics-report .bike-section-title{margin:6px 0 4px;padding:5px 8px}
.bike-analytics-report .bike-table{font-size:11px;break-inside:auto}
.bike-analytics-report .bike-table th{font-size:13px;padding:5px 3px}
.bike-analytics-report .bike-table td{font-size:12px;padding:4px 3px}
.bike-analytics-report .bike-table tr{break-inside:avoid;page-break-inside:avoid}
.bike-analytics-report .report-foot{margin-top:8px;padding-top:5px;font-size:10px}
}
@media screen and (max-width:600px){
.bike-analytics-report{padding:12px!important}
.bike-analytics-report .bike-meta{grid-template-columns:repeat(2,minmax(0,1fr))}
.bike-analytics-report .stats{grid-template-columns:repeat(2,minmax(0,1fr))}
.bike-analytics-report .table-wrap{overflow-x:auto}
}</style>`;;

  const summaryStats=stats([["إجمالي الزيارات",filtered.length],["الدراجات",new Set(filtered.map(bike).filter(Boolean)).size],["المسؤولون",new Set(filtered.map(person).filter(Boolean)).size],["المواقع",new Set(filtered.map(site).filter(Boolean)).size]]);
  const reportBody='<main class="bike-sheet-section bike-analytics-report"><div class="brand"><div class="brand-left"><div class="brand-name">DEEB</div><div class="official-tag">تقارير رسمي</div></div><div class="brand-tag">نظام متابعة التشغيل والدوريات</div></div><div class="bike-report-heading"><span class="bike-report-kicker">تقرير رسمي • إحصائيات الدراجات</span><h1 class="report-print-title">'+title+'</h1></div><div class="bike-meta"><div><span>من تاريخ</span><b>'+from+'</b></div><div><span>إلى تاريخ</span><b>'+to+'</b></div><div><span>عدد أيام الفترة</span><b>'+days+' يوم</b></div></div><div class="bike-section-title">ملخص التقرير</div>'+summaryStats+analysisHtml+timeGapHtml+'<div class="bike-section-title">المؤشرات الإحصائية التفصيلية</div>'+table(headers,rows)+'<div class="bike-section-title">تفاصيل سجلات المرور</div>'+detailTable+'<div class="note">'+notes+'<br>عدد السجلات الداخلة في التقرير: '+filtered.length+'</div><div class="report-foot"><span>تم إنشاء هذا التقرير بواسطة DEEB</span><span>اعتماد المسؤول: __________________</span></div></main>';
  const body='<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>DEEB | '+title+'</title>'+reportCss+'</head><body>'+reportBody+'</body></html>';
  reportHtml=elarabyReportTemplate(body);
  host.innerHTML=reportBody;
  return true;
 };
 const ensure=()=>{reportHtml="";if(!build())throw new Error("حدد فترة زمنية صحيحة أولًا.");if(!reportHtml)throw new Error("تعذر إنشاء التقرير.");};
 $("#bikeStatApply").onclick=()=>{reportHtml="";build();};
 $("#bikeStatPrint").onclick=async()=>{try{ensure();const native=window.DEEBNativePlugins?.FileExport;if(native?.printHtml){const result=await native.printHtml({html:reportHtml});if(result?.started!==true)throw new Error("لم تبدأ خدمة الطباعة على الجهاز.");}else{const w=window.open("","_blank");if(!w)throw new Error("اسمح بفتح نافذة الطباعة.");w.document.open();w.document.write(reportHtml);w.document.close();w.focus();setTimeout(()=>w.print(),1200);}toast("تم فتح نافذة الطباعة.");}catch(e){toast("تعذرت الطباعة: "+e.message);}};
 $("#bikeStatPdf").onclick=async()=>{try{ensure();const fn=window.DEEBNativePlugins?.FileExport?.saveHtmlAsPdf;if(!fn){toast("حفظ PDF المباشر يحتاج نسخة أندرويد تدعم التصدير.");return;}const result=await fn({html:reportHtml,name:"DEEB-"+kind+"-"+$("#bikeStatFrom").value+"-"+$("#bikeStatTo").value});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ الملف.");toast("تم حفظ PDF.");}catch(e){toast("تعذر حفظ PDF: "+e.message);}};
 $("#bikeStatImage").onclick=async()=>{try{ensure();const fn=window.DEEBNativePlugins?.FileExport?.saveHtmlAsImages;if(!fn){toast("حفظ الصورة المباشر يحتاج نسخة أندرويد تدعم التصدير.");return;}const result=await fn({html:reportHtml,name:"DEEB-"+kind+"-"+$("#bikeStatFrom").value+"-"+$("#bikeStatTo").value});if(result?.saved!==true)throw new Error("لم يؤكد النظام حفظ الصورة.");toast("تم حفظ صورة التقرير.");}catch(e){toast("تعذر حفظ الصورة: "+e.message);}};
 $("#bikeStatCsv").onclick=()=>{try{ensure();if(!exportCsvText)throw new Error("لا توجد بيانات جاهزة للتصدير.");const blob=new Blob([exportCsvText],{type:"text/csv;charset=utf-8;"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="DEEB-"+kind+"-"+$("#bikeStatFrom").value+"-"+$("#bikeStatTo").value+".csv";document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);toast("تم تجهيز ملف CSV المتوافق مع Excel.");}catch(e){toast("تعذر التصدير: "+e.message);}};
 $("#bikeStatArchive").onclick=async()=>{try{ensure();await DebooDB.archiveReport({title,report_type:"bike_analytics_"+kind,from_date:$("#bikeStatFrom").value,to_date:$("#bikeStatTo").value,html:reportHtml,meta:{total_visits:filtered.length,days:Math.floor((new Date($("#bikeStatTo").value+"T12:00:00")-new Date($("#bikeStatFrom").value+"T12:00:00"))/86400000)+1}});toast("تم حفظ التقرير في الأرشيف.");}catch(e){toast("تعذر حفظ التقرير: "+e.message);}};
 build();
}

})();
// A skipped automatic backup must never be silent.
window.addEventListener("deeb-backup-over-limit",()=>{
 if(document.getElementById("backupLimitBanner"))return;
 const banner=document.createElement("div");banner.id="backupLimitBanner";banner.className="notice no-print";banner.setAttribute("role","alert");
 banner.innerHTML='<span>النسخ الاحتياطي التلقائي متوقف لأن المرفقات تجاوزت 30 ميجابايت. أنشئ نسخة خارجية الآن.</span> <button type="button" class="primary">فتح النسخ الاحتياطي</button>';
 banner.querySelector("button").onclick=()=>{banner.remove();window.DEebRender("backup");};
 (document.querySelector(".app-shell")||document.body).prepend(banner);
});

// Automatic backups live on the same phone, so ask for an external one every week.
setTimeout(async()=>{
 try{
  if(Date.now()-Number(localStorage.getItem("deeb_last_external_backup")||0)<7*86400000)return;
  if(!(await DebooDB.all({archived:false})).length)return;
  const banner=document.createElement("div");banner.id="weeklyBackupBanner";banner.className="notice no-print";banner.setAttribute("role","status");
  banner.innerHTML='<span>لم تُنشئ نسخة احتياطية خارجية منذ أسبوع أو أكثر.</span> <button type="button" class="primary">نسخ الآن</button> <button type="button" class="secondary">لاحقًا</button>';
  const [now,later]=banner.querySelectorAll("button");
  now.onclick=()=>{banner.remove();window.DEebRender("backup");};later.onclick=()=>banner.remove();
  (document.querySelector(".app-shell")||document.body).prepend(banner);
 }catch(error){console.warn("DEEB weekly backup reminder:",error);}
},4000);
