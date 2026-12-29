/* The door of a film with a password (`locked: true` in the film file). scripts/lock.mjs puts this text into the page, with the encrypted film beside it.
   The password comes from the address (#p=..., which browsers never send to the server) or from the form. It is not compared with anything: a wrong one simply cannot decrypt the film.
   The pictures and the music are encrypted files of their own. window.__lock.url(name) gives the player an address for one, as soon as it is decrypted. */
(() => {
  const $ = q => document.querySelector(q), D = JSON.parse($('#door').textContent), bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), text = new TextEncoder(), form = $('form'), input = $('input'), note = $('#note'), hash = () => new URLSearchParams(location.hash.slice(1));
  const TYPE = { avif: 'image/avif', webp: 'image/webp', mp3: 'audio/mpeg' }, say = s => { note.textContent = s; form.hidden = false; };
  /* the first 12 bytes are the iv. The name of the file is part of the seal, so files cannot be exchanged */
  const open = (key, name, b) => crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: text.encode(name) }, key, b.subarray(12));
  async function go(p, typed) {
    if (!window.crypto?.subtle) return say(D.ui.lockHttps); form.classList.add('busy'); let html, key;
    try { key = await crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: text.encode(D.salt), iterations: D.rounds }, await crypto.subtle.importKey('raw', text.encode(p), 'PBKDF2', false, ['deriveKey']), { name: 'AES-GCM', length: 256 }, false, ['decrypt']); html = new TextDecoder().decode(await open(key, D.name, bytes(D.film))); }
    catch { form.classList.remove('busy'); say(D.ui.lockWrong); input.select(); return; }
    /* the password stays in the address: reload, the other languages, "open in the browser" and a bookmark go on working */
    if (typed) { const h = hash(); h.set('p', p); history.replaceState(null, '', `#${h}`); }
    const got = new Map(); window.__lock = { hash: `#${new URLSearchParams({ p })}`, url: name => { if (!got.has(name)) got.set(name, (async () => { const r = await fetch(`${D.dir}${name}.bin?v=${D.ver}`); if (!r.ok) throw new Error(`${r.status} ${name}`); return URL.createObjectURL(new Blob([await open(key, name, new Uint8Array(await r.arrayBuffer()))], { type: TYPE[name.split('.').pop()] })); })().catch(e => { got.delete(name); throw e; })); return got.get(name); } };
    removeEventListener('hashchange', again); document.open(); document.write(html); document.close();
  }
  /* somebody puts the password into the address of the open page: the browser does not load the page again */
  const again = () => { const p = hash().get('p'); if (p) go(p); }; addEventListener('hashchange', again);
  form.onsubmit = e => { e.preventDefault(); const p = input.value.trim(); if (p) go(p, true); };
  if (hash().get('p')) again(); else say('');
})();
