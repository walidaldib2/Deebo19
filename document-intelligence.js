(() => {
"use strict";
const normalizeDigits = value => String(value ?? "").replace(/[٠-٩]/g, d => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[۰-۹]/g, d => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));
const normalizeArabic = value => String(value ?? "").normalize("NFKC").replace(/[أإآ]/g,"ا").replace(/ى/g,"ي").replace(/[\u064B-\u065F\u0670]/g,"").replace(/\s+/g," ").trim();
function extractPhones(text) {
  const source=normalizeDigits(text), matches=source.match(/(?:\+?20[\s-]?)?0?1[0125][\s-]?\d{3}[\s-]?\d{4}/g)||[];
  return [...new Set(matches.map(v=>v.replace(/[\s-]/g,"").replace(/^\+?20/,"0")).filter(v=>/^01[0125]\d{8}$/.test(v)))];
}
function extractSap(text) {
  const source=normalizeDigits(text), out=[];
  const re=/(?:رقم\s*ساب|ساب\s*رقم|sap\s*(?:no|number|#)?|employee\s*id)\s*[:：#-]?\s*([A-Za-z0-9-]{3,20})/giu;
  let match;while((match=re.exec(source)))out.push(match[1].trim());
  return [...new Set(out)];
}
function cleanName(value) {
  return normalizeArabic(value).replace(/^[\d\s.،,:;|/_-]+/,"").replace(/[\d٠-٩۰-۹]+/g,"").replace(/[|،,:;]+$/,"").trim();
}
function parseEmployeeRows(text) {
  const lines=String(text??"").replace(/\r/g,"\n").split(/\n+/).map(v=>v.trim()).filter(Boolean);
  const rows=[];
  for(const line of lines){
    const sap=extractSap(line), phones=extractPhones(line);
    let name=line.replace(/(?:رقم\s*ساب|ساب\s*رقم|sap\s*(?:no|number|#)?|employee\s*id)\s*[:：#-]?\s*[A-Za-z0-9-]{3,20}/giu," ");
    for(const phone of phones)name=name.replace(new RegExp(phone.replace(/[.*+?^${}()|[\]\\]/g,"\\$&"),"g")," ");
    name=name.replace(/\b(?:01[0125]\d{8})\b/g," ");
    const candidate=cleanName(name);
    if(candidate.length<4 || /^(الاسم|اسم الموظف|name|employee|رقم|الهاتف|التليفون|phone|sap)$/i.test(candidate))continue;
    rows.push({name:candidate,sap_no:sap.length===1?sap[0]:"",phone:phones.length===1?phones[0]:"",needs_review:sap.length>1||phones.length>1,source_line:line});
  }
  const seen=new Set();
  return rows.filter(row=>{const key=normalizeArabic(row.name)+"|"+row.sap_no+"|"+row.phone;if(seen.has(key))return false;seen.add(key);return true;});
}
function findEmployeeDuplicate(candidate, employees) {
  const sap=String(candidate.sap_no||"").trim(),phone=String(candidate.phone||"").replace(/\D/g,""),name=normalizeArabic(candidate.name);
  if(sap){const hit=employees.find(r=>String(r.payload?.sap_no||"").trim()===sap);if(hit)return {kind:"sap",record:hit};}
  if(phone){const hit=employees.find(r=>String(r.payload?.phone||"").replace(/\D/g,"")===phone);if(hit)return {kind:"phone",record:hit};}
  if(name){const hit=employees.find(r=>normalizeArabic(r.payload?.name)===name);if(hit)return {kind:"name-review",record:hit};}
  return null;
}
window.DEEBDocumentIntelligence={normalizeArabic,normalizeDigits,extractPhones,extractSap,parseEmployeeRows,findEmployeeDuplicate};
})();