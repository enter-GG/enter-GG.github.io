const canvas = document.getElementById("escena");
const ctx = canvas.getContext("2d");

let width, height;
function ajustarTamano() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
}
window.addEventListener("resize", ajustarTamano);
ajustarTamano();

const DIGITOS = "0123456789";
const randDigito = () => DIGITOS[Math.floor(Math.random() * DIGITOS.length)];

let puntos = [];
let estrellasFondo = [];
let inicioAnimacion = performance.now();

function construirEscena() {
  puntos = [];
  estrellasFondo = [];
  inicioAnimacion = performance.now();

  // 1. Nieve / estrellas del fondo
  for (let i = 0; i < 160; i++) {
    estrellasFondo.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vel: 0.25 + Math.random() * 0.65,
      size: Math.random() < 0.7 ? 1.3 : 2.2,
      alpha: 0.3 + Math.random() * 0.7
    });
  }

  // 2. Base circular de nieve (aparece en t = 0.8s)
  for (let i = 0; i < 650; i++) {
    const r = Math.sqrt(Math.random()) * 165;
    const ang = Math.random() * Math.PI * 2;
    const brillo = 175 + Math.floor(Math.random() * 80);
    puntos.push({
      x: Math.cos(ang) * r,
      y: 155 + (Math.random() - 0.5) * 6,
      z: Math.sin(ang) * r,
      color: `rgb(${brillo - 15}, ${brillo}, 255)`,
      digito: randDigito(),
      apareceEn: 800 + Math.random() * 900,
      esLuz: false
    });
  }

  // 3. Follaje del pino en capas cónicas (aparece primero: t = 0s a 1.6s)
  const niveles = 14;
  for (let n = 0; n < niveles; n++) {
    const progreso = n / niveles; // 0 arriba, 1 abajo
    const yBase = -145 + progreso * 295;
    const radioMax = 14 + progreso * 125;
    const cantidad = Math.floor(35 + progreso * 140);

    for (let i = 0; i < cantidad; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = radioMax * (0.45 + Math.random() * 0.55);
      const y = yBase + (Math.random() - 0.5) * 18;
      const g = 95 + Math.floor(Math.random() * 115);
      const r = 15 + Math.floor(Math.random() * 35);
      const b = 25 + Math.floor(Math.random() * 40);

      puntos.push({
        x: Math.cos(ang) * rad,
        y,
        z: Math.sin(ang) * rad,
        color: `rgb(${r}, ${g}, ${b})`,
        digito: randDigito(),
        apareceEn: progreso * 1400 + Math.random() * 350,
        esLuz: false
      });
    }
  }

  // 4. Estrella dorada en la punta (aparece en t = 1.7s)
  for (let i = 0; i < 95; i++) {
    const ang = (i / 95) * Math.PI * 2;
    const pico = i % 2 === 0 ? 24 : 10;
    const r = Math.random() * pico;
    puntos.push({
      x: Math.cos(ang) * r,
      y: -168 + Math.sin(ang) * r,
      z: (Math.random() - 0.5) * 10,
      color: Math.random() > 0.3 ? "#ffd633" : "#fff2a6",
      digito: randDigito(),
      apareceEn: 1700 + Math.random() * 400,
      esLuz: true
    });
  }

  // 5. Regalos 3D alrededor de la base (aparecen en t = 2.2s)
  const cajas = [
    { cx: -115, cz: 45, w: 34, h: 32, d: 34, col: "#7b4ae2", cinta: "#ffd43b" },
    { cx: -65, cz: 85, w: 42, h: 36, d: 38, col: "#1f9d55", cinta: "#ff4d4d" },
    { cx: -10, cz: 105, w: 34, h: 28, d: 32, col: "#e03131", cinta: "#ffd43b" },
    { cx: 52, cz: 92, w: 44, h: 35, d: 38, col: "#1c7ed6", cinta: "#ffd43b" },
    { cx: 112, cz: 50, w: 40, h: 36, d: 38, col: "#d9480f", cinta: "#ffe066" }
  ];

  cajas.forEach((caja, idx) => {
    const tCaja = 2100 + idx * 260;
    for (let i = 0; i < 140; i++) {
      const lx = (Math.random() - 0.5) * caja.w;
      const ly = -Math.random() * caja.h;
      const lz = (Math.random() - 0.5) * caja.d;
      const esCinta = Math.abs(lx) < 4 || Math.abs(lz) < 4;

      puntos.push({
        x: caja.cx + lx,
        y: 153 + ly,
        z: caja.cz + lz,
        color: esCinta ? caja.cinta : caja.col,
        digito: randDigito(),
        apareceEn: tCaja + Math.random() * 300,
        esLuz: esCinta
      });
    }
  });

  // 6. Guirnalda roja en espiral (aparece en t = 3.5s)
  for (let i = 0; i < 260; i++) {
    const t = i / 260;
    const ang = t * Math.PI * 9;
    const y = -130 + t * 270;
    const rad = 18 + t * 122;
    puntos.push({
      x: Math.cos(ang) * rad,
      y,
      z: Math.sin(ang) * rad,
      color: i % 4 === 0 ? "#ff8787" : "#e03131",
      digito: randDigito(),
      apareceEn: 3400 + t * 900,
      esLuz: true
    });
  }

  // 7. Esferas navideñas de colores (aparecen al final: t = 4.3s a 5.6s)
  const coloresEsferas = ["#ff4d4d", "#ffd43b", "#4dabf7", "#ff6bcb", "#ffa94d", "#69db7c"];
  for (let e = 0; e < 42; e++) {
    const t = 0.12 + Math.random() * 0.84;
    const yCentro = -140 + t * 280;
    const radPino = 16 + t * 120;
    const angPino = Math.random() * Math.PI * 2;
    const cx = Math.cos(angPino) * radPino;
    const cz = Math.sin(angPino) * radPino;
    const color = coloresEsferas[e % coloresEsferas.length];
    const tEsfera = 4300 + e * 32;

    for (let p = 0; p < 22; p++) {
      const u = Math.random() * Math.PI * 2;
      const v = Math.acos(2 * Math.random() - 1);
      const rEsf = 8.5;
      puntos.push({
        x: cx + rEsf * Math.sin(v) * Math.cos(u),
        y: yCentro + rEsf * Math.cos(v),
        z: cz + rEsf * Math.sin(v) * Math.sin(u),
        color,
        digito: randDigito(),
        apareceEn: tEsfera,
        esLuz: true
      });
    }
  }
}

construirEscena();
document.getElementById("btn-reiniciar").addEventListener("click", construirEscena);

function animar(ahora) {
  const transcurrido = ahora - inicioAnimacion;
  ctx.fillStyle = "#030408";
  ctx.fillRect(0, 0, width, height);

  // Dibujar nieve cayendo suavemente
  for (const est of estrellasFondo) {
    est.y += est.vel;
    if (est.y > height) {
      est.y = 0;
      est.x = Math.random() * width;
    }
    ctx.fillStyle = `rgba(255, 255, 255, ${est.alpha})`;
    ctx.fillRect(est.x, est.y, est.size, est.size);
  }

  // Escala automática para que quepa en celular y PC
  const escalaBase = Math.min(width, height) / 430;
  const rotY = ahora * 0.00055; // Giro suave en 3D
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const distanciaCamara = 520;

  // Proyectar puntos visibles y ordenarlos por profundidad (Z)
  const proyectados = [];
  for (const p of puntos) {
    if (transcurrido < p.apareceEn) continue;

    // Cambio ocasional de dígito como matriz viva
    if (Math.random() < 0.015) {
      p.digito = randDigito();
    }

    const rx = p.x * cosY - p.z * sinY;
    const rz = p.x * sinY + p.z * cosY;
    const perspectiva = distanciaCamara / (distanciaCamara + rz);

    proyectados.push({
      sx: width / 2 + rx * perspectiva * escalaBase,
      sy: height / 2 + p.y * perspectiva * escalaBase - 12,
      z: rz,
      escala: perspectiva * escalaBase,
      color: p.color,
      digito: p.digito
    });
  }

  proyectados.sort((a, b) => b.z - a.z);

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const pt of proyectados) {
    const tamFuente = Math.max(7, Math.round(9.5 * pt.escala));
    ctx.font = `bold ${tamFuente}px monospace`;
    ctx.fillStyle = pt.color;
    ctx.fillText(pt.digito, pt.sx, pt.sy);
  }

  requestAnimationFrame(animar);
}

requestAnimationFrame(animar);

