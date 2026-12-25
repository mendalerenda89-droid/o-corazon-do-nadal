// Voz del game master en las pantallas de las tres salas.
//  · Walkie: mantener pulsado, hablar, soltar → suena en todas las pantallas (1-2 s después).
//  · En directo: se oye al momento en todas las pantallas mientras esté activo (WebRTC, sin servidor:
//    la conexión se negocia a través del mismo documento de Firestore del juego).
// Campos del documento: voz_msg {id, audio, ts} · voz_vivo {sesion, ts, ofertas{pantalla:sdp}} · voz_resp {pantalla:{sesion, sdp}}

export const PANTALLAS_VOZ = ["proyector", "escotilla", "pantalla"];
const ICE = { iceServers: [{ urls: "stun:stun.l.google.com:19302" }] };
const WALKIE_MAX_S = 20;
const SILENCIO = "data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

const esperarIce = pc => new Promise(res => {
  if (pc.iceGatheringState === "complete") return res();
  const t = setTimeout(res, 2500);
  pc.addEventListener("icegatheringstatechange", () => { if (pc.iceGatheringState === "complete") { clearTimeout(t); res(); } });
});
const aDataURL = blob => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(blob); });

// ───────── Panel maestro ─────────
export function crearEmisorVoz({ guardar, onEstado = () => {} }) {
  let stream = null, rec = null, trozos = [], tope = null;
  let vivo = null; // { sesion, pcs:{pantalla:pc}, aplicadas:Set }

  const micro = async () => {
    if (stream && stream.getTracks().some(t => t.readyState === "live")) return stream;
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    return stream;
  };

  async function walkieEmpezar() {
    if (rec || vivo) return;
    try { await micro(); } catch (e) { onEstado("error", "No hay permiso para el micrófono"); return; }
    trozos = [];
    const tipos = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/mp4"];
    const mime = tipos.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || "";
    rec = new MediaRecorder(stream, mime ? { mimeType: mime, audioBitsPerSecond: 32000 } : { audioBitsPerSecond: 32000 });
    rec.ondataavailable = e => e.data.size && trozos.push(e.data);
    rec.onstop = async () => {
      const r = rec; rec = null; clearTimeout(tope);
      const blob = new Blob(trozos, { type: r.mimeType || "audio/webm" });
      if (blob.size < 1500) { onEstado("listo", "Demasiado corto: mantén pulsado mientras hablas"); return; }
      onEstado("enviando", "Enviando a las salas…");
      try {
        const audio = await aDataURL(blob);
        await guardar({ voz_msg: { id: Date.now() + "-" + Math.random().toString(36).slice(2, 7), audio, ts: Date.now() } });
        onEstado("listo", "✓ Enviado a las 3 salas");
      } catch (e) { onEstado("error", "No se pudo enviar el audio"); }
    };
    rec.start();
    tope = setTimeout(() => walkieSoltar(), WALKIE_MAX_S * 1000);
    onEstado("grabando", `🔴 Grabando… suelta para enviar (máx. ${WALKIE_MAX_S} s)`);
  }
  function walkieSoltar() { if (rec && rec.state !== "inactive") rec.stop(); }

  async function directoEmpezar() {
    if (vivo || rec) return;
    try { await micro(); } catch (e) { onEstado("error", "No hay permiso para el micrófono"); return; }
    onEstado("conectando", "Conectando con las pantallas…");
    const sesion = Date.now() + "-" + Math.random().toString(36).slice(2, 7);
    const pcs = {}, ofertas = {};
    for (const p of PANTALLAS_VOZ) {
      const pc = new RTCPeerConnection(ICE);
      stream.getAudioTracks().forEach(t => pc.addTrack(t, stream));
      await pc.setLocalDescription(await pc.createOffer());
      pcs[p] = pc;
    }
    await Promise.all(Object.values(pcs).map(esperarIce));
    for (const p of PANTALLAS_VOZ) ofertas[p] = pcs[p].localDescription.sdp;
    vivo = { sesion, pcs, aplicadas: new Set() };
    await guardar({ voz_vivo: { sesion, ts: Date.now(), ofertas } });
    onEstado("vivo", "🔴 EN DIRECTO en las 3 salas · esperando pantallas…");
  }
  async function directoParar() {
    if (!vivo) return;
    Object.values(vivo.pcs).forEach(pc => { try { pc.close(); } catch (e) {} });
    vivo = null;
    await guardar({ voz_vivo: { sesion: null, ts: Date.now() } });
    onEstado("listo", "Directo terminado");
  }
  // Llamar con cada cambio del documento: aplica las respuestas de las pantallas
  async function alCambiar(d) {
    if (!vivo || !d) return;
    const resp = d.voz_resp || {};
    for (const p of PANTALLAS_VOZ) {
      const r = resp[p];
      if (!r || r.sesion !== vivo.sesion || vivo.aplicadas.has(p)) continue;
      vivo.aplicadas.add(p);
      try { await vivo.pcs[p].setRemoteDescription({ type: "answer", sdp: r.sdp }); } catch (e) { console.warn("voz", p, e); }
    }
    const n = vivo.aplicadas.size;
    onEstado("vivo", `🔴 EN DIRECTO · ${n} de ${PANTALLAS_VOZ.length} pantallas conectadas`);
  }
  return { walkieEmpezar, walkieSoltar, directoEmpezar, directoParar, alCambiar, enDirecto: () => !!vivo };
}

// ───────── Pantallas ─────────
export function crearReceptorVoz({ me, guardar }) {
  const audio = document.createElement("audio");
  audio.playsInline = true; audio.autoplay = true; document.body.appendChild(audio);
  const visto = new Set();
  let primera = true, pc = null, sesionActual = null, bajados = null;

  const bajarVideos = () => {
    if (bajados) return;
    bajados = [];
    document.querySelectorAll("video,audio").forEach(m => { if (m !== audio) { bajados.push([m, m.volume]); m.volume = Math.min(m.volume, 0.25); } });
  };
  const subirVideos = () => { if (!bajados) return; bajados.forEach(([m, v]) => { try { m.volume = v; } catch (e) {} }); bajados = null; };

  // Desbloqueo del sonido con un silencio cortito (si se dejara un play() pendiente sin fuente,
  // pausaría el primer mensaje que llegase).
  let desbloqueando = false;
  function desbloquear() {
    if (audio.srcObject || (audio.src && !audio.paused)) return;
    try {
      desbloqueando = true; audio.muted = true; audio.src = SILENCIO;
      const p = audio.play();
      const fin = () => { if (desbloqueando) { try { audio.pause(); } catch (e) {} } desbloqueando = false; audio.muted = false; };
      p && p.then(fin, fin);
    } catch (e) { desbloqueando = false; audio.muted = false; }
  }
  function cerrarVivo() {
    if (pc) { try { pc.close(); } catch (e) {} pc = null; }
    if (audio.srcObject) { audio.srcObject = null; subirVideos(); }
    sesionActual = null;
  }
  async function abrirVivo(v) {
    cerrarVivo();
    sesionActual = v.sesion;
    const sdp = v.ofertas && v.ofertas[me];
    if (!sdp) return;
    pc = new RTCPeerConnection(ICE);
    pc.ontrack = e => { desbloqueando = false; audio.muted = false; audio.removeAttribute("src"); audio.srcObject = e.streams[0]; bajarVideos(); audio.play().catch(() => {}); };
    await pc.setRemoteDescription({ type: "offer", sdp });
    await pc.setLocalDescription(await pc.createAnswer());
    await esperarIce(pc);
    if (sesionActual !== v.sesion) return;
    await guardar({ voz_resp: { [me]: { sesion: v.sesion, sdp: pc.localDescription.sdp, ts: Date.now() } } });
  }
  function alCambiar(d) {
    if (!d) return;
    // Walkie: mensajes grabados (no se repiten los antiguos al recargar la pantalla)
    const m = d.voz_msg;
    if (m && m.id && !visto.has(m.id)) {
      visto.add(m.id);
      const reciente = Date.now() - (m.ts || 0) < 30000;
      if (reciente) {
        if (!audio.srcObject) {
          desbloqueando = false; audio.muted = false;
          bajarVideos();
          audio.src = m.audio;
          audio.onended = audio.onerror = () => { if (!audio.srcObject) subirVideos(); };
          audio.play().catch(() => subirVideos());
        }
      }
    }
    // Directo
    const v = d.voz_vivo;
    if (v && v.sesion && v.sesion !== sesionActual && Date.now() - (v.ts || 0) < 15 * 60000) abrirVivo(v).catch(e => console.warn("voz", e));
    else if ((!v || !v.sesion) && sesionActual) cerrarVivo();
    primera = false;
  }
  // ── Ayuda escrita leída en voz alta (voz del navegador de cada pantalla) ──
  const ayudaVista = new Set(); let ayudaPrimera = true;
  const voces = () => (window.speechSynthesis ? speechSynthesis.getVoices() : []);
  const vozES = () => { const v = voces(); return v.find(x => /^es[-_]ES/i.test(x.lang)) || v.find(x => /^es/i.test(x.lang)) || null; };
  if (window.speechSynthesis) try { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => speechSynthesis.getVoices(); } catch (e) {}
  function leerAyuda(texto) {
    if (!window.speechSynthesis || !texto) return false;
    try {
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(texto);
      const v = vozES(); if (v) u.voice = v;
      u.lang = (v && v.lang) || "es-ES"; u.rate = 0.92; u.pitch = 0.95; u.volume = 1;
      u.onstart = () => bajarVideos();
      u.onend = u.onerror = () => { if (!audio.srcObject && (audio.paused || !audio.src)) subirVideos(); };
      speechSynthesis.speak(u);
      return true;
    } catch (e) { return false; }
  }
  function alCambiarAyuda(d) {
    const a = d && d.ayuda_pantallas;
    if (a && a.ts && a.texto && !ayudaVista.has(a.ts)) {
      ayudaVista.add(a.ts);
      if (a.voz && Date.now() - a.ts < 30000) { if (hablaOk) leerAyuda(a.texto); else { pendiente = a.texto; pintarAviso(); } }
    } else if (a && !a.texto && window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (e) {} }
    ayudaPrimera = false;
  }
  // Los navegadores solo dejan hablar después de que alguien toque la página una vez.
  // Si la pantalla se activó sola (sin toque), se muestra un aviso y la voz se activa con el primer toque o tecla.
  let hablaOk = !!(navigator.userActivation && navigator.userActivation.hasBeenActive);
  let aviso = null, pendiente = null;
  function pintarAviso() {
    if (!window.speechSynthesis) return;
    if (hablaOk) { if (aviso) aviso.remove(); aviso = null; return; }
    if (aviso) return;
    aviso = document.createElement("div");
    aviso.textContent = "🔊 Toca la pantalla una vez para activar la voz";
    aviso.style.cssText = "position:fixed;left:50%;bottom:18px;transform:translateX(-50%);z-index:700;padding:10px 18px;border-radius:999px;background:rgba(10,16,32,.85);border:1px solid rgba(226,182,99,.6);color:#F3D58A;font:600 15px Manrope,sans-serif;cursor:pointer";
    document.body.appendChild(aviso);
  }
  function desbloquearHabla() {
    if (!window.speechSynthesis) return;
    // Solo cuenta como activada si de verdad alguien ha tocado la página (la activación automática no vale)
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) { pintarAviso(); return; }
    try { const u = new SpeechSynthesisUtterance(" "); u.volume = 0; speechSynthesis.speak(u); } catch (e) {}
    hablaOk = true; pintarAviso();
    if (pendiente) { const t = pendiente; pendiente = null; setTimeout(() => leerAyuda(t), 150); }
  }
  const alTocar = () => { if (!hablaOk) desbloquearHabla(); };
  ["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, alTocar, { capture: true, passive: true }));
  setTimeout(pintarAviso, 1500);
  const alCambiarTodo = d => { alCambiar(d); alCambiarAyuda(d); };
  const desbloquearTodo = () => { desbloquear(); desbloquearHabla(); };
  return { alCambiar: alCambiarTodo, desbloquear: desbloquearTodo, leerAyuda };
}
