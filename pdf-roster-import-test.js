"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs");
const vm=require("node:vm");
const context={console,window:{}};
vm.createContext(context);
vm.runInContext(fs.readFileSync("document-intelligence.js","utf8"),context);
const items=[
 {str:"الوردية الأولى",transform:[1,0,0,1,300,100]},
 {str:"أحمد محمد رقم ساب 12345 01012345678 العباسية",transform:[1,0,0,1,300,90]},
 {str:"مصر الجديدة",transform:[1,0,0,1,300,80]},
 {str:"منى إبراهيم رقم ساب 67890 01123456789 مصر الجديدة",transform:[1,0,0,1,300,70]},
 {str:"الوردية الثالثة",transform:[1,0,0,1,300,60]},
 {str:"محمود علي رقم ساب 54321 01234567890 العباسية",transform:[1,0,0,1,300,50]}
];
context.window.pdfjsLib={getDocument:()=>({promise:Promise.resolve({numPages:1,getPage:async()=>({getTextContent:async()=>({items})})})})};
vm.runInContext(fs.readFileSync("pdf-roster-import.js","utf8"),context);
(async()=>{
 const result=await context.window.DEEBPDFRoster.read({arrayBuffer:async()=>new ArrayBuffer(0)},{branches:["العباسية","مصر الجديدة"],defaultShift:"الوردية الثانية"});
 assert.equal(result.pages,1);
 assert.equal(result.rows.length,3);
 assert.deepEqual(Array.from(result.rows,r=>r.name),["احمد محمد","مني ابراهيم","محمود علي"]);
 assert.deepEqual(Array.from(result.rows,r=>r.shift),["الوردية الأولى","الوردية الأولى","الوردية الثالثة"]);
 assert.deepEqual(Array.from(result.rows,r=>r.branch),["العباسية","مصر الجديدة","العباسية"]);
 assert.equal(result.rows[0].sap_no,"12345");
 assert.equal(result.rows[0].phone,"01012345678");
 console.log("PDF roster import tests passed.");
})().catch(e=>{console.error(e);process.exitCode=1;});


(async()=>{
 const emptyPage={getTextContent:async()=>({items:[]}),getViewport:()=>({width:20,height:20}),render:()=>({promise:Promise.resolve()})};
 context.document={createElement:()=>({width:0,height:0,getContext:()=>({})})};
 context.window.pdfjsLib={getDocument:()=>({promise:Promise.resolve({numPages:1,getPage:async()=>emptyPage})})};
 let terminated=false;
 context.window.DEEBArabicOCR={createWorker:async()=>({recognize:async()=> "الوردية الثانية\nسارة محمود رقم ساب 99887 01098765432 أكتوبر",terminate:async()=>{terminated=true;}})};
 const scanned=await context.window.DEEBPDFRoster.read({arrayBuffer:async()=>new ArrayBuffer(0)},{branches:["أكتوبر"],defaultShift:"الوردية الأولى"});
 assert.equal(scanned.ocrPages,1);
 assert.equal(scanned.rows.length,1);
 assert.equal(scanned.rows[0].name,"سارة محمود");
 assert.equal(scanned.rows[0].shift,"الوردية الثانية");
 assert.equal(scanned.rows[0].branch,"أكتوبر");
 assert.equal(terminated,true);
 console.log("Scanned Arabic PDF OCR fallback test passed.");
})().catch(e=>{console.error(e);process.exitCode=1;});


(async()=>{
 const items=[{str:"يوسف حسن رقم ساب 76543 01011112222",transform:[1,0,0,1,300,90]}];
 context.window.pdfjsLib={getDocument:()=>({promise:Promise.resolve({numPages:1,getPage:async()=>({getTextContent:async()=>({items})})})})};
 const unassigned=await context.window.DEEBPDFRoster.read({arrayBuffer:async()=>new ArrayBuffer(0)},{branches:[]});
 assert.equal(unassigned.rows.length,1);
 assert.equal(unassigned.rows[0].shift,"غير محددة");
 console.log("Unassigned shift review test passed.");
})().catch(e=>{console.error(e);process.exitCode=1;});
