import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";
pdfjsLib.GlobalWorkerOptions.workerSrc = "./pdf.worker.bundle.mjs";
window.pdfjsLib = pdfjsLib;
