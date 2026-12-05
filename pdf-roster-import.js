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
})();