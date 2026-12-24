// ══════════════════════════════════════════════════════════════
// MULTIMEDIA DE «O CORAZÓN DO NADAL» — EDITA AQUÍ
// Qué vídeo o audio sale, en qué pantalla y cuándo.
//
//   Sala 1 · El Poblado  → PROYECTOR  (portátil por HDMI)      pantalla.html?p=proyector
//                          + TABLET fija para escribir las soluciones (jugador.html)
//   Sala 2 · El Galeón   → ESCOTILLA  (tele de la sala 2)       pantalla.html?p=escotilla
//                          (con marco físico en la ventana:      pantalla.html?p=escotilla&marco=no)
//   Sala 3 · La Gruta    → PANTALLA   (Fire TV / navegador)    pantalla.html?p=pantalla
//
// Los archivos van en la carpeta  media/  (junto a este archivo).
// Vídeo: .mp4 (H.264 + AAC).  Audio: .mp3 / .m4a / .wav / .ogg
// Si una prueba no tiene que reproducir nada, pon  archivo:""
// ══════════════════════════════════════════════════════════════

// Pantallas (no cambies las claves)
export const PANTALLAS = {
  proyector: { nombre: "Proyector",          sala: "Sala 1 · El Poblado", icono: "📽️" },
  tablet:    { nombre: "Tablet · soluciones", sala: "Sala 1 · El Poblado", icono: "📱" },
  escotilla: { nombre: "Escotilla (tele)",   sala: "Sala 2 · El Galeón",  icono: "🪟" },
  pantalla:  { nombre: "Pantalla · Fire TV",  sala: "Sala 3 · La Gruta",   icono: "📺" },
};

// Cada sala usa su pantalla
export const SALA_PANTALLA = { 1: "proyector", 2: "escotilla", 3: "pantalla" };

// Espíritu de la Navidad en la tablet: false = no se le habla; la tablet solo sirve para escribir soluciones
export const ESPIRITU_ACTIVO = false;

// Vídeo de introducción: suena solo al pulsar «Iniciar partida» en el panel maestro
export const INTRO = {
  pantalla: "proyector",
  archivo: "media/intro.mp4",
  titulo: "Introducción",
  al_iniciar: true,          // false = solo cuando lo lances a mano desde el maestro
  parar_reloj: true,         // el reloj del juego no corre mientras se ve la intro
  max_seg: 90,               // por seguridad: si el proyector no avisa, el reloj arranca solo pasado este tiempo
};

// Qué suena al resolver cada prueba (el número es el id de la prueba en jugador.html)
// sala: 1, 2 o 3  → decide la pantalla.  (También puedes poner pantalla:"tablet" directamente.)
export const AL_RESOLVER = {
  1: { sala: 1, archivo: "media/sala1_prueba1.mp4", titulo: "Los copos de nieve" },
  2: { sala: 1, archivo: "media/sala1_prueba2.mp4", titulo: "Los farolillos del barco" },
  3: { sala: 1, archivo: "media/sala1_prueba3.mp4", titulo: "Los regalos robados" },
  4: { sala: 2, archivo: "media/sala2_prueba4.mp4", titulo: "El capitán: ¡ese loro chivato!" },
  5: { sala: 2, archivo: "media/sala2_prueba5.mp4", titulo: "El capitán: ¡mi reloj!" },
  6: { sala: 2, archivo: "media/sala2_prueba6.mp4", titulo: "El capitán: ¡mi mapa!" },
  7: { sala: 3, archivo: "media/sala3_prueba7.mp4", titulo: "La puerta de las runas" },
  8: { sala: 3, archivo: "media/sala3_prueba8.mp4", titulo: "Las piedras que susurran" },
  9: { sala: 3, archivo: "media/sala3_prueba9.mp4", titulo: "La linterna del náufrago" },   // después sale el vídeo final
};

// Vídeo final (al resolver TODAS las pruebas). El archivo se elige en el panel maestro (video_final.mp4).
//   pantalla: "pantalla" → sale en la pantalla de la sala 3 y la tablet espera y luego da la frase final
//   pantalla: "tablet"   → como antes, en la tablet
export const VIDEO_FINAL = { pantalla: "pantalla" };

// Botones para lanzar a mano desde el panel maestro (mensajes del capitán, sustos, ambiente…)
export const BIBLIOTECA = [
  { titulo: "Loro: «¡Norte!» (pista de la prueba del loro)", archivo: "media/loro_norte.mp4", pantalla: "escotilla" },
  { titulo: "Pista del tangram (foto unos segundos)",  archivo: "media/pista_tangram.mp4", pantalla: "escotilla" },
  { titulo: "Capitán: «¡Intrusos en mi barco!»", archivo: "media/capitan_intrusos.mp4", pantalla: "escotilla" },
  { titulo: "Capitán: «Os queda poco tiempo…»",  archivo: "media/capitan_tiempo.mp4",   pantalla: "escotilla" },
  { titulo: "Campanas del puerto",                archivo: "media/campanas.mp3",          pantalla: "proyector" },
  { titulo: "Tormenta en la gruta",               archivo: "media/tormenta.mp4",          pantalla: "pantalla" },
];

// Imagen de fondo mientras no suena nada ("" = negro). Encima se anima nieve (poblado) o destellos y niebla (gruta).
export const FONDO_ESPERA = { proyector: "media/fondo_poblado.jpg", pantalla: "media/fondo_gruta.jpg", escotilla: "" };

// Temporizador arriba a la derecha en el proyector, la escotilla y la pantalla (para quitarlo en una: ...&reloj=no)
export const RELOJ_EN_PANTALLAS = true;

// Lista de juegos de cada sala en su pantalla (arriba a la izquierda).
// Las resueltas salen con ✓. Si cambiáis nombres en jugador.html, cambiadlos también aquí.
// Para quitar la lista de una pantalla: añadid &juegos=no a su enlace.
export const JUEGOS_EN_PANTALLAS = true;
export const JUEGOS_SALA = {
  1: [ { id: 1, emoji: "❄️", titulo: "Los copos de nieve" },
       { id: 2, emoji: "🏮", titulo: "Los farolillos del barco" },
       { id: 3, emoji: "🎁", titulo: "Los regalos robados" } ],
  2: [ { id: 4, emoji: "🦜", titulo: "El mensaje del loro" },
       { id: 5, emoji: "🕰️", titulo: "El reloj del capitán" },
       { id: 6, emoji: "🗺️", titulo: "El mapa del tesoro" } ],
  3: [ { id: 7, emoji: "ᚱ", titulo: "La puerta de las runas" },
       { id: 8, emoji: "🪨", titulo: "Las piedras que susurran" },
       { id: 9, emoji: "🔦", titulo: "La linterna del náufrago" } ],
};

// La escotilla de la sala 2, redonda (true) o rectangular (false)
export const ESCOTILLA_REDONDA = true;

// ══════════════════════════════════════════════════════════════
// A partir de aquí, el funcionamiento (no hace falta tocarlo)
// ══════════════════════════════════════════════════════════════

export const esAudio = a => /\.(mp3|m4a|aac|wav|ogg|oga|opus)(\?|#|$)/i.test(a || "");
export const pantallaDe = it => (it && (it.pantalla || SALA_PANTALLA[it.sala])) || "";
const VIDEO_FINAL_DEFECTO = "video_final.mp4";
export const ESTADOS_FIN = ["terminado", "error", "parado", "interrumpido", "saltado"];

// ── Reloj del juego con paradas (pausa del maestro, intro…) ──
// crono_parado: { pausa: ms, intro: ms }  → >0 = parado desde ese momento (todas las paradas comparten el mismo inicio)
// pausa_acum_ms: tiempo total que el reloj ha estado parado
const paradasActivas = d => Object.values((d && d.crono_parado) || {}).filter(v => v > 0);
export const cronoParado = d => paradasActivas(d).length > 0;
export function cronoTranscurridoMs(d, ahora = Date.now()) {
  if (!d || !d.inicio_ms) return 0;
  const act = paradasActivas(d);
  const ref = act.length ? Math.min(...act) : ahora;
  return ref - d.inicio_ms - (d.pausa_acum_ms || 0);   // puede ser negativo si el maestro sumó minutos
}
export function cronoParar(d, motivo, ahora = Date.now()) {
  const cp = (d && d.crono_parado) || {};
  if (cp[motivo] > 0) return null;
  const act = paradasActivas(d);
  return { crono_parado: { [motivo]: act.length ? Math.min(...act) : ahora } };
}
export function cronoSeguir(d, motivo, ahora = Date.now()) {
  const cp = (d && d.crono_parado) || {};
  if (!(cp[motivo] > 0)) return null;
  const otras = Object.entries(cp).filter(([k, v]) => k !== motivo && v > 0);
  if (otras.length) return { crono_parado: { [motivo]: 0 } };
  return { crono_parado: { [motivo]: 0 }, pausa_acum_ms: (d.pausa_acum_ms || 0) + Math.max(0, ahora - cp[motivo]) };
}

// Decide qué hacer con cada cambio del documento de Firebase.
// La primera lectura solo memoriza el estado: si se recarga la página no se repite nada.
export function crearSync(me) {
  let base = null;
  return function (d, total) {
    d = d || {};
    const acts = [];
    const res = (d.resueltas || []).map(Number);
    const inicio = d.partida_id || null;   // cambia solo al iniciar o resetear
    const cmd = d.media_cmd || null, cmdTs = (cmd && cmd.ts) || 0;
    const vTs = d.video_cmd_ts || 0;
    const finalAqui = VIDEO_FINAL.pantalla === me;
    const urlFinal = d.video_url || VIDEO_FINAL_DEFECTO;
    total = total || d.total_pruebas || 0;

    if (!base) {
      base = { res: new Set(res), inicio, cmdTs, vTs, finalHecho: total > 0 && res.length >= total };
      return acts;
    }
    // Nueva partida o reset
    if (inicio !== base.inicio) {
      acts.push({ tipo: "parar" });
      base.res = new Set(); base.finalHecho = false; base.inicio = inicio;
      if (inicio && d.activo && INTRO.al_iniciar && INTRO.archivo && pantallaDe(INTRO) === me)
        acts.push({ tipo: "play", item: { ...INTRO, clave: "intro" } });
    }
    // Pruebas recién resueltas
    for (const id of res) {
      if (base.res.has(id)) continue;
      base.res.add(id);
      const it = AL_RESOLVER[id];
      if (it && it.archivo && pantallaDe(it) === me) acts.push({ tipo: "play", item: { ...it, clave: "p" + id } });
    }
    for (const id of [...base.res]) if (!res.includes(id)) base.res.delete(id);
    // Vídeo final
    if (finalAqui && total > 0) {
      const todas = res.length >= total;
      if (todas && !base.finalHecho) {
        base.finalHecho = true;
        acts.push({ tipo: "play", item: { archivo: urlFinal, titulo: "Vídeo final", clave: "final", final: true } });
      }
      if (!todas) base.finalHecho = false;
    }
    // Órdenes del game master
    if (cmdTs > base.cmdTs) {
      base.cmdTs = cmdTs;
      if (cmd.pantalla === me || cmd.pantalla === "todas") {
        if (cmd.accion === "parar") acts.push({ tipo: "parar" });
        else if (cmd.archivo) acts.push({ tipo: "play", item: { archivo: cmd.archivo, titulo: cmd.titulo || cmd.archivo, clave: "manual", ya: true } });
      }
    }
    if (vTs > base.vTs) {
      base.vTs = vTs;
      if (finalAqui && d.video_cmd === "saltar") acts.push({ tipo: "saltarFinal" });
      if (finalAqui && d.video_cmd === "repetir")
        acts.push({ tipo: "play", item: { archivo: urlFinal, titulo: "Vídeo final", clave: "final", final: true, ya: true } });
    }
    return acts;
  };
}

// ── Reproductor (cola de vídeos y audios a pantalla completa) ──
const CSS = `
.mm-ov{position:fixed;inset:0;z-index:450;display:none;align-items:center;justify-content:center;background:#000}
.mm-ov.show{display:flex}
.mm-ov video{width:100%;height:100%;object-fit:contain;background:#000}
.mm-ov .mm-audio{display:none;flex-direction:column;align-items:center;gap:22px;color:#E2B663;font-family:'Cinzel',Georgia,serif;text-align:center;padding:20px}
.mm-ov.audio .mm-audio{display:flex}.mm-ov.audio video{display:none}
.mm-audio .mm-ic{font-size:min(28vmin,180px);animation:mmLat 1.1s ease-in-out infinite}
.mm-audio .mm-tit{font-size:clamp(18px,4vmin,34px);letter-spacing:2px}
.mm-bars{display:flex;gap:6px;height:40px;align-items:flex-end}
.mm-bars i{width:8px;background:#E2B663;border-radius:3px;animation:mmBar .9s ease-in-out infinite}
.mm-bars i:nth-child(2){animation-delay:.15s}.mm-bars i:nth-child(3){animation-delay:.3s}.mm-bars i:nth-child(4){animation-delay:.45s}.mm-bars i:nth-child(5){animation-delay:.6s}
@keyframes mmLat{50%{transform:scale(1.08)}}@keyframes mmBar{0%,100%{height:8px}50%{height:40px}}
.mm-play{position:absolute;bottom:8vh;left:50%;transform:translateX(-50%);display:none;padding:18px 34px;border-radius:40px;border:2px solid #E2B663;background:rgba(10,20,40,.9);color:#E2B663;font:700 20px 'Cinzel',Georgia,serif;cursor:pointer}
.mm-play.show{display:block}.mm-play:focus{outline:4px solid #fff}
/* escotilla de la tablet */
.mm-ov.escotilla{background:radial-gradient(circle at 50% 45%,#2a1a0e 0%,#140b05 70%,#000 100%)}
.mm-ov.escotilla .mm-marco{position:relative;width:min(86vmin,760px);aspect-ratio:1;border-radius:50%;padding:min(4.2vmin,34px);
  background:conic-gradient(from 20deg,#8a6a2e,#e7c873,#9c7a35,#f4dc8c,#7d5d24,#e0bd62,#8a6a2e);
  box-shadow:0 0 0 6px #3b2712,0 18px 60px rgba(0,0,0,.8),inset 0 0 18px rgba(0,0,0,.6)}
.mm-ov.escotilla.rect .mm-marco{aspect-ratio:16/10;border-radius:28px;width:min(94vw,1100px)}
.mm-ov.escotilla .mm-vidrio{position:relative;width:100%;height:100%;border-radius:inherit;overflow:hidden;background:#06121f;
  box-shadow:inset 0 0 40px rgba(0,0,0,.9)}
.mm-ov.escotilla.rect .mm-vidrio{border-radius:16px}
.mm-ov.escotilla video{object-fit:cover}
.mm-ov.escotilla .mm-vidrio::after{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:linear-gradient(135deg,rgba(255,255,255,.18) 0%,transparent 35%,transparent 65%,rgba(255,255,255,.06) 100%)}
.mm-ov.escotilla .mm-remache{position:absolute;width:3.2%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 35%,#fff3c4,#9c7a35 60%,#4a3413);transform:translate(-50%,-50%)}
.mm-ov.escotilla .mm-audio{position:absolute;inset:0;justify-content:center}
.mm-ov:not(.escotilla) .mm-marco,.mm-ov:not(.escotilla) .mm-vidrio{width:100%;height:100%}
`;

export function crearReproductor({ me, estilo = "pantalla", guardar = () => {}, antesDeSonar = null, onCambio = () => {} }) {
  if (!document.getElementById("mm-css")) {
    const s = document.createElement("style"); s.id = "mm-css"; s.textContent = CSS; document.head.appendChild(s);
  }
  const ov = document.createElement("div");
  ov.className = "mm-ov" + (estilo === "escotilla" ? " escotilla" + (ESCOTILLA_REDONDA ? "" : " rect") : "");
  ov.innerHTML = `<div class="mm-marco"><div class="mm-vidrio">
      <video playsinline preload="auto"></video>
      <div class="mm-audio"><div class="mm-ic">🏴‍☠️</div><div class="mm-tit"></div><div class="mm-bars"><i></i><i></i><i></i><i></i><i></i></div></div>
    </div></div>
    <button class="mm-play" type="button">▶ Tocar para reproducir</button>`;
  document.body.appendChild(ov);
  if (estilo === "escotilla") {
    const m = ov.querySelector(".mm-marco");
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2, r = document.createElement("span");
      r.className = "mm-remache";
      r.style.left = (50 + 47.8 * Math.cos(a)) + "%"; r.style.top = (50 + 47.8 * Math.sin(a)) + "%";
      m.appendChild(r);
    }
  }
  const video = ov.querySelector("video"), audio = new Audio(), btn = ov.querySelector(".mm-play");
  audio.preload = "auto";
  let cola = [], actual = null, sonidoOk = false, guardia = null, gen = 0;

  const info = () => ({ sonido: sonidoOk, reproduciendo: actual ? actual.titulo || actual.archivo : "", cola: cola.length });
  const avisar = (estado, it) => onCambio({ ...info(), ultimo: it ? { titulo: it.titulo || it.archivo, archivo: it.archivo, clave: it.clave || "", estado, ts: Date.now() } : null });

  function medio() { return actual && esAudio(actual.archivo) ? audio : video; }
  function limpiar() {
    clearTimeout(guardia);
    [video, audio].forEach(m => { m.onended = m.onerror = m.onloadedmetadata = m.onplaying = m.ontimeupdate = null; try { m.pause(); } catch (e) {} });
    btn.classList.remove("show");
  }
  function fin(estado) {
    const it = actual; if (!it) return;
    limpiar(); actual = null;
    if (it.final) guardar({ video_estado: estado });
    avisar(estado, it);
    if (cola.length) siguiente(); else ov.classList.remove("show", "audio");
  }
  function intentar() {
    const m = medio(), my = gen;
    btn.classList.remove("show");
    const p = m.play();
    if (p && p.then) p.then(() => {
      if (my !== gen) return;
      sonidoOk = true;
      if (actual && actual.final) guardar({ video_estado: "reproduciendo" });
      avisar("reproduciendo", actual);
    }).catch(err => {
      if (my !== gen || !actual) return;
      if (err && err.name === "NotAllowedError") { sonidoOk = false; btn.classList.add("show"); try { btn.focus(); } catch (e) {} avisar("esperando_toque", actual); }
    });
  }
  async function siguiente() {
    if (actual || !cola.length) return;
    actual = cola.shift(); const my = ++gen;
    if (antesDeSonar) { try { await antesDeSonar(actual); } catch (e) {} }
    if (my !== gen || !actual) return;
    const aud = esAudio(actual.archivo), m = aud ? audio : video;
    ov.classList.toggle("audio", aud); ov.classList.add("show");
    ov.querySelector(".mm-tit").textContent = actual.titulo || "";
    m.onended = () => my === gen && fin("terminado");
    m.onerror = () => my === gen && fin("error");
    // Vigilante por si el vídeo se queda colgado: cuenta lo que FALTA por ver y se renueva mientras avanza,
    // así una pausa para cargar o esperar el toque nunca corta el vídeo antes de su final.
    const armar = () => {
      if (my !== gen) return;
      clearTimeout(guardia);
      const falta = isFinite(m.duration) && m.duration > 0 ? Math.max(0, m.duration - (m.currentTime || 0)) : 0;
      guardia = setTimeout(() => my === gen && fin("terminado"), (falta + 25) * 1000);
    };
    m.onplaying = armar;
    m.ontimeupdate = armar;
    m.onloadedmetadata = null;
    m.src = actual.archivo; try { m.currentTime = 0; } catch (e) {}
    intentar();
  }
  btn.addEventListener("click", e => { e.stopPropagation(); sonidoOk = true; intentar(); });

  return {
    play(item) {
      if (!item || !item.archivo) return;
      if (item.ya) { cola = []; if (actual) { const a = actual; limpiar(); actual = null; avisar("interrumpido", a); } gen++; }
      cola.push(item);
      if (actual) onCambio(info()); // avisa al maestro de que hay algo en cola
      siguiente();
    },
    parar() {
      cola = []; const a = actual; gen++;
      limpiar(); actual = null; ov.classList.remove("show", "audio");
      if (a) { if (a.final) guardar({ video_estado: "saltado" }); avisar("parado", a); }
    },
    saltarFinal() {
      cola = cola.filter(x => !x.final);
      if (actual && actual.final) fin("saltado");
    },
    ejecutar(acts) {
      for (const a of acts) {
        if (a.tipo === "parar") this.parar();
        else if (a.tipo === "saltarFinal") this.saltarFinal();
        else if (a.tipo === "play") this.play(a.item);
      }
    },
    // Llamar desde un toque del usuario: a partir de ahí el navegador deja sonar vídeos solos
    desbloquear() {
      sonidoOk = true;
      if (actual) {   // ya hay algo sonando o esperando: no lo pausamos, solo lo arrancamos si estaba parado
        const m = medio(); if (m.paused) intentar();
        onCambio(info()); return;
      }
      try {
        video.muted = true; const p = video.play(); if (p && p.catch) p.catch(() => {});
        video.pause(); video.muted = false;
        audio.src = "data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=";
        const q = audio.play(); if (q && q.catch) q.catch(() => {});
      } catch (e) {}
      onCambio(info());
    },
    get sonando() { return !!actual; },
    get estado() { return info(); },
  };
}
