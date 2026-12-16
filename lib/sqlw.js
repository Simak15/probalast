/* Worker SQL – baza SQLite w pamięci (sql.js) */
importScripts('sql-wasm.js');
let SQL = null, db = null;
self.onmessage = async e => {
  const { code } = e.data;
  const out = [];
  try {
    if (!SQL) { self.postMessage({ st: 'Wczytuję SQLite…' }); SQL = await initSqlJs({ locateFile: f => f }); }
    if (!db) db = new SQL.Database();
    const res = db.exec(code);
    if (!res.length) out.push('OK (zapytanie nie zwróciło wierszy)');
    res.forEach(r => {
      out.push(r.columns.join(' | '));
      out.push(r.columns.map(c => '-'.repeat(Math.max(3, c.length))).join('-+-'));
      r.values.forEach(v => out.push(v.map(x => (x === null ? 'NULL' : String(x))).join(' | ')));
      out.push('');
    });
    self.postMessage({ ok: true, out, err: '' });
  } catch (err) {
    self.postMessage({ ok: false, out, err: String((err && err.message) || err) });
  }
};
