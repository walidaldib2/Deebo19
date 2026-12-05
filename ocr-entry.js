import { createWorker } from "tesseract.js";
window.DEEBArabicOCR = {
 async createWorker(logger) {
  const worker = await createWorker("ara", 1, {
   workerPath: "./ocr/worker.min.js",
   langPath: "./ocr/lang",
   corePath: "./ocr/core",
   workerBlobURL: false,
   cacheMethod: "write",
   gzip: false,
   logger: message => { if (logger) logger(message); }
  });
  return {
   async recognize(canvas) { const result = await worker.recognize(canvas); return result.data?.text || ""; },
   async terminate() { await worker.terminate(); }
  };
 }
};
