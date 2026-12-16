/* Worker C i C++ – interpreter JSCPP (bez internetu) */
self.require = function () { return {} };
self.process = { env: {}, argv: [], stdout: { write: function () {} } };
importScripts('jscpp.min.js');
self.onmessage = e => {
  const { code, input } = e.data;
  const out = [];
  let buf = '';
  const write = s => { buf += s; const p = buf.split('\n'); buf = p.pop(); p.forEach(l => out.push(l)) };
  try {
    const J = self.JSCPP;
    if (!J || typeof J.run !== 'function') throw new Error('Brak interpretera C/C++');
    const ret = J.run(code, String(input || ''), { stdio: { write } });
    if (buf) out.push(buf);
    self.postMessage({ ok: true, out, err: '', ret: 'program zakończył się kodem ' + ret });
  } catch (err) {
    if (buf) out.push(buf);
    self.postMessage({ ok: false, out, err: String((err && err.message) || err) });
  }
};
