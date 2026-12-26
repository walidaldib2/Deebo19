(() => {
"use strict";
const digits=v=>String(v??"").replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g,d=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
function shiftOf(s,current){if(/الوردية\s*(?:الأولى|الاولى|1|١)/.test(s))return "الوردية الأولى";if(/الوردية\s*(?:الثانية|2|٢)/.test(s))return "الوردية الثانية";if(/الوردية\s*(?:الثالثة|3|٣)/.test(s))return "الوردية الثالثة";return current;}
function linesOf(items){const rows=[];for(const it of items||[]){const str=String(it.str||"").trim();if(!str)continue;const t=it.transform||[],x=+t[4]||0,y=+t[5]||0;let row=rows.find(r=>Math.abs(r.y-y)<2.5);if(!row){row={y,parts:[]};rows.push(row);}row.parts.push({x,str});}return rows.sort((a,b)=>b.y-a.y).map(r=>r.parts.sort((a,b)=>b.x-a.x).map(p=>p.str).join(" ").replace(/\s+/g," ").trim()).filter(Boolean);}
async function read(file,{branches=[],defaultShift=null,onProgress=()=>{}}={}){
 if(!window.pdfjsLib)throw Error("مكتبة PDF غير محملة.");
 const doc=await window.pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise,rows=[];
 let active=defaultShift,activeBranch="",ocrWorker=null,ocrPages=0;
 const acceptLine=(line,pageNo)=>{
  active=shiftOf(line,active);
  const branchHit=branches.find(b=>line===b||line.includes(b));
  if(branchHit){activeBranch=branchHit;if(line===branchHit)return;}
  const normalized=line.replace(/[أإآ]/g,"ا").replace(/\s+/g," ").trim();
  if(/^(?:الاسم|اسم الموظف|رقم ساب|رقم الهاتف|الهاتف|مسلسل|كشف اليومية|التوقيع|ملاحظات|الفرع|الموقع|الوردية(?: الاولى| الثانية| الثالثة)?)$/i.test(normalized))return;
  if(/^(?:الوردية|وردية)\s*(?:الاولى|الثانية|الثالثة|[123١٢٣])$/i.test(normalized))return;
  let employeeText=line;for(const branch of branches)employeeText=employeeText.replace(branch," ");
  const parsed=window.DEEBDocumentIntelligence?.parseEmployeeRows(employeeText)||[];
  for(const p of parsed){
   const name=String(p.name||"").trim();
   if(name.length<4||!/[ء-ي]/.test(name)||/^(?:الوردية|وردية|كشف اليومية|اسم الموظف|الاسم)$/i.test(name))continue;
   const ns=digits(line).match(/\b\d{4,12}\b/g)||[],phone=p.phone||"",sap=p.sap_no||(ns.find(v=>v!==phone.replace(/\D/g,"")&&v.length>=5)||"");
   rows.push({name,sap_no:sap,phone,shift:active||"غير محددة",branch:branchHit||activeBranch,source_line:line,page:pageNo,source:ocrPages?"ocr":"pdf-text"});
  }
 };
 try{
  for(let n=1;n<=doc.numPages;n++){
   onProgress({stage:"text",page:n,total:doc.numPages});
   const page=await doc.getPage(n),content=await page.getTextContent(),lines=linesOf(content.items);
   const before=rows.length;for(const line of lines)acceptLine(line,n);
   if(rows.length===before){
    if(!window.DEEBArabicOCR)continue;
    if(!ocrWorker)ocrWorker=await window.DEEBArabicOCR.createWorker(m=>onProgress({stage:"ocr",page:n,total:doc.numPages,progress:m.progress||0}));
    const viewport=page.getViewport({scale:2}),canvas=document.createElement("canvas"),ctx=canvas.getContext("2d",{willReadFrequently:true});
    canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height);
    await page.render({canvasContext:ctx,viewport}).promise;
    const text=await ocrWorker.recognize(canvas);ocrPages++;
    for(const line of String(text||"").split(/\r?\n/).map(v=>v.trim()).filter(Boolean))acceptLine(line,n);
    canvas.width=0;canvas.height=0;
   }
  }
 } finally {if(ocrWorker)await ocrWorker.terminate();}
 const seen=new Set(),unique=rows.filter(r=>{const k=[r.name.replace(/\s+/g," ").trim(),r.shift].join("|").toLocaleLowerCase();if(seen.has(k))return false;seen.add(k);return true;});
 return {pages:doc.numPages,rows:unique,ocrPages};
}
window.DEEBPDFRoster={read};

// Excel (.xlsx) and photo import for the employee register. Everything stays on the device.
async function unzip(buffer){
 const view=new DataView(buffer),bytes=new Uint8Array(buffer),text=new TextDecoder();
 let end=bytes.length-22;while(end>=0&&view.getUint32(end,true)!==0x06054b50)end--;
 if(end<0)throw Error("الملف ليس ملف Excel بصيغة XLSX.");
 const files=new Map();let p=view.getUint32(end+16,true);
 for(let i=0,n=view.getUint16(end+10,true);i<n;i++){
  const method=view.getUint16(p+10,true),size=view.getUint32(p+20,true),nameLength=view.getUint16(p+28,true),local=view.getUint32(p+42,true);
  const name=text.decode(bytes.subarray(p+46,p+46+nameLength));
  const start=local+30+view.getUint16(local+26,true)+view.getUint16(local+28,true);
  files.set(name,{method,data:bytes.subarray(start,start+size)});
  p+=46+nameLength+view.getUint16(p+30,true)+view.getUint16(p+32,true);
 }
 return async name=>{
  const f=files.get(name);if(!f)return null;
  if(f.method===0)return text.decode(f.data);
  if(typeof DecompressionStream!=="function")throw Error("حدّث Android System WebView لقراءة ملفات Excel.");
  return new Response(new Blob([f.data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
 };
}
const columns={name:/^(اسم|الاسم|name|employee)/i,sap_no:/(ساب|sap)/i,employee_no:/(وظيفي|كود|employee ?(no|id|number))/i,phone:/(هاتف|تليفون|موبايل|محمول|phone|mobile)/i,branch:/(فرع|مكان|موقع|branch|site)/i,job:/(^الوظيف[ةه]$|المسمى|job|title)/i,shift:/(ورد?ية|شفت|shift)/i};
function rowsFromTable(table){
 let map=null;const rows=[];
 for(const cells of table){
  const values=cells.map(v=>String(v??"").trim());
  // A header row names the name column; it may sit below a title and repeat per sheet.
  const found={};
  values.forEach((v,i)=>{const h=v.replace(/[أإآ]/g,"ا");const key=["employee_no","sap_no","phone","branch","shift","job","name"].find(k=>!(k in found)&&h.length<30&&columns[k].test(h));if(key)found[key]=i;});
  if("name" in found&&Object.keys(found).length>1||values.filter(Boolean).length===1&&"name" in found){map=found;continue;}
  if(!map)continue;
  const row={};for(const [key,i] of Object.entries(map))row[key]=digits(values[i]||"");
  row.name=values[map.name]||"";
  if(row.phone&&/^1\d{9}$/.test(row.phone))row.phone="0"+row.phone; // Excel drops the leading zero of numeric phones
  if(row.name.length>=3)rows.push(row);
 }
 return rows;
}
async function readSheet(file){
 const entry=await unzip(await file.arrayBuffer()),xml=s=>new DOMParser().parseFromString(s,"application/xml");
 const all=(node,tag)=>[...node.getElementsByTagName(tag)];
 const sharedXml=await entry("xl/sharedStrings.xml");
 const shared=sharedXml?all(xml(sharedXml),"si").map(si=>all(si,"t").filter(t=>t.parentNode.localName!=="rPh").map(t=>t.textContent).join("")):[];
 const rows=[];
 for(let n=1;;n++){
  const sheet=await entry("xl/worksheets/sheet"+n+".xml");if(!sheet)break;
  const table=all(xml(sheet),"row").map(row=>{
   const cells=[];
   all(row,"c").forEach((c,i)=>{
    const letters=(c.getAttribute("r")||"").replace(/\d+/g,"");
    const column=letters?[...letters].reduce((v,l)=>v*26+l.charCodeAt(0)-64,0)-1:i;
    const type=c.getAttribute("t"),v=c.getElementsByTagName("v")[0]?.textContent??"";
    cells[column]=type==="s"?shared[Number(v)]:type==="inlineStr"?all(c,"t").map(t=>t.textContent).join(""):v;
   });
   return Array.from(cells,v=>v??"");
  });
  rows.push(...rowsFromTable(table));
 }
 return rows;
}
async function readImage(file,{onProgress=()=>{}}={}){
 if(!window.DEEBArabicOCR)throw Error("محرك قراءة الصور غير جاهز.");
 const image=await createImageBitmap(file),scale=Math.min(1,2600/Math.max(image.width,image.height));
 const canvas=document.createElement("canvas");canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);
 canvas.getContext("2d").drawImage(image,0,0,canvas.width,canvas.height);
 const worker=await window.DEEBArabicOCR.createWorker(m=>onProgress(m.progress||0));
 try{return window.DEEBDocumentIntelligence.parseEmployeeRows(digits(await worker.recognize(canvas)));}
 finally{await worker.terminate();canvas.width=0;canvas.height=0;}
}
window.DEEBEmployeeFile={readSheet,readImage,rowsFromTable};
})();