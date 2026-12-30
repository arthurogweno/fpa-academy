/**
 * Minimal .xlsx writer on JSZip. Supports numbers, text, live formulas, bold rows
 * and column widths: enough for starter workbooks that open in Excel and Google Sheets.
 */
import JSZip from "jszip";
import type { CellSpec, WorkbookSpec } from "./types.ts";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export function colName(i: number): string {
  let s = ""; i++;
  while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); }
  return s;
}

/** Functions newer than Excel 2010 must be written with the _xlfn. prefix in the file. */
const FUTURE: Record<string, string> = {
  XLOOKUP: "_xlfn.XLOOKUP", XMATCH: "_xlfn.XMATCH", IFS: "_xlfn.IFS", MAXIFS: "_xlfn.MAXIFS", MINIFS: "_xlfn.MINIFS",
  CONCAT: "_xlfn.CONCAT", TEXTJOIN: "_xlfn.TEXTJOIN", SWITCH: "_xlfn.SWITCH",
  FILTER: "_xlfn._xlws.FILTER", SORT: "_xlfn._xlws.SORT", UNIQUE: "_xlfn.UNIQUE", SEQUENCE: "_xlfn.SEQUENCE",
};
export function prefixFormula(f: string): string {
  return f.replace(/\b([A-Z]+)\(/g, (m, name: string) => (FUTURE[name] ? `${FUTURE[name]}(` : m));
}

function cellXml(ref: string, c: CellSpec, bold: boolean): string {
  const s = bold ? ' s="1"' : "";
  if (c === null || c === "") return "";
  if (typeof c === "number") return `<c r="${ref}"${s}><v>${c}</v></c>`;
  if (typeof c === "string") return `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${esc(c)}</t></is></c>`;
  return `<c r="${ref}"${s}><f>${esc(prefixFormula(c.f.replace(/^=/, "")))}</f></c>`;
}

export async function buildXlsx(spec: WorkbookSpec): Promise<Uint8Array> {
  const zip = new JSZip();
  const n = spec.sheets.length;
  zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${spec.sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}</Types>`);
  zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
  zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${spec.sheets.map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets><calcPr fullCalcOnLoad="1"/></workbook>`);
  zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${spec.sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${n + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
  zip.file("xl/styles.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0"/><xf fontId="1" applyFont="1"/></cellXfs></styleSheet>`);
  spec.sheets.forEach((sh, i) => {
    const cols = sh.widths?.length ? `<cols>${sh.widths.map((w, j) => `<col min="${j + 1}" max="${j + 1}" width="${w}" customWidth="1"/>`).join("")}</cols>` : "";
    const rows = sh.rows.map((row, r) => {
      const bold = sh.boldRows?.includes(r) ?? false;
      const cells = row.map((c, j) => cellXml(`${colName(j)}${r + 1}`, c, bold)).join("");
      return `<row r="${r + 1}">${cells}</row>`;
    }).join("");
    zip.file(`xl/worksheets/sheet${i + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${cols}<sheetData>${rows}</sheetData></worksheet>`);
  });
  return zip.generateAsync({ type: "uint8array" });
}
