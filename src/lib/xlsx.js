// A small writer for plain .xlsx tables: text and numbers, one bold header row, right-to-left when needed.
const TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (b) => {
  let c = 0xffffffff;
  for (const x of b) c = TABLE[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const esc = (s) =>
  String(s)
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Files stored one after another, without compression. */
function zip(files) {
  const text = new TextEncoder();
  const out = [];
  const list = [];
  let at = 0;
  for (const [name, body] of files) {
    const [n, d] = [text.encode(name), text.encode(body)];
    const head = (sig, extra) => {
      const v = new DataView(new ArrayBuffer(extra ? 46 : 30));
      let p = 0;
      const u32 = (x) => {
        v.setUint32(p, x, true);
        p += 4;
      };
      const u16 = (x) => {
        v.setUint16(p, x, true);
        p += 2;
      };
      u32(sig);
      if (extra) u16(20);
      [20, 0x800, 0, 0, 0x21].forEach(u16);
      [crc(d), d.length, d.length].forEach(u32);
      u16(n.length);
      u16(0);
      if (extra) {
        [0, 0, 0].forEach(u16);
        [0, at].forEach(u32);
      }
      return new Uint8Array(v.buffer);
    };
    const local = head(0x04034b50);
    list.push(head(0x02014b50, true), n);
    out.push(local, n, d);
    at += local.length + n.length + d.length;
  }
  const size = list.reduce((a, b) => a + b.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true);
  end.setUint16(8, files.length, true);
  end.setUint16(10, files.length, true);
  end.setUint32(12, size, true);
  end.setUint32(16, at, true);
  return new Blob([...out, ...list, end], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
}

const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = 'http://schemas.openxmlformats.org';
const cell = (v, at, bold) =>
  typeof v === 'number'
    ? `<c r="${at}"><v>${v}</v></c>`
    : `<c r="${at}" t="inlineStr"${bold ? ' s="1"' : ''}><is><t xml:space="preserve">${esc(v)}</t></is></c>`;

/** sheets: [{ name, rows: [[header…], [value…]…] }] */
export function xlsx(sheets, rtl) {
  const page = ({ rows }) => {
    const wide = rows[0].map((_, i) => Math.min(44, Math.max(10, ...rows.map((r) => String(r[i] ?? '').length + 4))));
    return `${HEAD}<worksheet xmlns="${NS}/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"${rtl ? ' rightToLeft="1"' : ''}><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${wide
      .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
      .join('')}</cols><sheetData>${rows
      .map((r, y) => `<row r="${y + 1}">${r.map((v, i) => cell(v, String.fromCharCode(65 + i) + (y + 1), !y)).join('')}</row>`)
      .join('')}</sheetData></worksheet>`;
  };
  const each = (f) => sheets.map((s, i) => f(s, i + 1)).join('');
  return zip([
    [
      '[Content_Types].xml',
      `${HEAD}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${each((_, i) => `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`)}</Types>`,
    ],
    [
      '_rels/.rels',
      `${HEAD}<Relationships xmlns="${NS}/package/2006/relationships"><Relationship Id="rId1" Type="${NS}/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ],
    [
      'xl/workbook.xml',
      `${HEAD}<workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${NS}/officeDocument/2006/relationships"><sheets>${each((s, i) => `<sheet name="${esc(s.name).slice(0, 31)}" sheetId="${i}" r:id="rId${i}"/>`)}</sheets></workbook>`,
    ],
    [
      'xl/_rels/workbook.xml.rels',
      `${HEAD}<Relationships xmlns="${NS}/package/2006/relationships">${each((_, i) => `<Relationship Id="rId${i}" Type="${NS}/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`)}<Relationship Id="rId${sheets.length + 1}" Type="${NS}/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ],
    [
      'xl/styles.xml',
      `${HEAD}<styleSheet xmlns="${NS}/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Tahoma"/></font><font><b/><sz val="11"/><name val="Tahoma"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0" xfId="0"/><xf fontId="1" xfId="0" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`,
    ],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, page(s)]),
  ]);
}
