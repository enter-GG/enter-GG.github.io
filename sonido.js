// Reproductor ambiental navideño continuo con filtro suave (sin sonar a notificación)
const MUSICA_NAVIDAD = (() => {
  const BPM = 76;
  const NEGRA = 60 / BPM;

  // Melodía suave ("Noche de Paz" / arpegio tranquilo) en frecuencias Hz
  const MELODIA = [
    { f: 392.00, b: 1.5 }, // G4
    { f: 440.00, b: 0.5 }, // A4
    { f: 392.00, b: 1.0 }, // G4
    { f: 329.63, b: 2.0 }, // E4

    { f: 392.00, b: 1.5 }, // G4
    { f: 440.00, b: 0.5 }, // A4
    { f: 392.00, b: 1.0 }, // G4
    { f: 329.63, b: 2.0 }, // E4

    { f: 587.33, b: 1.5 }, // D5
    { f: 587.33, b: 0.5 }, // D5
    { f: 493.88, b: 2.0 }, // B4

    { f: 523.25, b: 1.5 }, // C5
    { f: 523.25, b: 0.5 }, // C5
    { f: 392.00, b: 2.0 }, // G4

    { f: 440.00, b: 1.5 }, // A4
    { f: 440.00, b: 0.5 }, // A4
    { f: 523.25, b: 1.0 }, // C5
    { f: 493.88, b: 0.5 }, // B4
    { f: 440.00, b: 0.5 }, // A4

    { f: 392.00, b: 1.5 }, // G4
    { f: 440.00, b: 0.5 }, // A4
    { f: 392.00, b: 1.0 }, // G4
    { f: 329.63, b: 2.0 }  // E4
  ];

  // Acordes suaves de fondo (C mayor y G mayor en registro grave/medio)
  const ACORDES = [
    [130.81, 196.00, 246.94], // C3, G3, B3
    [130.81, 196.00, 261.63], // C3, G3, C4
    [146.83, 196.00, 246.94], // D3, G3, B3
    [130.81, 164.81, 196.00]  // C3, E3, G3
  ];

  let ctx = null;
  let filtroMaster = null;
  let gananciaMaster = null;
  let timerLoop = null;
  let activo = false;

  function estaSilenciado() {
    return sessionStorage.getItem("musicaSilenciada") === "1";
  }

  function guardarSilenciado(valor) {
    sessionStorage.setItem("musicaSilenciada", valor ? "1" : "0");
  }

  function prepararAudio() {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;

    if (!ctx) {
      ctx = new AudioCtx();

      // Filtro paso-bajo cálido para quitar el brillo duro tipo "beep"
      filtroMaster = ctx.createBiquadFilter();
      filtroMaster.type = "lowpass";
      filtroMaster.frequency.setValueAtTime(1150, ctx.currentTime);
      filtroMaster.Q.setValueAtTime(0.7, ctx.currentTime);

      gananciaMaster = ctx.createGain();
      gananciaMaster.gain.setValueAtTime(estaSilenciado() ? 0.0001 : 0.85, ctx.currentTime);

      filtroMaster.connect(gananciaMaster);
      gananciaMaster.connect(ctx.destination);
    }

    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return true;
  }

  function tocarNotaSuave(freq, inicio, duracion, volumenPico = 0.032) {
    if (!ctx || !filtroMaster) return;

    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const env = ctx.createGain();

    // Mezcla sutil de onda triangular + senoidal desafinada ligeramente para calidez
    osc1.type = "triangle";
    osc1.frequency.setValueAtTime(freq, inicio);

    osc2.type = "sine";
    osc2.frequency.setValueAtTime(freq * 1.002, inicio);

    const ataque = Math.min(0.14, duracion * 0.35);
    const fin = inicio + duracion;

    env.gain.setValueAtTime(0.0001, inicio);
    env.gain.linearRampToValueAtTime(volumenPico, inicio + ataque);
    env.gain.exponentialRampToValueAtTime(0.0001, fin);

    osc1.connect(env);
    osc2.connect(env);
    env.connect(filtroMaster);

    osc1.start(inicio);
    osc2.start(inicio);
    osc1.stop(fin + 0.04);
    osc2.stop(fin + 0.04);
  }

  function programarCiclo() {
    if (!activo || !ctx) return;

    const baseTime = ctx.currentTime + 0.08;
    let cursor = baseTime;
    let totalSegundos = 0;

    // Programar melodía
    for (const nota of MELODIA) {
      const dur = nota.b * NEGRA;
      tocarNotaSuave(nota.f, cursor, dur * 0.96, 0.034);
      cursor += dur;
      totalSegundos += dur;
    }

    // Programar colchón armónico suave de fondo
    const duracionAcorde = totalSegundos / ACORDES.length;
    ACORDES.forEach((acorde, idx) => {
      const inicioAcorde = baseTime + idx * duracionAcorde;
      for (const fAcorde of acorde) {
        tocarNotaSuave(fAcorde, inicioAcorde, duracionAcorde * 0.98, 0.014);
      }
    });

    clearTimeout(timerLoop);
    timerLoop = setTimeout(() => {
      if (activo) programarCiclo();
    }, Math.max(500, (totalSegundos - 0.15) * 1000));
  }

  function iniciarContinuo() {
    if (!prepararAudio()) return;
    if (!activo) {
      activo = true;
      programarCiclo();
    }
    aplicarEstadoSilencio();
  }

  function aplicarEstadoSilencio() {
    if (!ctx || !gananciaMaster) return;
    const silenciado = estaSilenciado();
    const ahora = ctx.currentTime;
    gananciaMaster.gain.cancelScheduledValues(ahora);
    gananciaMaster.gain.setTargetAtTime(silenciado ? 0.0001 : 0.85, ahora, 0.08);
  }

  function alternarSilencio() {
    iniciarContinuo();
    const nuevoEstado = !estaSilenciado();
    guardarSilenciado(nuevoEstado);
    aplicarEstadoSilencio();
    return nuevoEstado; // true = ahora está silenciado
  }

  function actualizarBoton(btn) {
    if (!btn) return;
    const silenciado = estaSilenciado();
    btn.textContent = silenciado ? "🔇 Activar música" : "🔊 Silenciar";
    btn.setAttribute("aria-pressed", silenciado ? "true" : "false");
  }

  return {
    iniciarContinuo,
    alternarSilencio,
    actualizarBoton,
    estaSilenciado
  };
})();