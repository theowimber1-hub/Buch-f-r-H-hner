// Hühnerbuch – Konto, Einladungen und Abgleich zwischen Handys (Google Firebase)
//
// Die App selbst (index.html) arbeitet weiter mit dem Zustand S und speichert ihn in localStorage.
// Diese Datei hängt sich über window.HB (Zugriff auf S, render, toast …) und window.Cloud
// (Aufrufe der App wie "inc", "note", "hens" …) an. Lädt sie nicht (z. B. alte Offline-Kopie),
// läuft die App wie früher nur auf dem Handy.
//
// Datenmodell in Firestore:
//   users/{uid}                        { stall }
//   stalls/{stallId}                   { name, hens, colors[], groups[], stamms[], owner, members[], memberInfo{uid:{email,joined}}, created }
//                                        colors: Eierfarben [{ id, name, hex, note, off? }]
//                                        groups: Ställe/Gruppen [{ id, name, hens: [{ id, name, nr }] }]
//                                        stamms: Zuchtstämme [{ id, name, hahn, hens: [hennen-id], note, z, f }] (z/f = Kennzeichen: Buchstabe als Zahl, Farbe)
//   stalls/{stallId}/days/{YYYY-MM-DD} { e: { <farbId>: anzahl }, n: "Notiz" }
//   stalls/{stallId}/broods/{id}       { name, eggs, start, end, chicks, clear, dead, art, days, stamm, stall }
//                                        lots: Posten je Stamm [{ s, n, e, g, f, a, c, ei? }] (siehe index.html), eggs/clear/dead/chicks
//                                        sind dann die Summen daraus (für ältere App-Versionen)
//                                        clear/dead = beim Schieren aussortiert (unbefruchtet/abgestorben),
//                                        art = Tierart (Brutdauer; „eigen“ → days), stamm = id aus stamms,
//                                        stall = alt (früher Zuordnung zum Stall), bleibt nur erhalten
//   stalls/{stallId}/broods/sammel-{stammId} { sammel: true, stamm, eier: { <id>: { d, n, g } } }
//                                        gesammelte Bruteier eines Stamms. Liegt bewusst bei den Bruten: dafür müssen die
//                                        Regeln nicht geändert werden, und ältere App-Versionen überspringen es (kein start).
//   stalls/{stallId}/broods/eier-{brutId} { einzeln: true, brut, e: { <id>: { nr, s, d, g, f, a, c } } }
//                                        nummerierte Eier einer Brut, ebenfalls ohne start (siehe oben).
//   stalls/{stallId}/broods/kasse-{jahr} { kasse: true, jahr, e: { <id>: { d, t, k, n, kg, p, c } } }
//   stalls/{stallId}/broods/kasse-preis  { kasse: true, preis: { z, s } }
//                                        Einnahmen/Ausgaben und Normalpreis der Eier, auch hier ohne start.
//   stalls/{stallId}/broods/tiere        { tiere: true, e: { <id>: { r, w, v, n, b, s, e, h, sn, bn, en, va, d } } }
//                                        Nachzucht: beringte Tiere mit Herkunft, ebenfalls ohne start.
//   stalls/{stallId}/invites/{token}   { by, expires }   – einmalig, 7 Tage gültig
// Die Regeln dazu stehen in firestore.rules.

import { initializeApp } from "./firebase/firebase-app.js";
import {
  initializeAuth, indexedDBLocalPersistence, browserLocalPersistence,
  createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut,
  onAuthStateChanged, sendPasswordResetEmail,
} from "./firebase/firebase-auth.js";
import {
  initializeFirestore, persistentLocalCache, persistentMultipleTabManager,
  doc, collection, onSnapshot, setDoc, updateDoc, deleteDoc, writeBatch,
  increment, arrayUnion, arrayRemove, deleteField, getDoc, getDocs, Timestamp,
} from "./firebase/firebase-firestore.js";

// Nicht geheim: steht in jeder Firebase-Web-App öffentlich. Geschützt wird über Konto + firestore.rules.
const firebaseConfig = {
  apiKey: "AIzaSyAypCyr0eK0z5Gjg6zPnqkIrKZva-ujMAc",
  authDomain: "huehnerbuch.firebaseapp.com",
  projectId: "huehnerbuch",
  storageBucket: "huehnerbuch.firebasestorage.app",
  messagingSenderId: "440558272810",
  appId: "1:440558272810:web:ba9e6b9b71e34a335d1e53",
};

const HB = window.HB, Cloud = window.Cloud;
Cloud.loaded = true;
const app = initializeApp(firebaseConfig);
// Ohne Popup/Redirect-Teil: lädt nichts von fremden Seiten nach und funktioniert offline.
const auth = initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] });
const db = initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) });

const INVITE_KEY = "huehnerbuch.einladung";
const BACKUP_KEY = "huehnerbuch.v1.vorher";
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

let user = null, stallId = null, unsubs = [], connecting = false;
let stallInfo = { owner: null, members: [], memberInfo: {} };
let status = { pending: false, offline: false };
let loaded = { stall: false, days: false, broods: false };
const pendingNotes = new Map(), noteTimers = new Map();
// Farben und Ställe werden (wie der Name) verzögert gesendet, damit nicht jeder Tastendruck einzeln rausgeht.
const pendingFields = new Map(), fieldTimers = new Map();
let nameTimer = null, lastInvite = null;

/* ---------- Kleinkram ---------- */
const stallRef = () => doc(db, "stalls", stallId);
const dayRef = k => doc(db, "stalls", stallId, "days", k);
const broodRef = id => doc(db, "stalls", stallId, "broods", id);
const sammelRef = sid => broodRef("sammel-" + sid);
const sammelDoc = (sid, eier) => ({ sammel: true, stamm: sid, eier });
const eierRef = bid => broodRef("eier-" + bid);
const eierDoc = (bid, e) => ({ einzeln: true, brut: bid, e });
const kasseRef = j => broodRef("kasse-" + j);
const kasseDoc = (j, e) => ({ kasse: true, jahr: j, e });
const yearOf = d => +d.slice(0, 4);
const tiereRef = () => broodRef("tiere");
// Kasse und Nachzucht als Liste [Dokument, Inhalt]: Kasse je Jahr eins, dazu Normalpreis und Tiere
function extraDocs(s) {
  const by = {}, p = s.preis || {};
  for (const id in s.kasse || {}) { const j = yearOf(s.kasse[id].d); (by[j] = by[j] || {})[id] = s.kasse[id]; }
  const l = Object.keys(by).map(j => [kasseRef(j), kasseDoc(+j, by[j])]);
  if (p.z != null || p.s != null) l.push([kasseRef("preis"), { kasse: true, preis: p }]);
  if (Object.keys(s.tiere || {}).length) l.push([tiereRef(), { tiere: true, e: s.tiere }]);
  return l;
}
const esc = HB.esc;
const S = () => HB.S;
function randomToken() {
  const b = crypto.getRandomValues(new Uint8Array(24));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function hasLocalData(s) { return Object.keys(s.days || {}).length > 0 || (s.broods || []).length > 0 || Object.keys(s.sammel || {}).length > 0 || Object.keys(s.kasse || {}).length > 0 || Object.keys(s.tiere || {}).length > 0; }
function cleanDay(r) {
  const e = {};
  for (const c in (r && r.e) || {}) if (r.e[c] > 0) e[c] = r.e[c];
  return { e, n: (r && typeof r.n === "string") ? r.n : "" };
}
function cleanBrood(b) {
  const n = v => Number.isInteger(v) && v >= 0 ? v : null, str = v => typeof v === "string" ? v.slice(0, 40) : null;
  return { name: typeof b.name === "string" ? b.name : "", eggs: b.eggs ?? null, start: b.start, end: b.end ?? null, chicks: b.chicks ?? null,
           clear: n(b.clear) || 0, dead: n(b.dead) || 0, art: str(b.art) || "huhn", days: n(b.days), stamm: str(b.stamm), stall: str(b.stall),
           ...(Array.isArray(b.lots) ? { lots: HB.cleanLots(b.lots) } : {}) };
}
function fail(e) {
  console.error(e);
  if (e && e.code === "permission-denied") lost();
  else HB.toast("Abgleich hat nicht geklappt – wird später erneut versucht");
}
function authMsg(e) {
  switch (e && e.code) {
    case "auth/email-already-in-use": return "Für diese E-Mail gibt es schon ein Konto. Tippe unten auf „Ich habe schon ein Konto“.";
    case "auth/invalid-email": return "Die E-Mail-Adresse stimmt so nicht. Bitte nochmal prüfen.";
    case "auth/missing-password": return "Bitte ein Passwort eingeben.";
    case "auth/weak-password": return "Das Passwort braucht mindestens 6 Zeichen.";
    case "auth/invalid-credential": case "auth/wrong-password": case "auth/user-not-found": case "auth/invalid-login-credentials":
      return "E-Mail oder Passwort stimmt nicht.";
    case "auth/network-request-failed": return "Keine Internetverbindung. Bitte mit Internet nochmal versuchen.";
    case "auth/too-many-requests": return "Zu viele Versuche. Bitte ein paar Minuten warten.";
    case "auth/user-disabled": return "Dieses Konto ist gesperrt.";
    default: return "Das hat leider nicht geklappt" + (e && e.code ? ` (${e.code})` : "") + ".";
  }
}

/* ---------- Einladungslink ---------- */
function readInvite() {
  const p = new URLSearchParams(location.search);
  const raw = p.get("invite");
  if (raw !== null) {
    p.delete("invite");
    const q = p.toString();
    history.replaceState(null, "", location.pathname + (q ? "?" + q : ""));
    const m = /^([A-Za-z0-9]{10,40})~([A-Za-z0-9_-]{20,64})$/.exec(raw);
    if (m) { try { localStorage.setItem(INVITE_KEY, JSON.stringify({ stall: m[1], token: m[2] })); } catch (e) {} return { stall: m[1], token: m[2] }; }
    HB.toast("Der Einladungslink ist unvollständig – bitte nochmal schicken lassen");
  }
  try { const v = JSON.parse(localStorage.getItem(INVITE_KEY)); if (v && v.stall && v.token) return v; } catch (e) {}
  return null;
}
let invite = readInvite();
function clearInvite() { invite = null; try { localStorage.removeItem(INVITE_KEY); } catch (e) {} }

/* ---------- Anmeldefenster ---------- */
let ov = null, mode = "start", busy = false, errTxt = "";
function showLogin(m) {
  mode = m || (mode === "wait" ? "start" : mode);
  if (!ov) { ov = document.createElement("div"); ov.className = "overlay login"; ov.style.zIndex = 70; document.body.appendChild(ov); }
  const s = S(), local = hasLocalData(s) && !s.cloud;
  const offline = !navigator.onLine;
  const head = invite
    ? `<h1>Du bist eingeladen! 🐔</h1><p>Jemand möchte sein Hühnerbuch mit dir teilen. Erstelle einmal ein Konto mit deiner E-Mail-Adresse – danach siehst du alle Einträge und kannst selbst Eier eintragen.</p>`
    : local
    ? `<h1>Neu: Hühnerbuch auf mehreren Handys</h1><p>Erstelle einmal ein Konto. Deine bisherigen Einträge werden übernommen und sicher gespeichert. Danach kannst du andere einladen, die dann mit eintragen.</p>`
    : `<h1>Willkommen beim Hühnerbuch</h1><p>Erstelle ein Konto für deinen Stall – oder melde dich an, wenn du schon eins hast.</p>`;
  const err = errTxt ? `<div class="banner" style="cursor:default;text-align:left">⚠️ <span>${esc(errTxt)}</span></div>` : "";
  const offl = offline ? `<div class="banner" style="cursor:default;text-align:left">📶 <span>Gerade kein Internet. Für die Anmeldung brauchst du einmal Internet – danach geht alles auch offline.</span></div>` : "";
  const field = (id, label, type, ac, extra = "") =>
    `<label class="f" for="${id}" style="text-align:left">${label}</label><input type="${type}" id="${id}" autocomplete="${ac}" ${extra} style="margin-bottom:10px">`;
  const pw = (id, label, ac) => field(id, label, "password", ac, `class="pw"`);
  const show = `<label style="display:flex;gap:8px;align-items:center;justify-content:flex-start;margin:0 0 6px;font-size:14px;color:var(--ink2)"><input type="checkbox" id="lgShow"> Passwort anzeigen</label>`;
  let body = "";
  if (mode === "wait") {
    body = `<p style="margin-top:10px">Einen Moment, dein Hühnerbuch wird eingerichtet …</p>`;
  } else if (mode === "start") {
    body = `${offl}${err}
      <button class="btn primary" data-lg="go-signup">Konto erstellen</button>
      <button class="btn" data-lg="go-login">Ich habe schon ein Konto</button>
      ${offline && !invite ? `<button class="linkbtn" data-lg="later" style="margin-top:12px">Erstmal ohne Anmeldung weiter</button>` : ""}
      <p class="hint" style="margin-top:14px">Du musst dich nur dieses eine Mal anmelden.</p>`;
  } else if (mode === "signup") {
    body = `${offl}${err}<form id="lgForm" style="text-align:left">
      ${field("lgMail", "Deine E-Mail-Adresse", "email", "email", `inputmode="email" autocapitalize="off"`)}
      ${pw("lgPw", "Neues Passwort (mind. 6 Zeichen)", "new-password")}
      ${pw("lgPw2", "Passwort wiederholen", "new-password")}
      ${show}
      <button class="btn primary" type="submit" ${busy ? "disabled" : ""}>${busy ? "Einen Moment …" : "Konto erstellen"}</button></form>
      <button class="linkbtn" data-lg="go-login" style="margin-top:10px">Ich habe schon ein Konto</button>
      <button class="linkbtn" data-lg="go-start">zurück</button>
      <p class="hint" style="margin-top:10px">Merk dir das Passwort gut, z. B. auf einem Zettel. Die E-Mail-Adresse brauchst du, falls du es einmal vergisst.</p>`;
  } else if (mode === "login") {
    body = `${offl}${err}<form id="lgForm" style="text-align:left">
      ${field("lgMail", "E-Mail-Adresse", "email", "email", `inputmode="email" autocapitalize="off"`)}
      ${pw("lgPw", "Passwort", "current-password")}
      ${show}
      <button class="btn primary" type="submit" ${busy ? "disabled" : ""}>${busy ? "Einen Moment …" : "Anmelden"}</button></form>
      <button class="linkbtn" data-lg="go-reset" style="margin-top:10px">Passwort vergessen?</button>
      <button class="linkbtn" data-lg="go-start">zurück</button>`;
  } else if (mode === "reset") {
    body = `${offl}${err}<form id="lgForm" style="text-align:left">
      <p style="text-align:left">Gib deine E-Mail-Adresse ein. Du bekommst dann eine E-Mail mit einem Link, über den du ein neues Passwort festlegen kannst.</p>
      ${field("lgMail", "E-Mail-Adresse", "email", "email", `inputmode="email" autocapitalize="off"`)}
      <button class="btn primary" type="submit" ${busy ? "disabled" : ""}>E-Mail schicken</button></form>
      <button class="linkbtn" data-lg="go-login" style="margin-top:10px">zurück zur Anmeldung</button>`;
  } else if (mode === "retry") {
    body = `${offl}${err}
      <button class="btn primary" data-lg="retry">Nochmal versuchen</button>
      <button class="linkbtn" data-lg="signout" style="margin-top:12px">Mit einem anderen Konto anmelden</button>`;
  } else if (mode === "resetdone") {
    body = `<p>📬 Die E-Mail ist unterwegs. Schau in dein Postfach (auch im Spam-Ordner), leg ein neues Passwort fest und melde dich dann hier an.</p>
      <button class="btn primary" data-lg="go-login">Zur Anmeldung</button>`;
  }
  const keepMail = ov.querySelector("#lgMail") ? ov.querySelector("#lgMail").value : "";
  ov.innerHTML = `<div class="welcome" style="width:100%">
    <svg class="hen" viewBox="0 0 120 100" aria-hidden="true"><use href="#hen"/></svg>${head}${body}</div>`;
  const mail = ov.querySelector("#lgMail"); if (mail && keepMail) mail.value = keepMail;
  const sh = ov.querySelector("#lgShow");
  if (sh) sh.onchange = () => ov.querySelectorAll("input.pw").forEach(i => i.type = sh.checked ? "text" : "password");
  const f = ov.querySelector("#lgForm");
  if (f) f.onsubmit = e => { e.preventDefault(); submit(); };
}
function hideLogin() { if (ov) { ov.remove(); ov = null; } errTxt = ""; busy = false; mode = "start"; }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-lg]");
  if (!b || !ov) return;
  const a = b.dataset.lg;
  errTxt = "";
  if (a === "later") { hideLogin(); if (!S().settings.welcomed) HB.welcome(); return; }
  if (a === "retry") { if (user) { showLogin("wait"); tryConnect(); } else showLogin("start"); return; }
  if (a === "signout") { signOut(auth).catch(() => {}); mode = "login"; return; }
  if (a.startsWith("go-")) showLogin(a.slice(3));
});
// Hinweis „kein Internet“ ein-/ausblenden (nur auf der Startseite, damit Eingaben nicht verloren gehen)
const netChange = () => { if (ov && (mode === "start" || mode === "retry")) showLogin(mode); };
window.addEventListener("online", netChange);
window.addEventListener("offline", netChange);

async function submit() {
  if (busy) return;
  const mail = (ov.querySelector("#lgMail").value || "").trim();
  const pw = ov.querySelector("#lgPw") ? ov.querySelector("#lgPw").value : "";
  if (!mail) { errTxt = "Bitte die E-Mail-Adresse eingeben."; return showLogin(mode); }
  if (mode === "signup") {
    if (pw.length < 6) { errTxt = "Das Passwort braucht mindestens 6 Zeichen."; return showLogin(mode); }
    if (pw !== ov.querySelector("#lgPw2").value) { errTxt = "Die beiden Passwörter sind nicht gleich."; return showLogin(mode); }
  }
  busy = true; errTxt = ""; showLogin(mode);
  try {
    if (mode === "signup") await createUserWithEmailAndPassword(auth, mail, pw);
    else if (mode === "login") await signInWithEmailAndPassword(auth, mail, pw);
    else if (mode === "reset") { await sendPasswordResetEmail(auth, mail); busy = false; return showLogin("resetdone"); }
    // weiter geht es in onAuthStateChanged
  } catch (e) {
    busy = false; errTxt = authMsg(e); showLogin(mode);
  }
}

/* ---------- Anmelden / Verbinden ---------- */
const offlineImpl = {}; // nicht angemeldet: alles bleibt nur auf dem Handy

onAuthStateChanged(auth, async u => {
  if (!u) {
    user = null; stopListeners(); Cloud.user = null;
    Cloud.q = []; Cloud.impl = offlineImpl;
    HB.render();
    showLogin(mode === "wait" ? "start" : mode);
    return;
  }
  user = u; Cloud.user = { email: u.email, uid: u.uid };
  await tryConnect();
});
async function tryConnect() {
  try { await connect(); }
  catch (e) {
    console.error(e);
    connecting = false;
    errTxt = e && e.hbMsg ? e.hbMsg
      : navigator.onLine ? "Das Einrichten hat nicht geklappt. Bitte nochmal versuchen."
      : "Keine Internetverbindung. Bitte mit Internet nochmal versuchen.";
    showLogin("retry");
  }
}

async function connect() {
  if (connecting) return; connecting = true;
  const uid = user.uid, s = S();
  const known = s.cloud && s.cloud.uid === uid && s.cloud.stall ? s.cloud.stall : null;

  // 1) Welcher Stall?
  let sid = known;
  if (!sid) {
    if (ov) showLogin("wait");
    const snap = await getDoc(doc(db, "users", uid));
    sid = snap.exists() ? snap.data().stall || null : null;
  }

  // 2) Einladung annehmen?
  if (invite && invite.stall !== sid) {
    if (sid && !confirm("Du bist schon in einem anderen Hühnerbuch angemeldet.\nZum Hühnerbuch aus der Einladung wechseln?")) {
      clearInvite();
    } else {
      if (ov) showLogin("wait");
      await join(invite.stall, invite.token);
      sid = invite.stall; clearInvite();
      await keepLocal(sid, true);
      S().settings.welcomed = true;
      HB.toast("Willkommen im Hühnerbuch! 🐔");
    }
  } else if (invite) clearInvite();

  // 3) Noch gar kein Stall: neuen anlegen und bisherige Daten übernehmen
  let created = false;
  if (!sid) {
    if (ov) showLogin("wait");
    sid = await createStall();
    created = true;
  } else if (!known) {
    await keepLocal(sid, false);
  }

  stallId = sid;
  S().cloud = { uid, stall: sid };
  HB.save();

  // 4) Was vor dem Start eingetippt wurde, jetzt hochschicken; dann zuhören
  Cloud.impl = cloudImpl;
  const q = Cloud.q; Cloud.q = [];
  if (known) q.forEach(([op, a]) => cloudImpl[op] && cloudImpl[op](...a));
  startListeners();
  connecting = false;
  hideLogin();
  HB.render();
  if (created && !S().settings.welcomed) HB.welcome();
}

// Lokale Daten, die noch nie abgeglichen wurden, beim Anmelden an einem bestehenden Stall
async function keepLocal(sid, joined) {
  const s = S();
  if (s.cloud || !hasLocalData(s)) return;
  const n = Object.keys(s.days).length;
  if (confirm(`Auf diesem Handy sind schon ${n} Tage eingetragen.\n\nSollen diese Eier zum gemeinsamen Hühnerbuch dazugezählt werden?\n\n(„Abbrechen“ = nicht übernehmen, sie werden nur zur Sicherheit aufgehoben.)`)) {
    stallId = sid;
    const ops = [];
    for (const k of Object.keys(s.days)) {
      if (!DAY_RE.test(k)) continue;
      const r = cleanDay(s.days[k]), e = {};
      for (const c in r.e) e[c] = increment(r.e[c]);
      const data = { e };
      if (r.n) data.n = r.n;
      ops.push(b => b.set(dayRef(k), data, { merge: true }));
    }
    for (const br of s.broods) ops.push(b => b.set(broodRef(br.id), cleanBrood(br)));
    for (const sid in s.sammel || {}) ops.push(b => b.set(sammelRef(sid), sammelDoc(sid, s.sammel[sid]), { merge: true }));
    for (const bid in s.eier || {}) ops.push(b => b.set(eierRef(bid), eierDoc(bid, s.eier[bid])));
    for (const [ref, data] of extraDocs(s)) ops.push(b => b.set(ref, data, { merge: true }));
    await commitChunks(ops);
  } else {
    try { localStorage.setItem(BACKUP_KEY, JSON.stringify(s)); } catch (e) {}
  }
  if (!joined) s.settings.welcomed = true;
}

async function join(sid, token) {
  if (!navigator.onLine) throw Object.assign(new Error("offline"), { hbMsg: "Für die Einladung brauchst du einmal Internet." });
  const uid = user.uid;
  const b = writeBatch(db);
  b.update(doc(db, "stalls", sid), {
    members: arrayUnion(uid),
    [`memberInfo.${uid}`]: { email: user.email || "", joined: Timestamp.now() },
    joinToken: token,
  });
  b.delete(doc(db, "stalls", sid, "invites", token));
  b.set(doc(db, "users", uid), { stall: sid });
  try { await b.commit(); }
  catch (e) {
    clearInvite();
    throw Object.assign(e, { hbMsg: "Die Einladung ist abgelaufen oder wurde schon benutzt. Bitte lass dir einen neuen Link schicken." });
  }
}

async function createStall() {
  if (!navigator.onLine) throw Object.assign(new Error("offline"), { hbMsg: "Für das Einrichten brauchst du einmal Internet." });
  const uid = user.uid, s = S();
  const ref = doc(collection(db, "stalls"));
  const b = writeBatch(db);
  b.set(ref, {
    name: s.settings.name || "Hühnerbuch",
    hens: s.hens,
    colors: s.colors,
    groups: s.groups,
    stamms: s.stamms,
    owner: uid,
    members: [uid],
    memberInfo: { [uid]: { email: user.email || "", joined: Timestamp.now() } },
    created: Timestamp.now(),
  });
  b.set(doc(db, "users", uid), { stall: ref.id });
  await b.commit();
  // bisherige Einträge übernehmen
  stallId = ref.id;
  const ops = [];
  for (const k of Object.keys(s.days)) if (DAY_RE.test(k)) { const r = cleanDay(s.days[k]); ops.push(bb => bb.set(dayRef(k), r)); }
  for (const br of s.broods) ops.push(bb => bb.set(broodRef(br.id), cleanBrood(br)));
  for (const sid in s.sammel || {}) ops.push(bb => bb.set(sammelRef(sid), sammelDoc(sid, s.sammel[sid])));
  for (const bid in s.eier || {}) ops.push(bb => bb.set(eierRef(bid), eierDoc(bid, s.eier[bid])));
  for (const [ref, data] of extraDocs(s)) ops.push(bb => bb.set(ref, data));
  await commitChunks(ops);
  return ref.id;
}

async function commitChunks(ops) {
  for (let i = 0; i < ops.length; i += 400) {
    const b = writeBatch(db);
    ops.slice(i, i + 400).forEach(f => f(b));
    await b.commit();
  }
}

/* ---------- Zuhören: Änderungen von allen Handys ---------- */
function stopListeners() { unsubs.forEach(u => u()); unsubs = []; stallId = null; loaded = { stall: false, days: false, broods: false }; }
function startListeners() {
  unsubs.forEach(u => u()); unsubs = [];
  const opt = { includeMetadataChanges: true };
  unsubs.push(onSnapshot(stallRef(), opt, snap => {
    if (!snap.exists()) return lost();
    const x = snap.data(), s = S();
    if (typeof x.name === "string") s.settings.name = x.name;
    if (Array.isArray(x.hens) && x.hens.length) s.hens = x.hens.filter(h => h && DAY_RE.test(h.from) && h.n > 0);
    // Eierfarben und Ställe: was hier gerade bearbeitet und noch nicht gesendet ist, nicht überschreiben
    if (!pendingFields.has("colors")) {
      const cols = Array.isArray(x.colors) ? x.colors.filter(c => c && c.id).map(HB.cleanColor) : [];
      if (cols.length) s.colors = cols;
      else if (!snap.metadata.fromCache) queueField("colors", s.colors); // Stall von vor dem Update: einmal hochladen
    }
    if (!pendingFields.has("groups")) {
      if (Array.isArray(x.groups)) s.groups = x.groups.filter(g => g && g.id).map(HB.cleanGroup);
      else if (!snap.metadata.fromCache && s.groups.length) queueField("groups", s.groups);
    }
    if (!pendingFields.has("stamms")) {
      if (Array.isArray(x.stamms)) s.stamms = x.stamms.filter(g => g && g.id).map(HB.cleanStamm);
      else if (!snap.metadata.fromCache && s.stamms.length) queueField("stamms", s.stamms);
    }
    stallInfo = { owner: x.owner, members: x.members || [], memberInfo: x.memberInfo || {} };
    if (!s.hens.length) s.hens = [{ from: HB.todayKey(), n: 6 }];
    if (!user || !stallInfo.members.includes(user.uid)) return lost();
    loaded.stall = true; done(snap);
  }, lostOrFail));
  unsubs.push(onSnapshot(collection(db, "stalls", stallId, "days"), opt, snap => {
    const days = {};
    snap.forEach(d => {
      if (!DAY_RE.test(d.id)) return;
      const r = cleanDay(d.data());
      if (pendingNotes.has(d.id)) r.n = pendingNotes.get(d.id);
      if (Object.keys(r.e).length || r.n) days[d.id] = r;
    });
    for (const [k, n] of pendingNotes) if (!days[k] && n) days[k] = { e: {}, n };
    S().days = days;
    loaded.days = true; done(snap);
  }, lostOrFail));
  unsubs.push(onSnapshot(collection(db, "stalls", stallId, "broods"), opt, snap => {
    const broods = [], sammel = {}, eier = {}, kasse = {};
    let preis = null, tiere = {};
    snap.forEach(d => {
      const x = d.data();
      if (x.sammel === true) { const m = HB.cleanEggs(x.eier); if (typeof x.stamm === "string" && Object.keys(m).length) sammel[x.stamm] = m; }
      else if (x.einzeln === true) { if (typeof x.brut === "string") eier[x.brut] = HB.cleanBrutEggs(x.e); }
      else if (x.tiere === true) tiere = HB.cleanTiere(x.e);
      else if (x.kasse === true) {
        if (x.preis) preis = x.preis;
        // Jahr prüfen: wird ein Eintrag in ein anderes Jahr verschoben, stehen kurz beide Fassungen da
        const m = HB.cleanKasse(x.e); for (const id in m) if (yearOf(m[id].d) === x.jahr) kasse[id] = m[id];
      }
      else if (DAY_RE.test(x.start)) broods.push({ id: d.id, ...cleanBrood(x) });
    });
    S().broods = broods; S().sammel = sammel; S().eier = eier; S().kasse = kasse; S().preis = HB.cleanPreis(preis); S().tiere = tiere;
    loaded.broods = true; done(snap);
  }, lostOrFail));
}
function done(snap) {
  const changed = snap.docChanges ? snap.docChanges().length > 0 : true;
  const st = { pending: snap.metadata.hasPendingWrites, offline: snap.metadata.fromCache };
  const stChanged = st.pending !== status.pending || st.offline !== status.offline;
  status = st;
  HB.save();
  if (changed || !snap.docChanges) HB.render();
  else if (stChanged) { const el = document.getElementById("clStatus"); if (el) el.innerHTML = statusTxt(); }
}
function lostOrFail(e) { if (e && e.code === "permission-denied") lost(); else console.error(e); }
let losing = false;
async function lost() {
  if (losing || !user) return; losing = true;
  stopListeners();
  alert("Du hast keinen Zugriff mehr auf dieses Hühnerbuch.\nDu wirst jetzt abgemeldet.");
  await logout(true);
  losing = false;
}
async function logout(silent) {
  stopListeners(); lastInvite = null;
  const name = S().settings.name;
  const fresh = HB.blank(); fresh.settings.welcomed = true; fresh.settings.name = name;
  HB.S = fresh; HB.save();
  pendingNotes.clear(); noteTimers.forEach(t => clearTimeout(t)); noteTimers.clear();
  pendingFields.clear(); fieldTimers.forEach(t => clearTimeout(t)); fieldTimers.clear();
  await signOut(auth).catch(() => {});
  if (!silent) HB.toast("Abgemeldet – deine Daten bleiben im Konto gespeichert");
}

/* ---------- Was die App schickt ---------- */
function sendNote(k) {
  clearTimeout(noteTimers.get(k)); noteTimers.delete(k);
  if (!pendingNotes.has(k) || !stallId) return;
  const n = pendingNotes.get(k);
  setDoc(dayRef(k), { n }, { merge: true }).catch(fail);
  pendingNotes.delete(k);
}
function sendField(key) {
  clearTimeout(fieldTimers.get(key)); fieldTimers.delete(key);
  if (!pendingFields.has(key) || !stallId) return;
  const v = pendingFields.get(key); pendingFields.delete(key);
  updateDoc(stallRef(), { [key]: v }).catch(fail);
}
function queueField(key, v) {
  pendingFields.set(key, JSON.parse(JSON.stringify(v)));
  clearTimeout(fieldTimers.get(key));
  fieldTimers.set(key, setTimeout(() => sendField(key), 800));
}
function flushAll() {
  for (const k of [...pendingNotes.keys()]) sendNote(k);
  for (const k of [...pendingFields.keys()]) sendField(k);
}
// App wird verlassen oder ins Hintergrund geschoben: Offenes sofort senden
document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && stallId) flushAll(); });

const cloudImpl = {
  inc(k, c, d) { if (DAY_RE.test(k)) setDoc(dayRef(k), { e: { [c]: increment(d) } }, { merge: true }).catch(fail); },
  note(k, n) {
    if (!DAY_RE.test(k)) return;
    pendingNotes.set(k, n);
    clearTimeout(noteTimers.get(k));
    noteTimers.set(k, setTimeout(() => sendNote(k), 800));
  },
  noteFlush() { for (const k of [...pendingNotes.keys()]) sendNote(k); },
  flush() { flushAll(); },
  colors(v) { queueField("colors", v); },
  groups(v) { queueField("groups", v); },
  stamms(v) { queueField("stamms", v); },
  hens(h) { updateDoc(stallRef(), { hens: h }).catch(fail); },
  name(v) { clearTimeout(nameTimer); nameTimer = setTimeout(() => updateDoc(stallRef(), { name: v }).catch(fail), 800); },
  brood(b) { setDoc(broodRef(b.id), cleanBrood(b)).catch(fail); },
  // Bruteier: jedes Ei einzeln, damit zwei Handys gleichzeitig sammeln können
  sammelSet(sid, eier) { setDoc(sammelRef(sid), sammelDoc(sid, eier), { merge: true }).catch(fail); },
  sammelDel(sid, ids) { setDoc(sammelRef(sid), sammelDoc(sid, Object.fromEntries(ids.map(id => [id, deleteField()]))), { merge: true }).catch(fail); },
  sammelDrop(sid) { deleteDoc(sammelRef(sid)).catch(fail); },
  // Eier in einer Brut: nur die geänderten Felder, damit zwei Personen gleichzeitig schieren können
  eggSet(bid, ch) { if (Object.keys(ch).length) setDoc(eierRef(bid), eierDoc(bid, ch), { merge: true }).catch(fail); },
  eggDel(bid, ids) { setDoc(eierRef(bid), eierDoc(bid, Object.fromEntries(ids.map(id => [id, deleteField()]))), { merge: true }).catch(fail); },
  broodDel(id) { deleteDoc(broodRef(id)).catch(fail); deleteDoc(eierRef(id)).catch(fail); },
  // Kasse: jeder Eintrag einzeln, alle Felder (auch null), damit beim Zusammenführen nichts Altes stehen bleibt
  kasseSet(id, x, oldD) {
    setDoc(kasseRef(yearOf(x.d)), kasseDoc(yearOf(x.d), { [id]: x }), { merge: true }).catch(fail);
    if (oldD && yearOf(oldD) !== yearOf(x.d)) this.kasseDel(id, oldD);
  },
  kasseDel(id, d) { setDoc(kasseRef(yearOf(d)), kasseDoc(yearOf(d), { [id]: deleteField() }), { merge: true }).catch(fail); },
  preis(p) { setDoc(kasseRef("preis"), { kasse: true, preis: p }).catch(fail); },
  // Nachzucht: jedes Tier einzeln mit allen Feldern
  tiereSet(id, x) { setDoc(tiereRef(), { tiere: true, e: { [id]: x } }, { merge: true }).catch(fail); },
  tiereDel(id) { setDoc(tiereRef(), { tiere: true, e: { [id]: deleteField() } }, { merge: true }).catch(fail); },
  // Backup wiederhergestellt: alles im Konto durch den Inhalt des Backups ersetzen
  async replaceAll() {
    const s = S();
    try {
      const [ds, bs] = await Promise.all([getDocs(collection(db, "stalls", stallId, "days")), getDocs(collection(db, "stalls", stallId, "broods"))]);
      const ops = [];
      ds.forEach(d => { if (!s.days[d.id]) ops.push(b => b.delete(d.ref)); });
      const sammel = s.sammel || {}, eier = s.eier || {}, extra = extraDocs(s);
      const keep = new Set([...s.broods.map(x => x.id), ...Object.keys(sammel).map(sid => "sammel-" + sid), ...Object.keys(eier).map(bid => "eier-" + bid), ...extra.map(([ref]) => ref.id)]);
      bs.forEach(d => { if (!keep.has(d.id)) ops.push(b => b.delete(d.ref)); });
      for (const k of Object.keys(s.days)) if (DAY_RE.test(k)) { const r = cleanDay(s.days[k]); ops.push(b => b.set(dayRef(k), r)); }
      for (const br of s.broods) ops.push(b => b.set(broodRef(br.id), cleanBrood(br)));
      for (const sid in sammel) ops.push(b => b.set(sammelRef(sid), sammelDoc(sid, sammel[sid])));
      for (const bid in eier) ops.push(b => b.set(eierRef(bid), eierDoc(bid, eier[bid])));
      for (const [ref, data] of extra) ops.push(b => b.set(ref, data));
      ops.push(b => b.update(stallRef(), { hens: s.hens, name: s.settings.name || "Hühnerbuch", colors: s.colors, groups: s.groups, stamms: s.stamms }));
      await commitChunks(ops);
    } catch (e) { fail(e); }
  },
  async wipe() {
    const s = S();
    try {
      const [ds, bs] = await Promise.all([getDocs(collection(db, "stalls", stallId, "days")), getDocs(collection(db, "stalls", stallId, "broods"))]);
      const ops = [];
      ds.forEach(d => ops.push(b => b.delete(d.ref)));
      bs.forEach(d => ops.push(b => b.delete(d.ref)));
      ops.push(b => b.update(stallRef(), { hens: s.hens, colors: s.colors, groups: s.groups, stamms: s.stamms }));
      await commitChunks(ops);
    } catch (e) { fail(e); }
  },
};

/* ---------- Karte unter „Stall“ ---------- */
function statusTxt() {
  if (status.pending) return "⏳ Noch nicht alles abgeglichen – passiert automatisch, sobald Internet da ist.";
  if (status.offline) return "📶 Gerade offline – Einträge werden gespeichert und später abgeglichen.";
  return "✓ Alles abgeglichen";
}
Cloud.card = () => {
  if (!user || !stallId) return "";
  const me = user.uid, isOwner = stallInfo.owner === me;
  const list = stallInfo.members.map(uid => {
    const info = stallInfo.memberInfo[uid] || {};
    const tags = [uid === me ? "du" : "", uid === stallInfo.owner ? "hat das Hühnerbuch angelegt" : ""].filter(Boolean).join(", ");
    const rm = isOwner && uid !== me ? `<button class="linkbtn" data-act="cl-remove" data-uid="${esc(uid)}">entfernen</button>` : "";
    return `<div class="past"><span>👤 ${esc(info.email || "unbekannt")}${tags ? ` <span class="hint">(${tags})</span>` : ""}</span>${rm}</div>`;
  }).join("");
  return `<section class="card">
    <h2 class="sec">Gemeinsam nutzen</h2>
    <div class="hint">Alle hier sehen dieselben Einträge und können selbst eintragen.</div>
    <div style="margin-top:8px">${list}</div>
    <button class="btn primary" data-act="cl-invite">Jemanden einladen</button>
    ${lastInvite ? `<div class="tile" style="margin-top:10px">
      <div class="hint" style="margin-bottom:6px">Diesen Link an die Person schicken (z. B. per WhatsApp):</div>
      <input type="text" id="clLink" readonly value="${esc(lastInvite)}" onclick="this.select()">
      <button class="btn small" data-act="cl-copy">Link kopieren</button></div>` : ""}
    <div class="hint" style="margin-top:6px">Der Link gilt 7 Tage und nur für eine Person. Die Person erstellt damit ihr eigenes Konto.</div>
    <hr class="soft">
    <div class="hint" id="clStatus">${statusTxt()}</div>
    <div class="hint" style="margin-top:4px">Angemeldet als <b style="color:var(--ink)">${esc(user.email || "")}</b></div>
    <button class="linkbtn" data-act="cl-logout" style="margin-top:6px">Abmelden</button>
  </section>`;
};
document.addEventListener("click", async e => {
  const el = e.target.closest("[data-act^='cl-']");
  if (!el || !user || !stallId) return;
  const act = el.dataset.act;
  if (act === "cl-invite") {
    if (!navigator.onLine) return HB.toast("Zum Einladen brauchst du Internet");
    el.disabled = true; el.textContent = "Link wird erstellt …";
    try {
      const token = randomToken();
      await setDoc(doc(db, "stalls", stallId, "invites", token), { by: user.uid, expires: Timestamp.fromMillis(Date.now() + 7 * 864e5) });
      const url = `${location.origin}${location.pathname}?invite=${stallId}~${token}`;
      const text = `Ich lade dich zu meinem Hühnerbuch ein 🐔\nTippe auf den Link (am besten in Chrome öffnen) und erstelle dein Konto:\n${url}`;
      lastInvite = url;
      if (navigator.share) {
        try { await navigator.share({ title: "Einladung zum Hühnerbuch", text }); HB.toast("Einladung verschickt ✓"); }
        catch (err) { /* abgebrochen: Link bleibt unten sichtbar */ }
      }
    } catch (err) { console.error(err); HB.toast("Einladung hat nicht geklappt – bitte nochmal versuchen"); }
    HB.render();
  } else if (act === "cl-copy") {
    const inp = document.getElementById("clLink");
    try { await navigator.clipboard.writeText(lastInvite); HB.toast("Link kopiert ✓"); }
    catch (err) { if (inp) { inp.focus(); inp.select(); } HB.toast("Link markiert – jetzt kopieren"); }
  } else if (act === "cl-remove") {
    const uid = el.dataset.uid, info = stallInfo.memberInfo[uid] || {};
    if (!confirm(`${info.email || "Diese Person"} wirklich entfernen?\nSie sieht danach keine Einträge mehr.`)) return;
    updateDoc(stallRef(), { members: arrayRemove(uid), [`memberInfo.${uid}`]: deleteField() })
      .then(() => HB.toast("Entfernt"), fail);
  } else if (act === "cl-logout") {
    if (!confirm("Wirklich abmelden?\n\nDeine Daten bleiben im Konto gespeichert. Danach musst du dich mit E-Mail und Passwort neu anmelden.")) return;
    flushAll();
    await logout(false);
  }
});
