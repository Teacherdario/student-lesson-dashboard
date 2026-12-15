/*
 * Smart Results · Talk with Power — join-token server for the live meeting room.
 * Runs as a free Cloudflare Worker. It keeps the LiveKit keys secret: the website
 * never sees them. It only gives a short-lived join token to people who are signed
 * in to the dashboard (it checks their Firebase login).
 *
 * Settings (Cloudflare → Worker → Settings → Variables and Secrets):
 *   LIVEKIT_URL         text    wss://YOUR-PROJECT.livekit.cloud
 *   LIVEKIT_API_KEY     secret  from LiveKit Cloud → Settings → API keys
 *   LIVEKIT_API_SECRET  secret  from the same place
 *   ALLOWED_ORIGINS     text    https://teacherdario.github.io   (comma separated)
 *   FIREBASE_PROJECT    text    teacher-dario
 *   AGENT_NAME          text    teacher-dario   (must match agent.py)
 *   TEACHER_EMAILS      text    emails that join as teacher (comma separated)
 *
 * Requests (POST, Authorization: Bearer <Firebase ID token>):
 *   { classId, name, cls? }                 -> { token, url, room, cls }  join a planned class
 *   { room, name, level, theme }            -> { token, url, room }   quick room (teacher only)
 *   { action: "leo", classId | code | room, cls? } -> { ok, already }  send Leo into the room
 *   { action: "create", title, theme, level } -> { code }             a student (or teacher) opens a
 *                                             practice session; classmates join with the code
 *   { code, name }                          -> { token, url, room, cls }  join a practice session
 *   { action: "sessions" }                  -> { sessions: [...] }     teacher: practice sessions open now
 * Practice sessions are LiveKit rooms "td-s-CODE" whose metadata holds the title/theme/level;
 * they close by themselves 15 minutes after everybody leaves. Leo is OFF in student sessions
 * until the teacher allows him ({ action: "leoallow", code, allow }); STUDENT_LEO = "on" allows him
 * in every student session.
 * Planned classes live in each invited student's roster/{uid}.liveclasses (Firestore). For a
 * student, this server reads that list with the student's own login, so only invited students
 * get in, only inside the class time window, and the level/theme/content come from the
 * teacher's plan (not from the page). The teacher sends the class in `cls`.
 * Leo is NOT sent automatically: students call him only when they want him, so the
 * free LiveKit credits are used only while he is in the class.
 */
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const enc = new TextEncoder();
const b64url = buf => { let s = ""; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
const b64urlJson = o => b64url(enc.encode(JSON.stringify(o)));
const fromB64url = s => { s = s.replace(/-/g, "+").replace(/_/g, "/"); while (s.length % 4) s += "="; const bin = atob(s); const u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };

/* ---------- Firebase ID token check (RS256, Google's public keys) ---------- */
let JWKS = null, JWKS_AT = 0;
async function googleKeys() {
  if (JWKS && Date.now() - JWKS_AT < 3600e3) return JWKS;
  const r = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
  if (!r.ok) throw new Error("cannot load Google keys");
  JWKS = (await r.json()).keys; JWKS_AT = Date.now(); return JWKS;
}
async function verifyFirebase(idToken, project) {
  const parts = String(idToken || "").split(".");
  if (parts.length !== 3) throw new Error("bad token");
  const head = JSON.parse(new TextDecoder().decode(fromB64url(parts[0])));
  const body = JSON.parse(new TextDecoder().decode(fromB64url(parts[1])));
  if (head.alg !== "RS256") throw new Error("bad alg");
  const jwk = (await googleKeys()).find(k => k.kid === head.kid);
  if (!jwk) throw new Error("unknown key");
  const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  const ok = await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, fromB64url(parts[2]), enc.encode(parts[0] + "." + parts[1]));
  const now = Math.floor(Date.now() / 1000);
  if (!ok) throw new Error("bad signature");
  if (body.aud !== project || body.iss !== "https://securetoken.google.com/" + project) throw new Error("wrong project");
  if (!(body.exp > now) || !(body.iat <= now + 60) || !body.sub) throw new Error("expired");
  return body; // { sub: uid, email, ... }
}

/* ---------- Call Leo: explicit agent dispatch (LiveKit server API) ---------- */
async function lkApi(env, method, body, room) {
  const now = Math.floor(Date.now() / 1000);
  const video = room ? { roomAdmin: true, room, roomCreate: true, roomList: true } : { roomCreate: true, roomList: true };
  const admin = await sign(env, { iss: env.LIVEKIT_API_KEY, sub: "td-token-server", nbf: now - 10, exp: now + 60, video });
  const host = String(env.LIVEKIT_URL).replace(/^ws/, "http").replace(/\/+$/, "");
  const r = await fetch(host + "/twirp/livekit." + method, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + admin }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j && j.msg) || ("LiveKit " + r.status));
  return j;
}
async function callLeo(env, room, meta) {
  const agentName = env.AGENT_NAME || "teacher-dario";
  // Already in the room (two students pressed at once)? Then do nothing.
  const list = await lkApi(env, "RoomService/ListParticipants", { room }, room).catch(() => ({ participants: [] }));
  const here = (list.participants || []).some(p => p.kind === "AGENT" || p.kind === 4);
  if (here) return { ok: true, already: true };
  await lkApi(env, "AgentDispatchService/CreateDispatch", { room, agentName, metadata: JSON.stringify(meta || {}) }, room);
  return { ok: true, already: false };
}

/* ---------- LiveKit access token (HS256 JWT) ---------- */
async function livekitToken(env, { identity, name, room, attributes }) {
  const now = Math.floor(Date.now() / 1000);
  const claims = {
    iss: env.LIVEKIT_API_KEY, sub: identity, nbf: now - 10, exp: now + 15 * 60, jti: identity + "-" + now,
    name, attributes,
    video: { roomJoin: true, room, canPublish: true, canSubscribe: true, canPublishData: true },
  };
  return sign(env, claims);
}
async function sign(env, claims) {
  const data = b64urlJson({ alg: "HS256", typ: "JWT" }) + "." + b64urlJson(claims);
  const key = await crypto.subtle.importKey("raw", enc.encode(env.LIVEKIT_API_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return data + "." + b64url(await crypto.subtle.sign("HMAC", key, enc.encode(data)));
}

function cors(env, origin) {
  const allowed = String(env.ALLOWED_ORIGINS || "https://teacherdario.github.io").split(",").map(s => s.trim());
  const ok = allowed.includes(origin);
  return { "Access-Control-Allow-Origin": ok ? origin : allowed[0], "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type", "Access-Control-Max-Age": "86400", Vary: "Origin", ok };
}
const json = (o, status, h) => { const { ok, ...headers } = h; return new Response(JSON.stringify(o), { status, headers: { ...headers, "Content-Type": "application/json", "Cache-Control": "no-store" } }); };
/* ---------- planned classes (Firestore REST, read with the student's own login) ---------- */
function fsVal(v) {
  if (!v || typeof v !== "object") return null;
  if ("stringValue" in v) return v.stringValue;
  if ("integerValue" in v) return Number(v.integerValue);
  if ("doubleValue" in v) return v.doubleValue;
  if ("booleanValue" in v) return v.booleanValue;
  if ("nullValue" in v) return null;
  if ("arrayValue" in v) return (v.arrayValue.values || []).map(fsVal);
  if ("mapValue" in v) { const o = {}; for (const [k, x] of Object.entries(v.mapValue.fields || {})) o[k] = fsVal(x); return o; }
  return null;
}
async function rosterEntry(env, idToken, uid) {
  const project = env.FIREBASE_PROJECT || "teacher-dario";
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${project}/databases/(default)/documents/roster/${encodeURIComponent(uid)}`, { headers: { Authorization: "Bearer " + idToken } });
  if (!r.ok) return null;
  const d = await r.json();
  return fsVal({ mapValue: { fields: d.fields || {} } }) || {};
}
async function invitedClass(env, idToken, uid, classId) {
  const e = await rosterEntry(env, idToken, uid);
  const list = (e && Array.isArray(e.liveclasses)) ? e.liveclasses : [];
  return list.find(c => c && c.id === classId) || null;
}
// Levels a student may use: the CEFR codes the teacher gave them on the class list
// (an empty level means "all levels", the same rule as the dashboard).
function allowedLevels(entry) {
  if (!entry) return [];
  const codes = String(entry.level || "").split(",").map(t => t.trim()).filter(Boolean);
  if (!codes.length) return LEVELS.slice();
  return codes.filter(c => LEVELS.includes(c));
}
/* ---------- practice sessions made by students ---------- */
const CODE_ABC = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const newCode = () => { const b = crypto.getRandomValues(new Uint8Array(6)); return [...b].map(x => CODE_ABC[x % CODE_ABC.length]).join(""); };
const cleanCode = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
const sessionRoom = code => "td-s-" + code.toLowerCase();
async function findSession(env, code) {
  const room = sessionRoom(code);
  const j = await lkApi(env, "RoomService/ListRooms", { names: [room] }, null);
  const r = (j.rooms || [])[0];
  if (!r) return null;
  let m = {}; try { m = JSON.parse(r.metadata || "{}"); } catch (e) { }
  return { room, code, title: clean(m.title, 80) || "Practice session", theme: clean(m.theme, 160), level: LEVELS.includes(m.level) ? m.level : "", content: String(m.content || "").slice(0, 1500), leo: m.leo === "call" ? "call" : "off", img: !!m.img, meta: m, by: clean(m.by, 40), at: Number(m.at) || 0, people: Number(r.numParticipants ?? r.num_participants ?? 0) };
}

const EARLY = 15 * 60e3, LATE = 30 * 60e3;
function cleanClass(c) {
  return { id: clean(c.id, 40), title: clean(c.title, 80), at: Number(c.at) || 0, dur: Math.max(10, Math.min(240, Number(c.dur) || 60)),
    level: LEVELS.includes(c.level) ? c.level : "", theme: clean(c.theme, 160), content: String(c.content || "").slice(0, 3000), leo: ["call", "auto", "off"].includes(c.leo) ? c.leo : "call", wait: c.wait !== false, img: !!c.img };
}
// Is a teacher in the room right now? (classes where students wait for the teacher to start)
async function teacherIn(env, room) {
  const j = await lkApi(env, "RoomService/ListParticipants", { room }, room).catch(() => null);
  return !!(j && (j.participants || []).some(p => (p.attributes || {}).role === "teacher"));
}
const WAIT_EARLY = 60 * 60e3;
const classRoom = id => "td-c-" + String(id).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 40);

// The plan chosen during the call (theme, grammar, vocabulary, pictures) lives in the room metadata as "live".
async function roomMeta(env, room) {
  const j = await lkApi(env, "RoomService/ListRooms", { names: [room] }, null).catch(() => null);
  const r = j && (j.rooms || [])[0]; if (!r) return null;
  try { return JSON.parse(r.metadata || "{}") || {}; } catch (e) { return {}; }
}
function cleanLive(b, level) {
  return { title: clean(b.title, 80), theme: clean(b.theme, 160), content: String(b.content || "").slice(0, 3000), level, img: !!b.img, sel: clean(b.sel, 200), at: Date.now() };
}

const clean = (s, max) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, max);

export default {
  async fetch(req, env) {
    const h = cors(env, req.headers.get("Origin") || "");
    if (req.method === "OPTIONS") return new Response(null, { status: h.ok ? 204 : 403, headers: (({ ok, ...x }) => x)(h) });
    if (req.method !== "POST" || !h.ok) return json({ error: "Not allowed" }, 403, h);
    if (!env.LIVEKIT_API_KEY || !env.LIVEKIT_API_SECRET || !env.LIVEKIT_URL) return json({ error: "Server not configured" }, 500, h);
    const idToken = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
    let user;
    try { user = await verifyFirebase(idToken, env.FIREBASE_PROJECT || "teacher-dario"); }
    catch (e) { return json({ error: "Please sign in to the dashboard first." }, 401, h); }
    let b = {}; try { b = await req.json(); } catch (e) { }
    // Role is decided here, never trusted from the page: only emails in TEACHER_EMAILS are teachers.
    const teachers = String(env.TEACHER_EMAILS || "").toLowerCase().split(",").map(s => s.trim()).filter(Boolean);
    let isTeacher = !!(user.email && teachers.includes(String(user.email).toLowerCase()));
    let entry = null;
    const needEntry = !isTeacher && (b.action === "create" || b.code);
    if (needEntry) { entry = await rosterEntry(env, idToken, user.sub).catch(() => null); if (entry && entry.role === "teacher") isTeacher = true; }
    const role = isTeacher ? "teacher" : "student";

    // ---- which room, and with which plan ----
    // ---- practice sessions ----
    if (b.action === "create") {
      const level = LEVELS.includes(b.level) ? b.level : "";
      if (!isTeacher) {
        if (!entry) return json({ error: "Your account is not on the class list. · Tu cuenta no está en la lista." }, 403, h);
        const ok = allowedLevels(entry);
        if (!level || !ok.includes(level)) return json({ error: `You can only make sessions for your level${ok.length ? " (" + ok.join(", ") + ")" : ""}. · Solo puedes crear sesiones de tu nivel.` }, 403, h);
      }
      const meta = { title: clean(b.title, 80) || "Practice session", theme: clean(b.theme, 160), level, leo: String(env.STUDENT_LEO || "").toLowerCase() === "on" || isTeacher ? "call" : "off", content: String(b.content || "").slice(0, 1500), img: !!b.img, by: clean(b.name, 40) || (user.email || "").split("@")[0], uid: user.sub, at: Date.now() };
      for (let i = 0; i < 3; i++) {
        const code = newCode();
        if (await findSession(env, code).catch(() => null)) continue;
        try { await lkApi(env, "RoomService/CreateRoom", { name: sessionRoom(code), emptyTimeout: 900, departureTimeout: 300, maxParticipants: 10, metadata: JSON.stringify(meta) }, sessionRoom(code)); }
        catch (e) { return json({ error: "Could not create the session: " + e.message }, 502, h); }
        return json({ code, title: meta.title, theme: meta.theme, level: meta.level, by: meta.by, at: meta.at }, 200, h);
      }
      return json({ error: "Try again." }, 503, h);
    }
    if (b.action === "sessions") {
      if (!isTeacher) return json({ error: "Not allowed" }, 403, h);
      const j = await lkApi(env, "RoomService/ListRooms", {}, null).catch(() => ({ rooms: [] }));
      const sessions = (j.rooms || []).filter(r => String(r.name).startsWith("td-s-")).map(r => {
        let m = {}; try { m = JSON.parse(r.metadata || "{}"); } catch (e) { }
        return { code: String(r.name).slice(5).toUpperCase(), title: m.title || "Practice session", theme: m.theme || "", level: m.level || "", leo: m.leo === "call" ? "call" : "off", by: m.by || "", at: Number(m.at) || 0, people: Number(r.numParticipants ?? r.num_participants ?? 0) };
      });
      return json({ sessions }, 200, h);
    }

    if (b.action === "leoallow") {  // teacher turns Leo on/off for a student session
      if (!isTeacher) return json({ error: "Not allowed" }, 403, h);
      const sx = await findSession(env, cleanCode(b.code)).catch(() => null);
      if (!sx) return json({ error: "That session is closed. · Esa sesión ya cerró." }, 404, h);
      const meta = { ...sx.meta, leo: b.allow ? "call" : "off" };
      try { await lkApi(env, "RoomService/UpdateRoomMetadata", { room: sx.room, metadata: JSON.stringify(meta) }, sx.room); }
      catch (e) { return json({ error: "Could not update: " + e.message }, 502, h); }
      return json({ ok: true, leo: meta.leo }, 200, h);
    }

    let room, cls = null, sess = null;
    if (b.code) {
      const code = cleanCode(b.code);
      sess = code.length >= 4 ? await findSession(env, code).catch(() => null) : null;
      if (!sess) return json({ error: "No open session with that code. It closes 15 minutes after everybody leaves. · No hay una sesión abierta con ese código." }, 404, h);
      if (!isTeacher && sess.level) {
        const ok = allowedLevels(entry);
        if (!ok.includes(sess.level)) return json({ error: `This session is for level ${sess.level}. You can join sessions of your own level. · Esta sesión es de nivel ${sess.level}; solo puedes entrar a sesiones de tu nivel.` }, 403, h);
      }
      room = sess.room;
    } else if (b.classId) {
      const classId = clean(b.classId, 40);
      if (isTeacher) cls = b.cls && b.cls.id === classId ? cleanClass(b.cls) : null;
      else { const c = await invitedClass(env, idToken, user.sub, classId).catch(() => null); cls = c ? cleanClass(c) : null; }
      if (!cls) return json({ error: isTeacher ? "Open this class from your Live class page." : "You are not invited to this class. · No estás invitado a esta clase." }, 403, h);
      const now = Date.now();
      room = classRoom(cls.id);
      if (!isTeacher) {
        const early = cls.wait ? WAIT_EARLY : EARLY;
        if (now > cls.at + cls.dur * 60e3 + LATE) return json({ error: "This class has ended. · Esta clase ya terminó." }, 403, h);
        if (now < cls.at - early) return json({ error: cls.wait ? "This class hasn't started yet. · La clase aún no empieza." : "This class opens 15 minutes before it starts. · La clase se abre 15 minutos antes." }, 403, h);
        // "Students enter when I start": only once the teacher is in the room.
        if (cls.wait && b.action !== "leo" && !(await teacherIn(env, room)))
          return json({ error: "Waiting for Teacher Dario to start the class… · Esperando a que el maestro inicie la clase…", waiting: true }, 409, h);
      }
    } else {
      if (!isTeacher) return json({ error: "Join from your Live class page, where your teacher's invitations appear. · Entra desde tu página de clases en vivo." }, 403, h);
      room = "td-" + (clean(b.room, 48).toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "") || "class");
    }

    const owner = !!(sess && sess.meta && sess.meta.uid === user.sub);
    if (b.action === "plan") {  // change theme / grammar / vocabulary / pictures during the call
      if (!isTeacher && !owner) return json({ error: "Only the teacher or the person who made the session can change the topic. · Solo el maestro o quien creó la sesión puede cambiar el tema." }, 403, h);
      const level = sess && sess.level ? sess.level : (LEVELS.includes(b.level) ? b.level : (cls ? cls.level : ""));
      const m = await roomMeta(env, room);
      if (!m) return json({ error: "Join the room first. · Entra a la sala primero." }, 404, h);
      const meta = { ...m, live: cleanLive(b, level) };
      try { await lkApi(env, "RoomService/UpdateRoomMetadata", { room, metadata: JSON.stringify(meta) }, room); }
      catch (e) { return json({ error: "Could not update: " + e.message }, 502, h); }
      return json({ ok: true, live: meta.live }, 200, h);
    }
    if (b.action === "leo") {
      if (cls && cls.leo === "off" && !isTeacher) return json({ error: "Leo is not part of this class. · Leo no está en esta clase." }, 403, h);
      if (sess && sess.leo !== "call" && !isTeacher) return json({ error: "Leo needs your teacher's OK in this session. · Leo necesita el permiso de tu maestro." }, 403, h);
      let meta = cls ? { title: cls.title, level: cls.level, theme: cls.theme, content: cls.content, img: cls.img } : sess ? { title: sess.title, level: sess.level, theme: sess.theme, content: sess.content, img: sess.img } : {};
      const rm = await roomMeta(env, room).catch(() => null);
      if (rm && rm.live) meta = { ...meta, ...Object.fromEntries(Object.entries(rm.live).filter(([, v]) => v !== "" && v != null)), level: rm.live.level || meta.level };  // the topic chosen in the call wins
      try { return json(await callLeo(env, room, meta), 200, h); }
      catch (e) { return json({ error: "Leo could not join: " + e.message }, 502, h); }
    }
    const name = isTeacher ? (clean(b.name, 40) || "Teacher Dario") : (clean(b.name, 40) || (user.email || "Student").split("@")[0]);
    const level = cls ? cls.level : sess ? sess.level : (LEVELS.includes(b.level) ? b.level : "");
    const theme = cls ? cls.theme : sess ? sess.theme : clean(b.theme, 160);
    const token = await livekitToken(env, { identity: user.sub, name, room, attributes: { level, theme, role } });
    const pub = cls ? { id: cls.id, title: cls.title, at: cls.at, dur: cls.dur, level: cls.level, theme: cls.theme, leo: cls.leo, img: cls.img }
      : sess ? { code: sess.code, title: sess.title, level: sess.level, theme: sess.theme, by: sess.by, leo: sess.leo, img: sess.img } : null;
    // The planned class/session is also written into a new room's metadata, so everyone sees the same plan.
    const live = (await roomMeta(env, room).catch(() => null) || {}).live || null;
    return json({ token, url: env.LIVEKIT_URL, room, cls: pub, role, live, canPlan: isTeacher || owner }, 200, h);
  },
};
