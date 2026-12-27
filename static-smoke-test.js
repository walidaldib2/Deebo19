const fs = require('fs');
const path = require('path');
const root = __dirname;
const required = ['index.html','app.js','db.js','team-sync.js','style.css','sw.js','manifest.json','icon.svg','qrcode.js','capacitor.config.json','package.json','biometric.bundle.js','prepare-android.js','configure-android-share.js','prepare-android-icons.js','elaraby-logo.jpg','emergency-report.js','e2e-report-test.py'];
const missing = required.filter(f => !fs.existsSync(path.join(root,f)));
if (missing.length) throw new Error('Missing required files: '+missing.join(', '));
const html = fs.readFileSync(path.join(root,'index.html'),'utf8');
const db = fs.readFileSync(path.join(root,'db.js'),'utf8');
const app = fs.readFileSync(path.join(root,'app.js'),'utf8');
// The emergency report module must parse, ship with the app and keep its shared layout wired to both reports.
const emergency = fs.readFileSync(path.join(root,'emergency-report.js'),'utf8');
new (require('vm').Script)(emergency, {filename:'emergency-report.js'});
for (const file of ['index.html','sw.js','prepare-android.js']) {
  if (!fs.readFileSync(path.join(root,file),'utf8').includes('emergency-report.js')) throw new Error(file+' must ship emergency-report.js');
}
for (const text of ['window.EmergencyReports','prepareIncidents','incidentsHtml','تقرير حدث طارئ','تقرير البلاغات والحوادث','صيغة HEIC غير مدعومة']) {
  if (!emergency.includes(text)) throw new Error('Emergency report module is missing: '+text);
}
if (!db.includes('isOpenFollowUp(row)') || !db.includes('restoreOpenFollowUps')) throw new Error('Automatic archiving must keep open tasks, incidents and emergencies active.');
// Branch follow-up report must fit its ten body rows and footer inside a single named A4 page.
const branchFitStart=app.indexOf('Final branch-follow-up layout: reserve footer space and fit ten body rows inside its named A4 page.');
const branchFitEnd=app.indexOf('`+"</style>"));',branchFitStart);
const branchFit=branchFitStart>=0&&branchFitEnd>branchFitStart?app.slice(branchFitStart,branchFitEnd):'';
if(!branchFit.includes('@page branch-followup{size:A4 portrait;margin:1mm!important}') ||
   !branchFit.includes('height:295mm!important') ||
   !branchFit.includes('tbody tr{height:18mm!important') ||
   !branchFit.includes('.branch-sheet-section .foot{display:flex!important;flex:0 0 auto!important') ||
   !branchFit.includes('.branch-sheet-section .branch-table-wrap{display:block!important;flex:1 1 auto!important') ||
   branchFit.includes('@page{size:A4 portrait') ||
   branchFit.includes('html,body{width:208mm')) {
  throw new Error('Branch follow-up report must reserve footer space on a named A4 page without changing other reports page sizing.');
}
// Parent navigation must be contextual and must not point a section to itself.
const parentMap=app.match(/const pageParents=\{([\s\S]*?)\};/);
if(!parentMap)throw new Error("Contextual parent navigation map is missing.");
for(const entry of ["bikeData:\"bikesGroup\"","map:\"bikeMapsGroup\"","bikeAnalyticsGroup:\"reportsGroup\"","follow:\"operations\"","managerRounds:\"operations\"","employees:\"security\"","emergency:\"security\"","branches:\"dataGroup\"","reports:\"reportsGroup\"","stats:\"reportsGroup\""]){if(!parentMap[1].includes(entry))throw new Error("Missing contextual parent navigation: "+entry);}
if(parentMap[1].includes("bikesGroup:\"bikesGroup\""))throw new Error("The Bikes main section must not show a self-referential back button.");
if(!app.includes("data-back-section")||!app.includes("render(parentButton.dataset.backSection)"))throw new Error("Contextual parent navigation button is not wired.");
// Navigation regression checks: each operational function has one primary home.
const bikeMenu=app.match(/bikesGroup:\{title:"الدراجات",items:\[(.*?)\]\},dataGroup:/);
const dataMenu=app.match(/dataGroup:\{title:"البيانات الأساسية",items:\[(.*?)\]\},operations:/);
const operationsMenu=app.match(/operations:\{title:"التشغيل الميداني",items:\[(.*?)\]\},security:/);
const securityMenu=app.match(/security:\{title:"إدارة الأمن",items:\[(.*?)\]\},reportsGroup:/);
if(!bikeMenu||!bikeMenu[1].includes('["bikeMapsGroup","الخرائط"]')||!app.includes('bikeMapsGroup:{title:"الخرائط",items:[["map","خط سير المرور اليومي"]')||!bikeMenu[1].includes('["bikepatrol","تسجيل ومتابعة المرور"]')) throw new Error('Daily bike route and bike patrol must live in the dedicated Bikes section.');
if(!dataMenu||dataMenu[1].includes('["bikes","بيانات الدراجات"]')||dataMenu[1].includes('["employees","بيانات الموظفين"]')) throw new Error('Bike registry and employee registry must not be duplicated in Basic Data.');
if(!operationsMenu||operationsMenu[1].includes('["map","خط سير المرور اليومي"]')) throw new Error('Daily bike route must not remain duplicated under Field Operations.');
if(!securityMenu||!securityMenu[1].includes('["employees","سجل الموظفين"]')) throw new Error('Employee registry must have its primary entry under Security Management.');
if(!app.includes('map:"bikeMapsGroup"') || !app.includes('bikeMapsGroup:"bikesGroup"') || !app.includes('data-back-section')) throw new Error('Daily bike route must return to Bikes and retain the main navigation path.');
const patrolDateResolver=app.match(/const dayOf=x=>\{const p=x\.payload\|\|\{\};const specific=([\s\S]*?)return String\(specific\|\|p\.work_date\|\|x\.created_at\|\|""\)\.slice\(0,10\);\};/);
if(!patrolDateResolver || !patrolDateResolver[1].includes('p.patrol_date') || !patrolDateResolver[1].includes('p.incident_date') || !patrolDateResolver[1].includes('p.report_date')) throw new Error('Report date filtering must prioritize each patrol record\'s own patrol_date over a generic work_date so historical branch and bike follow-ups remain visible.');

const bikeExportHandler=app.slice(app.indexOf('const withCustomReportButton=async'),app.indexOf('$("#printBikeCustomReport").onclick'));
if(!bikeExportHandler.includes('let stage="بناء بيانات التقرير"') ||
   !bikeExportHandler.includes('stage="تنفيذ التصدير"') ||
   !bikeExportHandler.includes('تعذر التقرير في مرحلة')) {
  throw new Error('Bike custom report export must identify whether report construction or native export failed.');
}
const customReportStart=app.indexOf('const buildBikeCustomReport=()=>{');
const customReportEnd=app.indexOf('const archiveBikeCustomReport=',customReportStart);
const customReportSource=customReportStart>=0&&customReportEnd>customReportStart?app.slice(customReportStart,customReportEnd):'';
if(!customReportSource.includes('let hoursHeatmapHtml="",lowHourNumbers="";') ||
   !customReportSource.includes('lowHourNumbers=\'<section class="low-hours-numbers"') ||
   customReportSource.includes('const lowHourNumbers=')) {
  throw new Error('Bike custom report must declare the low-hours HTML in the enclosing scope so the hours report can render without a ReferenceError.');
}
const heatStart=app.indexOf('if(type==="heat"){',app.indexOf('const buildBikeCustomReport=()=>{'));
const heatEnd=app.indexOf('customReportBuildStep="تجميع جدول التقرير";',heatStart);
const heatSource=heatStart>=0&&heatEnd>heatStart?app.slice(heatStart,heatEnd):'';
if(!heatSource.includes('const periodDates=[]') ||
   !heatSource.includes('periodDates.push({date,day,label:dayNames[day]+" "+String(Number(dayOfMonth))') ||
   !heatSource.includes('const selectedHeat=Array.from({length:periodDates.length}') ||
   !heatSource.includes('const hourBody=periodDates.map((item,index)=>') ||
   !heatSource.includes('const dayTotals=selectedHeat.map(') ||
   !heatSource.includes('إجمالي اليوم') ||
   !heatSource.includes('if(heatGrandTotal+excludedHeatRecords!==selected.length)throw new Error(') ||
   !heatSource.includes('سجلات مستبعدة لعدم صلاحية التاريخ أو الساعة') ||
   heatSource.includes('Array.from({length:7}') ||
   heatSource.includes('const dayIndexes=')) {
  throw new Error('Hourly heatmap must show one compactly dated row per calendar day, daily totals, and reconcile displayed counts against real matching records.');
}
if(!app.includes('const isValidPatrolDate=value=>') ||
   !app.includes('const uniqueRecords=new Map()') ||
   !app.includes('const visits=[...uniqueRecords.values()]')) {
  throw new Error('Bike analytics must validate calendar dates and prevent the same stored record ID from being counted twice.');
}
const vm = require('node:vm');
for (const file of ['app.js','db.js','team-sync.js','preferences.js','sw.js','qrcode.js','biometric.bundle.js','native-plugins.bundle.js']) {
  const source = fs.readFileSync(path.join(root,file),'utf8');
  new vm.Script(source,{filename:file});
}
for (const f of ['qrcode.js','db.js','team-sync.js','biometric.bundle.js','app.js']) if (!html.includes(`src="${f}"`)) throw new Error('index.html does not load '+f);
// Reuse the database source loaded at the top of this smoke test.
// Reuse the app source loaded at the top of this smoke test.
if (!db.includes('DB_VERSION = 5') || !db.includes('"report_archives"') || !db.includes('async function archiveReport') || !db.includes('async function reportArchives')) throw new Error('Persistent report archive storage and API are required');
for (const marker of ['archiveCurrentReport','archiveBikeMapReport','أرشيف خرائط الدراجات','archiveReportFilter','saveBikeMapArchive','data-pdf-report-archive','data-image-report-archive','data-pdf-approved','data-image-approved','saveArchivedPdf','saveArchivedImage']) if (!app.includes(marker)) throw new Error('Report archive UI is missing '+marker);
const detailLayoutStart=app.indexOf('const detailPoints=visits.map');
const detailLayoutEnd=app.indexOf('const mapMarkup=',detailLayoutStart);
const detailLayout=detailLayoutStart>=0&&detailLayoutEnd>detailLayoutStart?app.slice(detailLayoutStart,detailLayoutEnd):'';
if(!detailLayout.includes('Math.ceil(detailPoints.length/3)') ||
   !detailLayout.includes('Math.floor(index/detailRowCount)+1') ||
   !detailLayout.includes('index%detailRowCount+1') ||
   !detailLayout.includes("grid-template-rows:repeat('+detailRowCount+',auto)") ||
   !app.includes('grid-template-columns:repeat(3,minmax(0,1fr))') ||
   !app.includes('.deeb-report-map{height:120mm;width:100%') ||
   !app.includes('grid-auto-rows:min-content;grid-auto-flow:row;align-content:start') ||
   app.includes('height:125mm;grid-template-rows:repeat(') ||
   !app.includes('height:289mm') ||
   !app.includes('break-before:auto;page-break-before:auto') ||
   !app.includes('list-style:none')) {
  throw new Error('Bike map report must fit its map and all visit details on one A4 page in three ordered columns without duplicate list markers.');
}
if (!app.includes('bikes:[["number","رقم الدراجة","text",1],["code","كود الدراجة","text"],["type","نوع الدراجة","text"],["description","الوصف","text"],["status","الحالة","select","جاهزة|بالمرور|صيانة|متوقفة"]]')) throw new Error("Bike registry must store bike details without a fixed responsible person");
if (!app.includes('bike_patrols:[["bike","الدراجة","text",1],["person","اسم الفرد القائم بالمرور","text",1]')) throw new Error("The responsible patrol person must remain recorded on each daily bike patrol entry");
if (!app.includes('bike_shift_assignments:[["work_date","تاريخ الشفت","date",1],["shift","الشفت","select","صباحي|مسائي|ليلي",1],["assignments","توزيع الأفراد على الدراجات","custom"]]') || !app.includes('["bikeShiftAssignments","توزيع الدراجات والراكبين للشفت"]') || !app.includes('bikesGroup:{title:"الدراجات"') || !app.includes('data-bike-assignment=') || !app.includes('data-bike-active=') || !app.includes('[data-bike-active]:checked') || !app.includes('اختر دراجة واحدة على الأقل، وحدد الراكب لكل دراجة مشاركة فقط')) throw new Error("Shift assignment must require riders only for bikes explicitly selected for that shift");
if (!app.includes('function sectionPage(key)') || !app.includes('section-tile-icon') || !app.includes('branch-row-icon') || !app.includes('bikeAnalytics:"📊"')) throw new Error("Section navigation and branch records must display their matching icons");
if (!app.includes('function orderedBikes(list)') || !app.includes('payload?.sort_order') || !app.includes('async function moveBikeOrder(id,direction)') || !app.includes('data-move-bike=') || !app.includes('DebooDB.save("bikes"') || !app.includes('const registry=data.filter(x=>x.entity_type==="bikes"&&!x.is_archived)') || !app.includes('const orderedRegistry=orderedBikes(registry)')) throw new Error("Bike order must be user-controlled, persist in the bike records, and drive report numbering");
if (!app.includes('const persons=[...new Set(g.visits.map(v=>String(v.payload?.person||v.payload?.responsible||"").trim()).filter(Boolean))]') || !app.includes('person:reportPerson') || !app.includes('person,coordinates,notes:') || !app.includes('times:[String(p.patrol_time||"—")]') || !app.includes('const reportPerson=persons.length?persons.join("، "):"غير مسجل"') || !app.includes('<span>اسم القائم بالمرور</span><b>\'+esc(g.person)+\'</b>')) throw new Error("Bike reports must retain and display each visit's individual rider rather than combine riders in one name");
const bikeGroupStart=app.indexOf('const bikeGroupsFor=d=>{');
const bikeGroupEnd=app.indexOf('const branchGroupsFor=d=>',bikeGroupStart);
if(bikeGroupStart<0||bikeGroupEnd<=bikeGroupStart) throw new Error('Bike report grouping function could not be located for behavior tests');
const bikeGroupSource=app.slice(bikeGroupStart+'const bikeGroupsFor='.length,bikeGroupEnd).replace(/;\s*$/, '');
const bikeRegistry=[
 {entity_type:'bikes',created_at:'2026-01-01',payload:{number:'1696',person:'اسم قديم',code:'7832',type:'بوكسر'}},
 {entity_type:'bikes',created_at:'2026-01-02',payload:{number:'6327',person:'اسم قديم آخر',code:'7848',type:'بوكسر'}},
 {entity_type:'bikes',created_at:'2026-01-03',payload:{number:'7011',code:'7850',type:'بوكسر'}},
 {entity_type:'bikes',created_at:'2026-01-04',payload:{number:'8122',code:'7851',type:'بوكسر'}},
 {entity_type:'bikes',created_at:'2026-01-05',payload:{number:'9233',code:'7852',type:'بوكسر'}}
];
const bikeTestVisits=[
 {id:'v1',entity_type:'bike_patrols',created_at:'2026-11-27T21:10:00',payload:{bike:'1696',person:'أحمد',patrol_date:'2026-11-27',patrol_time:'09:10 م',site:'العباسية',lat:30.1,lng:31.2}},
 {id:'v2',entity_type:'bike_patrols',created_at:'2026-11-27T22:05:00',payload:{bike:'1696',person:'محمد',patrol_date:'2026-11-27',patrol_time:'10:05 م',site:'مصر الجديدة',lat:30.2,lng:31.3}},
 {id:'v3',entity_type:'bike_patrols',created_at:'2026-11-27T21:30:00',payload:{bike:'6327',person:'علي',patrol_date:'2026-11-27',patrol_time:'09:30 م',site:'وسط البلد',lat:30.0,lng:31.1}}
];
const bikeSandbox={data:bikeRegistry,orderedBikes:list=>[...list].sort((a,b)=>{const ao=Number(a.payload?.sort_order),bo=Number(b.payload?.sort_order),av=Number.isFinite(ao)&&ao>0?ao:Number.MAX_SAFE_INTEGER,bv=Number.isFinite(bo)&&bo>0?bo:Number.MAX_SAFE_INTEGER;return av-bv||String(a.created_at||"").localeCompare(String(b.created_at||""));}),normalize:value=>String(value??'').trim().toLowerCase(),dayOf:row=>String(row.payload?.patrol_date||row.created_at||'').slice(0,10),validCoordinatePair:(lat,lng)=>Number.isFinite(Number(lat))&&Number.isFinite(Number(lng))&&lat!==''&&lng!==''};
const bikeGroups=vm.runInNewContext('('+bikeGroupSource+')',bikeSandbox)(bikeTestVisits);
const firstBike=bikeGroups[0],secondRider=bikeGroups[1];
// One report per rider: a bike ridden by two people gives two sheets with the same bike number.
if(firstBike.bike!=='1696'||firstBike.reportNumber!==1||firstBike.person!=='أحمد'||secondRider.bike!=='1696'||secondRider.reportNumber!==1||secondRider.person!=='محمد') throw new Error('A bike with two riders must give one report per rider under the same report number');
if(firstBike.sites.length!==1||firstBike.sites[0].entries[0].person!=='أحمد'||secondRider.sites.length!==1||secondRider.sites[0].entries[0].person!=='محمد') throw new Error('Each rider report must hold only that rider visits');
if(firstBike.sites[0].times[0]!=='09:10 م'||secondRider.sites[0].times[0]!=='10:05 م') throw new Error('Bike report time cells must show the time only, without repeating rider names');
if(bikeGroups[2].bike!=='6327'||bikeGroups[2].reportNumber!==2||bikeGroups[2].sites[0].entries[0].person!=='علي') throw new Error('Second bike report must preserve registration order and its own rider');
if(bikeGroups.length!==6||bikeGroups.map(g=>g.reportNumber).join(',')!=='1,1,2,3,4,5'||bikeGroups[5].bike!=='9233') throw new Error('The bike registry and individual reports must support five or more bikes with sequential report numbers and no fixed limit');
bikeRegistry[4].payload.sort_order=1;bikeRegistry[0].payload.sort_order=2;bikeRegistry[1].payload.sort_order=3;bikeRegistry[2].payload.sort_order=4;bikeRegistry[3].payload.sort_order=5;
const reorderedBikeGroups=vm.runInNewContext('('+bikeGroupSource+')',bikeSandbox)(bikeTestVisits);
if(reorderedBikeGroups[0].bike!=='9233'||reorderedBikeGroups[0].reportNumber!==1||reorderedBikeGroups[1].bike!=='1696'||reorderedBikeGroups[1].reportNumber!==2||reorderedBikeGroups[2].bike!=='1696'||reorderedBikeGroups[2].reportNumber!==2||reorderedBikeGroups[3].bike!=='6327'||reorderedBikeGroups[3].reportNumber!==3) throw new Error('Manual bike reordering must immediately change sequential report numbers without changing the saved bike patrol visits');
if(!app.includes('bikes.map((bike,index)=>')||!app.includes('orderedBikes(cache.filter(x=>x.entity_type==="bikes"&&!x.is_archived))')||!app.includes('data-move-bike=')||!app.includes('moveBikeOrder(button.dataset.moveBike')) throw new Error('Daily bike assignment and patrol selection must enumerate all bikes in the user-defined order');

if (!app.includes('if(!$("#archiveReportFilter"))host.insertAdjacentHTML("afterbegin"') || !app.includes('لا توجد خرائط دراجات محفوظة حتى الآن')) throw new Error('Archive must always expose the bike-map category, including when no map reports have been saved yet');
if (!app.includes('"bike_map","bike_patrols"') || !app.includes("window.DEebOpenArchive=showArchive;") || !app.includes("await window.DEebOpenArchive();") || !app.includes('openArchivePage().catch(error=>')) throw new Error("General archive navigation must await the shared archive renderer, expose bike patrol follow-up, and report async failures in the UI");
if (!app.includes('all:"التقرير الشامل"') || !app.includes('archived_records:"السجلات المؤرشفة"') || !app.includes('"all","archived_records","bike_map","bike_patrols"') || !app.includes('type!=="bikes"')) throw new Error("The comprehensive report and archived operational records must have selectable archive categories.");
if (!app.includes("const selected=archived.filter(x=>selectedArchiveIds.includes(x.id))")) throw new Error("Selected archived follow-ups must be used when building an archive report, not the active-record list.");
if (app.includes("queueAutomaticReportArchive") || !app.includes("dedupe_key:dedupeKey") || !db.includes("const duplicate=existing.find(item=>item.dedupe_key===dedupeKey)") || (app.match(/await archiveCurrentReport\(\)/g)||[]).length<4) throw new Error("Reports must be archived when issued, not merely viewed, without duplicates.");
if (app.includes("autoArchiveMap") || !app.includes("await archiveBikeMapReport()") || !app.includes('dedupe_key:dedupeKey,meta:{bike,data:reportVisits')) throw new Error("Bike map reports must be archived when issued, without duplicates.");
if (!app.includes("meta:{record_count:d.length,data:d,selected_bike_report:selectedBikeReport}") || !app.includes("const buildArchivedReportHtml=async item=>") || !app.includes("readableReportHtml(printHtml(source))") || !app.includes("const html=await buildArchivedReportHtml(item)") || /(?<!await )buildArchivedReportHtml\(/.test(app)) throw new Error("Archived reports must be rebuilt from saved report data using the exact current print template for print, PDF and image export.");
if (!app.includes('id="archiveReportFilterSlot"') || !app.includes("archiveFilterSlot.replaceChildren(archiveFilter)")) throw new Error("Report archive category selector must be located in the archive header, not inside the archive records list");
const nativeExportSource = fs.readFileSync(path.join(root,"configure-android-share.js"),"utf8");
if (!nativeExportSource.includes('landscape?PrintAttributes.MediaSize.ISO_A4.asLandscape():PrintAttributes.MediaSize.ISO_A4.asPortrait()') ||
    !nativeExportSource.includes('landscape?1123:794') ||
    !nativeExportSource.includes('landscape?3508:2480') ||
    !nativeExportSource.includes('result.put("orientation",landscape?"landscape":"portrait")')) {
  throw new Error("Bike heatmap PDF, PNG and native print export must use landscape A4 dimensions while all other reports remain portrait.");
}
const nativeEntry = fs.readFileSync(path.join(root,"native-plugins-entry.js"),"utf8");
if (!JSON.parse(fs.readFileSync(path.join(root,"package.json"),"utf8")).scripts?.["build:native-plugins"] || !nativeEntry.includes("registerPlugin('FileExport')")) throw new Error("Android native print/export plugin bridge must be built and registered");
if (!app.includes('d.map(x=>x.id+":"+x.updated_at).join("|")') || !app.includes('archivedReportPromise=null;}throw error;') || !app.includes('bikeMapArchivePromise=null;}throw error;')) throw new Error('Report archive snapshots must detect changed records and allow retry after a failed local save');
const sw = fs.readFileSync(path.join(root,'sw.js'),'utf8');
for (const f of ['index.html','style.css','app.js','db.js','team-sync.js','qrcode.js','manifest.json','icon.svg']) if (!sw.includes(`./${f}`)) throw new Error('Service worker core cache missing '+f);
const pkg = JSON.parse(fs.readFileSync(path.join(root,'package.json'),'utf8'));
const cap = JSON.parse(fs.readFileSync(path.join(root,'capacitor.config.json'),'utf8'));
if (cap.appId !== 'com.deebo19.fieldops.elaraby' || cap.appName !== 'ELARABY') throw new Error('The bike report test build must have its own Android package ID and label so it installs beside the approved Malek app');
const androidPrep = fs.readFileSync(path.join(root,'prepare-android.js'),'utf8');
if (!androidPrep.includes('"team-sync.js"')) throw new Error('Android preparation must package the DEEB19 team sync engine');
if (!html.includes('<title>ELARABY |') || !html.includes('class="wordmark">ELARABY')) throw new Error('DEEB19 app shell branding is missing');
if (!pkg.dependencies?.['@capacitor/android'] || !pkg.dependencies?.['@capacitor/core']) throw new Error('Capacitor dependencies missing');
if (!pkg.dependencies?.['pdfjs-dist'] || !pkg.dependencies?.['tesseract.js'] || !pkg.dependencies?.['@tesseract.js-data/ara'] || !pkg.scripts?.['build:pdf-tools'] || !pkg.scripts?.['build:ocr-tools']) throw new Error('Local PDF parsing and Arabic OCR dependencies/build scripts are required');
for (const asset of ['./pdfjs.bundle.js','./pdf.worker.bundle.mjs','./pdf-roster-import.js','./ocr.bundle.js','./ocr/worker.min.js','./ocr/lang/ara.traineddata']) if (!sw.includes(asset)) throw new Error('Offline document-intelligence asset missing from service worker cache: '+asset);
const ocrEntry = fs.readFileSync(path.join(root,'ocr-entry.js'),'utf8');
const ocrPrep = fs.readFileSync(path.join(root,'prepare-ocr.js'),'utf8');
if (!ocrEntry.includes('gzip: false') || !ocrPrep.includes('zlib.gunzipSync') || !ocrPrep.includes('"ara.traineddata"')) throw new Error('Android Arabic OCR must load the uncompressed traineddata asset');
if (!html.includes('src="ocr.bundle.js"') || !html.includes('src="pdf-roster-import.js"')) throw new Error('PDF/OCR import scripts must be loaded by the app shell');
if (!pkg.dependencies['@capacitor/android'].startsWith('^8.') || !pkg.dependencies['@capacitor/core'].startsWith('^8.') || !pkg.devDependencies?.['@capacitor/cli']?.startsWith('^8.')) throw new Error('Google Play API 36 build requires Capacitor 8');
if (!pkg.dependencies?.['@aparajita/capacitor-biometric-auth']?.startsWith('^10.')) throw new Error('Capacitor 8 biometric plugin compatibility is required');
if (!pkg.devDependencies?.sharp || !pkg.scripts?.['prepare:android:icons']) throw new Error('DEEB launcher icon generation dependency/script is missing');
const androidSetup = fs.readFileSync(path.join(root,'configure-android-share.js'),'utf8');
const activityTemplateStart=androidSetup.indexOf('const activity = `');
const activityTemplateEnd=androidSetup.indexOf('`;\nfs.writeFileSync(path.join(javaDir, "MainActivity.java")',activityTemplateStart);
const activityTemplate=activityTemplateStart>=0&&activityTemplateEnd>activityTemplateStart?androidSetup.slice(activityTemplateStart,activityTemplateEnd):'';
const earlyDrawInit=activityTemplate.indexOf('WebView.enableSlowWholeDocumentDraw()');
const bridgeInit=activityTemplate.indexOf('super.onCreate(savedInstanceState)');
if (!activityTemplate.includes('import android.webkit.WebView;') || earlyDrawInit<0 || bridgeInit<0 || earlyDrawInit>bridgeInit) throw new Error('Whole-document WebView drawing must be enabled before BridgeActivity creates the primary WebView');
const pdfExportStart=androidSetup.indexOf('@PluginMethod public void saveHtmlAsPdf');
const pdfExportEnd=androidSetup.indexOf('@PluginMethod public void printHtml',pdfExportStart);
const pdfExport=pdfExportStart>=0&&pdfExportEnd>pdfExportStart?androidSetup.slice(pdfExportStart,pdfExportEnd):'';
for(const required of ['application/pdf','MediaStore.Downloads.EXTERNAL_CONTENT_URI','Environment.DIRECTORY_DOWNLOADS+"/DEEB"','writeReportPdf(v,temp,cssPageWidth,cssPageHeight,density)','WebView.enableSlowWholeDocumentDraw()','new FrameLayout.LayoutParams(webWidth,webHeight)','width="+cssPageWidth+",initial-scale=1']) if(!pdfExport.includes(required)) throw new Error('Direct PDF export must paginate the complete WebView with PdfDocument and save a validated A4 PDF in Downloads/DEEB: '+required);
for(const required of ['private int writeReportPdf(WebView view, File output, int cssPageWidth, int cssPageHeight, float density)','new PdfDocument()','view.measure(View.MeasureSpec.makeMeasureSpec(widthPx,View.MeasureSpec.EXACTLY)','view.layout(0,0,widthPx,contentHeightPx)','canvas.scale(scaleX,scaleY)','view.draw(canvas)','document.writeTo(stream)']) if(!androidSetup.includes(required)) throw new Error('Shared PDF renderer must paginate the complete WebView with PdfDocument: '+required);
if(pdfExport.includes('new PrintDocumentAdapter.LayoutResultCallback(')||pdfExport.includes('new PrintDocumentAdapter.WriteResultCallback(')||pdfExport.includes('adapter.onLayout(')||pdfExport.includes('adapter.onWrite(')) throw new Error('Direct PDF file export must not instantiate or invoke framework-owned print callbacks.');
if(!app.includes('native.saveHtmlAsPdf({html,name:exportName("DEEB-report")})') || !app.includes('native.saveHtmlAsPdf({html,name:exportName("DEEB-archive-"+item.id)})') || !app.includes('native.saveHtmlAsPdf({html:reportHtml,name:exportName("DEEB-bike-map-"')) throw new Error('Current, archived and bike map reports must offer direct PDF file export');
const printHandlerStart=androidSetup.indexOf('@PluginMethod public void printHtml');
const printHandlerEnd=androidSetup.indexOf('\n  }\n}',printHandlerStart);
const printHandler=printHandlerStart>=0&&printHandlerEnd>printHandlerStart?androidSetup.slice(printHandlerStart,printHandlerEnd):'';
if (!printHandler.includes('setJavaScriptEnabled(true)') || !printHandler.includes('createPrintDocumentAdapter(jobName)')) throw new Error('Android print WebView must use the native print adapter');
if (!printHandler.includes('int height=webPageHeight;') || !printHandler.includes('int width=webWidth;') || !printHandler.includes('width="+cssPageWidth+",initial-scale=1') || printHandler.includes('contentCssHeight=Math.max(cssPageHeight,v.getContentHeight())')) throw new Error('Native report printing must keep a fixed A4 WebView viewport and let Android paginate the complete document');
const imageExportStart=androidSetup.indexOf('@PluginMethod public void saveHtmlAsImages');
const imageExportEnd=androidSetup.indexOf('@PluginMethod public void printHtml',imageExportStart);
const imageExport=imageExportStart>=0&&imageExportEnd>imageExportStart?androidSetup.slice(imageExportStart,imageExportEnd):'';
for (const required of ['writeWebViewToPdf(v)','writeReportPdf(v,tempPdf,cssPageWidth,cssPageHeight,density)','PdfRenderer','page.render(bitmap,new android.graphics.Rect(0,0,width,height),null,android.graphics.pdf.PdfRenderer.Page.RENDER_MODE_FOR_PRINT)','final int width=landscape?3508:2480,height=landscape?2480:3508','bitmap.compress(Bitmap.CompressFormat.PNG,100,out)','Environment.DIRECTORY_PICTURES+"/DEEB"','removePartialImages.run()','tempPdf.delete()','if(nonWhite==0)continue;']) if (!imageExport.includes(required)) throw new Error('Image export must render actual PdfDocument A4 pages as PNG and clean partial files: '+required);
if(imageExport.includes('new PrintDocumentAdapter.LayoutResultCallback(')||imageExport.includes('new PrintDocumentAdapter.WriteResultCallback(')||imageExport.includes('adapter.onLayout(')||imageExport.includes('adapter.onWrite(')) throw new Error('Image export must not invoke framework-owned print callbacks.');
const compactReadyCalls=(androidSetup.match(/waitForReportResources\(v,handler,30000/g)||[]).length;
const spacedReadyCalls=(androidSetup.match(/waitForReportResources\(v, handler, 30000/g)||[]).length;
if (!androidSetup.includes('private void waitForReportResources(WebView view, Handler handler') || !androidSetup.includes('window.__DEEB_REPORT_READY') || !androidSetup.includes("handler.postDelayed(poll[0], 100)") || !androidSetup.includes("window.__DEEB_REPORT_READY='resource-error'") || compactReadyCalls!==1 || spacedReadyCalls!==2 || !printHandler.includes('waitForReportResources(v, handler, 30000')) throw new Error('Report image export and print must asynchronously wait for WebView images/fonts and poll readiness before rendering');
if (!androidSetup.includes('document.fonts.ready') || !androidSetup.includes('document.images') || !androidSetup.includes('requestAnimationFrame')) throw new Error('WebView resource readiness must wait for document images, fonts, and layout frames');
if (!imageExport.includes('writeWebViewToPdf(v)') || !imageExport.includes('writeReportPdf(v,tempPdf,cssPageWidth,cssPageHeight,density)') || !imageExport.includes('new Thread(()->renderPdfPages()).start()') || !imageExport.includes('new android.graphics.pdf.PdfRenderer(input)') || !imageExport.includes('renderer.getPageCount()') || !imageExport.includes('page.render(bitmap,new android.graphics.Rect(0,0,width,height),null,android.graphics.pdf.PdfRenderer.Page.RENDER_MODE_FOR_PRINT)') || !imageExport.includes('bitmap.compress(Bitmap.CompressFormat.PNG,100,out)') || !imageExport.includes('page.close()') || !imageExport.includes('renderer.close()') || !imageExport.includes('input.close()')) throw new Error('A4 image export must create a PdfDocument from the complete WebView and render each PDF page to PNG');
if(imageExport.includes('new PrintDocumentAdapter.LayoutResultCallback(')||imageExport.includes('new PrintDocumentAdapter.WriteResultCallback(')||imageExport.includes('adapter.onLayout(')||imageExport.includes('adapter.onWrite(')) throw new Error('Image export must not invoke framework-owned print callbacks');
if (!imageExport.includes('final String exportId=System.currentTimeMillis()+"-"+java.util.UUID.randomUUID().toString().substring(0,8)')) throw new Error('Each image export must use a collision-resistant ID to avoid MediaStore filename conflicts');
if (!imageExport.includes('result.put("count",savedCount)') || !imageExport.includes('savedCount++') || !imageExport.includes('baseName+"-"+exportId+"-"+String.format(java.util.Locale.US,"%02d",savedCount+1)+".png"') || !imageExport.includes('if(pageCount<1||pageCount>100)') || !imageExport.includes('if(nonWhite==0)continue;')) throw new Error('Each nonblank A4 PDF page must become a consecutively numbered PNG image, with bounded page count and blank pages skipped');
if (!imageExport.includes('pdfCaptureStarted.compareAndSet(false,true)') || !imageExport.includes('if(finished.get()||!pdfCaptureStarted.compareAndSet(false,true))return;')) throw new Error('Android image export must ignore duplicate WebView page-finished callbacks and start a single PDF/PNG capture per request');
if (!imageExport.includes('writeWebViewToPdf(v)') || !imageExport.includes('writeReportPdf(v,tempPdf,cssPageWidth,cssPageHeight,density)') || !imageExport.includes('new Thread(()->renderPdfPages()).start()')) throw new Error('Image export must use the shared PdfDocument renderer and render PDF pages off the UI thread');
for (const required of ['setMediaSize(landscape?PrintAttributes.MediaSize.ISO_A4.asLandscape():PrintAttributes.MediaSize.ISO_A4.asPortrait())','setResolution(new PrintAttributes.Resolution("DEEB","DEEB",300,300))','setMinMargins(PrintAttributes.Margins.NO_MARGINS)','createPrintDocumentAdapter(jobName)','setJavaScriptEnabled(true)']) if (!printHandler.includes(required)) throw new Error('Android printing must use fixed A4 print attributes and the native print adapter: '+required);
const durableSyncSql = fs.readFileSync(path.join(root,'supabase/migrations/202611250009_durable_pending_sync_pages.sql'),'utf8');
for (const required of [
  'add column if not exists pending_page jsonb',
  'return v_cursor.pending_page',
  'pending_page=v_response',
  'pending_page=null',
  'deeb_pull_auxiliary',
  'deeb_advance_aux_cursor'
]) if (!durableSyncSql.includes(required)) throw new Error('Crash-safe sync page replay is missing: '+required);
const syncClient = fs.readFileSync(path.join(root,'team-sync.js'),'utf8');
const adminAuditSql = fs.readFileSync(path.join(root,'supabase/migrations/202611250010_audited_user_admin_actions.sql'),'utf8');
if (!adminAuditSql.includes('deeb_admin_apply_user_action') || !adminAuditSql.includes("'user_role_changed'") ||
    !adminAuditSql.includes("'user_deactivated'") || !adminAuditSql.includes("'user_reactivated'") ||
    !adminAuditSql.includes('to service_role')) throw new Error('User administration must be atomic and audited on the server');
const userAdminEdge = fs.readFileSync(path.join(root,'supabase/functions/deebo-user-admin/index.ts'),'utf8');
const inviteEdge = fs.readFileSync(path.join(root,'supabase/functions/deebo-invite/index.ts'),'utf8');
if (!userAdminEdge.includes('deeb_admin_apply_user_action') || !inviteEdge.includes('"user_invited"') ||
    !inviteEdge.includes('invitation_audit_failed_invitation_rolled_back')) throw new Error('Staff invitations and account changes must be audit logged');
for (const required of ['syncQueueForPush(500)','rebasePendingRecordMutations','blocked_dependency','waiting_retry']) {
  if (!syncClient.includes(required)) throw new Error('Ordered DEEB19 mutation delivery is missing: '+required);
}
const appSource = fs.readFileSync(path.join(root,'app.js'),'utf8');
const bikePreviewSource=appSource.slice(appSource.indexOf("bike-report-preview")-80,appSource.indexOf("bike-report-preview")+500); if (!bikePreviewSource.includes("esc(g.bike)") || bikePreviewSource.includes("(gi+1)")) throw new Error("Bike report preview title must use the registered bike number, not its display order.");

const memoPrintStart=appSource.indexOf('const printHtml=d=>');
const memoPrintEnd=appSource.indexOf('if($("#reportType").value==="branch_patrols")',memoPrintStart);
const memoPrintSource=memoPrintStart>=0&&memoPrintEnd>memoPrintStart?appSource.slice(memoPrintStart,memoPrintEnd):'';
if (!appSource.includes('fields.memos=fields.written_reports.map(field=>field.slice());') ||
    !appSource.includes('(["written_reports","memos"].includes(type)&&f[0]==="report_title")') ||
    !memoPrintSource.includes('if(["written_reports","memos"].includes($("#reportType").value))') ||
    !memoPrintSource.includes('const documentTitle=$("#reportType").value==="memos"?"مذكرة":"التقرير اليومي";') ||
    !memoPrintSource.includes('<section class="written-page">') ||
    !memoPrintSource.includes('<div class="meta">') ||
    !memoPrintSource.includes('<div class="report-body">') ||
    memoPrintSource.includes('<table') || memoPrintSource.includes('<tr>') || memoPrintSource.includes('<th>') || memoPrintSource.includes('<td>')) {
  throw new Error('Memo must reuse the daily report form and exact document layout, changing only its title without adding tables, columns, or rows.');
}
const memoTitleUses=(memoPrintSource.match(/documentTitle/g)||[]).length;
const memoTemplateBranches=(memoPrintSource.match(/\?\s*["']مذكرة["']/g)||[]).length;
if (memoTitleUses!==3 || memoTemplateBranches!==1 ||
    !memoPrintSource.includes('dateLabel(p.report_date||dayOf(record))') ||
    !memoPrintSource.includes('esc(p.shift||"—")') ||
    !memoPrintSource.includes('esc(p.prepared_by||"—")') ||
    !memoPrintSource.includes('esc(p.report_text||"")') ||
    !memoPrintSource.includes('width:208mm') ||
    !memoPrintSource.includes('min-height:279mm') ||
    !memoPrintSource.includes('font-size:18px')) {
  throw new Error('Memo and daily report must share one A4 template; only the document title may vary, with date, shift, preparer, body, dimensions, and typography preserved.');
}
const attachmentSaveStart=appSource.indexOf('const files=[...($("#documentFiles")?.files||[])];');
const attachmentSaveEnd=appSource.indexOf('const persisted=await DebooDB.getRecord(saved.id);',attachmentSaveStart);
const attachmentSaveSource=attachmentSaveStart>=0&&attachmentSaveEnd>attachmentSaveStart?appSource.slice(attachmentSaveStart,attachmentSaveEnd):'';
if (!attachmentSaveSource.includes('file.size>15*1024*1024') ||
    !attachmentSaveSource.includes('let savedRecord=null;') ||
    !attachmentSaveSource.includes('const saved=savedRecord=await DebooDB.save(type,payload,editId);') ||
    !appSource.includes('currentEdit=await DebooDB.getRecord(savedRecord.id)||savedRecord;') ||
    !appSource.includes('أضف الملفات المتبقية فقط')) {
  throw new Error('Document save must validate attachment sizes before creating a record and resume partial attachment uploads without creating duplicate records.');
}

const navigationStart = html.indexOf('<section class="tiles" id="mainTiles">');
const navigationEnd = html.indexOf('</section>', navigationStart);
const navigationHtml = navigationStart >= 0 && navigationEnd > navigationStart ? html.slice(navigationStart, navigationEnd) : '';
for (const page of ['home','bikesGroup','operations','security','data','reportsGroup','archive','settings']) {
  if (!navigationHtml.includes('data-page="'+page+'"')) throw new Error('Main navigation tile is missing: '+page);
}
for (const label of ['لوحة التحكم','الدراجات','التشغيل الميداني','إدارة الأمن','البيانات الأساسية','التقارير والإحصائيات','الإعدادات','الأرشيف العام']) {
  if (!navigationHtml.includes(label)) throw new Error('Main navigation label was lost: '+label);
}
for (const required of ['class="tile-icon"','viewBox="0 0 24 24"']) if (!navigationHtml.includes(required)) throw new Error('Premium vector navigation icon system is missing: '+required);
if ((navigationHtml.match(/data-page=/g)||[]).length !== 8 || navigationHtml.includes('data-page="backup"')) throw new Error('Home must contain exactly eight primary navigation tiles, with backup and restore nested under Settings.');
if (navigationHtml.includes('data-page="system"')) throw new Error('Legacy combined data/settings section must not remain in main navigation.');
const menuStart=appSource.indexOf('const sectionMenus=');
const menuEnd=appSource.indexOf(';',menuStart);
const menuSource=menuStart>=0&&menuEnd>menuStart?appSource.slice(menuStart,menuEnd+1):'';
if (!menuSource.includes('["tasks","المهام والتكليفات"]') || !menuSource.includes('["handovers","تسليم واستلام الشفت"]')) throw new Error('Tasks and handovers must remain available under field operations.');
if (menuSource.includes('tasksGroup:')) throw new Error('Tasks group must not remain as a duplicate top-level section.');
const groupsStart=appSource.indexOf('const pageGroups=');
const groupsEnd=appSource.indexOf(';',groupsStart);
const groupsSource=groupsStart>=0&&groupsEnd>groupsStart?appSource.slice(groupsStart,groupsEnd+1):'';
const dataGroupMatch=groupsSource.match(/data:\[([^\]]*)\]/);
const dataGroupSource=dataGroupMatch?.[1]||"";
if (!dataGroupSource.startsWith('"branches","patrol_people","patrol_sites"') || dataGroupSource.includes('"bikes"') || dataGroupSource.includes('"employees"') || dataGroupSource.includes('"emergency_people"')) throw new Error('Bike, employee, and emergency-person registries must not be duplicated in general master data.');
if (!groupsSource.includes('emergency:["emergencies","emergency_people"]')) throw new Error('Emergency personnel must remain available inside the emergency section.');
if (!appSource.includes('else if(p==="tasksGroup"){render("operations");return;}')) throw new Error('Legacy tasks-group route must safely redirect to field operations.');

for (const required of ['function landing(){','function home(){','async function weather(city){','async function weatherCoords(']) if (!appSource.includes(required)) throw new Error('Core dashboard/weather feature was lost: '+required);
for (const required of ['id="weatherTemp"','id="weatherDesc"','id="weatherExtra"','id="weatherGo"','id="weatherGPS"']) if (!appSource.includes(required)) throw new Error('Landing weather control is missing: '+required);
for (const route of ['follow','emergency','map','bikeMaps','bikeMapReports','bikepatrol','reports','employees','managerRounds','handovers','data','attendance','incidents','tasks','stats','archive','backup','settings']) {
  if (!appSource.includes('p==="'+route+'"') && !appSource.includes('p === "'+route+'"')) throw new Error('Existing application route was lost: '+route);
}
const premiumCss = fs.readFileSync(path.join(root,'style.css'),'utf8');
for (const required of ['--gold-metal','linear-gradient','drop-shadow','weather-compact','prefers-reduced-motion']) if (!premiumCss.includes(required)) throw new Error('Premium visual/accessible UI styling is missing: '+required);

if (!androidSetup.includes('@PluginMethod\n    public void resolveSharedLocation') || !androidSetup.includes('setInstanceFollowRedirects(true)') || !androidSetup.includes('isGoogleMapsHost(finalUri.getHost())') || !androidSetup.includes('connection.setConnectTimeout(12000)')) throw new Error('Android ShareIntent must safely expand Google Maps short links and follow redirects');
if (!appSource.includes('async function resolveBikePatrolLocation') || !appSource.includes('input.addEventListener("blur"') || !appSource.includes('setTimeout(resolve,700)') || !appSource.includes('resolved?.content')) throw new Error('Bike patrol must resolve pasted and shared Google Maps links into saved coordinates');
if (!appSource.includes('// Exact dropped pin coordinates take precedence over the map\'s approximate camera center.')) throw new Error('Exact Google Maps pin coordinates must take precedence over approximate map-center coordinates');
const bikeReportDateTemplateStart=appSource.indexOf('if($("#reportType").value==="bike_patrols"){',appSource.indexOf('const printHtml'));
const bikeReportDateTemplateEnd=appSource.indexOf('\n  }\n  const rows=rowsFor(d),counts={};',bikeReportDateTemplateStart);
const bikeReportDateTemplate=bikeReportDateTemplateStart>=0&&bikeReportDateTemplateEnd>bikeReportDateTemplateStart?appSource.slice(bikeReportDateTemplateStart,bikeReportDateTemplateEnd):'';
if (!bikeReportDateTemplate.includes('class="bike-meta-date"') || !bikeReportDateTemplate.includes('<th>الموقع</th><th>توقيت المرور</th><th>الإحداثيات</th>') || bikeReportDateTemplate.includes('<th>التاريخ</th>') || !bikeReportDateTemplate.includes('عدد مرات المرور') || !bikeReportDateTemplate.includes('نوع الدراجة') || !bikeReportDateTemplate.includes('رقم الدراجة') || !bikeReportDateTemplate.includes('كود الدراجة') || !bikeReportDateTemplate.includes('class="bike-coordinates"') || bikeReportDateTemplate.includes('class="bike-notes"')) throw new Error('Bike patrol report metadata must contain one date field and the table must contain site, time and coordinates only');
const scannerBridgeSource = fs.readFileSync(path.join(root,'native-plugins-entry.js'),'utf8');
const androidAssetsSource = fs.readFileSync(path.join(root,'prepare-android.js'),'utf8');
const serviceWorkerSource = fs.readFileSync(path.join(root,'sw.js'),'utf8');
if (!app.includes('register("./sw.js",{updateViaCache:"none"})') || !app.includes("await registration.update()") || !app.includes('addEventListener("controllerchange"')) throw new Error("Android/PWA must check for service-worker updates and reload only after a controller change");
const androidWorkflowSource = fs.readFileSync(path.join(root,'.github/workflows/android-apk.yml'),'utf8');
if (scannerBridgeSource.includes('DocumentScanner') || androidAssetsSource.includes('"scanner.js"') || serviceWorkerSource.includes('./scanner.js') || androidWorkflowSource.includes('scanner.js') || androidSetup.includes('const documentScannerPlugin =') || androidSetup.includes('@CapacitorPlugin(name = "DocumentScanner")') || androidSetup.includes('implementation "com.google.android.gms:play-services-mlkit-document-scanner')) throw new Error('Document scanning must be fully excluded from the app bundle, Android plugins, dependencies, and service-worker cache');
if (androidSetup.includes('saveScannedPdf') || androidSetup.includes('scannedPdfStoragePermissionCallback')) throw new Error('Unused scanner PDF export code must not remain in the native file plugin');
const appScannerSource = app;
if (html.includes('src="scanner.js"') || html.includes('data-page="scanner"') || appScannerSource.includes('DEEBNativePlugins?.DocumentScanner') || appScannerSource.includes('window.DEebScanner')) throw new Error('Document scanner must remain removed from the user interface and navigation');
if (!androidSetup.includes('["android:allowBackup", "false"]') || !androidSetup.includes('["android:usesCleartextTraffic", "false"]')) throw new Error('Android backup/network hardening is missing');
const iconBuilder = fs.readFileSync(path.join(root,'prepare-android-icons.js'),'utf8');
if (!iconBuilder.includes('ic_launcher_foreground.png') || !iconBuilder.includes('icon-512.png')) throw new Error('DEEB Play Store and adaptive launcher icon generation is missing');
if (cap.appName !== 'ELARABY') throw new Error('Bike report test Android display name must be DEEB19 تجربة 3');
if (pkg.name !== 'deeb-field-operations') throw new Error('Project package name must be deebo-field-operations');
if (cap.webDir !== 'www') throw new Error('Capacitor webDir must be the staged www directory');
if (!app.includes('const rowHeight=(row,ri)=>') || !app.includes('Math.min(409.5') || !app.includes('rowHeight(row,ri)')) throw new Error('Excel rows must expand to fit wrapped multi-line report content instead of clipping at a fixed height');
if (!app.includes('$(\"#enableBiometric\").onclick=async()=>') || !app.includes('$(\"#disableBiometric\").onclick=()=>')) throw new Error('Biometric settings handlers are missing');
if (!app.includes('localStorage.removeItem(BIOMETRIC_KEY)') || !app.includes('سيفتح التطبيق مباشرة دون PIN أو بصمة')) throw new Error('Direct unlock / biometric reset flow is missing');
if (!app.includes('يمكنك الدخول باستخدام PIN')) throw new Error('Biometric PIN fallback message is missing');
if (!app.includes('function lockApplication()') || !app.includes('document.visibilityState==="hidden"') || !app.includes('window.addEventListener("pagehide",lockApplication)')) throw new Error('Automatic PIN lock hooks are missing');
if (!sw.includes('elaraby-local-v1-0') || !sw.includes('./elaraby-theme.css')) throw new Error('Service worker cache version must advance to v10-30 so devices download the latest fixes');
if (!db.includes('function localDateISO(date=new Date())') || !db.includes('function recordWorkDate(row)') || !db.includes('function shiftIdentity(payload={})') || !db.includes('const reopenArchivedBikePatrol=type==="bike_patrols"&&!!old?.is_archived') || !db.includes('is_archived:reopenArchivedBikePatrol?false:!!old?.is_archived') || !db.includes('shift_key')) throw new Error('Date/shift identity and archived-record edit preservation are required');
if (!app.includes('(!r.is_archived||type==="bike_patrols")&&!r.is_deleted') || !app.includes('type==="bike_patrols"?list.slice().sort') || !app.includes('const cols=type==="bike_patrols"?fs.slice(0,6):fs.slice(0,5),showDate=type!=="bike_patrols";') || !app.includes('data-edit="${r.id}" data-type="${type}"') || !app.includes('data-soft-delete="${r.id}"') || !app.includes('["bike_patrols","branch_patrols","manager_rounds"].includes(type)&&!isEditing&&f[0]==="patrol_date"')) throw new Error("Historical bike patrol records must remain visible and editable without changing the protected report date layout");
if (!db.includes(String.raw`/^\d{4}-\d{2}-\d{2}$/`) || db.includes(String.raw`/^\\d{4}-\\d{2}-\\d{2}$/`)) throw new Error('Work-date validation must match real ISO calendar dates, not literal backslash characters');
if (!db.includes('if(operationalTypes.has(type))') || !db.includes('"written_reports","absences","handovers","emergencies","tasks"')) throw new Error('Shift/date metadata must be limited to operational records, leaving master registries unchanged');
if (!db.includes('"emergencies","tasks"') || !db.includes('const date=recordWorkDate(row)')) throw new Error('Automatic archival must use the actual work date for every operational record');
for (const type of ['branch_patrols','bike_patrols','manager_rounds','incidents','tasks','handovers','emergencies']) {
  const marker = 'if(!fields[type].some(f=>f[0]==="shift"))fields[type].push(["shift","الشفت","select","صباحي|مسائي|ليلي",1])';
  if (!app.includes(marker)) throw new Error('Operational forms must require a separate shift selector');
}
if (!app.includes('fields.handovers.unshift(["handover_date","تاريخ الشفت","date",1])') || !app.includes('fields.emergencies.unshift(["emergency_date","تاريخ الحالة","date",1])') || !app.includes('fields.tasks.unshift(["work_date","تاريخ العمل","date",1])') || !app.includes('اختر الشفت')) throw new Error('Every shift record must have an explicit date and shift selection');
if (!app.includes('اختر الدراجة المسجلة') || !app.includes('اختر فرد المرور المسجل') || !app.includes('cache.filter(x=>x.entity_type==="bikes"&&!x.is_archived).length') || !app.includes('cache.filter(x=>x.entity_type==="patrol_people"&&!x.is_archived).length')) throw new Error('Daily bike patrol entries must select from the permanent bike and patrol-person registries');
if (!app.includes('daily_rosters:"تشكيل الشفت اليومي"') || !app.includes('singleSectionPage("تشكيل الشفت اليومي","daily_rosters")') || !app.includes('name="patrol_people_ids" value="') || !app.includes('name="bike_ids" value="') || !app.includes('payload.patrol_people_ids=[...form.querySelectorAll(\'input[name="patrol_people_ids"]:checked\')]') || !app.includes('payload.bike_ids=[...form.querySelectorAll(\'input[name="bike_ids"]:checked\')]') || !app.includes('start_time') || !app.includes('end_time')) throw new Error('Daily shift roster must support multiple people and bikes independently by date and shift');
if (!db.includes('"daily_rosters","branch_patrols"') || !db.includes('const operationalTypes=new Set(["daily_rosters"')) throw new Error('Daily roster must be archived with its own shift without changing master data');
if (!app.includes('id="archiveDateFilter"') || !app.includes('id="archiveShiftFilter"') || !app.includes('archiveDateSelection') || !app.includes('archiveShiftSelection')) throw new Error('Archived operational records must be filterable independently by date and shift');
if (!app.includes('data-edit-archived') || !app.includes('تعديل السجل المؤرشف لن يلغي أرشفته أو يغيّر تاريخه')) throw new Error('Archived records must be reviewable and editable without being moved into current operations');
if (!app.includes('type==="daily_rosters"') || !app.includes('تشكيل شفتات محفوظ')) throw new Error('Daily roster screen must show saved shift formations separately');
if (!db.includes('created_at:old?.created_at||now()') || !db.includes('archived_at:old.archived_at')) throw new Error('Editing an archived record must preserve its original date and archive status');
if (!db.includes('return {app:"DEEB",format:2') || !db.includes('["DEEB","DEEBO","DEBOO16"].includes(obj.app)') || !db.includes('title:"تقرير DEEB"')) throw new Error('DEEB backup / approved report branding or legacy backup compatibility is missing');
for (const marker of [
  'document.addEventListener("click",e=>{if(e.target.closest("#globalHomeBack"))',
  'document.addEventListener("click",event=>{const button=event.target.closest("#mainTiles [data-page], .stories [data-page]")',
  '$("[data-branch-slot]").forEach',
  'moveBranchOrder(button.dataset.moveBranch,Number(button.dataset.direction)||0)',
  "$$(\'[data-edit]\').forEach",
  "$$(\'[data-archive]\').forEach",
  'host.querySelectorAll("[data-restore-record]")',
  'box.querySelectorAll("[data-handover-version]")',
  'document.querySelectorAll("[data-report-type]")'
]) if (!app.includes(marker)) throw new Error('Interactive button action binding is missing: '+marker);

if (!app.includes('const pageParents=') || !app.includes('data-back-section=') || !app.includes('data-back-home>رجوع للقائمة الرئيسية') || !app.includes('render(parentButton.dataset.backSection)')) throw new Error("Pages must show contextual parent and main navigation buttons");

const buttonBindingChecks = [
  ['$("#recordForm")?.addEventListener("submit"', 'Save-record form submission is not wired'],
  ['$("#cancelEdit")?.addEventListener("click"', 'Cancel-edit button is not wired'],
  ['function bindLocationCapture(type)', 'Current-location capture binder is missing'],
  ['button.onclick=async()=>{', 'Current-location capture action is missing'],
  ['$("#clearSignature")?.addEventListener("click"', 'Clear-signature button is not wired'],
  ['qrDownload.onclick=async()=>', 'QR download button is not wired'],
  ['$("#employeeListBack")?.addEventListener("click"', 'Employee-list back button is not wired'],
  ['installBtn.onclick=async()=>', 'Install-app button is not wired'],
  ['$("#printReport").onclick=async()=>', 'Print-report button is not wired'],
  ['$("#pdfReport").onclick=async()=>', 'PDF-report button is not wired'],
  ['$("#excelReport").onclick=async()=>', 'Excel-report button is not wired'],
  ['$("#csvReport").onclick=async()=>', 'CSV-report button is not wired'],
  ['$("#saveReportImage").onclick=async()=>', 'Save-report-image button is not wired']
];
for (const [needle,message] of buttonBindingChecks) if (!app.includes(needle)) throw new Error(message);
const imageSaveStart=app.indexOf('$("#saveReportImage").onclick=async()=>');
const imageSaveEnd=app.indexOf('$("#pdfReport").onclick=',imageSaveStart);
const imageSaveHandler=imageSaveStart>=0&&imageSaveEnd>imageSaveStart?app.slice(imageSaveStart,imageSaveEnd):"";
if (!imageSaveHandler.includes('native.saveHtmlAsImages({html:reportCoordinatesOnly(readableReportHtml(printHtml(d)),d),name:"DEEB-report"})') || !imageSaveHandler.includes("result?.saved!==true") || !imageSaveHandler.includes("Number.isInteger(result.count)") || !imageSaveHandler.includes("result.count<1") || !imageSaveHandler.includes("finally{button.disabled=false;button.textContent=\"حفظ التقرير صورة\";")) throw new Error("Report image export must confirm at least one saved image and always restore the button state");

const readableStart=app.indexOf("const readableReportHtml="),readableEnd=app.indexOf('$("#saveReportImage").onclick=',readableStart),readableCss=readableStart>=0&&readableEnd>readableStart?app.slice(readableStart,readableEnd):"";
if(!readableCss.includes(".meta b,.overview-item span,.metric span,.bike-meta span{font-size:16px!important")||!readableCss.includes(".meta span,.overview-item b,.metric b,.bike-meta b{font-size:20px!important")||/\\\s+\.meta/.test(readableCss))throw new Error("Shared report typography must apply metadata font sizes without escaped CSS selector separators");
if (/\bwolf\b|ذئب/i.test(app)) throw new Error('Printed DEEB reports must not contain a wolf icon or wolf branding');
if (app.split('DEEB</div>').length - 1 < 2) throw new Error('Both printed report templates must retain DEEB branding');
if (!app.includes('const coordinates=validCoordinatePair(lat,lng)?("خط العرض: "+lat+" | خط الطول: "+lng):(locationUrl||"—");') || !app.includes('const coordinates=validCoordinatePair(p.lat,p.lng)?("خط العرض: "+String(p.lat).trim()+" | خط الطول: "+String(p.lng).trim()):String(p.location_url||"").trim();')) throw new Error("Bike report and spreadsheet exports must prefer valid coordinates and fall back to map URL only when coordinates are invalid");


if (!imageExport.includes("writeWebViewToPdf(v)") || !imageExport.includes("writeReportPdf(v,tempPdf,cssPageWidth,cssPageHeight,density)") || !imageExport.includes("renderer.openPage(index)") || !imageExport.includes("page.close()") || !imageExport.includes('replace("@media print","@media all")')) throw new Error("Image export must apply print CSS, create a paginated A4 PdfDocument, render each page independently, and close page resources");
if (!app.includes('const pageSize=10,reportPages=') || !app.includes('branch-sheet-section') || !app.includes('groups.slice(i*pageSize,(i+1)*pageSize)') || !app.includes('class="branch-empty-row"') || !app.includes('length:Math.max(0,pageSize-page.length)') || !app.includes('const pageFooter=""') || app.includes("pageNumbering(269)")) throw new Error('Branch reports must use ten rows per page, leave unused rows blank, stretch the table, and omit bottom numbering');
if (!app.includes('const branchGroupsFor=d=>') || !app.includes('supervisor:[["employees","name"],["managers","name"],["patrol_people","name"]]')) throw new Error('Branch report supervisor grouping / saved suggestions are missing');
if (!app.includes('Math.max(0,Math.ceil(r.times.length/5)-1)')) throw new Error('Motorcycle screen preview and spreadsheet export must preserve all recorded visits');
if (!app.includes('Math.max(0,Math.ceil(r.times.length/5)-1)')) throw new Error('Motorcycle screen preview and spreadsheet export must preserve all recorded visits');
if (!app.includes('length:Math.max(0,20-pageRows.length)') || !app.includes('.bike-sheet-section .bike-table tbody tr{height:calc((100% - 9mm)/20)!important') || !app.includes('.bike-sheet-section .bike-table thead{display:table-header-group!important;height:9mm!important}')) throw new Error('Motorcycle report must render 20 body rows plus a table header on one compact A4 page');
if (!app.includes('.bike-sheet-section .bike-meta>div{display:flex!important') || !app.includes('.bike-sheet-section .bike-meta span{display:inline!important') || !app.includes('.bike-sheet-section .bike-meta b{display:inline!important')) throw new Error('Motorcycle report metadata labels and values must be displayed side by side');
if (!app.includes("const timeMinutes=value=>") || !app.includes("const compareVisitTime=(a,b)=>") || !app.includes("dayOf(a).localeCompare(dayOf(b))||compareVisitTime(a,b)") || !app.includes("g.visits.map(v=>") || !app.includes("const maxRowsPerPage=20,pageCount=Math.max(1,Math.ceil(entries.length/maxRowsPerPage));") || !app.includes("entries.slice(page*maxRowsPerPage,(page+1)*maxRowsPerPage)") || !app.includes('const pageTitle=continuation?"باقي "+sectionTitle:sectionTitle;') || !app.includes("<th>الموقع</th><th>توقيت المرور</th><th>الإحداثيات</th>") || !app.includes('class="bike-meta-date"') || !app.includes('class="bike-coordinates"') || app.includes('class="bike-notes"') || !app.includes(".bike-table thead{display:table-header-group}") || !app.includes(".bike-sheet-section:last-child{break-after:auto!important;page-break-after:auto!important}") || !app.includes("pageIndex===pages.length-1")) throw new Error("Motorcycle report must show date in the header, use three table columns, paginate visits, repeat headers, and place approval on the final page");
if (!app.includes('filter(([k])=>k!=="bikes")')) throw new Error('Bike patrol reports must remain selectable while generic bikes categories stay hidden');
for(const rule of ['width:208mm!important','min-height:0!important','height:auto!important','padding:4mm!important','.bike-table th{font-size:14px!important','.bike-table td{font-size:12px!important','.bike-sheet-section:last-child{break-after:auto!important']) if(!app.includes(rule)) throw new Error('Motorcycle A4 print layout must use physical A4 width, preserve original text sizes, and fit the full report page: '+rule);
for(const rule of ['html{display:block!important;width:100%!important','body{display:block!important;width:208mm!important','margin:0 auto!important']) if(!app.includes(rule)) throw new Error('Motorcycle report must center its fixed-width body inside the full A4 page: '+rule);
if (!app.includes('locationUrl=String(p.location_url??"").trim()') || !app.includes('validCoordinatePair(lat,lng)?("خط العرض: "+lat+" | خط الطول: "+lng):(locationUrl||"—")') || !app.includes('validCoordinatePair(p.lat,p.lng)?("خط العرض: "+String(p.lat).trim()+" | خط الطول: "+String(p.lng).trim()):String(p.location_url||"").trim()')) throw new Error("Bike report must prefer valid coordinates and display the map URL only when coordinates are missing or invalid");
if (!app.includes('const displayRows=visible.flatMap') || !app.includes('continuation:i>0,visits:g.visits.slice(i*5,(i+1)*5)') || !app.includes('g.branch+(g.continuation?" — استكمال":"")')) throw new Error('Branch patrol continuation rows beyond five visits are missing from the screen or reports');
if (!app.includes('تقرير متابعة الفروع') || !app.includes('data:') && !app.includes('branchGroupsFor(d)')) throw new Error('Branch report matrix is missing');
const branchPrintStart=app.indexOf('const groups=branchGroupsFor(d),slots=5,title=',app.indexOf('const printHtml='));
const branchPrintEnd=app.indexOf('\n  }',branchPrintStart);
const branchPrint=branchPrintStart>=0&&branchPrintEnd>branchPrintStart?app.slice(branchPrintStart,branchPrintEnd):'';
if (!branchPrint.includes('const pageSize=10') || !branchPrint.includes('height:19mm!important') || !branchPrint.includes('break-inside:avoid!important;page-break-inside:avoid!important')) throw new Error('Branch follow-up PDF must use ten rows per page, preserve 19mm row height, and avoid row splits');
if (!branchPrint.includes('<th>الموقع</th><th>المشرف</th>') || !branchPrint.includes("<th>متابعة ") || branchPrint.includes('<th>اليوم والتاريخ</th>')) throw new Error('Branch reports must show location, supervisor and five follow-ups without a duplicate date column');
if (!app.includes('["الموقع","المشرف"') || !app.includes('g.supervisor,...Array.from({length:slots}')) throw new Error('Branch Excel/CSV export must match the seven-column branch follow-up layout without a duplicate date column');
if (!app.includes('.branch-sheet-section{display:flex!important;flex-direction:column!important;box-sizing:border-box!important;width:209mm!important;height:285mm!important') || !app.includes('.branch-sheet-section .branch-table tbody tr{height:17mm!important;min-height:17mm!important') || !app.includes('.branch-empty-row td{color:transparent!important}') || !app.includes('.branch-sheet-section .foot{flex:0 0 auto!important')) throw new Error('Branch report must reserve fixed space for eight complete rows without clipping');
if (!db.includes('const patrolDate=String(row.payload?.patrol_date||"").trim()')) throw new Error('Motorcycle backup restore must validate patrol_date rather than patrol_time');
if (!db.includes(String.raw`const day=/^\d{4}-\d{2}-\d{2}$/.test(patrolDate)?patrolDate:stamp.slice(0,10);`)) throw new Error('Motorcycle backup restore must correctly recognize YYYY-MM-DD patrol dates');


if (!app.includes('$("#recordForm")?.elements.namedItem("supervisor")?.focus()')) throw new Error("Quick branch patrol entry must open the form and focus the required supervisor field");
if (!app.includes("bindGlobalSearchSuggestions()") || !app.includes('input.setAttribute("list","globalSearchSuggestions")')) throw new Error("Global search autocomplete suggestions are missing");

console.log('PASS: required files, navigation hierarchy, reports archive/restore, script references, refreshed service-worker cache, package.json, Capacitor config, automatic-lock wiring, and chronological three-column motorcycle print reports (site, patrol time, coordinates) with report date in the header and continuation pages, with existing screen preview and spreadsheet export preserved.');

if (!app.includes('id="pdfReport"') || !app.includes('$("#pdfReport").onclick=async()=>') || !app.includes('native.saveHtmlAsPdf({html,name:exportName("DEEB-report")})')) throw new Error('Direct PDF export action is missing');

if (!app.includes('data-report-type="written_reports">التقرير اليومي</button>') || app.includes('id="createWrittenReport"') || !app.includes('type==="written_reports"?"+ إضافة تقرير يومي":type==="memos"?"+ إضافة مذكرة":type==="bike_shift_assignments"?"+ إضافة توزيع":"+ إضافة سجل"') || !app.includes("documentTitle+'</h1>")) throw new Error('Daily report creation must stay in Follow-up while Reports only filters and prints saved reports');

if (!app.includes('const createXlsx=rows=>') || !app.includes('[Content_Types].xml') || !app.includes('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet') || !app.includes('DEEB-report.xlsx')) throw new Error('Excel export must create a valid XLSX workbook for Android Microsoft Excel');
if (!app.includes('<sheetFormatPr defaultRowHeight="22"/><cols>\'+columnWidths+\'</cols><sheetData>')) throw new Error('XLSX worksheet XML elements must follow the Excel schema order');
const bikeExcelStart=app.indexOf('const rowsForExport=d=>');
const bikeExcelEnd=app.indexOf('const saveFile=async(',bikeExcelStart);
const bikeExcel= bikeExcelStart>=0&&bikeExcelEnd>bikeExcelStart?app.slice(bikeExcelStart,bikeExcelEnd):"";
const bikeExcelStartAt=bikeExcel.indexOf('if($("#reportType").value==="bike_patrols"){');
const bikeExcelEndAt=bikeExcel.indexOf('return out;',bikeExcelStartAt);
const bikeExcelBlock=bikeExcelStartAt>=0&&bikeExcelEndAt>bikeExcelStartAt?bikeExcel.slice(bikeExcelStartAt,bikeExcelEndAt):"";
if (!bikeExcelBlock.includes('"مرور","الإحداثيات / رابط الموقع"') || bikeExcelBlock.includes('"ملاحظات"') || bikeExcelBlock.includes('p.notes') || !bikeExcelBlock.includes('g.visits.forEach(v=>') || !bikeExcelBlock.includes('dayOf(v)') || !app.includes('xl/styles.xml') || !app.includes('rightToLeft="1"') || !app.includes('<autoFilter ref=')) throw new Error("Bike Excel export must include date, bike metadata, site, visit time and coordinates only, with no notes column, in a styled RTL workbook with filters");

if (!app.includes('const sectionTitle="تقرير مرور دراجة "+g.reportNumber') || !app.includes('const pageTitle=continuation?"باقي "+sectionTitle:sectionTitle') || !app.includes('<h1 class="report-print-title">\'+pageTitle+\'</h1>') || !app.includes('groups=allGroups.filter(g=>selectedBikeReport==="all"||g.bike===selectedBikeReport)') || !app.includes('id="bikeReportSelect"') || !app.includes('id="bikeQuickReports"')) throw new Error('Each motorcycle report must have its own dynamic selector and print only the selected bike');
if (!app.includes('reportDate=new Date().toLocaleDateString("ar-EG")') || !app.includes('weekday:"long"')) throw new Error('Bike patrol report must display the report date in its header and retain localized weekday date formatting where applicable');
if (!app.includes('const registrationOrder=new Map(orderedRegistry.map((row,index)=>[normalize(row.payload?.number),index+1]))') || !app.includes('reportNumber:registrationOrder.get(normalize(g.bike))||index+1')) throw new Error('Bike report numbering must follow the saved registration order, independently of bike codes or lexical sorting');
if (!app.includes('const persons=[...new Set(g.visits.map(v=>String(v.payload?.person||v.payload?.responsible||"").trim()).filter(Boolean))]') || !app.includes('person:reportPerson') || !app.includes('const reportPerson=persons.length?persons.join("، "):"غير مسجل"') || !app.includes('person,coordinates,notes:') || !app.includes('times:[String(p.patrol_time||"—")]')) throw new Error('Every motorcycle visit must retain its own rider; mixed riders must not be concatenated into one report heading');
if (!app.includes('key=normalize(number);') || !app.includes('orderedRegistry=orderedBikes(registry)') || !app.includes('bikeGroupsFor(data)') || !app.includes('data-bike-number=') || !app.includes('id="bikeQuickReports"') || app.includes('data-bike-index=') || app.includes('data-report-type="bike_patrols"') || !app.includes('showDate=type!=="bike_patrols"')) throw new Error('Motorcycle reports must have dynamically generated individual report actions for every registered bike, with no duplicate date column');
if (!app.includes('["patrol_date","تاريخ المرور","date",1]') || !app.includes('["bike_patrols","branch_patrols","manager_rounds"].includes(type)&&!isEditing&&f[0]==="patrol_date"')) throw new Error('Motorcycle follow-up form must include a required patrol date defaulting to today');
if (!app.includes('esc(g.date?g.date.replaceAll("-","/"):reportDate)') || !app.includes('class="bike-meta-date"')) throw new Error('Motorcycle report must show its numeric YYYY/MM/DD date in the header, outside the table');
if (!app.includes('payload.patrol_date=oldDate||')) throw new Error('Motorcycle patrol date must still be stored automatically');

if ((app.match(/saveHtmlAsPdf\(\{/g)||[]).length !== (app.match(/saveHtmlAsPdf\(\{[^{}]*?name:exportName\(/g)||[]).length) throw new Error("Every PDF export must use a unique file name");
if (app.includes('saveFile("DEEB-report.xls"') || app.includes('application/vnd.ms-excel;charset=utf-8')) throw new Error('Legacy XML Spreadsheet export must not be mislabeled as XLS');

if (!app.includes('patrol_sites:[') || !app.includes('المخازن والمعارض ومراكز الخدمة')) throw new Error('Fixed patrol locations registry is missing');
if (!app.includes('function mapPage()') || !app.includes('function bikeMapsPage()') || !app.includes('function bikeMapReportsPage()') || !app.includes('فتح خط السير على خرائط Google') || !app.includes('else if(p==="bikeMaps")bikeMapsPage()')) throw new Error('Motorcycle route map pages are missing from the field-operations section');
if (!app.includes('function patrolTimeMinutes(value)') || !app.includes('comparePatrolTimes(a.payload?.patrol_time,b.payload?.patrol_time)')) throw new Error('Map and branch patrol lists must sort 24-hour, Arabic AM/PM, and Arabic-digit times chronologically');
if (!app.includes('js.addEventListener("load",draw,{once:true})') || !app.includes('js.addEventListener("error",()=>{const current=document.getElementById(targetId)')) throw new Error("Bike map loader must handle both first load and an already-loading Leaflet script");
if (!app.includes('raw.match(/^(\\d{4})[-/.](\\d{1,2})[-/.](\\d{1,2})/)') || !app.includes('raw.match(/^(\\d{1,2})[-/.](\\d{1,2})[-/.](\\d{4})/)')) throw new Error("Bike map date parser must recognize ISO and day-first dates");
const timeParserSource=app.match(/function patrolTimeMinutes\(value\)\{[\s\S]*?\n\}/)?.[0];
if(!timeParserSource)throw new Error("Patrol time parser could not be extracted for behavior tests");
const parsePatrolTime=new Function(timeParserSource+";return patrolTimeMinutes;")();
for(const [input,expected] of [["01:00 PM",780],["12:00 AM",0],["١:٠٥ م",785],["۲۳:۴۵",1425],["00:15",15]])if(parsePatrolTime(input)!==expected)throw new Error("Patrol time parser returned an incorrect chronological value for "+input);
if(parsePatrolTime("25:99")!==null||parsePatrolTime("not a time")!==null)throw new Error("Patrol time parser must reject invalid values");
if(!app.includes('sort((a,b)=>comparePatrolTimes(a.payload?.patrol_time,b.payload?.patrol_time))')||!app.includes('g.visits.sort((a,b)=>comparePatrolTimes(a.payload?.patrol_time,b.payload?.patrol_time))'))throw new Error("Map and branch report must both use the validated chronological parser");
if (!app.includes('extractSharedCoordinates(raw+" "+locationUrl)') || !app.includes('form.elements.namedItem("lat").value=coords.lat.toFixed(6)') || !app.includes('form.elements.namedItem("lng").value=coords.lng.toFixed(6)')) throw new Error('Shared motorcycle location coordinates are not persisted into patrol records');
if (!db.includes('try{await createAutoBackup();}catch(error){console.warn("DEEB automatic backup:",error);}') || !db.includes('updated:!!sameDay')) throw new Error('Daily automatic backup must refresh after record changes');

if (!app.includes('id="monthlyReport"') || !app.includes('تقرير شهري')) throw new Error('Monthly report preset is missing');
if (!app.includes('hasBikeReport=$("#reportType").value==="bike_patrols"&&cache.some(x=>x.entity_type==="bikes"&&!x.is_archived)')) throw new Error("Registered bikes with no visits must still be printable as empty reports");
if (!app.includes('صور ومستندات البلاغ') || !app.includes('["documents","incidents"].includes(type)')) throw new Error('Incident attachment upload flow is missing');
const dbSource = fs.readFileSync(path.join(root,'db.js'),'utf8');
if (!dbSource.includes('const DB_VERSION = 5') || !dbSource.includes('createAutoBackup') || !dbSource.includes('automatic_backups')) throw new Error('Daily local automatic backup store is missing');

if (!app.includes('patrol_date') || !app.includes('location_url') || !app.includes('extractSharedCoordinates')) throw new Error('WhatsApp fixed-location patrol flow is incomplete');
const manifest = JSON.parse(fs.readFileSync(path.join(root,'manifest.json'),'utf8'));
if (manifest.name !== 'ELARABY' || manifest.short_name !== 'ELARABY') throw new Error('PWA display name must be DEEB19');
if (!html.includes('<title>ELARABY |') || !html.includes('class="wordmark">ELARABY</div>') || html.includes('wolf-mark') || html.includes('شعار الذئب')) throw new Error('Visible DEEB19 wordmark-only branding is missing or a wolf icon remains');
if (!manifest.share_target || manifest.share_target.action !== './?share=location') throw new Error('PWA WhatsApp share target is missing');
if (!fs.existsSync(path.join(root,"native-plugins.bundle.js")) || !html.includes('<script src="native-plugins.bundle.js"></script>')) throw new Error("Browser fallback for optional native plugins is missing");
const swSource = fs.readFileSync(path.join(root,"sw.js"),"utf8");
const prepareSource = fs.readFileSync(path.join(root,"prepare-android.js"),"utf8");
if (!swSource.includes('"./native-plugins.bundle.js"') || !prepareSource.includes('"native-plugins.bundle.js"')) throw new Error("Native plugin fallback must be cached offline and copied into Android assets");
if (!app.includes('consumeSharedLocation()')) throw new Error('Shared location intake handler is missing');
if (!app.includes("function bindPatrolLocationInput") || !app.includes("bindPatrolLocationInput(type)")) throw new Error("Manual WhatsApp location-link parsing is missing");

const nativeBridge = fs.readFileSync(path.join(root,'native-plugins-entry.js'),'utf8');
if (!nativeBridge.includes("registerPlugin('FileExport')") || !nativeBridge.includes('isNativePlatform') || !nativeBridge.includes('window.DEEBNativePlugins')) throw new Error('Native Capacitor plugin JavaScript bridge is missing');
const workflow = fs.readFileSync(path.join(root,'.github/workflows/android-apk.yml'),'utf8');
const prepareAt = workflow.indexOf('npm run prepare:android');
const biometricAt = workflow.indexOf('npm run build:biometric');
if (prepareAt < 0 || biometricAt < 0 || prepareAt > biometricAt) throw new Error('Android build must prepare www before generating the native biometric bundle; otherwise the bundle is deleted.');
if (!workflow.includes('npm run build:native-plugins') || !workflow.includes('test -s www/native-plugins.bundle.js')) throw new Error('Android build must bundle and verify the native plugin bridge');
if (!workflow.includes('grep -q "BiometricAuth" www/biometric.bundle.js')) throw new Error('Android build must verify that the native biometric bundle is present.');

const index = fs.readFileSync(path.join(root,'index.html'),'utf8');
if (!index.includes('function startupFailure(message)') || !index.includes('unhandledrejection') || !index.includes('startupRetry')) throw new Error('Android startup diagnostics and recovery panel are missing');

if (!app.includes('document.addEventListener("click",event=>{const button=event.target.closest("#mainTiles [data-page], .stories [data-page]")')) throw new Error('Navigation must delegate clicks from the main tiles and story cards');
if (/(?<!\$)\$\([^)]*\)\.forEach/.test(app)) throw new Error('A single-element querySelector is being used as a NodeList');

if (!app.includes('const normalize=v=>String(v||"").trim().toLocaleLowerCase("ar")') || !app.includes('normalize(row.name).includes(normalize(searchTerm))')) throw new Error('Global Arabic search normalization for branch patrol grid is missing');
if (!app.includes('function render(p){\n currentPage=p;currentType=null;')) throw new Error('Navigation must clear stale entity context before rendering another page');
if (!app.includes('id="saveStatus"') || !app.includes('const persisted=await DebooDB.getRecord(saved.id)') || !app.includes('type==="branches"&&!payload.name')) throw new Error('Branch save validation, visible feedback, or primary-key persistence verification is missing');
if (!app.includes("$('[data-download-attachment]').forEach") || !app.includes('DebooDB.exportBackupToFile("DEEB-backup-"') || !app.includes('await DebooDB.downloadBlob(new Blob([bytes],{type:"image/png"})')) throw new Error('Android attachment, streaming backup, or QR download action is not wired');
const employeeChecks = [
  ['employees:"سجل الموظفين"', 'Employee registry label is missing'],
  ['employees:[["name","اسم الموظف","text",1]', 'Employee name field is missing'],
  ['["sap_no","رقم ساب","text"]', 'Employee SAP number field is missing'],
  ['["phone","رقم الهاتف","tel"]', 'Employee phone field is missing'],
  ['["branch","الفرع","text"]', 'Employee branch field is missing'],
  ['مدير إدارة|مدير قسم|مشرف|مسؤول أمن', 'Employee role options are incomplete'],
  ['data-employee-detail', 'Employee name list does not open details'],
  ['data-employee-edit', 'Employee detail edit action is missing'],
  ['employeeListBack', 'Employee detail return action is missing']
];
for (const [needle,message] of employeeChecks) if (!app.includes(needle)) throw new Error(message);
const employeeCss = fs.readFileSync(path.join(root,'style.css'),'utf8');
if (!employeeCss.includes('.employee-list{') || !employeeCss.includes('.employee-fields{')) throw new Error('Employee registry styles are missing');

const nativeShare = fs.readFileSync(path.join(root,'configure-android-share.js'),'utf8');
if (!nativeShare.includes('CurrentLocationPlugin.java') || !nativeShare.includes('ACCESS_FINE_LOCATION') || !nativeShare.includes('requestPermissionForAlias("location"')) throw new Error('Native Android location permission / GPS plugin is missing');
if (!nativeShare.includes('ShareIntentPlugin.java') || !nativeShare.includes('android.intent.action.SEND') || !nativeShare.includes('Intent.EXTRA_TEXT')) throw new Error('Native Android text-share receiver configuration is incomplete');
if (!nativeShare.includes('Build.VERSION.SDK_INT >= 29') || !nativeShare.includes('Build.VERSION.SDK_INT < 29') ||
    !nativeShare.includes('Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS)') ||
    !nativeShare.includes('requestPermissionForAlias("legacyStorage"') ||
    !nativeShare.includes('android:maxSdkVersion="28"') ||
    !nativeShare.includes('delete(insertedUri,null,null)')) {
  throw new Error('File export must use scoped Downloads on Android 10+, legacy Downloads with API-limited permission on Android 9 and earlier, and clean up partial files');
}
if (!nativeShare.includes('saveHtmlAsImages') || !nativeShare.includes('saveHtmlAsPdf') || !nativeShare.includes('registerPlugin(FileExportPlugin.class)') || !nativeShare.includes('MediaStore.Images.Media.RELATIVE_PATH') || !nativeShare.includes('DIRECTORY_PICTURES+"/DEEB"')) throw new Error('Native report image export is missing');
if (!nativeShare.includes('view.loadDataWithBaseURL("https://localhost/",imageHtml,"text/html","UTF-8",null)') || !nativeShare.includes("writeWebViewToPdf(v)") || !nativeShare.includes("writeReportPdf(v,tempPdf,cssPageWidth,cssPageHeight,density)") || !nativeShare.includes('"width="+cssPageWidth+",initial-scale=1,maximum-scale=1,user-scalable=no"') || !nativeShare.includes('replace("@media print","@media all")') || !nativeShare.includes("renderer.openPage(index)") || !nativeShare.includes("page.render(bitmap,new android.graphics.Rect(0,0,width,height),null,android.graphics.pdf.PdfRenderer.Page.RENDER_MODE_FOR_PRINT)") || !nativeShare.includes("if(nonWhite==0)continue;") || !nativeShare.includes("bitmap.compress(Bitmap.CompressFormat.PNG,100,out)") || !nativeShare.includes("new android.graphics.pdf.PdfRenderer(input)") || !nativeShare.includes("renderer.getPageCount()") || !nativeShare.includes("page.close()") || !nativeShare.includes("renderer.close()") || !nativeShare.includes("input.close()")) throw new Error("Native report image export must create a paginated A4 PDF, render every nonblank page to PNG, and close all PDF resources");
if (imageExport.includes('canvas.drawText("صفحة "+(index+1)+" من "+pageCount') || nativeShare.includes('canvas.drawText("صفحة "+(index+1)+" من "+pageCount')) throw new Error('No report image or print output may overlay page numbers');
if (!nativeShare.includes('.replace("@media print","@media all")+"<style>.report-page-number{display:none!important}</style>"')) throw new Error("PNG capture must hide HTML page numbers because the native renderer adds the single page footer");
if (!nativeShare.includes('@PluginMethod public void printHtml(PluginCall call)') || !nativeShare.includes('root.addView(view,new FrameLayout.LayoutParams') || !nativeShare.includes('v.measure(View.MeasureSpec.makeMeasureSpec') || !nativeShare.includes('PrintJob job=pm.print(jobName,v.createPrintDocumentAdapter(jobName),attributes)') || !nativeShare.includes('PrintAttributes.MediaSize.ISO_A4.asPortrait()') || !nativeShare.includes('width="+cssPageWidth+",initial-scale=1') || !nativeShare.includes('view.setAlpha(1f);') || nativeShare.includes('view.setAlpha(0f);') || !nativeShare.includes('import android.os.Handler;') || !app.includes('native.printHtml({html})')) throw new Error('Native A4 portrait print pipeline must attach and lay out the WebView before invoking Android PrintManager');
if (!db.includes('async function downloadBlob') || !db.includes('native.saveFile({name,mimeType:blob.type||"application/octet-stream",base64:btoa(binary)})')) throw new Error('Android native file export is not wired for backups and attachments');
if (!app.includes("const saveFile=async(name,mime,content)=>{try{const result=await DebooDB.downloadBlob") || !app.includes("const saveBinaryFile=async(name,mime,bytes)=>{try{const result=await DebooDB.downloadBlob")) throw new Error("CSV and Excel exports must await the shared verified file-export service");
if (!app.includes('deboo-share-intent') || !app.includes('consumeNativeShare()') || !app.includes('getInitialShare')) throw new Error('App does not consume native Android shared text/location payloads');
if (!app.includes('function currentCoordinates()') || !app.includes('window.DEEBNativePlugins?.CurrentLocation') || !app.includes('"bike_patrols"].includes(type)')) throw new Error('Current-location button is not wired for native Android and motorcycle patrol forms');


if (!pkg.scripts?.['configure:android:share']) throw new Error('Native Android share configuration script is missing');
const nativeShareStep = workflow.indexOf('npm run configure:android:share');
const syncStep = workflow.indexOf('npx cap sync android');
const apkStep = workflow.indexOf('./gradlew assembleDebug');
if (syncStep < 0 || nativeShareStep < syncStep || apkStep < nativeShareStep) throw new Error('Native share receiver must be configured after Capacitor sync and before APK build');
const bikeReportStart=app.indexOf('const bikeGroupsFor=d=>');
const bikeReportEnd=app.indexOf('const branchGroupsFor=d=>',bikeReportStart);
const bikeReportSource=app.slice(bikeReportStart,bikeReportEnd);
if (bikeReportSource.includes('people:new Set()') || bikeReportSource.includes('group.people.add(') || bikeReportSource.includes('[...g.people]')) throw new Error('Bike report must not combine every patrol visitor into the assigned rider name');
if (!bikeReportSource.includes('person:reportPerson') || !bikeReportSource.includes('const reportPerson=persons.length?persons.join("، "):"غير مسجل"') || !bikeReportSource.includes('times:[String(p.patrol_time||"—")]') || bikeReportSource.includes("person:String(bp.person")) throw new Error("Bike report must list riders in report data and keep patrol time cells free of repeated names.");
if (!bikeReportSource.includes("replace(/[٠-٩]/g") || !bikeReportSource.includes("replace(/[۰-۹]/g") || !bikeReportSource.includes('suffix==="م"||suffix==="pm"') || !bikeReportSource.includes("compareVisitTime(a,b)")) throw new Error("Bike report must sort visits by real clock time, including Arabic digits and AM/PM formats");
const bikeSectionStart=app.indexOf('const bikeGroupsFor=d=>');
const bikeSectionEnd=app.indexOf('const branchGroupsFor=d=>',bikeSectionStart);
const bikeSection=app.slice(bikeSectionStart,bikeSectionEnd);
if (!bikeSection.includes('registry=data.filter(x=>x.entity_type==="bikes"&&!x.is_archived)') || bikeSection.includes('while(result.length<3)')) throw new Error('Bike report count must be based only on registered bikes, without a hardcoded third bike');
if (!app.includes('filter(([k])=>k!=="bikes")') || !app.includes('host.onclick=e=>{const btn=e.target.closest("[data-bike-number]")')) throw new Error('Bike report type option and delegated individual report selection are missing');

if (!app.includes('f[0]==="lat"?\'step="any" min="-90" max="90" inputmode="decimal"\'') || !app.includes('f[0]==="lng"?\'step="any" min="-180" max="180" inputmode="decimal"\'')) throw new Error("Latitude and longitude inputs must accept decimal GPS coordinates within valid ranges");
if (!app.includes('const validCoordinatePair=(lat,lng)=>') || !app.includes('validCoordinatePair(x.payload?.lat,x.payload?.lng)') || !app.includes('validCoordinatePair(r.payload?.lat,r.payload?.lng)') || !app.includes('points.filter(x=>validCoordinatePair(x.p.lat,x.p.lng))')) throw new Error("Empty coordinate fields must not create false map pins or match a site at 0,0");
if (!app.includes('rows="14" style="width:100%;min-height:280px;line-height:1.9"') || !app.includes('placeholder="اكتب ملخص الشفت، ما تم إنجازه، الملاحظات، المعوقات، والإجراءات المطلوبة..."')) throw new Error("Written report editor must provide a large guided narrative field");
if (!app.includes('written_reports:[["report_title","عنوان التقرير","text",1]') || !app.includes('["report_date","تاريخ التقرير","date",1]') || !app.includes('["shift","الشفت","select","صباحي|مسائي|ليلي",1]') || !app.includes('["report_text","نص التقرير","textarea",1]')) throw new Error('Independent written end-of-shift report fields are missing');
if (!app.includes('written_reports:"التقرير اليومي"') || !app.includes('"written_reports","memos"]') || app.includes('id="createWrittenReport"') || !app.includes('data-report-type="written_reports"') || !app.includes('type==="written_reports"?"+ إضافة تقرير يومي":type==="memos"?"+ إضافة مذكرة":type==="bike_shift_assignments"?"+ إضافة توزيع":"+ إضافة سجل"')) throw new Error('Daily report creation must be available from Follow-up and not duplicated in Reports');
if (!app.includes('if(type==="written_reports"||type==="memos"){const list=rows(type)') || !app.includes('data-edit="') || !app.includes('data-archive="')) throw new Error('Written report list must show saved reports with edit and archive actions');
if (!app.includes('memos:"مذكرة"') || !app.includes('fields.memos=fields.written_reports.map') || !app.includes('data-report-type="memos">المذكرة</button>') || !db.includes('"tasks","memos"')) throw new Error('Memo section must clone daily report fields and remain a separate dated record type');
if (!app.includes('@page branch-followup{size:A4 portrait;margin:2mm 3mm 1mm 3mm!important}') || !app.includes('.branch-pdf-mode .branch-sheet-section{page:branch-followup!important;box-sizing:border-box!important;width:204mm!important') || !app.includes('.branch-pdf-mode .branch-sheet-section .branch-table tbody tr{height:19mm!important;min-height:19mm!important') || !app.includes('outputHtml.replace("<body>","<body class=\\"branch-pdf-mode\\">")') || !app.includes('saveHtmlAsImages({html:reportCoordinatesOnly(readableReportHtml(printHtml(d)),d),name:"DEEB-report"}')) throw new Error("Branch PDF must use equal A4 side margins and ten 19mm rows without changing image export styling");
if (branchPrint.includes('class="branch-page-number"') || branchPrint.includes("pageNumbering(269)")) throw new Error("Branch PDF must not show numbering at the bottom of any page");
if (!app.includes('const pageNumber=""')) throw new Error("Bike patrol reports must omit page numbering entirely");
const bikePrintStart=app.indexOf('if($("#reportType").value==="bike_patrols"){ '.trim(),app.indexOf("const printHtml="));
const bikePrintEnd=app.indexOf('\n  }\n  const rows=rowsFor(d)',bikePrintStart);
const bikePrint=app.slice(bikePrintStart,bikePrintEnd);
if (!bikePrint.includes('<th>الموقع</th><th>توقيت المرور</th><th>الإحداثيات</th>') || bikePrint.includes('<th>التاريخ</th>') || !bikePrint.includes('class="bike-meta-date"><span>التاريخ</span><b>') || !bikePrint.includes('class="bike-meta-total"')) throw new Error('Bike report must show the report date once in the header and keep the table to three columns');
if (!bikePrint.includes('const patrol=esc(v.time||"—");') || bikePrint.includes('فرد المرور:')) throw new Error('Bike patrol time cells must show only the time; the rider name is already shown once in report metadata.');
if (bikePrint.includes('<th>ملاحظات</th>') || bikePrint.includes('<td class="bike-notes">')) throw new Error('Bike patrol report must not render the removed notes column or cells');
if (bikePrint.includes("pageNumbering(281)") || bikePrint.includes("صفحة '+currentPageNumber")) throw new Error("Bike patrol PDF must not show page numbers on any page");
if (!bikePrint.includes('.bike-table th:first-child,.bike-table td:first-child{width:34%!important}') || !bikePrint.includes('.bike-table th:nth-child(3),.bike-table td:nth-child(3){width:48%!important}') || !bikePrint.includes('.bike-table td,.bike-table td.bike-coordinates,.bike-table td.bike-patrol-times{font-size:13px!important') || !bikePrint.includes('.brand-name{display:block!important;font-family:Georgia,serif!important;font-size:38px!important')) throw new Error('Bike report print must preserve the DEEB wordmark, the three requested columns, and readable text size');

if (!bikePrint.includes('.bike-sheet-section{display:flex!important;flex-direction:column!important;box-sizing:border-box!important;width:204mm!important;height:285mm!important') || bikePrint.includes('.bike-sheet-section{height:auto!important') || !bikePrint.includes('.bike-sheet-section .report-foot,.bike-sheet-section .report-page-note{margin-top:auto!important') || !bikePrint.includes('.report-page-number{display:none!important}')) throw new Error("Bike patrol table must fit the A4 page, retain continuation notes, and hide only page numbers");
if (!bikePrint.includes('.bike-sheet-section{display:flex!important;flex-direction:column!important;box-sizing:border-box!important;width:204mm!important;height:285mm!important')) throw new Error("Bike patrol table must retain the one-page A4 width and height");
if (!app.includes('.report-body{flex:1 0 auto;border:1.5px solid #c99a32') || !app.includes('"Noto Naskh Arabic","Noto Sans Arabic",Tahoma,Arial,sans-serif') || !app.includes('.report-body{color:#000!important;font-size:20px!important;font-weight:800!important;line-height:1.85!important')) throw new Error("Daily written report must use the approved Arabic font and 20px bold black readable typography");
if (!app.includes('class=\\\"report-preview-title\\\">') || !app.includes('"تقرير مرور دراجة "+g.reportNumber') || !app.includes('class=\\\"report-preview-title\\\">تقرير متابعة الفروع</') || !app.includes('.report-print-title{display:block!important;width:100%!important')) throw new Error("Bike and branch report headings must be explicit, prominent, and readable in preview and print");
if (!app.includes('@page{size:A4 portrait!important;margin:0!important}') || !app.includes('@page bike-report{size:A4 portrait!important;margin:0!important}') || !app.includes('width:208mm!important') || !app.includes('.written-page{width:208mm;')) throw new Error('All report formats must use zero outer A4 page margins and preserve full report width');
if (!bikePrint.includes('يتبع في الصفحة التالية') || bikePrint.includes("pageNumbering(281)") || !bikePrint.includes('اعتماد المسؤول: __________________')) throw new Error("Motorcycle reports must retain continuation text and final approval without page numbering");
if (bikePrint.includes("'+pageNumber+'<span>اعتماد المسؤول: __________________</span></div>") || !app.includes('.report-page-note{display:flex;justify-content:space-between')) throw new Error('Motorcycle report footer must not include page numbering');
if (bikePrint.includes('تاريخ إصدار التقرير:') && bikePrint.indexOf('تاريخ إصدار التقرير:') < bikePrint.indexOf('const sections=')) throw new Error('Bike report must not create an orphan date-only page before the report sections');
if (!bikePrint.includes('height:auto!important;max-height:none!important') || bikePrint.includes('height:280mm!important')) throw new Error('Bike report print pages must not stretch table rows to fill a fixed-height sheet');
if (!bikePrint.includes('.bike-table th:first-child,.bike-table td:first-child{width:34%!important}') || !bikePrint.includes('.bike-table th:nth-child(2),.bike-table td:nth-child(2){width:18%!important}') || !bikePrint.includes('.bike-table th:nth-child(3),.bike-table td:nth-child(3){width:48%!important}') || !bikePrint.includes('font-size:13px!important;line-height:1.4!important') || !bikePrint.includes('.bike-table thead{display:table-header-group}') || !bikePrint.includes('.bike-table tr{break-inside:avoid;page-break-inside:avoid}') || !bikePrint.includes('white-space:normal!important') || !bikePrint.includes('.brand-name{display:block!important;font-family:Georgia,serif!important;font-size:38px!important')) throw new Error('Motorcycle report print must preserve DEEB logo, the three correct column widths, readable font size, repeated headers and unbroken rows');
const genericPrintStart=app.indexOf('const reportTitle=$("#reportType").selectedOptions[0].textContent;',app.indexOf('const printHtml='));
const genericPrintEnd=app.indexOf(' $("#saveReportImage").onclick=',genericPrintStart);
const genericPrint=genericPrintStart>=0&&genericPrintEnd>genericPrintStart?app.slice(genericPrintStart,genericPrintEnd):"";
if (!genericPrint.includes('<div class="overview-item"><span>الفترة</span>') || !genericPrint.includes('<span>تاريخ ووقت الإصدار</span>') || !genericPrint.includes('<th>م</th><th>القسم</th><th>الوقت</th><th>تفاصيل السجل</th>') || genericPrint.includes('<th>التاريخ</th>') || !genericPrint.includes('esc(x.time||"—")')) throw new Error('All printed reports must show date/period in the page header and never add a date column to report tables');
if (!bikePrint.includes('class="brand-left"') || !bikePrint.includes('class="official-tag">تقارير رسمي</div>') || !bikePrint.includes('font-size:34px;line-height:1.15')) throw new Error('Motorcycle report masthead must match the approved DEEB reference: logo and official label on the left, operating system on the right');
if (!bikePrint.includes('class="bike-report-heading"') || bikePrint.includes('class="bike-report-kicker">تقرير رسمي • متابعة ميدانية</span>') || !bikePrint.includes('<th>الموقع</th><th>توقيت المرور</th><th>الإحداثيات</th>')) throw new Error('Motorcycle report must omit the redundant field-work label and retain exactly the three requested columns');
if (!bikePrint.includes('const maxRowsPerPage=20') || !bikePrint.includes('length:Math.max(0,20-pageRows.length)') || !bikePrint.includes('.bike-sheet-section .bike-table{display:table!important;flex:1 1 1px!important') || !bikePrint.includes('.bike-sheet-section .bike-table tbody tr{height:calc((100% - 9mm)/20)!important') || !bikePrint.includes('overflow:visible!important;overflow-wrap:anywhere!important') || bikePrint.includes('text-overflow:ellipsis')) throw new Error('Each motorcycle report page must contain exactly 20 readable patrol rows in the available A4 page height');
if (!app.includes('.bike-sheet-section .bike-meta>div{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:center!important;gap:7px!important;min-width:0!important}') || !app.includes('.bike-sheet-section .bike-meta span{display:inline!important;flex:0 0 auto!important;white-space:nowrap!important}') || !app.includes('.bike-sheet-section .bike-meta b{display:inline!important;min-width:0!important;margin:0!important;overflow-wrap:anywhere!important}')) throw new Error('Motorcycle metadata labels and values must be displayed side by side to free vertical space');
if (!bikePrint.includes('background:#073b28;color:#fff') || !bikePrint.includes('border:1px solid #c99a32') || !bikePrint.includes('background:#fbf4e6')) throw new Error('Bike report PDF and image exports must preserve DEEB green, gold, and beige visual identity');
if (!app.includes('if(["written_reports","memos"].includes($("#reportType").value))') || !app.includes('class="report-body"') || !app.includes('class="written-page"') || !app.includes('esc(p.report_text||"")')) throw new Error('Written reports must print each saved narrative as a standalone report');
const writtenPrintStart=app.indexOf('if(["written_reports","memos"].includes($("#reportType").value))',app.indexOf('const printHtml='));
const writtenPrintEnd=app.indexOf('if($("#reportType").value==="branch_patrols")',writtenPrintStart);
const writtenPrint=app.slice(writtenPrintStart,writtenPrintEnd);
if (!writtenPrint.includes('background:#073b28') || !writtenPrint.includes('background:linear-gradient(90deg,#650b1c,#8b1429,#650b1c)') || !writtenPrint.includes('border:1.5px solid #c99a32')) throw new Error('Written report print must use DEEB green, burgundy, and gold identity');
if (writtenPrint.includes('min-height:275mm') || writtenPrint.includes('min-height:135mm')) throw new Error('Written report must not force oversized blank page areas');
if (!writtenPrint.includes('.written-inner{display:flex;flex-direction:column;width:100%;min-height:279mm;padding:4mm 5mm;transform:none}') || !writtenPrint.includes('.report-body{flex:1 0 auto;min-height:185mm;') || !writtenPrint.includes('margin-top:auto;padding-bottom:2mm')) throw new Error("Daily written report must expand to use the A4 page while retaining readable content and footer");
if (!writtenPrint.includes('orphans:2;widows:2') || !writtenPrint.includes('break-inside:avoid;page-break-inside:avoid')) throw new Error('Written report pagination safeguards are missing');
if (writtenPrint.includes('height:277mm') || writtenPrint.includes('overflow:hidden') || writtenPrint.includes('function fitWrittenPages()') || writtenPrint.includes('inner.style.transform="scale("+scale+")"')) throw new Error('Written reports must continue onto additional pages without shrinking or clipping content');
if (writtenPrint.includes('counter(page)') || (writtenPrint.match(/@bottom-center/g)||[]).length) throw new Error('Single-page written report must not have an unconditional page number; numbering is enabled only by the multi-page print hook');
if (app.includes('const pageNumbering=') || app.includes('counter(page)') || app.includes('@bottom-center') || app.includes('pageNumbering(')) throw new Error('All printed report templates must omit page numbering entirely');
if (!app.includes('height:auto;max-width:none;margin:0;padding:0;overflow:visible;break-after:page')) throw new Error('Written report pages must grow naturally and preserve the original font size');
const sharedIdentity='repeating-linear-gradient(180deg,#f7df91 0 4px,#b88622 5px 8px,#f7df91 9px 11px)';
if ((app.split('/* DEEB shared reference identity */').length-1)!==4) throw new Error('All four report templates must embed the same approved DEEB visual identity');
for (const rule of ['.brand-name{font-family:Georgia','h1:before,h1:after{content:""!important','background:#073b28!important','background:#fbf4e6!important','border:1.5px solid #c99a32!important','background:#f6ead2!important']) if ((app.split(rule).length-1)<4) throw new Error('A report template is missing shared DEEB identity rule: '+rule);
if (!app.includes(sharedIdentity) || !app.includes('h1{position:relative!important;isolation:isolate!important')) throw new Error('Report titles must use the gold winged burgundy banner from the approved reference');

 // Automatic-backup status must be visible in the dedicated backup/restore page, not in Settings.
const backupPageStart=app.indexOf('async function openBackupPage(){');
const backupPageEnd=app.indexOf('function render(p)',backupPageStart);
const backupPageSource=backupPageStart>=0&&backupPageEnd>backupPageStart?app.slice(backupPageStart,backupPageEnd):'';
if (!backupPageSource.includes('تم تحديث النسخة التلقائية لهذا اليوم') || !backupPageSource.includes('تجاوز 30 ميجابايت') || !backupPageSource.includes('DebooDB.createAutoBackup()')) throw new Error('Automatic backup status and attachment-size warning must be visible in the dedicated backup page');

const androidAssets = fs.readFileSync(path.join(root,'prepare-android.js'),'utf8');
if (androidAssets.includes('"scanner.js"') || html.includes('src="scanner.js"') || sw.includes('./scanner.js')) throw new Error('Document scanner assets must not be staged or cached');

const readableRules = [
  'const readableReportHtml=html=>elarabyReportTemplate(html.replaceAll("DEEB","ELARABY").replace("</style>"',
  '.report-body{color:#000!important;font-size:20px!important;font-weight:800!important',
  '.report-table td,.branch-table td,.bike-table td{color:#000!important',
  '.report-table td,.branch-table td,.bike-table td{color:#000!important;-webkit-text-fill-color:#000!important;font-size:19px!important;font-weight:800!important',
  '.bike-table td.bike-coordinates,.bike-table td.bike-patrol-times{font-size:16px!important;font-weight:800!important',
  'reportCoordinatesOnly(readableReportHtml(printHtml(d)),d)',
  'const html=readableReportHtml(printHtml(d));'
];
for (const rule of readableRules) if (!app.includes(rule)) throw new Error('All report outputs must apply high-contrast black, larger, bold data text: '+rule);

if (!app.includes('.meta span,.overview-item b,.metric b,.bike-meta b{font-size:20px!important;font-weight:800!important')) throw new Error('Report metadata values must use 20px bold typography');
if (!app.includes('.bike-table td.bike-coordinates,.bike-table td.bike-patrol-times{font-size:16px!important;font-weight:800!important')) throw new Error('Bike patrol time and coordinate data must use 16px bold typography');

if (!app.includes('.report-table th,.branch-table th,.bike-table th{font-size:16px!important;font-weight:900!important')) throw new Error('Report table headings must remain smaller than data text');

if (!app.includes('fields.memos=fields.written_reports.map(field=>field.slice());')) throw new Error('Memo fields must be an exact clone of the daily written-report fields');
if (!app.includes('deeb-map-details') || !app.includes('deebRouteStatus') || !app.includes('router.project-osrm.org/route/v1/driving/')) throw new Error('Bike map report must include detailed route points, road routing, and route status');
if (app.includes('الخريطة مرسومة من إحداثيات نقاط المرور المحفوظة') || app.includes('فتح المسار على خرائط Google</a></p>') || !app.includes('.deeb-map-details li b,.deeb-map-details li span,.deeb-map-details li small{display:block;font-size:12px;line-height:1.25;overflow-wrap:anywhere}') || !app.includes('.deeb-map-details h3{margin:0 0 4px;color:#073b28;font-size:13px}')) throw new Error('Printed bike map must omit the two white-area lines and use the reclaimed space for larger, clearer point details');
if (!app.includes('const detailPoints=visits.map((x,i)=>') || !app.includes('detailPoints.map((p,index)=>') || !app.includes('Math.floor(index/detailRowCount)+1') || !app.includes('index%detailRowCount+1') || !app.includes('الإحداثيات غير مسجلة') || !app.includes('const detailRowCount=Math.max(1,Math.ceil(detailPoints.length/3))') || !app.includes('.deeb-report-map{height:120mm;width:100%') || !app.includes('grid-auto-rows:min-content;grid-auto-flow:row;align-content:start') || app.includes('height:125mm;grid-template-rows:repeat(') || !app.includes('grid-template-columns:repeat(3,minmax(0,1fr))') || !app.includes('grid-auto-flow:row') || !app.includes('list-style:none') || !app.includes('height:289mm')) throw new Error('Bike map exports must fit every patrol visit, including visits without coordinates, with the map and all details on one A4 page in three ordered columns without duplicate list markers.');
if (!app.includes('meta:{bike,data:reportVisits.map(x=>({id:x.id,created_at:x.created_at,payload:x.payload||{}}))}') || !app.includes('if(type==="bike_map"){') || !app.includes('var pts=\\[[\\s\\S]*?\\];function safe') || !app.includes('detailList=points.map')) throw new Error('Archived bike maps must rebuild their route and printed point details from the selected date\'s saved patrol coordinates');
if (app.includes('reportVisits=visits;const located=visits.filter') || !app.includes('  reportVisits=visits;\n  const located=visits.filter')) throw new Error('Bike map visits must be scoped to the report builder and must not break the live bike maps page');
if (!app.includes('reportArchives.forEach(item=>') || !app.includes('const bike=String(meta.bike||"").trim()') || !app.includes('records=[...data,...archived]')) throw new Error('Legacy archived bike maps must recover patrol coordinates from active and archived records for the selected date');
if (!app.includes('data-deeb-route-ready') || !app.includes('saveHtmlAsImages')) throw new Error('Bike map image export must preserve map and route readiness markers');
const exporter = fs.readFileSync(path.join(root,'configure-android-share.js'),'utf8');
if (!exporter.includes('var mapWait=new Promise') || !exporter.includes('data-deeb-map-tiles') || !exporter.includes('data-deeb-route-ready')) throw new Error('Android image export must wait for map tiles and route completion before capturing the report');


// Export regression checks: validate the XLSX package structure, RTL worksheet,
// CSV quoting/BOM, and Android A4 print/image rendering safeguards.
const xlsxStart = appSource.indexOf('const createXlsx=rows=>');
const xlsxEnd = appSource.indexOf('const reportCoordinatesOnly=', xlsxStart);
const xlsxSource = xlsxStart >= 0 && xlsxEnd > xlsxStart ? appSource.slice(xlsxStart, xlsxEnd) : '';
if (!xlsxSource.includes('t="inlineStr"') || !xlsxSource.includes('sheetView rightToLeft="1"') ||
    !xlsxSource.includes('replace(/&/g,"&amp;")') || !xlsxSource.includes('[0x50,0x4b,0x03,0x04') ||
    !xlsxSource.includes('[0x50,0x4b,0x01,0x02') || !xlsxSource.includes('[0x50,0x4b,0x05,0x06')) {
  throw new Error('Excel export must produce a valid UTF-8 ZIP/XLSX package with escaped Arabic-compatible inline strings and RTL layout.');
}
if (!appSource.includes('replace(/"/g,\'""\')') || !appSource.includes('"\\ufeff"+csv')) {
  throw new Error('CSV export must escape embedded quotes and include a UTF-8 BOM for Arabic spreadsheet compatibility.');
}
if (!exporter.includes('PrintAttributes.MediaSize.ISO_A4.asPortrait()') ||
    !exporter.includes('new PrintAttributes.Resolution("DEEB","DEEB",300,300)') ||
    !exporter.includes('waitForReportResources(v, handler, 30000')) {
  throw new Error('Android print export must wait for report resources and use portrait A4 at 300 dpi.');
}
if (!exporter.includes('PdfRenderer.Page.RENDER_MODE_FOR_PRINT') ||
    !exporter.includes('renderer.openPage(index)') ||
    !exporter.includes('page.close()') ||
    !exporter.includes('renderer.close()') ||
    !exporter.includes('input.close()') ||
    !exporter.includes('if(nonWhite==0)continue;') ||
    !exporter.includes('result.put("count",savedCount)') ||
    !exporter.includes('removePartialImages.run()')) {
  throw new Error('Report image export must render each nonblank A4 PDF page at print quality, release resources, and remove partial images on failure.');
}
if (!exporter.includes('final int width=landscape?3508:2480,height=landscape?2480:3508') ||
    !exporter.includes('Environment.DIRECTORY_PICTURES+"/DEEB"') ||
    !exporter.includes('baseName+"-"+exportId+"-"+String.format(java.util.Locale.US,"%02d",savedCount+1)+".png"') ||
    !exporter.includes('MediaStore.Images.Media.IS_PENDING,1') ||
    !exporter.includes('MediaStore.Images.Media.IS_PENDING,0')) {
  throw new Error('Report image export must save numbered A4 portrait PNG pages into Pictures/DEEB without exposing incomplete files.');
}
if (!exporter.includes('if(pageCount<1||pageCount>100)') ||
    !exporter.includes('handler.postDelayed(()->{if(!finished.get())fail.reject("انتهت مهلة تجهيز صور التقرير بعد 120 ثانية.') ||
    !exporter.includes('if(tempPdf.exists())tempPdf.delete()') ||
    !exporter.includes('getContentResolver().delete(uri,null,null)')) {
  throw new Error('Report image export must cap page count, enforce a timeout, clean temporary PDFs, and delete incomplete image files.');
}

// Navigation regression checks: every section-menu entry must resolve to one route.
const menuEntries = [...menuSource.matchAll(/\["([^"]+)","[^"]+"\]/g)].map(match => match[1]);
if (new Set(menuEntries).size !== menuEntries.length) {
  const duplicates = menuEntries.filter((page, index) => menuEntries.indexOf(page) !== index);
  throw new Error('A navigation destination appears more than once: ' + [...new Set(duplicates)].join(', '));
}
const renderStart = appSource.indexOf('function render(p){');
const renderEnd = appSource.indexOf('window.DEebRender=render;', renderStart);
const renderSource = renderStart >= 0 && renderEnd > renderStart ? appSource.slice(renderStart, renderEnd) : '';
if (!renderSource) throw new Error('Main render dispatcher could not be located.');
for (const page of menuEntries) {
  if (!renderSource.includes('p==="' + page + '"')) {
    throw new Error('Section-menu destination has no render route: ' + page);
  }
}
const dataPageStart = appSource.indexOf('function dataManagementPage()');
const dataPageEnd = appSource.indexOf('\nfunction patrolTimeMinutes(', dataPageStart);
const dataPageSource = dataPageStart >= 0 && dataPageEnd > dataPageStart ? appSource.slice(dataPageStart, dataPageEnd) : '';
if (!dataPageSource.includes('pageHead("البيانات الأساسية"') || dataPageSource.includes('id="backSystem"')) {
  throw new Error('Master-data page must use the shared page header without a duplicate home button.');
}
if (!appSource.includes('const pageParents=') || !appSource.includes('data-back-section=') || !appSource.includes('data-back-home>رجوع للقائمة الرئيسية') || !appSource.includes('render(parentButton.dataset.backSection)') || !appSource.includes('if(e.target.closest("[data-back-home]"))render("landing")')) {
  throw new Error('Bike pages must provide working navigation to both the bike section and the main menu.');
}
if (new Set([...pageGroupsDataTypes()]).size !== pageGroupsDataTypes().length) {
  throw new Error('A master-data record type is duplicated in the data navigation.');
}
const dataTypes = pageGroupsDataTypes();
if (dataTypes.includes('employees') || dataTypes.includes('emergency_people')) {
  throw new Error('Employee registry and emergency responders must not be duplicated in master-data navigation.');
}
if (!menuSource.includes('security:{title:"إدارة الأمن",items:[["employees","سجل الموظفين"]') || !groupsSource.includes('emergency:["emergencies","emergency_people"]')) {
  throw new Error('Employee registry must remain under Security Management and emergency responders must remain under Emergency.');
}
const allGroupedTypes = [...groupsSource.matchAll(/(?:follow|data|emergency):\[([^\]]*)\]/g)]
  .flatMap(match => [...match[1].matchAll(/"([^"]+)"/g)].map(item => item[1]));
if (new Set(allGroupedTypes).size !== allGroupedTypes.length) {
  throw new Error('A record type appears in more than one grouped data page.');
}
function pageGroupsDataTypes() {
  const match = groupsSource.match(/data:\[([^\]]*)\]/);
  return match ? [...match[1].matchAll(/"([^"]+)"/g)].map(item => item[1]) : [];
}


const liveHeatStart=app.indexOf('function renderBikeSiteHeatMap(');
const liveHeatEnd=app.indexOf('function renderBikeFlyoverMap(',liveHeatStart);
const liveHeatSource=liveHeatStart>=0&&liveHeatEnd>liveHeatStart?app.slice(liveHeatStart,liveHeatEnd):'';
if(!liveHeatSource.includes('L.divIcon({className:"",html:') || !liveHeatSource.includes('"+c.count+"</span>') || !liveHeatSource.includes('width:34px;height:34px') || !liveHeatSource.includes('border:3px solid #f3d37a')) throw new Error('Live heatmap must show clear, high-contrast numbered visit-count markers at every 60m cluster.');
const heatReportStart=app.indexOf('const buildHeatReport=()=>');
const heatReportEnd=app.indexOf('const archiveHeatReport=async()=>',heatReportStart);
const heatReportSource=heatReportStart>=0&&heatReportEnd>heatReportStart?app.slice(heatReportStart,heatReportEnd):'';
if(!heatReportSource.includes('title>DEEB | خريطة كثافة المرور') || !heatReportSource.includes('id="deebReportMap"') || !heatReportSource.includes('"+p.count+"</span>')) throw new Error('Standalone heatmap report must include visible numbered markers.');
if(!app.includes('id="printBikeHeatMapReport"') || !app.includes('id="saveBikeHeatMapPdf"') || !app.includes('id="saveBikeHeatMapImage"') || !app.includes('id="archiveBikeHeatMapReport"')) throw new Error('Heatmap must expose its own print, PDF, image, and archive actions, separate from the low-hours report.');


const customActionStart=app.indexOf('const withCustomReportButton=async(buttonId,action)=>');
const customActionEnd=app.indexOf('$("#printBikeCustomReport").onclick',customActionStart);
const customActionSource=customActionStart>=0&&customActionEnd>customActionStart?app.slice(customActionStart,customActionEnd):'';
if(!customActionSource.includes('try{await archiveBikeCustomReport(data);') ||
   !customActionSource.includes('catch(archiveError)') ||
   !customActionSource.includes('await action(data)') ||
   customActionSource.indexOf('await action(data)')<customActionSource.indexOf('catch(archiveError)')) {
  throw new Error('A custom report export must continue when its optional archive save fails.');
}

const customHoursStart=app.indexOf('const buildBikeCustomReport=()=>');
const customHoursEnd=app.indexOf('const archiveBikeCustomReport=async(reportData=null)=>',customHoursStart);
const customHoursSource=customHoursStart>=0&&customHoursEnd>customHoursStart?app.slice(customHoursStart,customHoursEnd):'';
if(!customHoursSource.includes('title="تقرير أقل ساعات المرور"') ||
   !customHoursSource.includes('columns=["الساعة","عدد الزيارات المسجلة"]') ||
   !customHoursSource.includes('rows=lowHourRows.map') ||
   !customHoursSource.includes('const lowHourRows=hourRows;') ||
   !customHoursSource.includes('const hourTableRows=lowHourRows.map') ||
   app.includes('bikeCustomReportHourCount') ||
   customHoursSource.includes('requestedHourCount') ||
   !customHoursSource.includes('type==="hours"?lowHourNumbers') ||
   !customHoursSource.includes('<table class="report-table">') ||
   !customHoursSource.includes('if(type==="heat"){') ||
   !customHoursSource.includes('title="تقرير الخريطة الحرارية لساعات الذروة"') ||
   !app.includes('<option value="heat">الخريطة الحرارية لساعات الذروة</option>')) {
  throw new Error('Bike reports must use the user-selected start/end hours without a second count limit, and include every hour in the selected range.');
}

// Hour selector controls are rendered in the analytics-page markup, outside the report-builder closure.
const hourSelectorMarkup=app.slice(app.indexOf('id="bikeCustomReportFromHour"')-100,app.indexOf('id="bikeCustomReportToHour"')+300);
if ((hourSelectorMarkup.match(/Array\.from\(\{length:25\}/g)||[]).length!==2 ||
    !hourSelectorMarkup.includes('id="bikeCustomReportFromHour"') ||
    !hourSelectorMarkup.includes('id="bikeCustomReportToHour"') ||
    !hourSelectorMarkup.includes('String(h).padStart(2,"0")+\':00</option>')) {
  throw new Error('Both user-controlled hour selectors must offer every choice from 00:00 through 24:00.');
}
const shiftHoursStart=customHoursSource.indexOf('const shiftHours=[];');
const shiftHoursEnd=customHoursSource.indexOf('const dateIndexesInPeriod=',shiftHoursStart);
if(shiftHoursStart<0||shiftHoursEnd<=shiftHoursStart) throw new Error('Requested heatmap hour selection logic is missing.');
const shiftHoursLogic='const startHour=fromHour===24?0:fromHour,endHour=toHour===24?0:toHour;'+customHoursSource.slice(shiftHoursStart,shiftHoursEnd)+'return shiftHours;';
const requestedHourCases=[
  {fromHour:8,toHour:18,expected:[8,9,10,11,12,13,14,15,16,17]},
  {fromHour:22,toHour:4,expected:[22,23,0,1,2,3]},
  {fromHour:0,toHour:7,expected:[0,1,2,3,4,5,6]},
  {fromHour:7,toHour:24,expected:[7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]},
  {fromHour:24,toHour:7,expected:[0,1,2,3,4,5,6]},
  {fromHour:0,toHour:24,expected:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]},
  {fromHour:24,toHour:24,expected:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23]}
];
for(const testCase of requestedHourCases){
  const actual=vm.runInNewContext('(function(fromHour,toHour){'+shiftHoursLogic+'})',{})(testCase.fromHour,testCase.toHour);
  if(JSON.stringify(actual)!==JSON.stringify(testCase.expected)) throw new Error('User-selected report hour range failed: '+JSON.stringify(testCase));
}
const rangeFilterStart=customHoursSource.indexOf('const inHours=');
const rangeFilterEnd=customHoursSource.indexOf(';',rangeFilterStart)+1;
if(rangeFilterStart<0||rangeFilterEnd<=rangeFilterStart) throw new Error('Selected hour range filter is missing.');
const rangeFilterLogic='const startHour=fromHour===24?0:fromHour,endHour=toHour===24?0:toHour;'+customHoursSource.slice(rangeFilterStart,rangeFilterEnd)+'return [inHours({hour:0}),inHours({hour:6}),inHours({hour:7}),inHours({hour:23})];';
const rangeFilterCases=[
  {fromHour:8,toHour:18,expected:[false,false,false,false]},
  {fromHour:22,toHour:4,expected:[true,false,false,true]},
  {fromHour:0,toHour:7,expected:[true,true,false,false]},
  {fromHour:7,toHour:24,expected:[false,false,true,true]},
  {fromHour:24,toHour:7,expected:[true,true,false,false]},
  {fromHour:0,toHour:24,expected:[true,true,true,true]},
  {fromHour:24,toHour:24,expected:[true,true,true,true]}
];
for(const testCase of rangeFilterCases){
  const actual=vm.runInNewContext('(function(fromHour,toHour){'+rangeFilterLogic+'})',{})(testCase.fromHour,testCase.toHour);
  if(JSON.stringify(actual)!==JSON.stringify(testCase.expected)) throw new Error('Selected hour filter boundary failed: '+JSON.stringify(testCase));
}
if(customHoursSource.includes('shiftHours.length=Math.min') ||
   !customHoursSource.includes('const dayTotals=selectedHeat.map(day=>shiftHours.reduce((sum,h)=>sum+day[h],0))') ||
   !customHoursSource.includes('const hourTotals=shiftHours.map(h=>({hour:h,count:dateIndexesInPeriod.reduce((sum,index)=>sum+selectedHeat[index][h],0)}))') ||
   !customHoursSource.includes('const maxSelectedHeat=Math.max(1,...selectedHeat.flatMap(day=>shiftHours.map(h=>day[h])))') ||
   !customHoursSource.includes('shiftHours.map(h=>{const count=selectedHeat[index][h]')) {
  throw new Error('Heatmap daily totals, hourly totals, and intensity must use every selected date and hour.');
}
const imageHandlerStart=app.indexOf('$("#imageBikeCustomReport").onclick=');
const imageHandlerEnd=app.indexOf('$("#archiveBikeCustomReport").onclick=',imageHandlerStart);
const imageHandler=imageHandlerStart>=0&&imageHandlerEnd>imageHandlerStart?app.slice(imageHandlerStart,imageHandlerEnd):'';
if(!imageHandler.includes('let html=data.html') || imageHandler.includes('bikeHourlyHeatmapTable') || imageHandler.includes('bikeCustomReportHourCount')) {
  throw new Error('Heatmap image export must use the same selected-range report HTML as print and PDF, not crop the first N screen columns.');
}

const heatmapSourceStart=customHoursSource.indexOf('let hoursHeatmapHtml=""');
const heatmapSourceEnd=customHoursSource.indexOf('const table=',heatmapSourceStart);
const heatmapSource=heatmapSourceStart>=0&&heatmapSourceEnd>heatmapSourceStart?customHoursSource.slice(heatmapSourceStart,heatmapSourceEnd):'';
if (!heatmapSource.includes('if(type==="hours"){') ||
    !heatmapSource.includes('if(type==="heat"){') ||
    !customHoursSource.includes('const periodDates=[]') ||
    !customHoursSource.includes('const dateIndexes=new Map(periodDates.map((item,index)=>[item.date,index]))') ||
    !customHoursSource.includes('const selectedHeat=Array.from({length:periodDates.length},()=>Array(24).fill(0))') ||
    !customHoursSource.includes('const cursor=new Date(from+"T12:00:00"),lastDay=new Date(to+"T12:00:00")') ||
    !customHoursSource.includes('label:dayNames[day]+" "+String(Number(dayOfMonth))') ||
    !customHoursSource.includes('const dayTotals=selectedHeat.map(day=>shiftHours.reduce((sum,h)=>sum+day[h],0))') ||
    !customHoursSource.includes('إجمالي اليوم') ||
    !customHoursSource.includes('const heatGrandTotal=') ||
    !customHoursSource.includes('if(heatGrandTotal+excludedHeatRecords!==selected.length)') ||
    !customHoursSource.includes('const hourTotals=shiftHours.map')) {
  throw new Error('The peak-hour heatmap must show one dated row per calendar date, daily totals, hourly counts, and reconcile every selected saved record.');
}
if (!customHoursSource.includes('if(!isValidPatrolDate(date)||!t||index===undefined||!inHours(t)){excludedHeatRecords++;return;}') ||
    !customHoursSource.includes('selectedHeat[index][t.hour]++')) {
  throw new Error('Heatmap counts must use only saved visits with valid calendar dates and valid times in the selected period and hour range.');
}

// Patrol gaps must use exact elapsed hours/minutes and include per-bike plus fleet-wide intervals.
if (!app.includes('const fmt=m=>{if(m===null||m===undefined||!Number.isFinite(Number(m)))return "—";') ||
    !app.includes('return hours+" "+hourLabel+(minutes?" و"+minutes+" دقيقة":"");') ||
    app.includes('(m/60).toFixed(1)') ||
    !app.includes('const fleetByDay=new Map()') ||
    !app.includes('const fleetGaps=[]') ||
    !customHoursSource.includes('columns=["النطاق","من","إلى","مدة عدم التسجيل"]') ||
    !customHoursSource.includes('scope:"الأسطول"') ||
    !customHoursSource.includes('summary=[["فواصل الدراجات",bikeCount],["فواصل الأسطول"')) {
  throw new Error('Patrol gap reports must show exact hour/minute durations and separate per-bike from fleet-wide gaps.');
}


// General Archive is one destination, opened from the reports and memos center.
if (!app.includes('p==="archive"') || !app.includes('async function openArchivePage(){') || !app.includes('await reports("archive");') || !app.includes('back.textContent="رجوع للقائمة الرئيسية"')) {
  throw new Error('General Archive must open as its own section.');
}
if (!app.includes('id="archiveSearchInput"') || !app.includes('matchesArchiveSearch(x)') || !app.includes('data-print-report-archive')) {
  throw new Error('General Archive must support searching saved reports and retain report print actions.');
}


const settingsStart=appSource.indexOf('function settings(){');
const backupStart=appSource.indexOf('async function openBackupPage(){');
const settingsSource=settingsStart>=0&&backupStart>settingsStart?appSource.slice(settingsStart,backupStart):'';
if (!settingsSource.includes('id="settingsBackup"') || /id="backupBtn"|id="restoreFile"|id="autoBackupArea"/.test(settingsSource) || !appSource.includes('$("#settingsBackup").onclick=()=>render("backup")') || !appSource.includes('else if(p==="backup")openBackupPage();') || !appSource.includes('async function openBackupPage()')) throw new Error('Backup and restore must appear once as a Settings child branch, without duplicating its controls.');
if (!appSource.includes('async function openBackupPage()') || !appSource.includes('else if(p==="backup")openBackupPage();')) throw new Error('Backup and restore must have their own page and route.');
if (!appSource.includes('else if(p==="data")dataManagementPage();')) throw new Error('Basic data must have its own independent route.');
if (appSource.includes('<button class="secondary" id="showArchive">الأرشيف العام</button>')) throw new Error('General Archive must be opened from its independent main navigation tile.');

// Bike patrol print reports must render one table header followed by exactly 20 body rows per page.
const bikeTwentyRowPrintStart=appSource.indexOf('if($("#reportType").value==="bike_patrols"){',appSource.indexOf("const printHtml=d=>"));
const bikeTwentyRowPrintEnd=appSource.indexOf('const rows=rowsFor(d),counts={};',bikeTwentyRowPrintStart);
const bikeTwentyRowPrintSource=bikeTwentyRowPrintStart>=0&&bikeTwentyRowPrintEnd>bikeTwentyRowPrintStart?appSource.slice(bikeTwentyRowPrintStart,bikeTwentyRowPrintEnd):"";
const bikePrintFitStart=appSource.indexOf("Bike patrol print: preserve report typography and fill one A4 page with all 20 rows.");
const bikePrintFitEnd=appSource.indexOf('</style>',bikePrintFitStart);
const bikePrintFitSource=bikePrintFitStart>=0&&bikePrintFitEnd>bikePrintFitStart?appSource.slice(bikePrintFitStart,bikePrintFitEnd):"";
if(!bikeTwentyRowPrintSource.includes("const maxRowsPerPage=20") ||
    !bikeTwentyRowPrintSource.includes("Array.from({length:Math.max(0,20-pageRows.length)}") ||
    !bikePrintFitSource.includes("flex:1 1 1px!important") ||
    !bikePrintFitSource.includes("height:calc((100% - 9mm)/20)!important") ||
    !bikePrintFitSource.includes("overflow:visible!important;overflow-wrap:anywhere!important") ||
    bikePrintFitSource.includes("text-overflow:ellipsis") ||
    bikePrintFitSource.includes("overflow:hidden!important;text-overflow")) throw new Error("Bike patrol print must preserve the header and all 20 rows inside one A4 page.");


// Detailed bike analytics: elapsed-gap parsing and per-bike time metrics must remain valid.
const analyticsStart=app.indexOf('async function bikeAnalyticsDetailPage(kind){');
const analyticsSource=analyticsStart>=0?app.slice(analyticsStart):'';
if(!analyticsSource.includes('raw.match(/(\\d{1,2}):(\\d{2})/)') ||
   !analyticsSource.includes('!/^\\d{4}-\\d{2}-\\d{2}$/.test(date)') ||
   analyticsSource.includes('raw.match(/(\\\\d{1,2}):(\\\\d{2})/)') ||
   !analyticsSource.includes('hours:new Set(),hourCounts:new Map()') ||
   !analyticsSource.includes('الساعات التي سُجل بها مرور') ||
   !analyticsSource.includes('ساعة الذروة') ||
   !analyticsSource.includes('تحليل فواصل المرور حسب كل دراجة') ||
   !analyticsSource.includes('timeGapRows=[...byBike.entries()]') ||
   !analyticsSource.includes('أطول فجوة دون زيارة (يوم)') ||
   !analyticsSource.includes('لا يوجد مرور مسجل') ||
   analyticsSource.includes('فروع لم تتم زيارتها')) {
  throw new Error('Detailed bike analytics must parse patrol dates/times correctly and report per-bike active hours, peak hour, and elapsed patrol intervals.');
}

const analyticsBuildIndex=analyticsSource.indexOf('const build=()=>{');
const analyticsTimeParserIndex=analyticsSource.indexOf('const toHour=value=>');
if(analyticsBuildIndex<0||analyticsTimeParserIndex<0||analyticsTimeParserIndex>analyticsBuildIndex||analyticsSource.indexOf('const toHour=value=>',analyticsTimeParserIndex+1)!==-1){
  throw new Error('Bike analytics time parser must be initialized once before every report calculation that uses it.');
}


// Execute all eight detailed bike analytics report builders against realistic local fixtures.
// This catches runtime ReferenceErrors/TypeErrors that syntax and string checks cannot detect.
const analyticsFunctionStart=app.indexOf('async function bikeAnalyticsDetailPage(kind){');
const analyticsFunctionEnd=app.indexOf('\n\n})();',analyticsFunctionStart);
if(analyticsFunctionStart<0||analyticsFunctionEnd<0) throw new Error('Detailed bike analytics function could not be isolated for runtime tests.');
const analyticsFunction=app.slice(analyticsFunctionStart,analyticsFunctionEnd);
const analyticsFixture=[
 {id:'bike-1',entity_type:'bikes',payload:{number:'1696'}},
 {id:'bike-2',entity_type:'bikes',payload:{number:'6327'}},
 {id:'person-1',entity_type:'patrol_people',payload:{name:'أحمد'}},
 {id:'person-2',entity_type:'patrol_people',payload:{name:'محمد'}},
 {id:'site-1',entity_type:'branches',payload:{name:'العباسية'}},
 {id:'site-2',entity_type:'patrol_sites',payload:{name:'معرض فيصل'}},
 {id:'visit-1',entity_type:'bike_patrols',payload:{bike:'1696',person:'أحمد',site:'العباسية',patrol_date:'2026-12-05',patrol_time:'08:30',lat:'30.06',lng:'31.28'}},
 {id:'visit-2',entity_type:'bike_patrols',payload:{bike:'6327',person:'محمد',site:'معرض فيصل',patrol_date:'2026-12-05',patrol_time:'21:15',lat:'30.07',lng:'31.29'}},
 {id:'shift-1',entity_type:'bike_shift_assignments',payload:{work_date:'2026-12-05',shift:'ليلي',assignments:[{bike_id:'bike-1',person_id:'person-1'},{bike_id:'bike-2',person_id:'person-2'}]}}
];
const analyticsKinds=['bikeStatBike','bikeStatOverall','bikeStatCompare','bikeStatPerson','bikeStatSite','bikeStatTime','bikeStatShift','bikeStatQuality'];
(async()=>{for(const kind of analyticsKinds){
 const elements=new Map();
 const fakeElement=selector=>{
  if(!elements.has(selector)){
   const value=selector==='#bikeStatFrom'?'2026-12-01':selector==='#bikeStatTo'?'2026-12-05':selector==='#bikeStatCompareFrom'?'2026-11-26':selector==='#bikeStatCompareTo'?'2026-11-30':selector==='#bikeCompareType'?'bike':selector==='#bikeCompareA'?'1696':selector==='#bikeCompareB'?'6327':selector==='#bikeStatBikeSelect'?'__all__':'';
   elements.set(selector,{value,innerHTML:'',selectedIndex:0,addEventListener(){},onclick:null});
  }
  return elements.get(selector);
 };
 const testArea={innerHTML:''};
 const context={
  $:selector=>selector==='#bikeStatOutput'?fakeElement(selector):fakeElement(selector),
  area:testArea,
  pageHead:title=>'<header>'+title+'</header>',
  DebooDB:{all:async opts=>opts.archived?[]:analyticsFixture},
  cache:analyticsFixture,
  localISODate:()=> '2026-12-05',
  normalize:value=>String(value||'').trim().toLocaleLowerCase('ar').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي'),
  esc:value=>String(value??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
  toast:()=>{},
  stats:items=>'<div>'+items.map(item=>item.join(':')).join('|')+'</div>',
  elarabyReportTemplate:html=>html,
  console,
  Date,Map,Set,Array,Math,String,Number,Promise
 };
 const buildAnalytics=vm.runInNewContext('('+analyticsFunction+')',context,{timeout:5000});
 await buildAnalytics(kind);
 const rendered=fakeElement('#bikeStatOutput').innerHTML;
 if(!rendered.includes('<main')||!rendered.includes('المؤشرات الإحصائية التفصيلية')) throw new Error('Bike analytics runtime render failed for '+kind+': report HTML was not generated.');
}
// Simulate IndexedDB read failures: detailed reports must still render from the active in-memory cache.
{
 const elements=new Map();
 const fakeElement=selector=>{
  if(!elements.has(selector)){
   const value=selector==='#bikeStatFrom'?'2026-12-01':selector==='#bikeStatTo'?'2026-12-05':'';
   elements.set(selector,{value,innerHTML:'',selectedIndex:0,addEventListener(){},onclick:null});
  }
  return elements.get(selector);
 };
 const context={
  $:selector=>fakeElement(selector),area:{innerHTML:''},pageHead:title=>'<header>'+title+'</header>',
  DebooDB:{all:async()=>{throw new Error('simulated IndexedDB read failure');}},
  cache:analyticsFixture,localISODate:()=> '2026-12-05',
  normalize:value=>String(value||'').trim().toLocaleLowerCase('ar').replace(/[أإآ]/g,'ا').replace(/ى/g,'ي'),
  esc:value=>String(value??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])),
  toast:()=>{},stats:items=>'<div>'+items.map(item=>item.join(':')).join('|')+'</div>',
  elarabyReportTemplate:html=>html,
  console,Date,Map,Set,Array,Math,String,Number,Promise
 };
 const buildAnalytics=vm.runInNewContext('('+analyticsFunction+')',context,{timeout:5000});
 await buildAnalytics('bikeStatOverall');
 const rendered=fakeElement('#bikeStatOutput').innerHTML;
 if(!rendered.includes('<main')||!rendered.includes('المؤشرات الإحصائية التفصيلية')) throw new Error('Detailed bike report did not recover from local DB read failure.');
}
})().catch(error=>{console.error(error);process.exitCode=1});


/* ELARABY shared stationery must be applied to every report HTML entry point. */
const stationeryStart=app.indexOf('const elarabyReportTemplate=');
const stationeryEnd=app.indexOf('const fields=',stationeryStart);
const stationery=stationeryStart>=0&&stationeryEnd>stationeryStart?app.slice(stationeryStart,stationeryEnd):'';
for(const marker of ['elaraby-official-header','@page{size:A4 portrait!important;margin:0!important}','table thead{display:table-header-group!important}','border:0!important','break-inside:avoid!important']) if(!stationery.includes(marker)) throw new Error('Shared ELARABY A4 stationery is missing: '+marker);
if(!app.includes('اعتماد المسؤول')) throw new Error('Report templates must include the responsible-manager approval signature.');
if(!stationery.includes('replaceAll("DEEB","ELARABY")') || !app.includes('تم الانتهاء بالتقرير بواسطة DEEB')) throw new Error('Shared stationery must convert report footers and branding to ELARABY across all report types.');
if(!stationery.includes('(?:sheet|written-page|branch-sheet-section|bike-sheet-section|report-page)')) throw new Error('ELARABY masthead must be inserted inside each report page container, not detached before pagination.');

// One reports center: every report entry point lives in reportsGroup, not in operational menus.
{
 const source=require('fs').readFileSync('app.js','utf8');
 const center=source.match(/reportsGroup:\{title:"التقارير والإحصائيات",items:\[(.*?)\]\}/);
 if(!center)throw new Error('Reports center menu is missing.');
 for(const route of ['reportBranches','reportManagers','reportTasks','reportIncidents','writing','reportBikes','bikeMapReports','bikeAnalytics','bikeAnalyticsGroup','stats','reports'])
  if(!center[1].includes('["'+route+'",'))throw new Error('Reports center is missing '+route);
 const bikes=source.match(/bikesGroup:\{title:"الدراجات",items:\[(.*?)\]\}/)[1];
 if(bikes.includes('bikeAnalyticsGroup')||bikes.includes('bikeMapReports'))throw new Error('Bike reports must be issued from the reports center.');
}

// Daily roster import must never change an existing employee without per-row approval.
{
 const source=require('fs').readFileSync('app.js','utf8');
 if(!source.includes('if(employee&&r.update_employee!==employee.id){')||!source.includes('لا تغيّر بياناته'))throw new Error('Roster import must require approval before updating an employee.');
}

// No duplicate entry points: one archive entry, one analytics route, no report shortcuts inside bikes.
{
 const fs=require('fs'),source=fs.readFileSync('app.js','utf8'),html=fs.readFileSync('index.html','utf8'),dbSource=fs.readFileSync('db.js','utf8');
 if((html.match(/data-page="archive"/g)||[]).length!==1||source.includes('["archive","'))throw new Error('The archive must have exactly one entry: its main section.');
 if(!html.includes('<b>التقارير والإحصائيات</b>'))throw new Error('Home tile must use the official reports center name.');
 if(source.includes('bikeOpsStats')||source.includes('openBikeMapReports'))throw new Error('Duplicate bike report entry point returned.');
 const bikes=source.match(/bikesGroup:\{title:"الدراجات",items:\[(.*?)\]\}/)[1];
 if(bikes.includes('reportsGroup')||bikes.includes('bikeAnalytics'))throw new Error('The bikes section must not duplicate the reports center.');
 if(!source.includes('if(!form||form.dataset.saving)return;'))throw new Error('Record form must block repeated saves.');
 if(!dbSource.includes('pendingArchives'))throw new Error('Concurrent report archiving must be deduplicated.');
}
