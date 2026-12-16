/* Worker JavaScriptu – uruchamianie kodu z przechwyconym console.log */
self.onmessage = e => {
  const { code, input } = e.data;
  const out = [];
  const fmt = v => {
    try {
      if (typeof v === 'string') return v;
      if (v instanceof Error) return v.name + ': ' + v.message;
      return JSON.stringify(v, (k, x) => (typeof x === 'function' ? String(x) : x), 1);
    } catch (err) { return String(v) }
  };
  const log = (...a) => out.push(a.map(fmt).join(' '));
  const lines = String(input || '').split('\n');
  let li = 0;
  const prompt = () => (li < lines.length ? lines[li++] : null);
  const console2 = { log, info: log, warn: log, error: log, debug: log };
  try {
    const f = new Function('console', 'prompt', 'readline', '"use strict";' + code);
    const r = f(console2, prompt, prompt);
    if (r !== undefined) out.push(fmt(r));
    self.postMessage({ ok: true, out, err: '' });
  } catch (err) {
    self.postMessage({ ok: false, out, err: (err && (err.name + ': ' + err.message)) || String(err) });
  }
};
