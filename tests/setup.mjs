// Minimal browser stubs so modules can be imported under Node.
const mem = {};
globalThis.window = globalThis;
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
