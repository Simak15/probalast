/* Worker Pythona – Pyodide działające w telefonie (moduł ES) */
import { loadPyodide } from './pyodide/pyodide.mjs';
let py = null;
const SHIM = `
import sys, builtins
class _Out:
    def __init__(self, cb): self.cb = cb
    def write(self, s):
        if s: self.cb(s)
        return len(s)
    def flush(self): pass
`;
self.onmessage = async e => {
  const { code, input } = e.data;
  const out = [];
  const push = s => String(s).replace(/\n$/, '').split('\n').forEach(l => out.push(l));
  try {
    if (!py) {
      self.postMessage({ st: 'Pierwsze uruchomienie: wczytuję Pythona…' });
      py = await loadPyodide({ indexURL: './pyodide/' });
      self.postMessage({ st: 'Python gotowy' });
    }
    py.setStdout({ batched: push });
    py.setStderr({ batched: push });
    const lines = String(input || '').split('\n');
    py.globals.set('_stdin_lines', lines);
    await py.runPythonAsync(`
import builtins
_it = iter(list(_stdin_lines))
def input(prompt=''):
    if prompt: print(prompt, end='')
    try: return next(_it)
    except StopIteration: raise EOFError('brak danych wejściowych')
builtins.input = input
`);
    await py.runPythonAsync(code);
    self.postMessage({ ok: true, out, err: '' });
  } catch (err) {
    const m = String((err && err.message) || err);
    self.postMessage({ ok: false, out, err: m.split('\n').slice(-12).join('\n') });
  }
};
