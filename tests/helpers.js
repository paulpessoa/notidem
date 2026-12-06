// In-memory stand-in for the parts of the chrome.* API the libraries use.
export function fakeChrome(initial = {}) {
  const data = structuredClone(initial);
  globalThis.chrome = {
    storage: {
      local: {
        get(query, cb) {
          if (typeof query === 'string') return cb(query in data ? { [query]: structuredClone(data[query]) } : {});
          const out = {};
          for (const [k, fallback] of Object.entries(query)) out[k] = k in data ? structuredClone(data[k]) : fallback;
          cb(out);
        },
        set(patch, cb) { Object.assign(data, structuredClone(patch)); cb(); },
        clear(cb) { for (const k of Object.keys(data)) delete data[k]; cb(); },
      },
    },
    runtime: { getManifest: () => ({ version: '0.0.0' }) },
  };
  return data;
}
