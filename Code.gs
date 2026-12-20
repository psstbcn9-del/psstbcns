// PSSTBC N.S – pelayan data (Google Apps Script). Tampal dalam Extensions > Apps Script pada Google Sheet.
const SID = "1UDqD4_yZIl2baLhaR0xIFT6JQXBobC7UbcJiotB4XC0";
const COLS = {Pesilat:14, Yuran:9, Program:10, Kehadiran:5, Akaun:6, Pilihan:4, Pengguna:4};
const ADMIN_ONLY = ["Pengguna"], NOT_KETUA = ["Akaun"];
const out = o => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
const ss = () => SpreadsheetApp.openById(SID);
function doGet() { return out({ok:true, msg:"PSSTBC API"}); }
function doPost(e) {
  const lock = LockService.getScriptLock(); lock.waitLock(25000);
  try { return out(handle(JSON.parse(e.postData.contents))); }
  catch (err) { return out({ok:false, error:String(err.message || err)}); }
  finally { lock.releaseLock(); }
}
function rows(name) {
  const sh = ss().getSheetByName(name), n = sh.getLastRow();
  if (n < 2) return [];
  return sh.getRange(2, 1, n - 1, COLS[name]).getDisplayValues().filter(r => r[0] !== "");
}
function write(name, data) {
  const sh = ss().getSheetByName(name), w = COLS[name];
  if (sh.getMaxRows() < data.length + 1) sh.insertRowsAfter(sh.getMaxRows(), data.length + 1 - sh.getMaxRows());
  sh.getRange(2, 1, Math.max(sh.getMaxRows() - 1, 1), w).clearContent();
  if (!data.length) return;
  const r = sh.getRange(2, 1, data.length, w);
  r.setNumberFormat("@");
  r.setValues(data.map(x => { const y = x.slice(0, w).map(c => String(c == null ? "" : c).replace(/^'/, "")); while (y.length < w) y.push(""); return y; }));
}
function findUser(u, h) {
  u = String(u || "").toLowerCase();
  return rows("Pengguna").find(r => String(r[0]).toLowerCase() === u && r[3] === h);
}
function allData(role) {
  const d = {};
  Object.keys(COLS).forEach(k => d[k] = (k === "Pengguna" && role !== "admin") ? [] : rows(k));
  d.Tetapan = ss().getSheetByName("Tetapan").getRange("B2:B4").getValues().map(r => r[0]);
  return d;
}
function handle(b) {
  if (b.action === "status") return {ok:true, setup: rows("Pengguna").length === 0};
  if (b.action === "setup") {
    if (rows("Pengguna").length) throw new Error("auth");
    if (!b.u || !b.h) throw new Error("data tidak lengkap");
    write("Pengguna", [[String(b.u).toLowerCase(), b.name || b.u, "admin", b.h]]);
    return {ok:true};
  }
  const me = findUser(b.u, b.h);
  if (!me) throw new Error("auth");
  const role = me[2];
  if (b.action === "login" || b.action === "load") return {ok:true, name:me[1], role, data:allData(role)};
  if (b.action === "cfg") {
    if (role !== "admin") throw new Error("tidak dibenarkan");
    ss().getSheetByName("Tetapan").getRange("B2:B4").setValues(b.values.map(v => [Number(v) || 0]));
    return {ok:true};
  }
  if (b.action === "put") {
    const name = b.sheet;
    if (!COLS[name]) throw new Error("tab tidak sah");
    if (role !== "admin" && ADMIN_ONLY.indexOf(name) >= 0) throw new Error("tidak dibenarkan");
    if (role === "ketua" && NOT_KETUA.indexOf(name) >= 0) throw new Error("tidak dibenarkan");
    if (role === "admin") { write(name, b.rows); return {ok:true}; }
    // bukan admin: tambah sahaja (tiada edit / padam)
    const cur = rows(name), ids = {};
    cur.forEach(r => ids[String(r[0])] = 1);
    write(name, cur.concat(b.rows.filter(r => r[0] && !ids[String(r[0])])));
    return {ok:true};
  }
  if (b.action === "ops") {
    const name = b.sheet;
    if (!COLS[name]) throw new Error("tab tidak sah");
    if (role !== "admin" && ADMIN_ONLY.indexOf(name) >= 0) throw new Error("tidak dibenarkan");
    if (role === "ketua" && NOT_KETUA.indexOf(name) >= 0) throw new Error("tidak dibenarkan");
    let cur = rows(name), idx = {};
    const re = () => { idx = {}; cur.forEach((r, i) => idx[String(r[0])] = i); }; re();
    b.ops.forEach(o => {
      if (o.op === "upsert") {
        const id = String(o.row[0]), nr = o.row.slice(0, COLS[name]).map(c => String(c == null ? "" : c).replace(/^'/, ""));
        while (nr.length < COLS[name]) nr.push("");
        if (id in idx) { if (role === "admin") cur[idx[id]] = nr; } else { idx[id] = cur.length; cur.push(nr); }
      } else if (o.op === "remove" && role === "admin") { cur = cur.filter(r => String(r[0]) !== String(o.id)); re(); }
    });
    write(name, cur);
    return {ok:true};
  }
  if (b.action === "upload") {
    const it = DriveApp.getFoldersByName("PSSTBC Bukti Bayaran"), f = it.hasNext() ? it.next() : DriveApp.createFolder("PSSTBC Bukti Bayaran");
    const blob = Utilities.newBlob(Utilities.base64Decode(b.b64), b.mime, b.name);
    return {ok:true, url: f.createFile(blob).getUrl()};
  }
  throw new Error("tindakan tidak sah");
}
