// The installable version's own storage and downloads. It offers the page the same three services it gets on claude.ai
// (saves, images, downloads), kept in this browser's database, so the rest of the code is identical.
{
  const open = new Promise((ok, no) => {
    const q = indexedDB.open('test-pattern-generator', 1);
    q.onupgradeneeded = () => { for (const s of ['patterns', 'logos', 'images']) q.result.createObjectStore(s); };
    q.onsuccess = () => { q.result.onversionchange = () => q.result.close(); ok(q.result); }; q.onerror = () => no(q.error);
  });
  open.catch(() => { });
  const run = async (store, mode, fn) => {
    const db = await open;
    return new Promise((ok, no) => {
      const t = db.transaction(store, mode), r = fn(t.objectStore(store));
      t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => no(Object.assign(new Error('storage'), { code: t.error?.name === 'QuotaExceededError' ? 'quota_exceeded' : 'storage' }));
    });
  };
  const watchers = {}, wire = 'BroadcastChannel' in window ? new BroadcastChannel('test-pattern-generator') : null;
  const tell = async k => {
    const db = await open, docs = await new Promise((ok, no) => {
      const a = [], q = db.transaction(k).objectStore(k).openCursor(); q.onerror = () => no(q.error);
      q.onsuccess = () => { const c = q.result; if (!c) return ok(a); const id = c.key, v = c.value; a.push({ id, data: () => v }); c.continue(); };
    });
    watchers[k]?.({ docs, metadata: { fromCache: false } });
  };
  if (wire) wire.onmessage = e => { if (watchers[e.data]) tell(e.data); }; // another window saved something
  const changed = async k => { await tell(k); wire?.postMessage(k); };
  let asked = false;
  const db = {
    local: true,
    collection: k => ({
      onSnapshot: (cb, fail) => { watchers[k] = cb; tell(k).catch(e => fail?.(e)); },
      doc: id => ({
        set: async d => { await run(k, 'readwrite', s => s.put(JSON.parse(JSON.stringify(d)), id)); if (!asked) { asked = true; navigator.storage?.persist?.().catch(() => { }); } await changed(k); },
        delete: async () => { await run(k, 'readwrite', s => s.delete(id)); await changed(k); }
      })
    })
  };
  // An image is named after its content, so the same file is only kept once.
  const assets = {
    upload: async blob => {
      let a = 0xdeadbeef, b = 0x41c6ce57; for (const v of new Uint8Array(await blob.arrayBuffer())) { a = Math.imul(a ^ v, 2654435761); b = Math.imul(b ^ v, 1597334677); }
      a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909);
      const id = `img-${blob.size.toString(36)}-${(a >>> 0).toString(36)}-${(b >>> 0).toString(36)}`;
      await run('images', 'readwrite', s => s.put(new Blob([blob], { type: blob.type }), id)); return { id };
    }
  };
  window.localImage = id => run('images', 'readonly', s => s.get(id));
  const downloads = {
    save: async ({ filename, data }) => {
      const a = document.createElement('a'), url = URL.createObjectURL(data); a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    }
  };
  // An update reloads the page. What you were working on, saved or not, is put aside first and picked up again after.
  let kept = null; try { kept = JSON.parse(sessionStorage.getItem('kept')); sessionStorage.removeItem('kept'); } catch { }
  const putAside = () => { try { sessionStorage.setItem('kept', JSON.stringify(window.keepWork?.() || null)); } catch { } };
  window.claude = { hot: { data: kept }, use: async n => n === 'downloads' ? downloads : n === 'db' ? open.then(() => db, () => null) : n === 'assets' ? open.then(() => assets, () => null) : null };

  // ---------- installing and updating, when opened from a web address ----------
  const button = (text, fn) => { const b = document.createElement('button'); b.textContent = text; b.className = 'b'; b.onclick = fn; document.querySelector('#stage > .row').append(b); return b; };
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); const b = button('Install app', async () => { e.prompt(); await e.userChoice; b.remove(); }); });
  if ('serviceWorker' in navigator && /^http/.test(location.protocol)) {
    const had = !!navigator.serviceWorker.controller, ready = w => { if (w && had && !document.getElementById('newversion')) button('Update and reload', () => { putAside(); w.postMessage('go'); }).id = 'newversion'; };
    navigator.serviceWorker.register('sw.js').then(r => {
      ready(r.waiting); r.addEventListener('updatefound', () => { const w = r.installing; w?.addEventListener('statechange', () => { if (w.state === 'installed') ready(w); }); });
    }).catch(() => { });
    // For the Check for update button in the guide. Answers null when this is the newest version, or a function that installs the new one.
    window.checkUpdate = async () => {
      const r = await navigator.serviceWorker.getRegistration(); if (!r) throw Error('not installed');
      await r.update(); const w = r.installing || r.waiting; if (!w) return null;
      while (w.state === 'installing') await new Promise(ok => w.addEventListener('statechange', ok, { once: true }));
      if (w.state === 'redundant') throw Error('download failed');
      if (w.state !== 'installed') return null; // the first visit: this page already is the newest
      return () => { navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true }); putAside(); w.postMessage('go'); };
    };
    let once = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !once) { once = true; location.reload(); } });
  }
}
