// Liệt kê mọi câu/từ tiếng Đức mà app có thể đọc, kèm tên file âm thanh.
// Dùng: node tools/audio-texts.js > texts.tsv   (cột: tên file <TAB> câu)
// Tên file = hash FNV-1a của câu, phải khớp với hàm audioId() trong app/app.js.
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.join(__dirname, "..");
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(root, "app/a1.js"), "utf8"), ctx);
const C = ctx.window.COURSE;

const clean = (t) => t.replace(/\(.*?\)/g, "").replace(/\s+/g, " ").trim();
function audioId(text) {
  let h = 0x811c9dc5;
  const s = clean(text);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, "0");
}
const label = (v) => (v.art ? `${v.art} ${v.de}` : v.de);

const texts = new Set();
for (const u of C.units) {
  for (const v of u.vocab) { texts.add(label(v)); if (v.ex) texts.add(v.ex); }
  for (const m of u.grammar.matchAll(/data-say="([^"]+)"/g)) texts.add(m[1]);
  for (const x of u.exercises) {
    if (x.t === "order") texts.add(x.a);
    if (x.t === "fill") texts.add(x.q.replace("___", x.opts[x.a]).replace(/\s*\(.*?\)\s*$/, ""));
  }
}
for (const t of texts) if (clean(t)) process.stdout.write(`${audioId(t)}\t${clean(t)}\n`);
module.exports = { audioId };
