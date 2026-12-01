(() => {
"use strict";
const digits=v=>String(v??"").replace(/[٠-٩]/g,d=>String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g,d=>String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
function shiftOf(s,current){if(/الوردية\s*(?:الأولى|الاولى|1|١)/.test(s))return "الوردية الأولى";if(/الوردية\s*(?:الثانية|2|٢)/.test(s))return "الوردية الثانية";if(/الوردية\s*(?:الثالثة|3|٣)/.test(s))return "الوردية الثالثة";return current;}
function linesOf(items){const rows=[];for(const it of items||[]){const str=String(it.str||"").trim();if(!str)continue;const t=it.transform||[],x=+t[4]||0,y=+t[5]||0;let row=rows.find(r=>Math.abs(r.y-y)<2.5);if(!row){row={y,parts:[]};rows.push(row);}row.parts.push({x,str});}return rows.sort((a,b)=>b.y-a.y).map(r=>r.parts.sort((a,b)=>b.x-a.x).map(p=>p.str).join(" ").replace(/\s+/g," ").trim()).filter(Boolean);}
async function read(file,{branches=[],defaultShift="الوردية الأولى"}={}){
 if(!window.pdfjsLib)throw Error("مكتبة PDF غير محملة.");
 const doc=await window.pdfjsLib.getDocument({data:await file.arrayBuffer()}).promise,rows=[];
 let active=defaultShift,activeBranch="";
 for(let n=1;n<=doc.numPages;n++){
  const page=await doc.getPage(n),content=await page.getTextContent();
  for(const line of linesOf(content.items)){
   active=shiftOf(line,active);
   const branchHit=branches.find(b=>line===b||line.includes(b));
   if(branchHit){activeBranch=branchHit;if(line===branchHit)continue;}
   const normalized=line.replace(/[أإآ]/g,"ا").replace(/\s+/g," ").trim();
   if(/^(?:الاسم|اسم الموظف|رقم ساب|رقم الهاتف|الهاتف|مسلسل|كشف اليومية|التوقيع|ملاحظات|الفرع|الموقع|الوردية(?: الاولى| الثانية| الثالثة)?)$/i.test(normalized))continue;
   if(/^(?:الوردية|وردية)\s*(?:الاولى|الثانية|الثالثة|[123١٢٣])$/i.test(normalized))continue;
   let employeeText=line;for(const branch of branches)employeeText=employeeText.replace(branch," ");
   const parsed=window.DEEBDocumentIntelligence?.parseEmployeeRows(employeeText)||[];
   for(const p of parsed){
    const name=String(p.name||"").trim();
    if(name.length<4||!/[ء-ي]/.test(name)||/^(?:الوردية|وردية|كشف اليومية|اسم الموظف|الاسم)$/i.test(name))continue;
    const ns=digits(line).match(/\b\d{4,12}\b/g)||[],phone=p.phone||"",sap=p.sap_no||(ns.find(v=>v!==phone.replace(/\D/g,"")&&v.length>=5)||"");
    rows.push({name,sap_no:sap,phone,shift:active,branch:branchHit||activeBranch,source_line:line,page:n});
   }
  }
 }
 const seen=new Set(),unique=rows.filter(r=>{const k=[r.name.replace(/\s+/g," ").trim(),r.shift].join("|").toLocaleLowerCase();if(seen.has(k))return false;seen.add(k);return true;});
 return {pages:doc.numPages,rows:unique};
}
window.DEEBPDFRoster={read};
})();