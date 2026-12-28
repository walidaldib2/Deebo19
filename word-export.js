/* "Save as Word": builds a real .docx from the same HTML the PDF button exports. Additive only. */
(function () {
  "use strict";
  const PDF_BUTTONS = "#pdfReport,#saveBikeMapReportPdf,#archiveViewerPdf,[data-pdf-report-archive],[data-pdf-approved],#pdfArchivedDateReport,#saveBikeHeatMapPdf,#bikeStatPdf,#erPdf,#pdfBikeCustomReport";
  const MIME = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  const xml = value => String(value).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  function zip(files) {
    const encoder = new TextEncoder(), parts = [], central = [];
    let offset = 0;
    const record = fields => { const out = []; for (const [value, size] of fields) for (let i = 0; i < size; i++) out.push((value >>> (8 * i)) & 255); return new Uint8Array(out); };
    for (const [name, content] of files) {
      const data = typeof content === "string" ? encoder.encode(content) : content, label = encoder.encode(name);
      let crc = 0xffffffff; for (const byte of data) crc = CRC[(crc ^ byte) & 255] ^ (crc >>> 8); crc = (crc ^ 0xffffffff) >>> 0;
      const common = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x21, 2], [crc, 4], [data.length, 4], [data.length, 4], [label.length, 2], [0, 2]];
      const local = record([[0x04034b50, 4], ...common]);
      central.push(record([[0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]]), label);
      parts.push(local, label, data); offset += local.length + label.length + data.length;
    }
    const size = central.reduce((n, a) => n + a.length, 0);
    const all = [...parts, ...central, record([[0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [size, 4], [offset, 4], [0, 2]])];
    const result = new Uint8Array(all.reduce((n, a) => n + a.length, 0));
    all.reduce((at, a) => { result.set(a, at); return at + a.length; }, 0);
    return result;
  }

  const rgb = css => { const m = String(css).match(/[\d.]+/g); if (!m || (m.length > 3 && Number(m[3]) === 0)) return ""; return m.slice(0, 3).map(n => Math.round(n).toString(16).padStart(2, "0")).join("").toUpperCase(); };

  async function convert(html) {
    const landscape = html.includes('data-print-orientation="landscape"') || html.includes('class="landscape-print"');
    const pageWidth = landscape ? 1123 : 794, textTwips = (landscape ? 16838 : 11906) - 1134 * 2;
    const frame = document.createElement("iframe");
    frame.setAttribute("sandbox", "allow-same-origin");
    frame.style.cssText = "position:fixed;left:-20000px;top:0;border:0;visibility:hidden;width:" + pageWidth + "px;height:1123px";
    const loaded = new Promise(resolve => { frame.onload = resolve; setTimeout(resolve, 20000); });
    frame.srcdoc = html;
    document.body.appendChild(frame);
    try {
      await loaded;
      const doc = frame.contentDocument, win = frame.contentWindow;
      await Promise.all([...doc.images].map(image => image.decode().catch(() => {})));
      const media = [];
      let cellDepth = 0; // inside a table: single spacing and at most 11pt, so a row stays one line
      const spacer = '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="160" w:lineRule="exact"/></w:pPr></w:p>';
      const style = el => win.getComputedStyle(el);
      const hidden = el => { const s = style(el); return s.display === "none" || s.visibility === "hidden" || /^(SCRIPT|STYLE|NOSCRIPT|BUTTON)$/.test(el.tagName); };

      function picture(source, width, height, limit = textTwips / 15) {
        if (!width || !height) return "";
        let data;
        try {
          const canvas = document.createElement("canvas"), natural = source.naturalWidth || source.width || width;
          const ratio = Math.min(2400, Math.max(natural, width * 2)) / width;
          canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio);
          const context = canvas.getContext("2d"); context.fillStyle = "#fff"; context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(source, 0, 0, canvas.width, canvas.height);
          data = canvas.toDataURL("image/jpeg", 0.92);
        } catch (_) { throw new Error("تعذر وضع إحدى الصور في ملف Word."); }
        const binary = atob(data.split(",")[1]), bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        media.push(bytes);
        const id = media.length, fit = Math.min(1, limit / width, 900 / height);
        const cx = Math.round(width * fit * 9525), cy = Math.round(height * fit * 9525);
        return '<w:r><w:drawing><wp:inline><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + id + '" name="p' + id + '"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="' + id + '" name="p' + id + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="img' + id + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
      }

      function run(text, el) {
        const s = style(el), bold = Number(s.fontWeight) >= 600, color = rgb(s.color), size = Math.min(cellDepth ? 22 : 40, Math.max(20, Math.round(parseFloat(s.fontSize) * 1.65)));
        const arabic = /[\u0590-\u08ff]/.test(text);
        return '<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Simplified Arabic"/>' + (bold ? "<w:b/><w:bCs/>" : "") + (color ? '<w:color w:val="' + color + '"/>' : "") + '<w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/>' + (arabic || s.direction === "rtl" ? "<w:rtl/>" : "") + '</w:rPr><w:t xml:space="preserve">' + xml(text) + "</w:t></w:r>";
      }

      function paragraph(el, runs, extra = "") {
        const s = style(el), rtl = s.direction === "rtl";
        let align = s.textAlign;
        // In a right-to-left paragraph Word reads "left" as the reading start, i.e. the right edge.
        align = align === "center" ? "center" : align === "justify" ? "both" : (align === "end" || align === (rtl ? "left" : "right")) ? "right" : "left";
        return "<w:p><w:pPr>" + (rtl ? "<w:bidi/>" : "") + '<w:spacing w:before="0" w:after="' + (cellDepth ? 0 : 60) + '" w:line="240" w:lineRule="auto"/>' + extra + '<w:jc w:val="' + align + '"/></w:pPr>' + runs + "</w:p>";
      }

      const isInline = node => node.nodeType === 3 || (node.nodeType === 1 && (node.tagName === "BR" || /^inline/.test(style(node).display) && !/^(IMG|CANVAS|TABLE|SVG)$/i.test(node.tagName) && !node.querySelector("img,canvas,table,svg,div,p")));

      function inlineRuns(nodes, owner) {
        let out = "";
        for (const node of nodes) {
          if (node.nodeType === 3) {
            const keep = /pre/.test(style(owner).whiteSpace), lines = keep ? node.data.split("\n") : [node.data.replace(/\s+/g, " ")];
            lines.forEach((line, i) => { if (i) out += "<w:r><w:br/></w:r>"; if (line) out += run(line, owner); });
          } else if (node.nodeType === 1) {
            if (node.tagName === "BR") out += "<w:r><w:br/></w:r>";
            else if (!hidden(node)) out += inlineRuns(node.childNodes, node);
          }
        }
        return out;
      }

      const borders = on => ["top", "left", "bottom", "right", "insideH", "insideV"].map(side => "<w:" + side + (on ? ' w:val="single" w:sz="6" w:color="000000"/>' : ' w:val="nil"/>')).join("");
      function makeTable(widths, rows, bordered, rtl, extra = "") {
        return "<w:tbl><w:tblPr>" + extra + (rtl ? "<w:bidiVisual/>" : "") + '<w:tblW w:w="' + widths.reduce((a, b) => a + b, 0) + '" w:type="dxa"/><w:tblBorders>' + borders(bordered) + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + widths.map(w => '<w:gridCol w:w="' + w + '"/>').join("") + "</w:tblGrid>" + rows.join("") + "</w:tbl>";
      }
      const cell = (width, content, props = "") => '<w:tc><w:tcPr><w:tcW w:w="' + width + '" w:type="dxa"/>' + props + "</w:tcPr>" + (content && content.endsWith("</w:p>") ? content : content + "<w:p/>") + "</w:tc>";
      const share = (sizes, total) => { const sum = sizes.reduce((a, b) => a + b, 0) || 1; return sizes.map(n => Math.max(200, Math.round(total * n / sum))); };

      async function table(el, total) {
        const rows = [...el.rows].filter(row => !hidden(row)), grid = [];
        rows.forEach((row, r) => {
          grid[r] = grid[r] || [];
          let column = 0;
          for (const td of row.cells) {
            if (hidden(td)) continue;
            while (grid[r][column]) column++;
            for (let y = 0; y < td.rowSpan && r + y < rows.length; y++) { grid[r + y] = grid[r + y] || []; for (let x = 0; x < td.colSpan; x++) grid[r + y][column + x] = { td, first: y === 0, left: x === 0 }; }
            column += td.colSpan;
          }
        });
        const columns = Math.max(0, ...grid.map(row => row.length));
        if (!columns) return "";
        const measured = Array(columns).fill(0);
        grid.forEach(row => row.forEach((slot, c) => { if (slot && slot.td.colSpan === 1) measured[c] = Math.max(measured[c], slot.td.getBoundingClientRect().width); }));
        // Columns follow their longest text more than their on-screen width, so long values stay on one line.
        const longest = Array(columns).fill(4);
        grid.forEach(row => row.forEach((slot, c) => { if (slot && slot.td.colSpan === 1) longest[c] = Math.max(longest[c], Math.min(60, slot.td.textContent.trim().length)); }));
        const onScreen = share(measured.map(n => n || el.getBoundingClientRect().width / columns), total), byText = share(longest, total);
        const widths = share(onScreen.map((n, i) => n * 0.3 + byText[i] * 0.7), total), out = [];
        for (let r = 0; r < rows.length; r++) {
          let cells = "";
          for (let c = 0; c < columns; c++) {
            const slot = grid[r][c];
            if (!slot) { cells += cell(widths[c], ""); continue; }
            if (!slot.left) continue;
            const span = slot.td.colSpan, width = widths.slice(c, c + span).reduce((a, b) => a + b, 0);
            const fill = rgb(style(slot.td).backgroundColor) || rgb(style(rows[r]).backgroundColor);
            const props = (span > 1 ? '<w:gridSpan w:val="' + span + '"/>' : "") + (slot.td.rowSpan > 1 ? (slot.first ? '<w:vMerge w:val="restart"/>' : "<w:vMerge/>") : "") + (fill && fill !== "FFFFFF" ? '<w:shd w:val="clear" w:fill="' + fill + '"/>' : "") + '<w:vAlign w:val="center"/>';
            cellDepth++;
            cells += cell(width, slot.first ? await children(slot.td, width - 216) : "", props);
            cellDepth--;
          }
          out.push("<w:tr>" + (rows[r].parentNode.tagName === "THEAD" ? "<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>" : "") + cells + "</w:tr>");
        }
        return makeTable(widths, out, true, style(el).direction === "rtl") + spacer;
      }

      async function masthead(el, total, logoWidth = 190) {
        const company = el.querySelector(".elaraby-company"), logo = el.querySelector(".elaraby-wordmark img");
        const half = Math.round(total * 0.62), image = logo ? picture(logo, logoWidth, Math.round(logoWidth * logo.naturalHeight / logo.naturalWidth), total / 15) : "";
        // Right-to-left table: company block on the right, wordmark on the left.
        return makeTable([half, total - half], ["<w:tr>" + cell(half, company ? await children(company, half - 216) : "") + cell(total - half, '<w:p><w:pPr><w:jc w:val="left"/></w:pPr>' + image + "</w:p>") + "</w:tr>"], false, true);
      }

      async function block(el, total) {
        if (hidden(el)) return "";
        const tag = el.tagName.toUpperCase(), box = el.getBoundingClientRect();
        if (el.classList.contains("elaraby-official-header")) return masthead(el, total);
        if (tag === "TABLE") return table(el, total);
        if (tag === "IMG" || tag === "CANVAS") return paragraph(el.parentElement, picture(el, box.width, box.height));
        if (tag === "SVG") {
          const copy = el.cloneNode(true); copy.setAttribute("xmlns", "http://www.w3.org/2000/svg"); copy.setAttribute("width", box.width); copy.setAttribute("height", box.height);
          const image = new Image(); image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(copy));
          try { await image.decode(); } catch (_) { return ""; }
          return paragraph(el.parentElement, picture(image, box.width, box.height));
        }
        return children(el, total);
      }

      // Blocks that sit side by side on screen (header grids, signature columns) stay side by side.
      function visualRows(elements) {
        const rows = [];
        for (const el of elements) {
          const box = el.getBoundingClientRect(), last = rows[rows.length - 1];
          const beside = last && box.width && box.top < last.bottom - 2 && last.items.every(o => { const b = o.getBoundingClientRect(); return box.left >= b.right - 2 || box.right <= b.left + 2; });
          if (beside) { last.items.push(el); last.bottom = Math.max(last.bottom, box.bottom); } else rows.push({ items: [el], bottom: box.bottom });
        }
        return rows;
      }

      async function children(el, total) {
        let out = "", inline = [];
        const flush = () => { const runs = inlineRuns(inline, el); if (inline.some(n => (n.textContent || "").trim())) out += paragraph(el, runs); inline = []; };
        const nodes = [...el.childNodes].filter(n => n.nodeType === 3 || (n.nodeType === 1 && !hidden(n)));
        const boxed = /flex|grid/.test(style(el).display);
        if (!boxed && nodes.every(isInline)) { inline = nodes; flush(); return out; }
        let group = [];
        const flushGroup = async () => {
          for (const row of visualRows(group)) {
            if (row.items.length === 1) { out += await block(row.items[0], total); continue; }
            const items = row.items.slice().sort((a, b) => b.getBoundingClientRect().left - a.getBoundingClientRect().left);
            // A label and its value that share a box become one line, not a table inside a table.
            if (items.every(n => !n.querySelector("img,table,canvas,svg,div,p") && !/^(IMG|TABLE|CANVAS|SVG|DIV|P)$/i.test(n.tagName) || n.textContent.trim().length < 40 && !n.querySelector("img,table,canvas,svg") && !(parseFloat(style(n).borderTopWidth) > 0))) {
              out += paragraph(items[0], items.map(n => inlineRuns(n.childNodes, n)).join(run("   ", items[0])));
              continue;
            }
            const widths = share(items.map(n => n.getBoundingClientRect().width), total);
            const cells = [];
            cellDepth++;
            for (let i = 0; i < items.length; i++) cells.push(cell(widths[i], await block(items[i], widths[i] - 216)));
            cellDepth--;
            out += makeTable(widths, ["<w:tr>" + cells.join("") + "</w:tr>"], items.every(n => parseFloat(style(n).borderTopWidth) > 0), true) + spacer;
          }
          group = [];
        };
        for (const node of nodes) {
          if (!boxed && isInline(node)) { if (node.nodeType === 3 && !node.data.trim() && !inline.length) continue; await flushGroup(); inline.push(node); }
          else if (node.nodeType === 1) { flush(); group.push(node); }
          else if (node.data.trim()) { await flushGroup(); inline.push(node); }
        }
        flush(); await flushGroup();
        return out;
      }

      // Memo / daily report / report: written from their own parts so Word flows the text itself.
      async function officialBody() {
        let out = "", text = [], foot = null, records = 0;
        const finish = async () => {
          let carry = "";
          for (const p of text) {
            if (p.classList.contains("doc-gap")) continue; // every paragraph already gets the same spacing
            if (p.dataset.split) { carry += p.textContent + " "; continue; }
            out += "<w:p><w:pPr><w:bidi/><w:spacing w:before=\"0\" w:after=\"200\" w:line=\"336\" w:lineRule=\"auto\"/><w:ind w:firstLine=\"567\"/><w:jc w:val=\"both\"/></w:pPr>" + run(carry + p.textContent, p) + "</w:p>";
            carry = "";
          }
          text = [];
          if (!foot) return;
          const parts = [...foot.children], half = Math.floor(textTwips / 2);
          const staff = parts.find(n => n.classList.contains("doc-staff")), approve = parts.find(n => n.classList.contains("doc-approve"));
          const cells = cell(half, staff ? await children(staff, half - 216) : "") + cell(textTwips - half, await children(approve, textTwips - half - 216));
          // Pinned to the bottom of the page, like the printed sheet.
          out += makeTable([half, textTwips - half], ["<w:tr><w:trPr><w:cantSplit/></w:trPr>" + cells + "</w:tr>"], false, true, '<w:tblpPr w:vertAnchor="margin" w:horzAnchor="margin" w:tblpYSpec="bottom"/>') + "<w:p/>";
          foot = null;
        };
        for (const page of doc.querySelectorAll(".doc-page")) {
          const header = page.querySelector(".elaraby-official-header");
          if (header) {
            await finish();
            if (records++) out += '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
            const half = Math.floor(textTwips / 2);
            out += await masthead(header, textTwips);
            out += makeTable([textTwips - 2800, 2800], ["<w:tr>" + cell(textTwips - 2800, "") + cell(2800, await children(page.querySelector(".doc-when"), 2600)) + "</w:tr>"], false, true);
            const title = page.querySelector(".doc-title");
            out += paragraph(title, inlineRuns(title.childNodes, title)) + "<w:p/>";
          }
          text.push(...page.querySelectorAll(".doc-body p"));
          foot = page.querySelector(".doc-foot") || foot;
        }
        await finish();
        return out;
      }

      // The motorcycle report has its own Word layout, matching the printed sheet: title banner, data boxes, gold-ruled table.
      const BIKE = { navy: "05458F", gold: "A99A62", cream: "FAF0E1", stripe: "F5F0E6", width: 11106 };
      function banner(height, draw) {
        const canvas = document.createElement("canvas"); canvas.width = 1600; canvas.height = height;
        const g = canvas.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 1600, height); g.direction = "rtl"; g.textBaseline = "middle";
        draw(g);
        return '<w:p><w:pPr><w:spacing w:before="0" w:after="40" w:line="240" w:lineRule="auto"/><w:jc w:val="center"/></w:pPr>' + picture(canvas, 736, Math.round(736 * height / 1600), 740) + "</w:p>";
      }
      const pill = (g, x, y, w, h) => { const r = h / 2; g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.arc(x + w - r, y + r, r, -Math.PI / 2, Math.PI / 2); g.lineTo(x + r, y + h); g.arc(x + r, y + r, r, Math.PI / 2, -Math.PI / 2); g.fill(); };
      const titleBanner = text => banner(176, g => {
        for (const x of [0, 1548]) for (let y = 16, i = 0; i < 6; i++, y += 11) { g.fillStyle = i % 2 ? "#A99A62" : "#E9D69A"; g.fillRect(x, y, 52, 11); }
        g.fillStyle = "#C9AA55"; pill(g, 46, 0, 1508, 170); g.fillStyle = "#05458F"; pill(g, 52, 6, 1496, 154);
        g.fillStyle = "#fff"; g.textAlign = "center"; g.font = "bold 72px Arial, sans-serif"; g.fillText(text, 800, 86);
      });
      const sectionBar = text => banner(100, g => {
        g.fillStyle = "#A99A62"; g.fillRect(0, 0, 1600, 100); g.fillStyle = "#05458F"; g.fillRect(0, 0, 1590, 100);
        g.fillStyle = "#fff"; g.textAlign = "right"; g.font = "bold 42px Arial, sans-serif"; g.fillText(text, 1548, 54);
      });
      const word = (text, size, color) => '<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:b/><w:bCs/><w:color w:val="' + color + '"/><w:sz w:val="' + size + '"/><w:szCs w:val="' + size + '"/>' + (/[\u0590-\u08ff]/.test(text) ? "<w:rtl/>" : "") + '</w:rPr><w:t xml:space="preserve">' + xml(text) + "</w:t></w:r>";
      const line = (runs, jc = "center") => '<w:p><w:pPr><w:bidi/><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/><w:jc w:val="' + jc + '"/></w:pPr>' + runs + "</w:p>";
      const boxed = (width, content, fill) => '<w:tc><w:tcPr><w:tcW w:w="' + width + '" w:type="dxa"/><w:tcBorders>' + ["top", "left", "bottom", "right"].map(side => "<w:" + side + (fill ? ' w:val="single" w:sz="10" w:color="' + BIKE.gold + '"/>' : ' w:val="nil"/>')).join("") + "</w:tcBorders>" + (fill ? '<w:shd w:val="clear" w:fill="' + fill + '"/>' : "") + '<w:vAlign w:val="center"/></w:tcPr>' + content + "</w:tc>";
      const tall = (height, header) => '<w:trPr><w:cantSplit/><w:trHeight w:val="' + height + '" w:hRule="atLeast"/>' + (header ? "<w:tblHeader/>" : "") + "</w:trPr>";
      const clean = el => (el?.textContent || "").replace(/\s+/g, " ").trim();

      async function bikeSheet(sheet) {
        let out = "";
        const header = sheet.querySelector(".elaraby-official-header") || doc.querySelector(".elaraby-official-header");
        if (header) out += await masthead(header, BIKE.width, 270) + '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="300" w:lineRule="exact"/></w:pPr></w:p>';
        const title = sheet.querySelector(".bike-report-heading h1, h1");
        if (title) out += titleBanner(clean(title));
        const meta = sheet.querySelector(".bike-meta");
        if (meta) {
          const bar = sheet.querySelector(".bike-section-title");
          if (bar) out += sectionBar(clean(bar));
          const gap = 80, box = Math.floor((BIKE.width - gap * 2) / 3), widths = [box, gap, box, gap, BIKE.width - gap * 2 - box * 2];
          const items = [...meta.children], rows = [];
          for (let i = 0; i < items.length; i += 3) {
            const tallRow = i === 0;
            const cells = items.slice(i, i + 3).map((item, column) => {
              const label = clean(item.querySelector("span")), value = clean(item.querySelector("b"));
              const content = column === 1 && tallRow ? line(word(label, 26, "000000")) + line(word(value, 26, "000000")) : line(word(label + "  " + value, 26, "000000"));
              return boxed(widths[column * 2], content, BIKE.cream);
            });
            if (rows.length) rows.push("<w:tr>" + '<w:trPr><w:trHeight w:val="' + gap + '" w:hRule="exact"/></w:trPr>' + widths.map(w => boxed(w, spacer, "")).join("") + "</w:tr>");
            rows.push("<w:tr>" + tall(tallRow ? 900 : 560) + cells.map((c, column) => (column ? boxed(gap, line(""), "") : "") + c).join("") + "</w:tr>");
          }
          out += makeTable(widths, rows, false, true) + spacer;
        }
        const data = sheet.querySelector("table.bike-table, table");
        if (data) {
          const rows = [...data.rows].filter(row => !hidden(row)), columns = rows[0]?.cells.length || 0;
          const widths = share(columns === 3 ? [34, 18, 48] : Array(columns).fill(1), BIKE.width);
          out += makeTable(widths, rows.map((row, r) => {
            const head = r === 0;
            return "<w:tr>" + tall(head ? 540 : 445, head) + [...row.cells].map((td, c) => boxed(widths[c], line(word(clean(td), head ? 26 : 23, head ? "FFFFFF" : "000000")), head ? BIKE.navy : r % 2 ? "FFFFFF" : BIKE.stripe)).join("") + "</w:tr>";
          }), false, true) + spacer;
        }
        const foot = sheet.querySelector(".report-foot, .footer, .foot");
        if (foot) {
          const parts = [...foot.children].map(clean).filter(Boolean), half = Math.floor(BIKE.width / 2);
          if (parts.length === 2) out += makeTable([half, BIKE.width - half], ["<w:tr>" + boxed(half, line(word(parts[0], 24, "000000"), "left"), "") + boxed(BIKE.width - half, line(word(parts[1], 24, "000000"), "right"), "") + "</w:tr>"], false, true);
          else out += line(word(clean(foot), 24, "000000"));
        }
        return out;
      }

      let body = "", narrow = false;
      const bikeSheets = [...doc.querySelectorAll(".bike-sheet-section")].filter(el => el.querySelector(".bike-meta") && el.querySelector("table"));
      if (doc.documentElement.dataset.officialDoc) body = await officialBody();
      else if (bikeSheets.length) {
        const parts = [];
        for (const sheet of bikeSheets) parts.push(await bikeSheet(sheet));
        body = parts.join('<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr><w:r><w:br w:type="page"/></w:r></w:p>');
        narrow = true;
      }
      else {
        const sheets = [...doc.querySelectorAll(".sheet,.written-page,.bike-sheet-section,.branch-sheet-section,.report-page")].filter(el => !el.parentElement.closest(".sheet,.written-page,.bike-sheet-section,.branch-sheet-section,.report-page"));
        if (sheets.length > 1 && sheets.every(el => el.parentElement === sheets[0].parentElement) && sheets[0].parentElement === doc.body) {
          const parts = [];
          for (const sheet of sheets) parts.push(await block(sheet, textTwips));
          body = parts.filter(Boolean).join('<w:p><w:r><w:br w:type="page"/></w:r></w:p>');
        } else body = await children(doc.body, textTwips);
      }
      if (!body) throw new Error("لا يوجد محتوى لحفظه.");

      const ns = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
      const page = landscape ? '<w:pgSz w:w="16838" w:h="11906" w:orient="landscape"/>' : '<w:pgSz w:w="11906" w:h="16838"/>';
      const head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
      return zip([
        ["[Content_Types].xml", head + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="jpg" ContentType="image/jpeg"/><Override PartName="/word/document.xml" ContentType="' + MIME + '.main+xml"/></Types>'],
        ["_rels/.rels", head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="doc" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'],
        ["word/_rels/document.xml.rels", head + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + media.map((_, i) => '<Relationship Id="img' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/' + (i + 1) + '.jpg"/>').join("") + "</Relationships>"],
        ["word/document.xml", head + "<w:document " + ns + "><w:body>" + body + "<w:sectPr>" + page + (narrow ? '<w:pgMar w:top="340" w:right="400" w:bottom="227" w:left="400" w:header="0" w:footer="0" w:gutter="0"/>' : '<w:pgMar w:top="850" w:right="1134" w:bottom="1134" w:left="1134" w:header="0" w:footer="0" w:gutter="0"/>') + "<w:bidi/></w:sectPr></w:body></w:document>"],
        ...media.map((bytes, i) => ["word/media/" + (i + 1) + ".jpg", bytes])
      ]);
    } finally { frame.remove(); }
  }

  async function save(native, html, name) {
    const bytes = await convert(html), fileName = String(name || "ELARABY-report").replace(/\.pdf$/i, "").replace(/DEEB/g, "ELARABY") + ".docx";
    const started = await native.beginFileSave({ name: fileName, mimeType: MIME, totalBytes: bytes.length });
    if (!started?.sessionId) throw new Error("تعذر بدء حفظ ملف Word.");
    for (let offset = 0, index = 0; offset < bytes.length; offset += 24576, index++) {
      let binary = "";
      for (const byte of bytes.subarray(offset, offset + 24576)) binary += String.fromCharCode(byte);
      const part = await native.appendFileSave({ sessionId: started.sessionId, index, base64: btoa(binary) });
      if (part?.written !== true) { await native.cancelFileSave?.({ sessionId: started.sessionId }); throw new Error("تعذر حفظ ملف Word."); }
    }
    const done = await native.finishFileSave({ sessionId: started.sessionId, name: fileName, mimeType: MIME });
    if (done?.saved !== true) throw new Error("لم يؤكد النظام حفظ ملف Word.");
  }

  let restore = null;
  const say = message => { const t = document.getElementById("toast"); if (!t) return; t.textContent = message; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 4000); };

  // The word button runs the PDF button's own preparation and only swaps the final "write the file" step.
  function start(pdfButton) {
    restore?.();
    const plugins = window.DEEBNativePlugins, native = plugins?.FileExport;
    if (!native?.beginFileSave) { say("حفظ Word متاح في تطبيق أندرويد."); return; }
    let timer;
    const undo = () => { clearTimeout(timer); window.DEEBNativePlugins = plugins; restore = null; };
    const forward = method => options => native[method](options);
    window.DEEBNativePlugins = { ...plugins, FileExport: {
      printHtml: forward("printHtml"), saveHtmlAsImages: forward("saveHtmlAsImages"), beginFileSave: forward("beginFileSave"), appendFileSave: forward("appendFileSave"), finishFileSave: forward("finishFileSave"), cancelFileSave: forward("cancelFileSave"),
      saveHtmlAsPdf: async ({ html, name }) => {
        undo();
        try { await save(native, html, name); }
        catch (error) { setTimeout(() => say("تعذر حفظ Word: " + error.message), 100); throw error; }
        setTimeout(() => say("تم حفظ ملف Word في التنزيلات/DEEB."), 100);
        return { saved: true };
      }
    } };
    restore = undo;
    timer = setTimeout(undo, 60000);
    pdfButton.click();
  }

  function decorate() {
    for (const pdf of document.querySelectorAll(PDF_BUTTONS)) {
      let word = pdf.wordButton;
      if (!word || !word.isConnected) {
        word = pdf.wordButton = document.createElement("button");
        word.type = "button"; word.className = pdf.className; word.textContent = "حفظ Word"; word.dataset.wordExport = "1";
        word.onclick = event => { event.stopPropagation(); start(pdf); };
        pdf.after(word);
      }
      if (word.disabled !== pdf.disabled) word.disabled = pdf.disabled;
    }
  }
  // A normal tap on a PDF button must always produce a PDF.
  document.addEventListener("click", event => { if (event.isTrusted && event.target.closest?.(PDF_BUTTONS)) restore?.(); }, true);
  new MutationObserver(decorate).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled"] });
  decorate();
  window.WordExport = { convert };
})();
