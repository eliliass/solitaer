/* Beat Tapper: Kacheln im Takt treffen. Eigene Songs bleiben auf dem Gerät (IndexedDB), die eingebauten stehen in beat-songs.js.
   Farben: ohne Cover-Farben kommt alles aus thema.js (Tisch und Akzent). */
(() => {
"use strict";
/* =====================================================================
   1. EINSTELLUNGEN
   ===================================================================== */
const STUFEN = [
  // fall = Fallzeit in s, anteil = welcher Anteil der Zwischentöne (die stärksten) mitspielt,
  // abstand = kleinster Abstand zweier Kacheln in s, fuellen = Extra-Kacheln zwischen den Beats
  { name:"Leicht",      fall:1.40, anteil:0,    abstand:0.25, fuellen:false },
  { name:"Mittel",      fall:1.15, anteil:0.25, abstand:0.22, fuellen:false },
  { name:"Schwer",      fall:0.95, anteil:0.50, abstand:0.17, fuellen:false },
  { name:"Sehr schwer", fall:0.80, anteil:0.80, abstand:0.13, fuellen:false },
  { name:"Extrem",      fall:0.65, anteil:1,    abstand:0.10, fuellen:true  }
];
const MODI = [{ id:"piano", name:"Piano" }, { id:"box", name:"Kästchen" }];
const LINIE = 0.66;            // Höhe der Trefferlinie
const PERFEKT = 0.09;          // Sekunden
const TASTEN = { KeyD:0, KeyF:1, KeyJ:2, KeyK:3 };
const ANALYSE_VERSION = 1;

const $ = id => document.getElementById(id);
const zahl = n => n.toLocaleString("de-DE");
const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;

const einst = Object.assign({ modus:"piano", stufe:0, korrektur:0, song:null, coverFarben:false, anzahl:0, gesichert:[] }, (() => {
  try { return JSON.parse(localStorage.getItem("beat-tapper")) || {}; } catch { return {}; }
})());
function merken() { try { localStorage.setItem("beat-tapper", JSON.stringify(einst)); } catch {} }

/* =====================================================================
   2. SPEICHER (IndexedDB) – Infos und Audiodaten getrennt,
      damit die Liste schnell lädt
   ===================================================================== */
/* ---------- Farben der App ---------- */
const hexRgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const wurzel = getComputedStyle(document.documentElement), tischFarbe = wurzel.getPropertyValue("--tisch-tief").trim();
const GRUND = (() => { let c = /^#[0-9a-f]{6}$/i.test(tischFarbe) ? hexRgb(tischFarbe) : [23, 19, 58]; const m = Math.max(...c); if (m > 62) c = c.map(v => v * 62 / m); if (m < 20) c = c.map(v => v + 12); return c.map(Math.round); })();
const AKZENT = window.Thema && /^#[0-9a-f]{6}$/i.test(Thema.akzent) ? Thema.akzent : "#f3c545";
document.documentElement.style.setProperty("--bg", `rgb(${GRUND.join()})`); document.documentElement.style.setProperty("--bgr", GRUND.join());

let db = null;
const notfall = { info:new Map(), audio:new Map() }; // falls IndexedDB gesperrt ist
function dbVersuch() {
  return new Promise(ok => {
    const uhr = setTimeout(() => ok(null), 4000);      // iOS lässt das Öffnen manchmal hängen
    const fertig = d => { clearTimeout(uhr); ok(d); };
    try {
      const r = indexedDB.open("beat-tapper", 1);
      r.onupgradeneeded = () => {
        r.result.createObjectStore("info", { keyPath:"id" });
        r.result.createObjectStore("audio");
      };
      r.onsuccess = () => fertig(r.result);
      r.onerror = r.onblocked = () => fertig(null);
    } catch { fertig(null); }
  });
}
async function dbOeffnen() {
  for (let i = 0; i < 3; i++) {
    db = await dbVersuch(); if (db) return;
    await new Promise(ok => setTimeout(ok, 250));
  }
}
/* iOS trennt die Datenbank manchmal im Hintergrund: dann einmal neu verbinden */
async function tx(stores, art, tun) {
  try { return await txEinmal(stores, art, tun); }
  catch (f) {
    if (f.name !== "InvalidStateError" && f.name !== "UnknownError") throw f;
    try { db.close(); } catch {} await dbOeffnen();
    return txEinmal(stores, art, tun);
  }
}
function txEinmal(stores, art, tun) {
  return new Promise((ok, fehler) => {
    const t = db.transaction(stores, art), r = tun(t);
    t.oncomplete = () => ok(r && r.result);
    t.onerror = t.onabort = () => fehler(t.error || new Error("Speicherfehler"));
  });
}
const STUECK = 256 * 1024;   // Songs in kleinen Stücken ablegen: Handys brechen große Schreibvorgänge gern ab
const bereich = id => IDBKeyRange.bound(id, id + "\uffff");
async function sichern(info, daten) {
  const teile = Math.ceil(daten.byteLength / STUECK);
  for (let i = 0; i < teile; i++) {
    const stueck = daten.slice(i * STUECK, (i + 1) * STUECK);
    await tx("audio", "readwrite", t => { t.objectStore("audio").put(stueck, info.id + "/" + i); });
  }
  await tx(["info", "audio"], "readwrite", t => { t.objectStore("audio").put({ teile }, info.id); t.objectStore("info").put(info); });
}
const lager = {
  alle: () => db ? tx("info", "readonly", t => t.objectStore("info").getAll()) : Promise.resolve([]),
  /* Gibt null zurück, wenn dauerhaft gespeichert wurde, sonst den Grund. Der Song bleibt dann bis zum Schließen spielbar. */
  neu: async (info, daten) => {
    let grund = "Speicher gesperrt";
    for (let versuch = 0; versuch < 2; versuch++) {
      if (versuch || !db) { try { db && db.close(); } catch {} db = null; await dbOeffnen(); }   // iOS trennt die Verbindung manchmal
      if (!db) continue;
      try { await sichern(info, daten); return null; }
      catch (f) {
        console.warn(f); grund = f.name || f.message || grund;
        try { await tx("audio", "readwrite", t => { t.objectStore("audio").delete(bereich(info.id)); }); } catch {}
      }
    }
    notfall.info.set(info.id, info); notfall.audio.set(info.id, daten);
    return grund;
  },
  info: info => notfall.info.has(info.id) || !db ? Promise.resolve() : tx("info", "readwrite", t => { t.objectStore("info").put(info); }),
  audio: async id => {
    if (notfall.audio.has(id)) return notfall.audio.get(id);
    const kopf = await tx("audio", "readonly", t => t.objectStore("audio").get(id));
    if (!kopf || kopf instanceof ArrayBuffer) return kopf;
    const teile = [];
    for (let i = 0; i < kopf.teile; i++) teile.push(await tx("audio", "readonly", t => t.objectStore("audio").get(id + "/" + i)));
    return new Blob(teile).arrayBuffer();
  },
  weg: id => {
    if (notfall.info.delete(id)) { notfall.audio.delete(id); return Promise.resolve(); }
    return tx(["info", "audio"], "readwrite", t => { t.objectStore("info").delete(id); t.objectStore("audio").delete(bereich(id)); });
  }
};

/* =====================================================================
   3. BEAT-ERKENNUNG (läuft in einem Worker, darum alles in einer Funktion)
   ===================================================================== */
function analysiere(x, sr) {
  const N = 1024, H = 512, halb = N / 2;
  const anzahl = Math.floor((x.length - N) / H) + 1;
  if (anzahl < 200) return null;
  const fps = sr / H;

  // --- FFT vorbereiten (Radix-2) ---
  const cosT = new Float32Array(halb), sinT = new Float32Array(halb), fenster = new Float32Array(N), rev = new Uint16Array(N);
  for (let i = 0; i < halb; i++) { cosT[i] = Math.cos(2 * Math.PI * i / N); sinT[i] = -Math.sin(2 * Math.PI * i / N); }
  for (let i = 0; i < N; i++) {
    fenster[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
    let r = 0; for (let b = 0; b < 10; b++) if (i & (1 << b)) r |= 1 << (9 - b);
    rev[i] = r;
  }
  const re = new Float32Array(N), im = new Float32Array(N);
  function fft() {
    for (let len = 2; len <= N; len <<= 1) {
      const h = len >> 1, s = N / len;
      for (let i = 0; i < N; i += len) for (let j = 0, k = 0; j < h; j++, k += s) {
        const a = i + j, b = a + h, c = cosT[k], d = sinT[k];
        const tr = re[b] * c - im[b] * d, ti = re[b] * d + im[b] * c;
        re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
      }
    }
  }

  // --- Spectral Flux, Bass am stärksten gewichtet ---
  const bin = f => Math.min(halb, Math.max(1, Math.round(f * N / sr)));
  const baender = [[1, bin(170), 3], [bin(170), bin(500), 1.5], [bin(500), bin(4000), 1], [bin(4000), bin(11000), 0.7]];
  let spitze = 0; for (let i = 0; i < x.length; i++) { const v = Math.abs(x[i]); if (v > spitze) spitze = v; }
  if (spitze < 1e-4) return null;
  const norm = 1 / spitze, flux = new Float32Array(anzahl), fluxAlle = new Float32Array(anzahl), laut = new Float32Array(anzahl), alt = new Float32Array(halb);
  for (let f = 0; f < anzahl; f++) {
    const o = f * H; let e = 0;
    for (let i = 0; i < N; i++) { const v = x[o + i] * norm; e += v * v; re[rev[i]] = v * fenster[i]; }
    im.fill(0); laut[f] = Math.sqrt(e / N); fft();
    let summe = 0, alle = 0;
    for (const [von, bis, gewicht] of baender) {
      let b = 0;
      for (let k = von; k < bis; k++) {
        const m = Math.log1p(Math.sqrt(re[k] * re[k] + im[k] * im[k]));
        const d = m - alt[k]; if (d > 0 && f > 0) b += d;
        alt[k] = m;
      }
      if (bis > von) { summe += gewicht * b / (bis - von); alle += b / (bis - von); }
    }
    flux[f] = summe; fluxAlle[f] = alle;
  }

  // --- Hüllkurve: örtlichen Mittelwert abziehen, normieren ---
  function kurveNormieren(roh, sekunden) {
    const h = new Float32Array(anzahl), w = Math.round(sekunden * fps);
    let s = 0, von = 0, bis = 0, m = 0, q = 0;
    for (let f = 0; f < anzahl; f++) {
      while (bis < Math.min(anzahl, f + w + 1)) s += roh[bis++];
      while (von < f - w) s -= roh[von++];
      h[f] = Math.max(0, roh[f] - s / (bis - von));
      m += h[f]; q += h[f] * h[f];
    }
    const streu = Math.sqrt(q / anzahl - (m / anzahl) ** 2) || 1;
    for (let f = 0; f < anzahl; f++) h[f] /= streu;
    return h;
  }
  const huelle = kurveNormieren(flux, 0.5);          // für Tempo und Beats
  const fein = kurveNormieren(fluxAlle, 0.1);        // für einzelne Töne, auch leise Hi-Hats
  let mittel = 0; for (const v of huelle) mittel += v / anzahl;

  // --- Tempo per Autokorrelation (70–190 BPM) ---
  const maxLag = Math.min(anzahl - 1, Math.ceil(4 * 60 / 70 * fps) + 2), ak = new Float32Array(maxLag + 1);
  for (let l = 1; l <= maxLag; l++) {
    let a = 0; for (let i = l; i < anzahl; i++) a += (huelle[i] - mittel) * (huelle[i - l] - mittel);
    ak[l] = a / (anzahl - l);
  }
  const akBei = l => { const i = Math.floor(l); return i + 1 > maxLag ? 0 : ak[i] + (ak[i + 1] - ak[i]) * (l - i); };
  let bpm = 120, best = -Infinity;
  for (let b = 70; b <= 190; b += 0.25) {
    const l = 60 / b * fps;
    const roh = akBei(l) + 0.5 * akBei(2 * l) + 0.25 * akBei(3 * l) + 0.5 * akBei(4 * l);
    const okt = Math.log2(b / 122), wert = roh * Math.exp(-0.5 * (okt / 0.8) ** 2);
    if (wert > best) { best = wert; bpm = b; }
  }

  // --- Beats verfolgen per dynamischer Programmierung ---
  const p = 60 / bpm * fps, sig = Math.max(1, p / 32), rad = Math.ceil(3 * sig), glatt = new Float32Array(anzahl);
  for (let f = 0; f < anzahl; f++) {
    let a = 0, g = 0;
    for (let d = -rad; d <= rad; d++) if (f + d >= 0 && f + d < anzahl) { const q = Math.exp(-0.5 * (d / sig) ** 2); a += q * huelle[f + d]; g += q; }
    glatt[f] = a / g;
  }
  const punkte = new Float64Array(anzahl), vor = new Int32Array(anzahl).fill(-1);
  const dMin = Math.round(p / 2), dMax = Math.round(2 * p), strafe = new Float64Array(dMax + 1);
  for (let d = dMin; d <= dMax; d++) strafe[d] = 100 * Math.log(d / p) ** 2;
  for (let f = 0; f < anzahl; f++) {
    let m = 0, j = -1;
    for (let d = dMin; d <= dMax && d <= f; d++) { const v = punkte[f - d] - strafe[d]; if (v > m) { m = v; j = f - d; } }
    punkte[f] = glatt[f] + m; vor[f] = j;
  }
  let ende = anzahl - 1;
  for (let f = Math.max(0, anzahl - Math.ceil(p)); f < anzahl; f++) if (punkte[f] > punkte[ende]) ende = f;
  const kette = []; for (let f = ende; f >= 0; f = vor[f]) kette.push(f);
  kette.reverse();

  // --- Genaue Zeit eines Peaks; stille Stellen aussortieren ---
  const zeit = (kurve, f) => {
    let d = 0;
    if (f > 0 && f < anzahl - 1) {
      const a = kurve[f - 1], b = kurve[f], c = kurve[f + 1], n = a - 2 * b + c;
      if (b >= a && b >= c && n < 0) d = 0.5 * (a - c) / n;
    }
    return (f + d) * H / sr + VERSATZ * N / sr;
  };
  const VERSATZ = 0.40;  // Lage des Anschlags im Fenster (mit Testsignalen gemessen)
  const sortiert = Float32Array.from(laut).sort(), schwelle = 0.05 * sortiert[Math.floor(anzahl * 0.9)];
  const hoerbar = f => { for (let i = Math.max(0, f - 8); i <= Math.min(anzahl - 1, f + 20); i++) if (laut[i] > schwelle) return true; return false; };
  const beats = kette.filter(hoerbar).map(f => +zeit(glatt, f).toFixed(4));

  // --- Einzelne starke Töne ---
  const toene = [];
  for (let f = 3; f < anzahl - 3; f++) {
    const v = fein[f]; if (v < 0.3 || !hoerbar(f)) continue;
    let gipfel = true; for (let d = 1; d <= 3; d++) if (fein[f - d] > v || fein[f + d] >= v) { gipfel = false; break; }
    if (gipfel) toene.push([+zeit(fein, f).toFixed(4), +v.toFixed(3)]);
  }
  return { bpm: Math.round(bpm), beats, toene };
}

function analyseStarten(mono, sr) {
  return new Promise(ok => {
    const selbst = () => setTimeout(() => ok(analysiere(mono, sr)), 30);
    let url;
    try {
      url = URL.createObjectURL(new Blob([analysiere.toString() + ";onmessage=e=>postMessage(analysiere(e.data.x,e.data.sr));"], { type:"text/javascript" }));
      const wk = new Worker(url), fertig = () => { wk.terminate(); URL.revokeObjectURL(url); };
      wk.onmessage = e => { fertig(); ok(e.data); };
      wk.onerror = () => { fertig(); selbst(); };
      wk.postMessage({ x: mono, sr });
    } catch { selbst(); }
  });
}

/* =====================================================================
   4. AUDIO
   ===================================================================== */
let ac = null, musik = null, puffer = { id:null, buf:null };
function audio() {
  if (!ac) {
    try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch {} // iPhone: auch bei Stummschalter
    ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint:"interactive" });
    musik = ac.createGain(); musik.connect(ac.destination);
    ac.addEventListener("statechange", () => { if (ac.state !== "running" && spiel && spiel.laeuft) pausieren(); });
  }
  return ac;
}
const dekodiere = daten => new Promise((ok, fehler) => {
  const p = audio().decodeAudioData(daten, ok, fehler); if (p && p.catch) p.catch(fehler);
});
const spuere = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };

/* =====================================================================
   4b. ALBUMCOVER UND KÜNSTLER aus der Datei lesen
       MP3 (ID3v2), M4A (iTunes-Angaben) und WAV mit ID3-Block
   ===================================================================== */
function tagsLesen(daten) {
  const u = new Uint8Array(daten), dv = new DataView(daten), aus = { bild:null, kuenstler:"" };
  const wort = (o, n = 4) => String.fromCharCode(...u.subarray(o, o + n));
  const ohneSync = b => { const r = new Uint8Array(b.length); let j = 0; for (let i = 0; i < b.length; i++) { r[j++] = b[i]; if (b[i] === 255 && b[i + 1] === 0) i++; } return r.subarray(0, j); };
  function id3(start) {
    const v = u[start + 3], flags = u[start + 5], sync = (b, o) => (b[o] & 127) << 21 | (b[o + 1] & 127) << 14 | (b[o + 2] & 127) << 7 | b[o + 3] & 127;
    let b = u.subarray(start + 10, start + 10 + sync(u, start + 6)), o = 0;
    if (flags & 128 && v < 4) b = ohneSync(b);
    const gross = p => ((b[p] << 24 | b[p + 1] << 16 | b[p + 2] << 8 | b[p + 3]) >>> 0);
    if (flags & 64 && v > 2) o = v === 4 ? sync(b, 0) : gross(0) + 4;
    const kopf = v === 2 ? 6 : 10;
    while (o + kopf < b.length && b[o]) {
      const id = String.fromCharCode(...b.subarray(o, o + (v === 2 ? 3 : 4)));
      const n = v === 2 ? b[o + 3] << 16 | b[o + 4] << 8 | b[o + 5] : v === 4 ? sync(b, o + 4) : gross(o + 4);
      if (n <= 0 || o + kopf + n > b.length) break;
      let d = b.subarray(o + kopf, o + kopf + n);
      if (v === 4) { const f = b[o + 9]; if (f & 1) d = d.subarray(4); if (f & 2 || flags & 128) d = ohneSync(d); }
      if (id === "APIC" || id === "PIC") {
        let p = 1; if (id === "PIC") p = 4; else { while (d[p] && p < d.length) p++; p++; }
        const art = d[p++], breit = d[0] === 1 || d[0] === 2;
        if (breit) { while (p < d.length && (d[p] || d[p + 1])) p += 2; p += 2; } else { while (p < d.length && d[p]) p++; p++; }
        if (p < d.length && (!aus.bild || art === 3)) aus.bild = d.slice(p);
      } else if (id === "TPE1" || id === "TP1") {
        const art = ["windows-1252", d[1] === 254 ? "utf-16be" : "utf-16le", "utf-16be", "utf-8"][d[0]] || "utf-8";
        aus.kuenstler = new TextDecoder(art).decode(d.subarray(1)).replace(/^\uFEFF/, "").replace(/\0+$/, "").replace(/\0/g, ", ").trim();
      }
      o += kopf + n;
    }
  }
  function mp4(o, ende, pfad) {
    while (o + 8 <= ende) {
      let n = dv.getUint32(o), k = 8; const typ = wort(o + 4);
      if (n === 1) { n = dv.getUint32(o + 8) * 2 ** 32 + dv.getUint32(o + 12); k = 16; } else if (n === 0) n = ende - o;
      if (n < k || o + n > ende) return;
      if (["moov", "udta", "ilst"].includes(typ)) mp4(o + k, o + n, typ);
      else if (typ === "meta") mp4(o + k + (wort(o + k + 4) === "hdlr" ? 0 : 4), o + n, typ);
      else if (pfad === "ilst" && (typ === "covr" || typ === "\u00a9ART") && wort(o + k + 4) === "data") {
        const d = u.subarray(o + k + 16, o + k + dv.getUint32(o + k));
        if (typ === "covr") aus.bild = d.slice(); else aus.kuenstler = new TextDecoder().decode(d).trim();
      }
      o += n;
    }
  }
  try {
    if (wort(0, 3) === "ID3") id3(0);
    else if (wort(4) === "ftyp") mp4(0, u.length, "");
    else if (wort(0) === "RIFF") for (let o = 12; o + 8 < u.length;) { const n = dv.getUint32(o + 4, true); if (/^id3 $/i.test(wort(o)) && wort(o + 8, 3) === "ID3") id3(o + 8); o += 8 + n + (n & 1); }
  } catch (f) { console.warn("Songangaben unlesbar", f); }
  return aus;
}
/* Cover quadratisch auf 420 px verkleinern, damit die Liste schnell bleibt */
function bildKlein(bytes) {
  return new Promise(ok => {
    const url = URL.createObjectURL(new Blob([bytes])), i = new Image();
    i.onload = () => {
      const k = Math.min(i.naturalWidth, i.naturalHeight), c = document.createElement("canvas"), n = Math.min(420, k); c.width = c.height = n;
      c.getContext("2d").drawImage(i, (i.naturalWidth - k) / 2, (i.naturalHeight - k) / 2, k, k, 0, 0, n, n);
      URL.revokeObjectURL(url); try { ok(c.toDataURL("image/jpeg", 0.84)); } catch { ok(null); }
    };
    i.onerror = () => { URL.revokeObjectURL(url); ok(null); };
    i.src = url;
  });
}
async function angaben(info, daten) {
  const t = tagsLesen(daten);
  info.kuenstler = t.kuenstler; info.cover = t.bild ? await bildKlein(t.bild) : null;
}
function coverBild(s) {
  if (s.cover) { const i = new Image(); i.src = s.cover; i.alt = ""; i.className = "cover"; return i; }
  const d = document.createElement("div"); d.className = "cover";
  d.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 3.5v11.3A4 4 0 1 0 11 18V8h7V3.5z"/></svg>'; return d;
}
/* Songs aus älteren Versionen bekommen ihr Cover nachträglich */
async function coverNachholen() {
  for (const s of songs.filter(a => a.cover === undefined)) {
    try { const d = await lager.audio(s.id); if (d) { await angaben(s, d); await lager.info(s); if (!spiel) listeZeigen(); } } catch (f) { console.warn(f); }
  }
}

/* =====================================================================
   4c. ZIP schreiben und lesen (ohne Bibliothek)
   ===================================================================== */
const CRC = Uint32Array.from({ length:256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xEDB88320 ^ (n >>> 1) : n >>> 1; return n; });
function crc32(u) { let c = -1; for (let i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; }
function zipBauer() {
  const teile = [], verzeichnis = []; let ort = 0;
  const kopf = (sig, felder) => { const d = new DataView(new ArrayBuffer(4 + felder.reduce((n, f) => n + f[0], 0))); d.setUint32(0, sig, true); let o = 4; for (const [n, w] of felder) { n === 2 ? d.setUint16(o, w, true) : d.setUint32(o, w, true); o += n; } return d.buffer; };
  const j = new Date(), zeit = j.getHours() << 11 | j.getMinutes() << 5 | j.getSeconds() >> 1, tag = (j.getFullYear() - 1980) << 9 | (j.getMonth() + 1) << 5 | j.getDate();
  return {
    dazu(name, u) {                                     // Musik ist schon komprimiert, darum unverändert ablegen
      const n = new TextEncoder().encode(name), c = crc32(u), gemein = [[2, 20], [2, 0x800], [2, 0], [2, zeit], [2, tag], [4, c], [4, u.length], [4, u.length], [2, n.length], [2, 0]];
      teile.push(kopf(0x04034b50, gemein), n, new Blob([u]));
      verzeichnis.push(kopf(0x02014b50, [[2, 20], ...gemein, [2, 0], [2, 0], [2, 0], [4, 0], [4, ort]]), n);
      ort += 30 + n.length + u.length;
    },
    fertig() {
      const v = new Blob(verzeichnis), n = verzeichnis.length / 2;
      return new Blob([...teile, v, kopf(0x06054b50, [[2, 0], [2, 0], [2, n], [2, n], [4, v.size], [4, ort], [2, 0]])], { type:"application/zip" });
    }
  };
}
async function zipLesen(datei) {                        // liest nur das Verzeichnis, die Songs erst bei Bedarf
  const von = Math.max(0, datei.size - 65557), ende = new DataView(await datei.slice(von).arrayBuffer());
  let e = ende.byteLength - 22; while (e >= 0 && ende.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("kein ZIP");
  const anzahl = ende.getUint16(e + 10, true), gross = ende.getUint32(e + 12, true), ort = ende.getUint32(e + 16, true);
  const puff = await datei.slice(ort, ort + gross).arrayBuffer(), d = new DataView(puff), liste = [];
  for (let i = 0, o = 0; i < anzahl && o + 46 <= d.byteLength && d.getUint32(o, true) === 0x02014b50; i++) {
    const flag = d.getUint16(o + 8, true), art = d.getUint16(o + 10, true), klein = d.getUint32(o + 20, true), n = d.getUint16(o + 28, true), lok = d.getUint32(o + 42, true);
    const pfad = new TextDecoder().decode(new Uint8Array(puff, o + 46, n));
    o += 46 + n + d.getUint16(o + 30, true) + d.getUint16(o + 32, true);
    const name = pfad.split("/").pop(); if (!name || name.startsWith(".") || pfad.startsWith("__MACOSX")) continue;
    liste.push({ name, holen: async () => {
      if (flag & 1) throw Object.assign(new Error(), { klartext:"Die ZIP-Datei hat ein Passwort." });
      const h = new DataView(await datei.slice(lok, lok + 30).arrayBuffer()), start = lok + 30 + h.getUint16(26, true) + h.getUint16(28, true), roh = datei.slice(start, start + klein);
      if (art === 0) return new File([roh], name);
      if (art !== 8) throw new Error("unbekannte Kompression");
      return new File([await new Response(roh.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob()], name);
    } });
  }
  return liste;
}
const istZip = async d => /\.zip$/i.test(d.name) || new DataView(await d.slice(0, 4).arrayBuffer().then(b => b.byteLength === 4 ? b : new ArrayBuffer(4))).getUint32(0) === 0x504B0304;
const BEILAGE = "beat-tapper.json";                    // Rekorde, Takt und Cover, damit der Import sofort fertig ist
function endung(u) {
  const t = String.fromCharCode(...u.subarray(0, 12));
  return t.slice(4, 8) === "ftyp" ? "m4a" : t.startsWith("RIFF") ? "wav" : t.startsWith("fLaC") ? "flac" : t.startsWith("OggS") ? "ogg" : "mp3";
}
/* Am iPhone übers Teilen-Menü („In Dateien sichern“), sonst als Download */
async function ablegen(blob, filename) {
  const datei = new File([blob], filename, { type:"application/zip" });
  const teilbar = matchMedia("(pointer:coarse)").matches && navigator.canShare && navigator.canShare({ files:[datei] });
  if (!teilbar) { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); return true; }
  for (;;) {
    try { await navigator.share({ files:[datei] }); return true; }
    catch (f) {
      if (f.name === "AbortError") return false;
      if (f.name !== "NotAllowedError") throw f;
      /* Das Packen hat zu lange gedauert, das Handy will noch einmal einen Tipp */
      const k = $("sichern"); k.disabled = false; k.textContent = "Fertig gepackt, jetzt speichern";
      await new Promise(ok => { k.onclick = ok; }); k.onclick = allesSichern; k.disabled = true;
    }
  }
}
async function allesSichern() {
  if (beschaeftigt || !eigene().length) return;
  beschaeftigt = true; $("sichern").disabled = true; $("start").disabled = true;
  try {
    const zip = zipBauer(), beilage = [], namen = new Set(), fehlt = [], ids = [];
    const alle = eigene();
    for (const [i, s] of alle.entries()) {
      $("sichern").textContent = `Packe ${i + 1} von ${alle.length} …`;
      let daten = null; try { daten = await lager.audio(s.id); } catch (f) { console.warn(f); }
      if (!daten) { fehlt.push(titel(s.name)); continue; }
      const u = new Uint8Array(daten), basis = s.name.replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-"), ext = endung(u);
      let name = `${basis}.${ext}`; for (let k = 2; namen.has(name.toLowerCase()); k++) name = `${basis} (${k}).${ext}`;
      namen.add(name.toLowerCase()); zip.dazu(name, u); ids.push(s.id);
      const { id, ...rest } = s; beilage.push({ datei:name, ...rest });
    }
    if (!ids.length) throw Object.assign(new Error(), { klartext:"Die Musikdateien sind auf diesem Gerät nicht mehr lesbar." });
    zip.dazu(BEILAGE, new TextEncoder().encode(JSON.stringify({ version:1, songs:beilage })));
    const d = new Date(), blob = zip.fertig(), filename = `Beat Tapper Songs ${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}.zip`;
    $("sichern").textContent = "Speichern bestätigen …";
    if (!await ablegen(blob, filename)) throw Object.assign(new Error(), { code:"declined" });
    einst.gesichert = ids; merken();
    meldung(fehlt.length ? `ZIP erstellt. Nicht lesbar waren: ${fehlt.join(", ")}.` : "", fehlt.length > 0);
  } catch (f) {
    console.warn(f);
    if (f.code !== "declined") meldung(f.klartext || `Die ZIP-Datei konnte nicht gespeichert werden (${f.message || f.name}). Versuche es noch einmal.`, true);
  }
  beschaeftigt = false; $("sichern").disabled = false; $("sichern").textContent = "Alle Songs als ZIP sichern"; listeZeigen();
}
/* Eintrag aus der Beilage prüfen, bevor er übernommen wird */
function beilagePruefen(m) {
  const z = v => typeof v === "number" && isFinite(v), a = m && m.analyse;
  if (!m || typeof m.name !== "string" || !z(m.dauer) || !a || !z(a.bpm) || !Array.isArray(a.beats) || a.beats.length < 8 || !a.beats.every(z) || !Array.isArray(a.toene) || !a.toene.every(t => Array.isArray(t) && z(t[0]) && z(t[1]))) return null;
  const k = m.rekord, rekord = k && z(k.punkte) && STUFEN[k.stufe] ? { punkte:k.punkte, stufe:k.stufe, modus:k.modus === "box" ? "box" : "piano" } : null;
  return { name:m.name, dauer:m.dauer, datum: z(m.datum) ? m.datum : Date.now(), rekord, version:ANALYSE_VERSION, analyse:{ bpm:a.bpm, beats:a.beats, toene:a.toene },
    kuenstler: typeof m.kuenstler === "string" ? m.kuenstler : "", cover: typeof m.cover === "string" && /^data:image\/(jpeg|png|webp);base64,[\w+/=]+$/.test(m.cover) ? m.cover : null };
}

/* =====================================================================
   5. MENÜ
   ===================================================================== */
const eingebaut = (window.BeatSongs ? BeatSongs.liste : []).map(s => ({ ...s, fest:true, version:ANALYSE_VERSION, rekord:(einst.rekorde || {})[s.id] || null }));
let songs = [...eingebaut], beschaeftigt = false, geladen = false;
const eigene = () => songs.filter(s => !s.fest);
$("tasten").innerHTML = Array.from({ length:14 }, (_, i) =>
  `<i class="${[0,1,3,4,5].includes(i % 7) ? "s " : ""}${[2,5,9,11].includes(i) ? "an" : ""}"></i>`).join("");
$("tasten").lastElementChild.classList.remove("s");
/* Die Tasten unter dem Titel leuchten beim Antippen */
function tasteLeuchtet(i) {
  const el = $("tasten").children[i]; if (!el) return;
  el.classList.add("klingt"); setTimeout(() => el.classList.remove("klingt"), 130);
}
$("tasten").addEventListener("pointerdown", e => { const i = [...$("tasten").children].indexOf(e.target); if (i >= 0) tasteLeuchtet(i); });
if (!ruhig) for (let i = 0; i < 14; i++) setTimeout(tasteLeuchtet, 350 + i * 45, i);

function auswahl(ziel, werte, aktiv, setze) {
  werte.forEach((name, i) => {
    const b = document.createElement("button");
    b.textContent = name; b.setAttribute("aria-pressed", i === aktiv);
    b.onclick = () => { [...ziel.children].forEach(c => c.setAttribute("aria-pressed", c === b)); setze(i); merken(); };
    ziel.append(b);
  });
}
einst.stufe = klemme(einst.stufe | 0, 0, 4);
auswahl($("modus"), MODI.map(m => m.name), Math.max(0, MODI.findIndex(m => m.id === einst.modus)), i => einst.modus = MODI[i].id);
auswahl($("stufe"), STUFEN.map(s => s.name), einst.stufe, i => { einst.stufe = i; tonSetzen(); });
/* ---------- Cover-Farben: Palette aus dem Albumcover ---------- */
const hsl = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
const css = c => `rgb(${c.join()})`;
const paletten = new Map(); let palette = null;       // palette: Farben des gewählten Songs oder null = normales Design
function paletteLesen(src) {
  return new Promise(ok => {
    const i = new Image();
    i.onerror = () => ok(null);
    i.onload = () => {
      const n = 56, c = document.createElement("canvas"); c.width = c.height = n;
      const x = c.getContext("2d", { willReadFrequently:true }); x.drawImage(i, 0, 0, n, n);
      const d = x.getImageData(0, 0, n, n).data, faecher = Array.from({ length:36 }, () => ({ w:0, s:0, x:0, y:0 }));
      let bunt = 0;
      for (let p = 0; p < d.length; p += 4) {
        const R = d[p] / 255, G = d[p + 1] / 255, A = d[p + 2] / 255, hi = Math.max(R, G, A), lo = Math.min(R, G, A), u = hi - lo, l = (hi + lo) / 2;
        const sat = u ? u / (1 - Math.abs(2 * l - 1)) : 0; if (u < 0.09 || l < 0.08 || l > 0.95) continue;    // Schwarz, Weiß und Grau zählen nicht
        const h = ((hi === R ? (G - A) / u + 6 : hi === G ? (A - R) / u + 2 : (R - G) / u + 4) * 60) % 360, w = u * (0.4 + u), f = faecher[Math.floor(h / 10) % 36];
        f.w += w; f.s += sat * w; f.x += Math.cos(h * Math.PI / 180) * w; f.y += Math.sin(h * Math.PI / 180) * w; bunt++;
      }
      const wahl = [], abstand = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
      const nah = faecher.map((f, k) => ({ ...f, wert: f.w + 0.5 * (faecher[(k + 1) % 36].w + faecher[(k + 35) % 36].w) })).filter(f => f.w > 0).sort((a, b) => b.wert - a.wert);
      if (bunt > n * n * 0.015) for (const f of nah) {
        const h = (Math.atan2(f.y, f.x) * 180 / Math.PI + 360) % 360;
        if (wahl.length < 3 && f.wert > nah[0].wert * 0.04 && wahl.every(v => abstand(v.h, h) > 32)) wahl.push({ h, s: klemme(f.s / f.w, 0.5, 0.95) });
      }
      const grau = !wahl.length; if (grau) wahl.push({ h:235, s:0.1 }, { h:235, s:0.04 }, { h:235, s:0.18 });    // Schwarz-Weiß-Cover: Silber
      const erste = wahl[0]; for (const v of [24, -26]) if (wahl.length < 3) wahl.push({ h:(erste.h + v + 360) % 360, s:erste.s });
      const paare = wahl.map((v, k) => [hsl(v.h, v.s, 0.82), hsl(v.h, v.s, grau ? 0.62 + k * 0.05 : 0.63)]), g0 = Math.min(erste.s, 0.42) * (grau ? 0.5 : 1);
      ok({ paare, bg: hsl(erste.h, g0, 0.105), f1: hsl(erste.h, g0, 0.165), f2: hsl(erste.h, g0, 0.22), linie: hsl(erste.h, g0, 0.29), 
        treffer: ([[161, "#6ff2c8"], [45, "#ffd35c"], [322, "#ff9ad8"], [208, "#8cc8ff"]].find(([h]) => grau || wahl.every(v => abstand(v.h, h) > 32)) || [0, "#ffffff"])[1] });   // Treffer müssen sich vom Cover abheben
    };
    i.src = src;
  });
}
async function farbenSetzen() {
  const s = songs.find(a => a.id === einst.song);
  if (einst.coverFarben && s && s.cover && !paletten.has(s.id)) paletten.set(s.id, await paletteLesen(s.cover));
  if (s !== songs.find(a => a.id === einst.song)) return;          // inzwischen anderer Song gewählt
  palette = einst.coverFarben && s && s.cover && paletten.get(s.id) || null;
  const st = document.documentElement.style, p = palette, setze = (n, w) => w ? st.setProperty(n, w) : st.removeProperty(n);
  setze("--bg", css(p ? p.bg : GRUND)); setze("--bgr", (p ? p.bg : GRUND).join()); setze("--flaeche", p && css(p.f1)); setze("--flaeche2", p && css(p.f2)); setze("--linie", p && css(p.linie));
  setze("--lila", p && css(p.paare[0][1])); setze("--lila-hell", p && css(p.paare[0][0])); setze("--rosa", p && css(p.paare[1][1])); setze("--mint", p && p.treffer);
  setze("--stern1", p && css(p.paare[1][0])); setze("--stern2", p && css(p.paare[0][1]));
  const [a, b] = p ? p.paare[0].map(css) : []; setze("--ton2", a); setze("--ton", b);
  document.querySelector("meta[name=theme-color]").content = css(p ? p.bg : GRUND);
  $("coverFarben").setAttribute("aria-checked", !!einst.coverFarben);
  $("coverFarben").querySelector(".proben").innerHTML = p ? p.paare.map(q => `<i style="background:${css(q[1])}"></i>`).join("") : "";
  $("farbHinweis").textContent = !einst.coverFarben ? "Das ganze Spiel nimmt die Farben vom Albumcover an." : !s ? "Füge einen Song mit Cover hinzu." : p ? "Farben aus dem Cover von „" + titel(s.name) + "“." : "Dieser Song hat kein Cover, deshalb bleiben die normalen Farben.";
}
const tonSetzen = farbenSetzen;
$("coverFarben").onclick = () => { einst.coverFarben = !einst.coverFarben; merken(); farbenSetzen(); };

const zeigeKorr = () => $("korrWert").textContent = (einst.korrektur > 0 ? "+" : einst.korrektur < 0 ? "−" : "") + Math.abs(einst.korrektur) + " ms";
$("korrektur").value = einst.korrektur; zeigeKorr();
function korrSetzen(v) {
  einst.korrektur = v; $("korrektur").value = v; $("korrektur2").value = v;
  zeigeKorr(); $("korrWert2").textContent = $("korrWert").textContent; merken();
}
$("korrektur").oninput = $("korrektur2").oninput = e => korrSetzen(+e.target.value);

/* ---------- Takt-Test: Klick hören, Kachel sehen, live nachstellen oder mittippen ---------- */
const P_TAKT = 0.75, P_HINWEIS = "Stell den Regler, bis die Kachel genau beim Klick auf der Linie ist. Oder tippe 8-mal im Takt, dann stellt es sich selbst ein.";
let probe = null;
function klick(wann) {
  const o = ac.createOscillator(), v = ac.createGain();
  o.frequency.value = 1100;
  v.gain.setValueAtTime(0.4, wann); v.gain.exponentialRampToValueAtTime(0.001, wann + 0.06);
  o.connect(v); v.connect(ac.destination); o.start(wann); o.stop(wann + 0.07);
  probe.klicks.push(o);
  o.onended = () => { v.disconnect(); if (probe) probe.klicks = probe.klicks.filter(a => a !== o); };
}
function klicksPlanen() {
  while (probe && probe.start + probe.nr * P_TAKT < ac.currentTime + 0.3) klick(probe.start + probe.nr++ * P_TAKT);
}
const probeZeit = perf => perf / 1000 + uhrDiff - latenz - probe.start;
function probeSchleife() {
  if (!probe) return;
  uhrAbgleich();
  const t = probeZeit(performance.now()) - einst.korrektur / 1000, phase = ((t / P_TAKT) % 1 + 1) % 1;
  $("pKachel").style.top = phase * 80 + 80 * (phase < 0.12) + "%";
  $("pLinie").classList.toggle("an", phase < 0.12);
  probe.bild = requestAnimationFrame(probeSchleife);
}
function probeStart() {
  if (beschaeftigt || probe) return;
  audio(); ac.resume();
  uhrDiff = null; latenz = klemme(ac.outputLatency || ac.baseLatency || 0, 0, 0.5);
  probe = { start: ac.currentTime + 0.5, nr: 0, klicks: [], tipps: [], zuletzt: 0, bild: 0, uhr: 0 };
  uhrAbgleich();
  korrSetzen(einst.korrektur); $("pInfo").textContent = P_HINWEIS; $("probe").hidden = false;
  klicksPlanen(); probe.uhr = setInterval(klicksPlanen, 80); probeSchleife();
}
function probeEnde() {
  if (!probe) return;
  clearInterval(probe.uhr); cancelAnimationFrame(probe.bild);
  probe.klicks.forEach(o => { try { o.stop(); } catch {} });
  probe = null; $("probe").hidden = true;
}
$("testen").onclick = probeStart;
$("pFertig").onclick = probeEnde;
document.addEventListener("visibilitychange", () => { if (document.hidden) probeEnde(); });
$("pTipp").addEventListener("pointerdown", e => {
  e.preventDefault(); if (!probe) return;
  const t = probeZeit(perfVon(e)); if (t < -0.3) return;
  if (t - probe.zuletzt > 2) probe.tipps = [];                 // nach einer Pause neu anfangen
  probe.zuletzt = t; probe.tipps.push(t - Math.round(t / P_TAKT) * P_TAKT);
  if (probe.tipps.length < 8) { $("pInfo").textContent = `Weiter tippen … ${probe.tipps.length} von 8`; return; }
  const w = probe.tipps.slice(2).sort((a, b) => a - b); probe.tipps = [];   // die ersten zwei zum Reinkommen
  if (w[4] - w[1] > 0.12) { $("pInfo").textContent = "Zu unregelmäßig getippt. Versuch es nochmal."; return; }
  korrSetzen(klemme(Math.round((w[2] + w[3]) / 2 * 200) * 5, -400, 400));
  $("pInfo").textContent = `Eingestellt auf ${$("korrWert").textContent}. Prüf, ob Kachel und Klick zusammenpassen.`;
});

function meldung(text, fehler = false) {
  $("status").hidden = !text; $("status").textContent = text || ""; $("status").classList.toggle("fehler", fehler);
}
/* "Ein Lied_Künstler_320k": nur der Teil vor dem ersten Unterstrich ist der Titel. Stehen Unterstriche statt Leerzeichen da ("Mein_Lied"), gehören sie zum Titel.
   Der volle Dateiname bleibt gespeichert. */
const titel = name => (/\s/.test(name) ? name.split("_")[0] : name.replace(/_+/g, " ")).trim() || name;
function listeZeigen() {
  songs.sort((a, b) => !!a.fest - !!b.fest || b.datum - a.datum); const meine = eigene();
  if (!songs.some(s => s.id === einst.song)) einst.song = songs.length ? songs[0].id : null;
  $("leer").hidden = meine.length > 0;
  $("sichern").hidden = $("sichernInfo").hidden = !meine.length;
  const offen = meine.filter(s => !einst.gesichert.includes(s.id)).length;
  $("sichernInfo").textContent = offen ? `${offen === meine.length ? (offen === 1 ? "Dein Song ist" : "Deine Songs sind") : offen === 1 ? "1 Song ist" : offen + " Songs sind"} noch nicht gesichert. Mit der ZIP-Datei holst du alles zurück, auch auf anderen Geräten.` : "Alle Songs sind gesichert.";
  const fest = meine.filter(s => !notfall.info.has(s.id)).length; if (geladen && fest !== einst.anzahl) { einst.anzahl = fest; merken(); }
  $("start").disabled = !einst.song || beschaeftigt;
  farbenSetzen();
  $("liste").replaceChildren(...songs.map(s => {
    const li = document.createElement("li"), b = document.createElement("button"), n = document.createElement("b"), i = document.createElement("span"), x = document.createElement("button");
    li.classList.toggle("gewaehlt", s.id === einst.song);
    b.className = "song"; b.setAttribute("aria-pressed", s.id === einst.song);
    n.textContent = titel(s.name);
    const min = Math.floor(s.dauer / 60), sek = String(Math.floor(s.dauer % 60)).padStart(2, "0");
    i.textContent = `${min}:${sek} · ${s.analyse.bpm} BPM`;
    if (s.kuenstler) i.textContent = s.kuenstler + " · " + i.textContent;
    const text = document.createElement("div"); text.append(n, i);
    if (s.rekord) { const k = document.createElement("span"); k.style.color = "var(--lila-hell)"; k.textContent = `Rekord ${zahl(s.rekord.punkte)} (${STUFEN[s.rekord.stufe].name})`; text.append(k); }
     b.append(coverBild(s), text); b.onclick = () => { einst.song = s.id; merken(); listeZeigen(); };
    x.className = "weg"; x.setAttribute("aria-label", titel(s.name) + " löschen");
    x.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l.8 12.5h9.4L17.5 7M10.2 11v5M13.8 11v5"/></svg>';
    x.onclick = () => loeschFrage(s);
    li.append(b); if (!s.fest) li.append(x); return li;
  }));
}
function loeschFrage(s) {
  $("frageText").textContent = `„${titel(s.name)}“ und der Rekord werden von diesem Gerät entfernt.`;
  $("frageJa").onclick = async () => {
    $("frage").close();
    try {
      await lager.weg(s.id);
      songs = songs.filter(a => a !== s); if (puffer.id === s.id) puffer = { id:null, buf:null };
      listeZeigen(); merken();
    } catch { meldung("Der Song konnte nicht gelöscht werden. Lade die Seite neu und versuche es noch einmal.", true); }
  };
  $("frage").showModal();
}
$("sichern").onclick = allesSichern;
$("frageNein").onclick = () => $("frage").close();
$("neu").onclick = $("leer").onclick = () => { if (!beschaeftigt) { audio(); $("datei").click(); } };

$("datei").onchange = e => { const d = [...e.target.files]; e.target.value = ""; dateienHinzu(d); };
async function dateienHinzu(dateien) {
  if (!dateien.length || beschaeftigt) return;
  beschaeftigt = true; listeZeigen();
  const fehler = [], arbeit = [], vorher = [...songs];   // Doppelte nur mit dem vergleichen, was vorher da war
  let fluechtig = null, neu = 0, doppelt = 0, ausZip = false;
  const grundText = f => f.klartext || "Die Datei lässt sich nicht lesen. Kopiergeschützte Songs gehen nicht.";
  for (const d of dateien) {                            // ZIP-Dateien auspacken, der Rest kommt direkt dran
    let zip = false; try { zip = await istZip(d); } catch {}
    if (!zip) { arbeit.push({ name:d.name, holen: async () => d }); continue; }
    ausZip = true; meldung(`Öffne „${d.name}“ …`);
    try {
      const drin = await zipLesen(d), b = drin.find(e => e.name === BEILAGE); let extra = {};
      if (b) try { for (const m of JSON.parse(await (await b.holen()).text()).songs) extra[m.datei] = beilagePruefen(m); } catch (f) { console.warn(f); extra = {}; }
      const musik = drin.filter(e => /\.(mp3|m4a|wav|aac|mp4|flac|ogg|aif|aiff|caf)$/i.test(e.name));
      if (!musik.length) fehler.push(`„${d.name}“: Darin sind keine Musikdateien.`);
      musik.forEach(e => arbeit.push({ ...e, fertig: Object.hasOwn(extra, e.name) ? extra[e.name] : null }));
    } catch (f) { console.warn(f); fehler.push(`„${d.name}“: ${f.klartext || "Die ZIP-Datei ist beschädigt oder unvollständig."}`); }
  }
  for (const [nr, d] of arbeit.entries()) {
    const roh = d.name.replace(/\.[^.]+$/, ""), name = titel(d.fertig ? d.fertig.name : roh);
    meldung((d.fertig ? `Hole „${name}“` : `Suche den Takt in „${name}“`) + (arbeit.length > 1 ? ` (${nr + 1} von ${arbeit.length})` : "") + " …");
    try {
      const da = d.fertig && vorher.find(s => s.name === d.fertig.name && Math.abs(s.dauer - d.fertig.dauer) < 0.05);
      if (da) {                                         // schon vorhanden: nur den besseren Rekord übernehmen
        doppelt++; const k = d.fertig.rekord;
        if (k && k.punkte > (da.rekord ? da.rekord.punkte : 0)) { da.rekord = k; await lager.info(da); }
        continue;
      }
      const datei = await d.holen();
      fluechtig = (d.fertig ? await uebernehmen(datei, d.fertig) : await hinzufuegen(datei, roh)) || fluechtig; neu++;
    } catch (f) { console.error(f); fehler.push(`„${name}“: ${grundText(f)}`); }
  }
  beschaeftigt = false;
  if (fluechtig) fehler.push(`Du kannst sofort spielen. Dauerhaft speichern klappt hier aber nicht (${fluechtig}). Sichere die Songs als ZIP, bevor du das Spiel schließt.`);
  const ok = ausZip && (neu || doppelt) ? `${neu} ${neu === 1 ? "Song" : "Songs"} hinzugefügt.` + (doppelt ? ` ${doppelt} ${doppelt === 1 ? "war" : "waren"} schon da.` : "") : "";
  meldung([ok, ...fehler].filter(Boolean).join(" "), fehler.length > 0);
  listeZeigen();
}
/* Song aus einer eigenen ZIP: Takt, Cover und Rekord sind schon bekannt */
async function uebernehmen(datei, fertig) {
  const info = { ...fertig, id: Date.now() + "-" + Math.random().toString(36).slice(2, 8) }, daten = await datei.arrayBuffer();
  const grund = await lager.neu(info, daten);
  songs.push(info); einst.song = info.id; if (!grund) einst.gesichert.push(info.id); merken();
  return grund;
}

/* Drag and drop: unsichtbar, bis eine Datei über die Seite gezogen wird. Nur im Menü, nie mitten im Song */
let ablageUhr = 0;
const ablageAus = () => { clearTimeout(ablageUhr); $("ablage").classList.remove("an"); };
const istDatei = e => e.dataTransfer && [...e.dataTransfer.types].some(t => t === "Files" || /^(audio\/|application\/(x-)?zip|public\.|com\.)/.test(t));
function gezogen(e) {
  if (!istDatei(e)) return;
  e.preventDefault();                                   // sonst öffnet der Browser die Datei selbst
  const frei = !$("menue").hidden && !beschaeftigt && !$("frage").open;
  e.dataTransfer.dropEffect = frei ? "copy" : "none";
  if (!frei) return ablageAus();
  $("ablage").classList.add("an");
  clearTimeout(ablageUhr); ablageUhr = setTimeout(ablageAus, 1500);   // falls das Verlassen nicht gemeldet wird
}
document.addEventListener("dragenter", gezogen);
document.addEventListener("dragover", gezogen);
document.addEventListener("dragleave", e => { if (!e.relatedTarget && (e.clientX <= 0 || e.clientY <= 0 || e.clientX >= innerWidth || e.clientY >= innerHeight)) ablageAus(); });
document.addEventListener("drop", e => {
  if (!istDatei(e)) return;
  e.preventDefault(); ablageAus();
  if (!$("menue").hidden && !$("frage").open) { audio(); dateienHinzu([...e.dataTransfer.files]); }
});
document.addEventListener("dragstart", e => e.preventDefault());      // eigene Cover sind nicht ziehbar
async function hinzufuegen(datei, name) {
  const klar = t => Object.assign(new Error(t), { klartext:t });
  const daten = await datei.arrayBuffer();
  const buf = await dekodiere(daten.slice(0));   // Kopie, weil decodeAudioData die Daten leert
  const mono = new Float32Array(buf.length);
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const k = buf.getChannelData(c); for (let i = 0; i < k.length; i++) mono[i] += k[i] / buf.numberOfChannels;
  }
  const analyse = await analyseStarten(mono, buf.sampleRate);
  if (!analyse || analyse.beats.length < 8) throw klar("Kein Takt gefunden. Der Song ist zu kurz oder zu leise.");
  const info = { id: Date.now() + "-" + Math.random().toString(36).slice(2, 8), name, dauer: buf.duration, datum: Date.now(), rekord: null, version: ANALYSE_VERSION, analyse };
  await angaben(info, daten);
  const grund = await lager.neu(info, daten);
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch {}
  puffer = { id: info.id, buf }; songs.push(info); einst.song = info.id; merken();
  return grund;
}

/* =====================================================================
   6. KACHELN AUS DER ANALYSE BAUEN
   ===================================================================== */
function kachelZeiten(a, st) {
  const zeiten = a.beats.slice();
  const frei = (t, ab) => { // liegt t weit genug von allen Kacheln weg? (binäre Suche)
    let lo = 0, hi = zeiten.length;
    while (lo < hi) { const m = (lo + hi) >> 1; zeiten[m] < t ? lo = m + 1 : hi = m; }
    if ((lo > 0 && t - zeiten[lo - 1] < ab) || (lo < zeiten.length && zeiten[lo] - t < ab)) return false;
    zeiten.splice(lo, 0, t); return true;
  };
  if (st.anteil > 0) {
    // nur echte Zwischentöne mit genug Abstand zum nächsten Beat, die stärksten zuerst
    let j = 0; const b = a.beats;
    const zwischen = a.toene.filter(([t]) => {
      while (j < b.length - 1 && Math.abs(b[j + 1] - t) <= Math.abs(b[j] - t)) j++;
      return t > b[0] && t < b[b.length - 1] && Math.abs(b[j] - t) >= st.abstand;
    }).sort((x, y) => y[1] - x[1]);
    zwischen.slice(0, Math.ceil(zwischen.length * st.anteil)).forEach(([t]) => frei(t, st.abstand));
  }
  if (st.fuellen) for (let i = 0; i < a.beats.length - 1; i++) {
    const l = a.beats[i + 1] - a.beats[i];
    if (l < 1.2) frei(a.beats[i] + l / 2, st.abstand);
  }
  return zeiten;
}

/* =====================================================================
   7. SPIEL
   ===================================================================== */
const feld = $("feld"), g = feld.getContext("2d");
let spiel = null, B = 0, H = 0, bild = 0;
let K = 1, feldX = 0, feldB = 0, kachelH = 0, boxG = 0, obenFrei = 90, untenFrei = 30;

function groesse() {
  const r = feld.getBoundingClientRect(); if (!r.width) return;
  const d = Math.min(window.devicePixelRatio || 1, 2);
  B = r.width; H = r.height; feld.width = Math.round(B * d); feld.height = Math.round(H * d);
  g.setTransform(d, 0, 0, d, 0, 0);
  // K vergrößert Schrift und Funken auf dem iPad, die Spuren werden dort breiter
  K = klemme(Math.min(B, H) / 390, 1, 1.7);
  feldB = Math.min(B, Math.max(520, Math.min(H * 0.72, 760))); feldX = (B - feldB) / 2;
  kachelH = klemme(H * 0.165, 72, 200);
  boxG = klemme(Math.min(B, H) * 0.2, 66, 150);
  obenFrei = $("hud").getBoundingClientRect().bottom + 12;
}
addEventListener("resize", () => { if (spiel) groesse(); });

/* --- Uhr: AudioContext-Zeit geglättet, abzüglich Ausgabe-Latenz --- */
let uhrDiff = null, latenz = 0;
function uhrAbgleich() {
  const roh = ac.currentTime - performance.now() / 1000;
  uhrDiff = uhrDiff === null || Math.abs(roh - uhrDiff) > 0.06 ? roh : uhrDiff + (roh - uhrDiff) * 0.08;
  const l = ac.outputLatency || ac.baseLatency || 0;
  latenz += (klemme(l, 0, 0.5) - latenz) * 0.05;
}
const liedZeit = (perf = performance.now()) => perf / 1000 + uhrDiff - spiel.startUhr + spiel.startPos - latenz;

async function starten(mitIntro) {
  const song = songs.find(s => s.id === einst.song); if (!song || beschaeftigt) return;
  audio(); const wach = ac.resume();        // direkt im Tipp, sonst bleibt iOS stumm
  beschaeftigt = true; $("start").disabled = true; $("start").textContent = "Lädt …";
  try {
    if (puffer.id !== song.id) puffer = { id: song.id, buf: song.fest ? await BeatSongs.spiele(song.id, ac) : await dekodiere((await lager.audio(song.id)).slice(0)) };
    await wach;
  } catch (f) {
    console.error(f); meldung("Der Song konnte nicht geladen werden. Lösche ihn und füge ihn neu hinzu.", true);
    beschaeftigt = false; $("start").textContent = "Spielen"; listeZeigen(); zeige("menue"); return;
  }
  await farbenSetzen().catch(() => {});
  beschaeftigt = false; $("start").textContent = "Spielen"; $("start").disabled = false; meldung("");
  stoppen(); MINT = palette ? palette.treffer : "#6ff2c8";
  const st = STUFEN[einst.stufe];
  // Wo sitzt das Cover in der Liste? Von dort fliegt es in die Mitte
  const klein = mitIntro && document.querySelector("#liste .gewaehlt .cover"), von = klein && klein.getBoundingClientRect();
  zeige("spiel");
  spiel = {
    song, modus: einst.modus, stufe: einst.stufe, fall: st.fall, korr: einst.korrektur / 1000,
    noten: [], erste: 0, punkte: 0, serie: 0, maxSerie: 0, treffer: 0, perfekt: 0, gut: 0, verpasst: 0, daneben: 0,
    funken: [], druck: [0, 0, 0, 0], text: null, lob: null, ringe: [], strahl: [0, 0, 0, 0], plus: [], glut: 0, pal: palette, bgr: (palette ? palette.bg : GRUND).join(), rgb: (palette ? palette.paare[0] : FLUSS[0]).map(f => f.slice()), weltA: WELTEN.map(() => 0), welle: null, zeit: 0, zeigP: 0, feder: { v:0, x:0 }, letzteSerie: 0, laeuft: false, quelle: null, startUhr: 0, startPos: 0, letzterTreffer: null
  };
  groesse();
  spiel.noten = kachelZeiten(song.analyse, st).map(t => ({ t: t + spiel.korr, spur: 0, x: 0, y: 0, stand: 0, wann: 0 }));
  spiel.modus === "piano" ? spurenVerteilen() : plaetzeVerteilen();
  const letzte = spiel.noten[spiel.noten.length - 1].t;
  spiel.ende = Math.min(Math.max(song.dauer + 0.4, letzte + spaet() + 0.3), letzte + 2.5);
  hud();
  if (mitIntro) { const sp = spiel; await intro(song, von); if (spiel !== sp) return; }
  abspielen(0, 1.8);
  if (document.hidden) pausieren();
}
/* Song-Intro: Cover, Titel, Künstler. Dauert 2,6 s, ein Tipp überspringt es */
function intro(song, von) {
  const el = $("intro"), cover = $("iCover"), kurve = "cubic-bezier(.2,.9,.25,1)";
  $("iTitel").textContent = titel(song.name); $("iKuenstler").textContent = song.kuenstler || "";
  $("iInfo").textContent = `${STUFEN[spiel.stufe].name} · ${song.analyse.bpm} BPM`;
  $("iRekord").textContent = song.rekord ? `Dein Rekord: ${zahl(song.rekord.punkte)}` : "";
  $("iBild").hidden = !song.cover; if (song.cover) $("iBild").src = song.cover;
  cover.replaceChildren(coverBild(song)); el.style.setProperty("--takt", 60 / song.analyse.bpm + "s");
  el.hidden = false;
  const da = [el.animate([{ opacity:0 }, { opacity:1 }], { duration:260, easing:"ease-out" })];
  if (!ruhig) {
    const ziel = cover.getBoundingClientRect(), sicht = von && von.top > 0 && von.bottom < innerHeight - 80;
    const start = sicht ? `translate(${von.left + von.width / 2 - ziel.left - ziel.width / 2}px,${von.top + von.height / 2 - ziel.top - ziel.height / 2}px) scale(${von.width / ziel.width})` : "translateY(40px) scale(.7)";
    da.push(cover.animate([{ transform:start }, { transform:"none" }], { duration:620, easing:kurve }));
    ["iTitel", "iKuenstler", "iInfo", "iRekord"].forEach((id, i) => $(id).animate([{ opacity:0, transform:"translateY(22px)" }, { opacity:1, transform:"none" }], { duration:520, delay:260 + i * 90, easing:kurve, fill:"backwards" }));
  }
  return new Promise(ok => {
    let weg = false;
    const raus = () => {
      if (weg) return; weg = true; clearTimeout(uhr); el.removeEventListener("pointerdown", tipp); removeEventListener("keydown", raus);
      ok();                                             // Spiel läuft schon an, während das Intro ausblendet
      el.style.pointerEvents = "none";
      if (!ruhig) $("iMitte").animate([{ transform:"none" }, { transform:"scale(1.18)" }], { duration:420, easing:"ease-in", fill:"forwards" });
      el.animate([{ opacity:1 }, { opacity:0 }], { duration:420, easing:"ease-in", fill:"forwards" }).onfinish = () => {
        el.hidden = true; el.style.pointerEvents = ""; el.getAnimations({ subtree:true }).forEach(a => a.cancel()); $("iMitte").getAnimations().forEach(a => a.cancel());
      };
    };
    const tipp = e => { e.preventDefault(); raus(); }, uhr = setTimeout(raus, 2600);
    el.addEventListener("pointerdown", tipp); addEventListener("keydown", raus);
  });
}
/* Musik ab Position pos, nach vorlauf Sekunden Stille */
function abspielen(pos, vorlauf) {
  stoppen();
  const q = ac.createBufferSource(); q.buffer = puffer.buf; q.connect(musik);
  uhrDiff = null; latenz = klemme(ac.outputLatency || ac.baseLatency || 0, 0, 0.5); uhrAbgleich();
  spiel.startUhr = ac.currentTime + vorlauf; spiel.startPos = pos;
  musik.gain.cancelScheduledValues(0);
  musik.gain.setValueAtTime(pos > 0 ? 0 : 0.85, spiel.startUhr);
  musik.gain.linearRampToValueAtTime(0.85, spiel.startUhr + 0.4);
  q.start(spiel.startUhr, pos); spiel.quelle = q; spiel.laeuft = true;
  cancelAnimationFrame(bild); bild = requestAnimationFrame(schleife);
}
function stoppen() {
  if (spiel && spiel.quelle) { try { spiel.quelle.stop(); } catch {} spiel.quelle.disconnect(); spiel.quelle = null; }
}

/* --- Verteilung: Piano --- */
function spurenVerteilen() {
  const tempo = H * LINIE / spiel.fall, sperre = (kachelH + 14) / tempo;
  const zuletzt = [-9, -9, -9, -9]; let vorher = -1, davor = -1;
  for (const n of spiel.noten) {
    let frei = [0, 1, 2, 3].filter(s => n.t - zuletzt[s] > sperre);       // Kacheln einer Spur dürfen sich nie überlappen
    if (!frei.length) frei = [zuletzt.indexOf(Math.min(...zuletzt))];
    let wahl = frei.filter(s => s !== vorher && s !== davor);
    if (!wahl.length || Math.random() < 0.3) wahl = frei.filter(s => s !== vorher);
    if (!wahl.length) wahl = frei;
    n.spur = wahl[Math.floor(Math.random() * wahl.length)];
    zuletzt[n.spur] = n.t; davor = vorher; vorher = n.spur;
  }
}
/* --- Verteilung: Kästchen (x, y als Anteil 0–1) --- */
function boxFlaeche() {
  const rand = boxG * 0.72, b = Math.min(B, 1100);
  return { x: (B - b) / 2 + rand, y: obenFrei + rand + 34, b: b - 2 * rand, h: H - obenFrei - 34 - untenFrei - 2 * rand };
}
function plaetzeVerteilen() {
  const f = boxFlaeche(), ns = spiel.noten;
  ns.forEach((n, i) => {
    let bester = null, weit = -1;
    for (let v = 0; v < 24; v++) {
      const x = Math.random(), y = Math.random(); let nah = 1e9;
      for (let j = i - 1; j >= 0 && n.t - ns[j].t < spiel.fall + 0.35; j--) {
        const dx = Math.abs(ns[j].x - x) * f.b, dy = Math.abs(ns[j].y - y) * f.h;
        nah = Math.min(nah, Math.max(dx, dy));
      }
      if (nah > weit) { weit = nah; bester = [x, y]; }
      if (nah > boxG * 1.5) break;                                       // weit genug weg, Platz passt
    }
    [n.x, n.y] = bester;
  });
}

/* --- Tippen: eine Kachel zählt überall, solange sie zu sehen ist. Nahe am Takt „Perfekt“, sonst „Gut“ --- */
// So lange nach dem Takt ist eine Kachel noch treffbar: Piano bis zum unteren Rand, Kästchen kurz danach
const spaet = () => spiel.modus === "piano" ? (H * (1 - LINIE) + kachelH / 2) / (H * LINIE) * spiel.fall : 0.35;
const kachelY = (n, t) => H * LINIE * (1 - (n.t - t) / spiel.fall);
function tippen(x, y, perf) {
  if (!spiel || !spiel.laeuft) return;
  const t = liedZeit(perf); let ziel = null, erledigt = false;
  if (spiel.modus === "piano") {
    const s = Math.floor((x - feldX) / (feldB / 4)); if (s < 0 || s > 3) return;
    spiel.druck[s] = performance.now();
    for (let i = spiel.erste; i < spiel.noten.length; i++) {
      const n = spiel.noten[i]; if (n.t - t > spiel.fall * 1.3) break;
      if (n.spur !== s || Math.abs(y - kachelY(n, t)) > kachelH / 2 + 8) continue;
      if (n.stand) erledigt = true; else if (!ziel || Math.abs(n.t - t) < Math.abs(ziel.t - t)) ziel = n;
    }
  } else {
    const f = boxFlaeche();
    for (let i = spiel.erste; i < spiel.noten.length; i++) {
      const n = spiel.noten[i]; if (n.t - t > spiel.fall) break;
      const r = boxG / 2 + 8;
      if (Math.abs(x - f.x - n.x * f.b) > r || Math.abs(y - f.y - n.y * f.h) > r) continue;
      if (n.stand) erledigt = true; else if (!ziel) ziel = n;
    }
  }
  werten(ziel, t, erledigt);
}
function taste(spur, perf) {
  if (!spiel || !spiel.laeuft || spiel.modus !== "piano") return;
  const t = liedZeit(perf); spiel.druck[spur] = performance.now();
  let ziel = null;
  for (let i = spiel.erste; i < spiel.noten.length; i++) {
    const n = spiel.noten[i]; if (n.t - t > spiel.fall) break;
    if (n.spur === spur && !n.stand) { ziel = n; break; }
  }
  werten(ziel, t, false);
}
function werten(n, t, erledigt) {
  const jetzt = performance.now(), sp = spiel;
  if (!n) {
    const ns = sp.noten;
    // Doppeltipp auf eine schon getroffene Kachel sowie Tippen vor/nach dem Song bestraft nicht
    if (erledigt || t < ns[0].t - sp.fall || t > ns[ns.length - 1].t + spaet()) return;
    sp.daneben++; serieWeg(); sp.text = { s:"Daneben", farbe:"#d5d0e0", ab:jetzt }; hud(); return;
  }
  const diff = t - n.t;
  const perfekt = Math.abs(diff) < PERFEKT;
  n.stand = 1; n.wann = jetzt; n.zeit = t;
  sp.treffer++; sp.serie++; sp.maxSerie = Math.max(sp.maxSerie, sp.serie); perfekt ? sp.perfekt++ : sp.gut++;
  const plus = Math.round((perfekt ? 100 : 50) * bonus()); sp.punkte += plus;
  sp.feder.v += perfekt ? 7 : 4; spuere(perfekt ? 12 : 6);
  sp.text = perfekt ? { s:"Perfekt", farbe:MINT, ab:jetzt } : { s:"Gut", farbe:"#ffe9b8", ab:jetzt };
  const [x, y] = ort(n, t), fb = kachelFarben(n.spur)[0], welt = weltVon(sp.serie);
  sp.ringe.push({ x, y, ab:jetzt, gross:perfekt }); sp.plus.push({ x, y, s:"+" + plus, ab:jetzt, perfekt });
  if (sp.modus === "piano" && perfekt) sp.strahl[n.spur] = jetzt;
  if (!ruhig) for (let i = 0, m = (perfekt ? 14 : 6) + (sp.serie % 10 === 0 ? 14 : 0) + (welt + 1) * 2; i < m; i++) {
    const w = Math.random() * 6.283, v = 70 + Math.random() * (perfekt ? 190 : 90);
    sp.funken.push({ x, y, vx: Math.cos(w) * v, vy: Math.sin(w) * v - 40, ab: jetzt, r: 1.6 + Math.random() * 2.6, farbe: i % 3 === 0 ? "#ffffff" : i % 3 === 1 && welt < 0 ? MINT : fb, stern: welt >= 0 && i % 2 === 0 });
  }
  if (sp.treffer % 10 === 0 && !(sp.lob && sp.lob.dauer && jetzt - sp.lob.ab < sp.lob.dauer)) {
    const worte = ["Schön", "Läuft", "Im Takt", "Stark", "Im Flow"];
    sp.lob = { s: worte[(sp.treffer / 10 - 1) % worte.length], z: sp.treffer + " Treffer", ab: jetzt };
  }
  weltPruefen(jetzt);
  hud();
}
function serieWeg() { if (spiel.serie > 1) { spiel.letzteSerie = spiel.serie; spiel.serieAus = performance.now(); } spiel.serie = 0; }
const bonus = () => 1 + Math.min(10, Math.floor(spiel.serie / 10)) / 10;  // je 10er-Serie +10 %, höchstens doppelt
function ort(n, t) {
  if (spiel.modus === "piano") return [feldX + (n.spur + 0.5) * feldB / 4, kachelY(n, t)];
  const f = boxFlaeche(); return [f.x + n.x * f.b, f.y + n.y * f.h];
}
function hud() {
  const [von, bis] = naechsteWelt(spiel.serie);   // Balken = Weg zur nächsten Welt
  $("fluss").firstElementChild.style.transform = `scaleX(${(spiel.serie - von) / (bis - von)})`;
  $("serie").textContent = spiel.serie > 1 ? `Serie ${spiel.serie}` + (bonus() > 1 ? ` · ×${bonus().toLocaleString("de-DE")}` : "") : "";
}

const perfVon = e => Math.abs(performance.now() - e.timeStamp) < 200 ? e.timeStamp : performance.now();
feld.addEventListener("pointerdown", e => { e.preventDefault(); if (e.button === 0) tippen(e.clientX, e.clientY, perfVon(e)); });
["touchstart", "touchmove", "gesturestart"].forEach(a => feld.addEventListener(a, e => e.preventDefault(), { passive:false }));
/* Seitliche Wischer überall schlucken (iOS beachtet touch-action nicht immer). Ausnahme: der Regler */
let wischX = 0, wischY = 0;
document.addEventListener("touchstart", e => { wischX = e.touches[0].clientX; wischY = e.touches[0].clientY; }, { passive:true });
document.addEventListener("touchmove", e => {
  if (!e.cancelable || e.target.id.startsWith("korrektur")) return;
  const dx = Math.abs(e.touches[0].clientX - wischX), dy = Math.abs(e.touches[0].clientY - wischY);
  if (dx > dy || !$("spiel").hidden && $("pause").hidden) e.preventDefault();
}, { passive:false });
addEventListener("contextmenu", e => { if (spiel) e.preventDefault(); });
addEventListener("keydown", e => {
  if (!spiel || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.code in TASTEN) taste(TASTEN[e.code], perfVon(e));
  else if (e.code === "Escape") spiel.laeuft ? pausieren() : !$("pause").hidden && fortsetzen();
});

/* --- Zeichnen --- */
function rund(x, y, b, h, r) {
  r = Math.min(r, b / 2, h / 2); g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + b, y, x + b, y + h, r); g.arcTo(x + b, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + b, y, r); g.closePath();
}
let MINT = "#6ff2c8";                // Trefferfarbe; weicht aus, wenn das Cover selbst grün ist
const LILA2 = "#ffffff", GRAU = `rgb(${GRUND.map(v => v + 46).join()})`;
/* Kachelfarbe beginnt beim Akzent der App und wandert mit der Serie weiter, ab 50 bestimmt die Welt die Farbe */
const FLUSS = (() => {
  const [r, gr, b] = hexRgb(AKZENT).map(v => v / 255), hi = Math.max(r, gr, b), lo = Math.min(r, gr, b), u = hi - lo;
  const h = u ? ((hi === r ? (gr - b) / u + 6 : hi === gr ? (b - r) / u + 2 : (r - gr) / u + 4) * 60) % 360 : 210, s = u < 0.12 ? 0.25 : 0.92;
  return [0, -24, -52, -84].map((d, i) => [hsl((h + d + 360) % 360, i ? 0.95 : s, 0.78), hsl((h + d + 360) % 360, i ? 0.88 : s, 0.58)]);
})();
/* Ab 50 in Folge beginnt eine neue Welt mit eigenen Farben und eigener Animation */
const WELTEN = [
  { ab:50,   name:"Sternenhimmel",  farben:[[255,196,214],[238,96,196]] },
  { ab:100,  name:"Nordlicht",      farben:[[226,220,255],[122,142,255]] },
  { ab:200,  name:"Ozean",          farben:[[168,226,255],[56,140,255]] },
  { ab:300,  name:"Sonnenaufgang",  farben:[[255,226,150],[255,136,84]] },
  { ab:400,  name:"Neonstadt",      farben:[[255,158,240],[255,56,170]] },
  { ab:500,  name:"Galaxie",        farben:[[208,190,255],[116,84,255]] },
  { ab:750,  name:"Regenbogen",     farben:[[255,255,255],[190,170,255]] },
  { ab:1000, name:"Legende",        farben:[[255,248,214],[255,196,74]] }
];
const [STERNE, NORDLICHT, OZEAN, SONNE, NEON, GALAXIE, REGENBOGEN, LEGENDE] = WELTEN.keys();
const weltVon = serie => WELTEN.findLastIndex ? WELTEN.findLastIndex(w => serie >= w.ab) : WELTEN.filter(w => serie >= w.ab).length - 1;
function naechsteWelt(serie) {        // [Start, Ziel] des aktuellen Abschnitts; nach „Legende“ geht es in 250ern weiter
  const i = weltVon(serie);
  if (i === WELTEN.length - 1) { const a = Math.floor(serie / 250) * 250; return [a, a + 250]; }
  return [i < 0 ? 0 : WELTEN[i].ab, WELTEN[i + 1].ab];
}
function weltPruefen(jetzt) {
  const sp = spiel, w = weltVon(sp.serie); if (w < 0) return;
  const mehr = w === LEGENDE && sp.serie > 1000 && sp.serie % 250 === 0;
  if (sp.serie !== WELTEN[w].ab && !mehr) return;
  sp.lob = { s: WELTEN[w].name, z: zahl(sp.serie) + " in Folge", ab: jetzt, dauer: 2400 };
  sp.welle = { ab: jetzt, farbe: css(spiel.pal ? spiel.pal.paare[(w + 1) % 3][0] : WELTEN[w].farben[0]) };
}
/* Feste Zufallspunkte für Sterne, Blasen und Galaxie */
const PUNKTE = Array.from({ length:150 }, () => [Math.random(), Math.random(), Math.random()]);
function stern4(x, y, r) { g.beginPath(); for (let i = 0; i < 8; i++) { const w = i * Math.PI / 4, d = i % 2 ? r * 0.36 : r; g.lineTo(x + Math.cos(w) * d, y + Math.sin(w) * d); } g.closePath(); g.fill(); }
const wellen = (y, hoch, lang, tempo, z) => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= B + 20; x += 20) g.lineTo(x, y + Math.sin(x / lang + z * tempo) * hoch); g.lineTo(B, H); g.closePath(); };
function maleWelten(jetzt, dt) {
  const sp = spiel, w = weltVon(sp.serie), zu = 1 - Math.exp(-dt * 2.2);
  if (!ruhig) sp.zeit += dt;
  const z = sp.zeit, ly = H * LINIE, m = B / 2, stoss = ruhig ? 0 : klemme(sp.feder.x, -0.05, 0.2);
  for (let i = 0; i < WELTEN.length; i++) sp.weltA[i] += ((i === w ? 1 : 0) - sp.weltA[i]) * zu;
  const A = i => sp.weltA[i], an = (...i) => Math.max(...i.map(A));

  let a = an(STERNE, NORDLICHT, NEON, GALAXIE, LEGENDE);                       // Sterne ziehen nach unten
  if (a > 0.02) {
    g.fillStyle = A(LEGENDE) > 0.4 ? "#ffe9a8" : "#ffffff";
    const viele = 40 + Math.round(40 * an(STERNE, GALAXIE, LEGENDE));
    for (let i = 0; i < viele; i++) {
      const [px, py, pz] = PUNKTE[i], y = (py * H + z * (14 + pz * 60)) % (H + 20) - 10;
      g.globalAlpha = a * (0.25 + 0.5 * pz) * (0.75 + 0.25 * Math.sin(z * 1.3 + i)); stern4(px * B, y, 1.6 + pz * 4.2);
    }
  }
  if ((a = A(NORDLICHT)) > 0.02) for (let k = 0; k < 3; k++) {                 // wehende Bänder
    const y0 = H * (0.16 + k * 0.13), h = H * 0.3, f = ["111,242,200", "110,190,255", "190,130,255"][k];
    const v = g.createLinearGradient(0, y0 - 40, 0, y0 + h); v.addColorStop(0, `rgba(${f},0)`); v.addColorStop(0.3, `rgba(${f},.42)`); v.addColorStop(1, `rgba(${f},0)`);
    const y = x => y0 + Math.sin(x / 90 + z * (0.5 + k * 0.17) + k * 2) * 30 + Math.sin(x / 37 - z * 0.8 + k) * 9;
    g.globalAlpha = a * (0.8 + stoss * 2); g.fillStyle = v; g.beginPath();
    for (let x = 0; x <= B + 16; x += 16) g.lineTo(x, y(x)); for (let x = B + 16; x >= 0; x -= 16) g.lineTo(x, y(x) + h);
    g.closePath(); g.fill();
  }
  if ((a = A(OZEAN)) > 0.02) {                                                 // Wasser und Blasen
    for (let k = 0; k < 3; k++) { g.globalAlpha = a * 0.2; g.fillStyle = ["#2f7dff", "#2aa8e8", "#5fd8ff"][k]; wellen(H * (0.72 + k * 0.08) - stoss * 60, 14 - k * 2, 70 - k * 12, 1 + k * 0.4, z); g.fill(); }
    g.strokeStyle = "#c4ecff"; g.lineWidth = 1.5;
    for (let i = 0; i < 34; i++) { const [px, py, pz] = PUNKTE[i], y = H + 20 - (py * H + z * (30 + pz * 70)) % (H + 40);
      g.globalAlpha = a * (0.2 + 0.4 * pz); g.beginPath(); g.arc(px * B + Math.sin(z * 1.2 + i) * 10, y, 3 + pz * 9, 0, 6.283); g.stroke(); }
  }
  if ((a = an(SONNE, LEGENDE)) > 0.02) {                                       // Sonne hinter der Linie mit Strahlen
    const gold = A(LEGENDE) > A(SONNE), rr = Math.min(feldB, H * 0.8) * (0.34 + stoss * 0.3), weit = Math.hypot(B, H);
    g.fillStyle = gold ? "#ffd766" : "#ffb36b";
    for (let i = 0; i < 14; i++) { const q = i / 14 * 6.283 + z * 0.14; g.globalAlpha = a * 0.075; g.beginPath(); g.moveTo(m, ly); g.lineTo(m + Math.cos(q) * weit, ly + Math.sin(q) * weit); g.lineTo(m + Math.cos(q + 0.2) * weit, ly + Math.sin(q + 0.2) * weit); g.closePath(); g.fill(); }
    const v = g.createLinearGradient(0, ly - rr, 0, ly + rr); v.addColorStop(0, "#ffe08a"); v.addColorStop(1, gold ? "#ff9d3c" : "#ff4f8b");
    g.globalAlpha = a * 0.34; g.fillStyle = v; g.beginPath(); g.arc(m, ly, rr, 0, 6.283); g.fill();
  }
  if ((a = A(NEON)) > 0.02) {                                                  // Straße aus Licht, läuft auf einen zu
    const ho = H * 0.46; g.lineWidth = 1.5;
    for (let i = 0; i < 9; i++) { const q = ((i + z * 0.9) % 9) / 9, y = ho + (H - ho) * q * q; g.globalAlpha = a * (0.12 + 0.5 * q); g.strokeStyle = "#ff5cc8"; g.beginPath(); g.moveTo(0, y); g.lineTo(B, y); g.stroke(); }
    g.strokeStyle = "#5ce1ff"; g.globalAlpha = a * 0.34;
    for (let i = -8; i <= 8; i++) { g.beginPath(); g.moveTo(m + i * B * 0.05, ho); g.lineTo(m + i * B * 0.32, H); g.stroke(); }
    g.fillStyle = "#2b1c52";
    for (let i = 0; i < 16; i++) { const b = B / 16, h = H * (0.05 + PUNKTE[i][0] * 0.16); g.globalAlpha = a * 0.85; g.fillRect(i * b, ho - h, b - 2, h);   // Häuser mit Fenstern
      g.fillStyle = i % 2 ? "#5ce1ff" : "#ff8bd8"; g.globalAlpha = a * 0.5; for (let y = ho - h + 7, j = 0; y < ho - 6; y += 11, j++) if (PUNKTE[(i * 7 + j) % 150][1] > 0.45) g.fillRect(i * b + b * 0.3, y, b * 0.3, 3); g.fillStyle = "#2b1c52"; }
  }
  if ((a = an(GALAXIE, LEGENDE)) > 0.02) {                                     // Spirale dreht sich langsam
    const cy = H * 0.42, R = Math.max(B, H * 0.6) * (0.62 + stoss * 0.3), gold = A(LEGENDE) > A(GALAXIE);
    const v = g.createRadialGradient(m, cy, 0, m, cy, R * 0.5); v.addColorStop(0, gold ? "rgba(255,226,140,.5)" : "rgba(190,160,255,.55)"); v.addColorStop(1, "rgba(120,90,255,0)");
    g.globalAlpha = a * 0.7; g.fillStyle = v; g.fillRect(0, 0, B, H);
    for (let i = 0; i < 150; i++) { const q = i / 150, d = 0.06 + q * 0.94, wi = (i % 3) * 2.094 + d * 5.2 + z * 0.22 + (PUNKTE[i][0] - 0.5) * 0.7, x = Math.cos(wi) * d * R, y = Math.sin(wi) * d * R * 0.62;
      g.globalAlpha = a * (0.85 - 0.5 * d); g.fillStyle = gold ? "#ffe9a8" : ["#ffffff", "#ff9be0", "#8fd0ff"][i % 3]; g.beginPath(); g.arc(m + x - y * 0.35, cy + y + x * 0.35, 1 + PUNKTE[i][2] * 2.4, 0, 6.283); g.fill(); }
  }
  if ((a = A(REGENBOGEN)) > 0.02) for (let i = 0; i < 9; i++) {                // Bögen wandern nach außen
    const q = ((i + z * 0.55) % 9) / 9; g.globalAlpha = a * 0.34 * Math.sin(q * Math.PI); g.lineWidth = H * 0.075; g.strokeStyle = `hsl(${(i * 40 + z * 24) % 360},95%,66%)`;
    g.beginPath(); g.arc(m, ly, H * 0.72 * q + stoss * 40, 0, 6.283); g.stroke();
  }
  if (sp.pal && (a = Math.max(...sp.weltA)) > 0.02) {                          // Welt in die Cover-Farben einfärben
    const v = g.createLinearGradient(0, 0, B * 0.4, H); sp.pal.paare.forEach((q, i) => v.addColorStop(i / 2, css(q[1])));
    g.globalCompositeOperation = "color"; g.globalAlpha = a * 0.85; g.fillStyle = v; g.fillRect(0, 0, B, H); g.globalCompositeOperation = "source-over";
  }
  if (sp.welle && !ruhig) {                                                    // große Farbwelle beim Weltwechsel
    const q = (jetzt - sp.welle.ab) / 1100;
    if (q < 1) { const e = 1 - (1 - q) ** 3; g.strokeStyle = sp.welle.farbe; for (let k = 0; k < 3; k++) { g.globalAlpha = (1 - q) * (0.45 - k * 0.12); g.lineWidth = 34 - k * 8; g.beginPath(); g.arc(m, ly, Math.max(1, e * Math.hypot(B, H) - k * 70), 0, 6.283); g.stroke(); } }
  }
  g.globalAlpha = 1;
}
function zielFarben() {               // wohin die Kachelfarbe gerade wandert
  const w = weltVon(spiel.serie), p = spiel.pal && spiel.pal.paare;
  if (p) {                              // Cover-Farben: nacheinander durch die Palette, jede Welt nimmt die nächste
    if (w >= 0) return p[(w + 1) % p.length];
    const f = klemme(spiel.serie / 20, 0, p.length - 1), i = Math.min(p.length - 2, Math.floor(f)), m = f - i;
    return [0, 1].map(k => p[i][k].map((v, c) => v + (p[i + 1][k][c] - v) * m));
  }
  if (w >= 0) return WELTEN[w].farben;
  const f = klemme(spiel.serie / 15, 0, 3), i = Math.min(2, Math.floor(f)), m = f - i;
  return [0, 1].map(k => FLUSS[i][k].map((v, c) => v + (FLUSS[i + 1][k][c] - v) * m));
}
function kachelFarben(spur = 0) {
  if (spiel.weltA[REGENBOGEN] > 0.5 && spiel.pal) return spiel.pal.paare[spur % 3].map(css);
  if (spiel.weltA[REGENBOGEN] > 0.5) { const h = (spiel.zeit * 40 + spur * 42) % 360; return [`hsl(${h},100%,80%)`, `hsl(${h + 18},92%,66%)`]; }
  return spiel.rgb.map(f => "rgb(" + f.map(Math.round).join() + ")");
}
let vorBild = 0;
function schleife() {
  if (!spiel || !spiel.laeuft) return;
  bild = requestAnimationFrame(schleife);
  uhrAbgleich();
  const t = liedZeit(), jetzt = performance.now(), dt = Math.min(0.05, (jetzt - vorBild) / 1000); vorBild = jetzt;
  const ns = spiel.noten;

  // Verpasste Kacheln
  const rest = spaet();
  for (let i = spiel.erste; i < ns.length && ns[i].t < t - rest; i++) if (!ns[i].stand) {
    ns[i].stand = 2; ns[i].wann = jetzt; spiel.verpasst++; serieWeg();
    spiel.text = { s:"Verpasst", farbe:"#d5d0e0", ab:jetzt }; hud();
  }
  while (spiel.erste < ns.length && ns[spiel.erste].stand && ns[spiel.erste].t < t - 1.5) spiel.erste++;

  // Weiche Werte: Glut und Farbe folgen der Serie, die Feder reagiert auf Treffer
  const sp = spiel, zu = 1 - Math.exp(-dt * 3), fe = sp.feder;
  sp.glut += (Math.min(1, sp.serie / 40) - sp.glut) * zu;
  zielFarben().forEach((f, k) => f.forEach((v, c) => sp.rgb[k][c] += (v - sp.rgb[k][c]) * zu));
  for (let k = 0; k < 4; k++) { const h = dt / 4; fe.v += (-420 * fe.x - 24 * fe.v) * h; fe.x += fe.v * h; }
  sp.zeigP += (sp.punkte - sp.zeigP) * (1 - Math.exp(-dt * 16)); if (sp.punkte - sp.zeigP < 1) sp.zeigP = sp.punkte;
  $("punkte").textContent = zahl(Math.round(sp.zeigP));
  if (!ruhig) $("punkte").style.transform = `scale(${1 + klemme(fe.x, -0.05, 0.22)})`;
  const [hell, satt] = kachelFarben();

  g.clearRect(0, 0, B, H);
  if (sp.pal) { g.fillStyle = `rgb(${sp.bgr})`; g.fillRect(0, 0, B, H); }
  // Glut hinter dem Feld, wächst mit der Serie
  if (sp.glut > 0.01) {
    const gy = sp.modus === "piano" ? H * LINIE : H * 0.55, rr = Math.max(B, H) * 0.62, v = g.createRadialGradient(B / 2, gy, 0, B / 2, gy, rr);
    v.addColorStop(0, satt); v.addColorStop(1, `rgba(${sp.bgr},0)`);
    g.globalAlpha = sp.glut * 0.3; g.fillStyle = v; g.fillRect(0, 0, B, H); g.globalAlpha = 1;
  }
  maleWelten(jetzt, dt);
  // Große Serienzahl im Hintergrund
  const aus = sp.serie > 1 ? 0 : 1 - (jetzt - (sp.serieAus || -1e4)) / 450, zahlS = sp.serie > 1 ? sp.serie : sp.letzteSerie;
  if (sp.serie > 1 || aus > 0) {
    g.save(); g.translate(B / 2, Math.max(H * 0.42, obenFrei + 92 * K + Math.min(feldB, H * 0.8) * 0.17) + (aus > 0 ? (1 - aus) * 24 : 0)); const z = ruhig ? 1 : 1 + klemme(fe.x, -0.05, 0.2) * 0.8; g.scale(z, z);
    g.globalAlpha = (0.13 + 0.12 * sp.glut + (sp.serie >= 50 ? 0.12 : 0)) * (aus > 0 ? aus : 1); g.fillStyle = hell; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = `600 ${Math.round(Math.min(feldB, H * 0.8) * 0.4)}px -apple-system, system-ui, sans-serif`; g.fillText(zahlS, 0, 0); g.restore(); g.globalAlpha = 1;
  }
  spiel.modus === "piano" ? malePiano(t, jetzt) : maleBoxen(t, jetzt);

  // Oben abdunkeln, damit Punkte und Serie über den Kacheln lesbar bleiben
  const oben = g.createLinearGradient(0, 0, 0, obenFrei + 50);
  oben.addColorStop(0, `rgba(${sp.bgr},.86)`); oben.addColorStop(0.7, `rgba(${sp.bgr},.8)`); oben.addColorStop(1, `rgba(${sp.bgr},0)`);
  g.fillStyle = oben; g.fillRect(0, 0, B, obenFrei + 50);

  // Ringe und Punkte, die vom Treffer aufsteigen
  sp.ringe = sp.ringe.filter(q => jetzt - q.ab < 420);
  if (!ruhig) for (const q of sp.ringe) {
    const v = (jetzt - q.ab) / 420, e = 1 - (1 - v) ** 3;
    g.globalAlpha = (1 - v) * 0.8; g.strokeStyle = MINT; g.lineWidth = 5 * (1 - v) + 0.5;
    g.beginPath(); g.arc(q.x, q.y, (26 + e * (q.gross ? 74 : 44)) * K, 0, 6.283); g.stroke();
  }
  sp.plus = sp.plus.filter(q => jetzt - q.ab < 620);
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = `600 ${20 * K}px -apple-system, system-ui, sans-serif`;
  for (const q of sp.plus) {
    const v = (jetzt - q.ab) / 620, e = 1 - (1 - v) ** 3;
    g.globalAlpha = 1 - v * v; g.fillStyle = q.perfekt ? "#ffffff" : "#ffe9b8"; g.fillText(q.s, q.x, q.y - (34 + e * 42) * K);
  }
  // Funken
  spiel.funken = spiel.funken.filter(f => jetzt - f.ab < 620);
  for (const f of spiel.funken) {
    f.x += f.vx * dt * K; f.y += f.vy * dt * K; f.vx *= 1 - 2.2 * dt; f.vy += (260 - 2.2 * f.vy) * dt;
    g.globalAlpha = 0.95 * (1 - (jetzt - f.ab) / 620); g.fillStyle = f.farbe; const fr = f.r * K * (1 - 0.6 * (jetzt - f.ab) / 620);
    if (f.stern) stern4(f.x, f.y, fr * 2.4); else { g.beginPath(); g.arc(f.x, f.y, fr, 0, 6.283); g.fill(); }
  }
  // Texte
  g.textAlign = "center"; g.textBaseline = "middle";
  if (spiel.text) {
    const a = (jetzt - spiel.text.ab) / 550;
    if (a < 1) { g.globalAlpha = 1 - a * a; g.fillStyle = spiel.text.farbe; g.font = `500 ${19 * K}px -apple-system, system-ui, sans-serif`; g.fillText(spiel.text.s, B / 2, obenFrei + 8); }
  }
  if (spiel.lob) {
    const a = jetzt - spiel.lob.ab, dauer = spiel.lob.dauer || 1300;
    if (a < dauer) {
      const v = klemme(a / 420, 0, 1), auf = ruhig ? 1 : 1 + Math.sin(v * Math.PI * 1.5) * 0.14 * (1 - v) - 0.35 * (1 - v) ** 3;  // federt kurz über und ruht dann
      g.save(); g.translate(B / 2, Math.max(H * 0.24, obenFrei + 48 * K)); g.scale(auf, auf); g.globalAlpha = klemme(a / 160, 0, 1) * klemme((dauer - a) / 500, 0, 1);
      g.fillStyle = "#ffffff"; g.font = `600 ${42 * K}px -apple-system, system-ui, sans-serif`; g.fillText(spiel.lob.s, 0, 0);
      g.fillStyle = hell; g.font = `500 ${18 * K}px -apple-system, system-ui, sans-serif`; g.fillText(spiel.lob.z, 0, 36 * K); g.restore();
    }
  }
  g.globalAlpha = 1;
  $("balken").style.transform = `scaleX(${klemme(t / spiel.ende, 0, 1)})`;
  if (t > spiel.ende) beenden();
}
function malePiano(t, jetzt) {
  const sb = feldB / 4, ly = H * LINIE;
  for (let s = 0; s < 4; s++) {                       // Druck-Schimmer unter dem Finger
    const a = 1 - (jetzt - spiel.druck[s]) / 260;
    if (a > 0) { g.globalAlpha = a * 0.1; g.fillStyle = LILA2; g.fillRect(feldX + s * sb, 0, sb, H); }
  }
  g.globalAlpha = 1; g.fillStyle = "rgba(255,255,255,.1)";
  for (let s = 0; s <= 4; s++) if ((s > 0 && s < 4) || feldX > 0) g.fillRect(feldX + s * sb - 0.5, 0, 1, H);
  const [hell, satt] = kachelFarben();
  for (let s = 0; s < 4; s++) {                       // Lichtstrahl nach „Perfekt“
    const a = 1 - (jetzt - spiel.strahl[s]) / 380; if (a <= 0 || !spiel.strahl[s]) continue;
    const v = g.createLinearGradient(0, ly, 0, ly - H * 0.5); v.addColorStop(0, "rgba(111,242,200,.26)"); v.addColorStop(1, "rgba(111,242,200,0)");
    g.globalAlpha = a * a; g.fillStyle = v; g.fillRect(feldX + s * sb, ly - H * 0.5, sb, H * 0.5);
  }
  g.fillStyle = hell; g.globalAlpha = 0.1 + 0.12 * spiel.glut; g.fillRect(feldX, ly - 7, feldB, 14);
  g.globalAlpha = 0.75; g.fillRect(feldX, ly - 1.5, feldB, 3); g.globalAlpha = 1;

  for (let i = spiel.erste; i < spiel.noten.length; i++) {
    const n = spiel.noten[i]; if (n.t - t > spiel.fall * 1.3) break;
    const x = feldX + n.spur * sb + 5, b = sb - 10; let y = kachelY(n, t), a = 1, sk = 1;
    if (n.stand === 1) { const v = (jetzt - n.wann) / 260; if (v >= 1) continue; a = 1 - v; sk = ruhig ? 1 : 1 + 0.16 * (1 - (1 - v) ** 3); y = kachelY(n, n.zeit); g.fillStyle = MINT; }
    else if (n.stand === 2) { const v = (jetzt - n.wann) / 500; if (v >= 1) continue; a = 0.8 * (1 - v); g.fillStyle = GRAU; }
    else { const [hell, satt] = kachelFarben(n.spur), v = g.createLinearGradient(0, y - kachelH / 2, 0, y + kachelH / 2); v.addColorStop(0, hell); v.addColorStop(1, satt);
      const sw = g.createLinearGradient(0, y - kachelH * 1.3, 0, y); sw.addColorStop(0, `rgba(${spiel.bgr},0)`); sw.addColorStop(1, satt);   // Schweif
      g.globalAlpha = 0.16; g.fillStyle = sw; g.fillRect(x + 8, y - kachelH * 1.3, b - 16, kachelH * 1.3);
      g.globalAlpha = 0.2; g.fillStyle = satt; rund(x - 5, y - kachelH / 2 - 5, b + 10, kachelH + 10, 21); g.fill(); g.fillStyle = v; }
    g.globalAlpha = a; rund(x - b * (sk - 1) / 2, y - kachelH * sk / 2, b * sk, kachelH * sk, 16); g.fill();
    if (!n.stand) { g.globalAlpha = 0.5; g.fillStyle = "#fff"; rund(x + 14, y - kachelH / 2 + 7, b - 28, 3, 1.5); g.fill(); }   // Lichtkante
  }
  g.globalAlpha = 1;
  if (matchMedia("(hover:hover) and (pointer:fine)").matches) {
    g.fillStyle = "#ffffff99"; g.font = "500 16px -apple-system, system-ui, sans-serif"; g.textAlign = "center";
    ["D", "F", "J", "K"].forEach((k, s) => g.fillText(k, feldX + (s + 0.5) * sb, H - 26));
  }
}
function maleBoxen(t, jetzt) {
  const f = boxFlaeche(); let bis = spiel.erste;
  while (bis < spiel.noten.length && spiel.noten[bis].t - t <= spiel.fall) bis++;
  for (let i = bis - 1; i >= spiel.erste; i--) {       // das nächste Kästchen liegt oben
    const n = spiel.noten[i], x = f.x + n.x * f.b, y = f.y + n.y * f.h, rest = klemme((n.t - t) / spiel.fall, 0, 1);
    let a = 1, gr = boxG; const [hell, satt] = kachelFarben(i % 4);
    const v0 = g.createLinearGradient(0, y - gr / 2, 0, y + gr / 2); v0.addColorStop(0, hell); v0.addColorStop(1, satt); g.fillStyle = v0;
    if (n.stand === 1) { const v = (jetzt - n.wann) / 260; if (v >= 1) continue; a = 1 - v; gr *= ruhig ? 1 : 1 + 0.3 * (1 - (1 - v) ** 3); g.fillStyle = MINT; }
    else if (n.stand === 2) { const v = (jetzt - n.wann) / 400; if (v >= 1) continue; a = 0.8 * (1 - v); g.fillStyle = GRAU; }
    else {
      const v = klemme((1 - rest) * spiel.fall / 0.16, 0, 1), e = 1 - (1 - v) ** 3;   // weiches Aufploppen
      a = e * (0.5 + 0.5 * klemme((1 - rest) * 1.6, 0, 1)); gr *= 0.6 + 0.4 * e;
      const rg = boxG * (1 + 1.1 * rest) + 6;
      g.globalAlpha = e * (0.35 + 0.65 * (1 - rest)); g.strokeStyle = rest < PERFEKT / spiel.fall ? MINT : hell; g.lineWidth = 3;
      rund(x - rg / 2, y - rg / 2, rg, rg, 20 + 10 * rest); g.stroke();
    }
    g.globalAlpha = a; rund(x - gr / 2, y - gr / 2, gr, gr, 18); g.fill();
  }
  g.globalAlpha = 1;
}

/* --- Pause, Ende, Wechsel der Ansichten --- */
function zeige(was) {
  for (const id of ["menue", "spiel", "pause", "ergebnis"]) $(id).hidden = !(id === was || (id === "spiel" && was === "pause"));
}
function pausieren() {
  if (!spiel || !spiel.laeuft) return;
  spiel.pos = liedZeit(); spiel.laeuft = false; stoppen(); cancelAnimationFrame(bild); zeige("pause");
}
async function fortsetzen() {
  if (!spiel || spiel.laeuft) return;
  await ac.resume(); if (!spiel || spiel.laeuft) return;
  zeige("spiel");
  // 1,5 s zurück zum Reinkommen; schon gewertete Kacheln bleiben gewertet
  const pos = spiel.pos - 1.5; pos > 0 ? abspielen(pos, 0.15) : abspielen(0, Math.min(1.8, 0.15 - pos));
}
function verlassen() { stoppen(); cancelAnimationFrame(bild); spiel = null; listeZeigen(); zeige("menue"); }
async function beenden() {
  const sp = spiel; sp.laeuft = false; cancelAnimationFrame(bild); stoppen();
  const alt = sp.song.rekord, neu = sp.punkte > (alt ? alt.punkte : 0);
  $("eTitel").textContent = `${titel(sp.song.name)} · ${STUFEN[sp.stufe].name}`;
  const quote = (sp.perfekt + 0.5 * sp.gut) / sp.noten.length, sterne = quote >= 0.9 ? 3 : quote >= 0.7 ? 2 : quote >= 0.4 ? 1 : 0;
  ergebnisZeigen(sp.punkte, sterne, neu);
  $("eRekord").textContent = neu ? "Neuer Rekord" : alt ? `Rekord ${zahl(alt.punkte)}` : ""; $("eRekord").classList.toggle("neu", neu);
  $("ePerfekt").textContent = sp.perfekt; $("eGut").textContent = sp.gut; $("eVerpasst").textContent = sp.verpasst;
  $("eDaneben").textContent = sp.daneben; $("eSerie").textContent = zahl(sp.maxSerie) + (weltVon(sp.maxSerie) >= 0 ? ` · ${WELTEN[weltVon(sp.maxSerie)].name}` : "");
  zeige("ergebnis");
  if (window.Konto) Konto.buchen(Math.round(quote * 100) + sterne * 20, 1, sterne >= 2 ? 1 : 0);
  if (neu && sp.song.fest) { sp.song.rekord = { punkte: sp.punkte, modus: sp.modus, stufe: sp.stufe }; (einst.rekorde = einst.rekorde || {})[sp.song.id] = sp.song.rekord; merken(); }
  else if (neu) { sp.song.rekord = { punkte: sp.punkte, modus: sp.modus, stufe: sp.stufe }; try { await lager.info(sp.song); } catch (f) { console.error(f); } }
}
function ergebnisZeigen(punkte, sterne, neu) {
  const st = $("sterne"); st.setAttribute("aria-label", `${sterne} von 3 Sternen`);
  st.innerHTML = [0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < sterne ? "voll" : ""}" style="animation-delay:${0.25 + i * 0.22}s"><path d="M12 2.2c.5 0 .9.3 1.1.7l2.4 5 5.5.8c1 .1 1.4 1.3.7 2l-4 3.9 1 5.4c.1 1-.9 1.7-1.8 1.3L12 18.7l-4.9 2.6c-.9.4-1.9-.3-1.8-1.3l1-5.4-4-3.9c-.7-.7-.3-1.9.7-2l5.5-.8 2.4-5c.2-.4.6-.7 1.1-.7z"/></svg>`).join("");
  // Punkte zählen hoch
  const ab = performance.now(), dauer = ruhig ? 1 : 900;
  (function zaehl() {
    if ($("ergebnis").hidden && performance.now() - ab > 100) return;
    const v = klemme((performance.now() - ab) / dauer, 0, 1); $("ePunkte").textContent = zahl(Math.round(punkte * (1 - (1 - v) ** 4)));
    if (v < 1) requestAnimationFrame(zaehl);
  })();
  // Einmaliger Funkenkranz bei neuem Rekord
  if (neu && !ruhig) for (let i = 0; i < 28; i++) {
    const b = document.createElement("b"), w = i / 28 * 6.283, d = 90 + Math.random() * 90; st.append(b);
    b.style.background = ["var(--mint)", "var(--rosa)", "var(--lila-hell)", "#ffffff"][i % 4];
    b.animate([{ transform:"translate(0,0) scale(1)", opacity:0 }, { opacity:1, offset:0.1 }, { transform:`translate(${Math.cos(w) * d}px,${Math.sin(w) * d * 0.8}px) scale(.2)`, opacity:0 }],
      { duration:1100, delay:750, easing:"cubic-bezier(.15,.8,.3,1)", fill:"both" });
  }
}
$("hilfe").onclick = () => { if (window.Lernen) Lernen.zeige(); };
$("start").onclick = () => starten(true);
$("nochmal").onclick = $("neustart").onclick = () => starten(false);   // beim Wiederholen direkt los
$("pauseBtn").onclick = pausieren; $("weiter").onclick = fortsetzen;
$("abbruch").onclick = $("zurueck").onclick = verlassen;
document.addEventListener("visibilitychange", () => { if (document.hidden) pausieren(); });

/* =====================================================================
   8. LOS
   ===================================================================== */
(async () => {
  listeZeigen();
  await dbOeffnen(); let kaputt = !db;
  try { songs = [...await lager.alle(), ...eingebaut]; } catch (f) { console.error(f); kaputt = true; }
  if (kaputt) meldung(einst.anzahl ? "Der Songspeicher lässt sich gerade nicht öffnen. Deine Songs sind vermutlich noch da: Schließ das Spiel ganz und öffne es neu." : "Der Browser erlaubt hier kein Speichern. Sichere deine Songs als ZIP, bevor du das Spiel schließt.", true);
  else if (!eigene().length && einst.anzahl) meldung(`Dein Gerät hat ${einst.anzahl === 1 ? "den gespeicherten Song" : `die ${einst.anzahl} gespeicherten Songs`} gelöscht. Wenn du eine ZIP-Sicherung hast, füge sie einfach hinzu.`, true);
  else geladen = true;
  if (!kaputt) { geladen = true; try { navigator.storage.persist().catch(() => {}); } catch {} }
  listeZeigen(); coverNachholen(); if (window.Lernen) Lernen.erst();
})();
})();
