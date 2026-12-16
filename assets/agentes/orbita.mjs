// Desenha a órbita da família: node assets/agentes/orbita.mjs
// Lê os dez avatares desta pasta e escreve orbita.svg (deitada) e orbita-em-pe.svg (celular).
import { readFileSync, writeFileSync } from "node:fs";

const aqui = new URL("./", import.meta.url);
const ler = (n) => readFileSync(new URL(n, aqui), "utf8");
const NOMES = JSON.parse(ler("nomes.json")); // os nomes em contorno (Geist)
const LARANJA = "#E4631F";
const FUNDO = "#1A1817";
// A ordem das luas na borda da GAIA, em sentido horário.
const ORDEM = ["Orpheus", "Kairos", "Huginn", "Vesper", "Watcher", "Ajar", "Lince", "IARA", "Muninn"];
const { PI, sin, cos, hypot, abs, round } = Math;

/** Tira os pontos que a vista não separa (Ramer-Douglas-Peucker). */
function simplificar(p, tol) {
  if (p.length < 3) return p;
  const [a, b] = [p[0], p.at(-1)];
  const d = hypot(b[0] - a[0], b[1] - a[1]);
  let [pior, onde] = [0, 0];
  for (let i = 1; i < p.length - 1; i += 1) {
    const e = d
      ? abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / d
      : hypot(p[i][0] - a[0], p[i][1] - a[1]);
    if (e > pior) [pior, onde] = [e, i];
  }
  if (pior <= tol) return [a, b];
  return [...simplificar(p.slice(0, onde + 1), tol).slice(0, -1), ...simplificar(p.slice(onde), tol)];
}

/** O mesmo risco, em inteiros relativos numa grade 5 vezes mais fina. */
function enxugar(d, tol) {
  return d
    .split("Z")
    .filter(Boolean)
    .map((t) => {
      const p = simplificar(t.slice(1).split("L").map((q) => q.split(" ").map(Number)), tol);
      const g = p.map(([x, y]) => [round(x * 5), round(y * 5)]);
      let [x, y] = g[0];
      const passos = g.slice(1).map(([u, v]) => {
        const s = `${u - x}${v - y < 0 ? "" : " "}${v - y}`;
        [x, y] = [u, v];
        return s;
      });
      return `M${g[0].join(" ")}l${passos.join("l")}z`;
    })
    .join("");
}

/** O avatar, pronto para a órbita: menos linhas, e as luas separadas. */
function avatar(nome, { cheio, tol }) {
  let s = ler(`${nome.toLowerCase()}.svg`).replace(/^<svg[^>]*><style>.*?<\/style>/, "").replace(/<\/svg>\s*$/, "");
  const luas = s.match(/<circle class="lua"[^>]*>/g) ?? [];
  s = s.replace(/<circle class="lua"[^>]*>/g, "");
  if (!cheio) s = s.replace(/<(path|circle) class="(g x|f)"[^>]*\/>/g, "");
  s = s.replace(/<path class="([gr])( x)?" d="([^"]*)"\/>/g, (_, c, x, d) =>
    d ? `<path class="${c}" transform="scale(.2)" d="${enxugar(d, tol)}"/>` : "");
  // A GAIA vista dali (o hexágono verde na borda) sai do desenho: na órbita, ela se move.
  s = s.replace(/<path d="[^"]*" fill="#58A169" stroke="#1A1817" stroke-width="2.4"\/>/, "");
  const leva = s.match(/<g transform="(translate\(80 80\) scale[^"]*)"><g class="e"/)[1];
  const nucleo = s.match(/<(circle|ellipse) class="[no]"[^>]*>/)[0].replace(/fill="#\w+"/, `fill="${LARANJA}"`);
  const aceso =
    `<circle cx="80" cy="80" r="76.5" fill="none" stroke="${LARANJA}" stroke-width="4"/>` +
    `<g transform="${leva}">${nucleo}</g>`;
  return { s, luas: luas.join(""), aceso };
}

/** Uma elipse com o tremor da mão: três ondas de fase fixa. */
function elipse(rx, ry, fase) {
  const p = Array.from({ length: 433 }, (_, i) => {
    const a = (i / 432) * 2 * PI;
    const t = 1.1 * sin(5 * a + fase) + 0.8 * sin(11 * a + 2 * fase) + 0.5 * sin(23 * a + 3 * fase);
    return `${round((rx + t) * cos(a) * 10) / 10} ${round((ry + t) * sin(a) * 10) / 10}`;
  });
  return `M${p.join("L")}Z`;
}

const CSS = `
.g{opacity:.55}.r{opacity:.9}.e{stroke-width:1.7}.h{stroke-width:4.8}.aro{stroke-width:2.4}
.gaia .e{stroke-width:1.35}.gaia .h{stroke-width:4.4}.gaia .aro{stroke-width:1.8}
.luas,.aceso{opacity:0}
@media (prefers-reduced-motion:no-preference){
.linha{stroke-dasharray:1;animation:traca 2.4s cubic-bezier(.4,0,.2,1) both}
.gaia{animation:chega 1.3s .3s cubic-bezier(.22,1,.36,1) both}
.luas{animation:some .7s 1.7s cubic-bezier(.4,0,.2,1) both}
.giro{animation:gira 120s linear infinite}
.volta{animation:volta 120s linear infinite}
.sai{animation:sai 2.6s var(--s) cubic-bezier(.22,1,.36,1) both}
.cresce{animation:cresce 2.6s var(--s) cubic-bezier(.22,1,.36,1) both}
.fundo{animation:fundo 60s var(--p) cubic-bezier(.37,0,.63,1) infinite alternate}
.mira{animation:mira 120s var(--m) linear infinite}
.nome{animation:nome .6s var(--n) cubic-bezier(.22,1,.36,1) both}
.aceso{animation:fala 40s var(--f) cubic-bezier(.4,0,.2,1) infinite}
}
@keyframes traca{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes chega{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
@keyframes some{from{opacity:1}to{opacity:0}}
@keyframes gira{from{transform:rotate(var(--a))}to{transform:rotate(calc(var(--a) + 360deg))}}
@keyframes volta{from{transform:rotate(calc(0deg - var(--a)))}to{transform:rotate(calc(-360deg - var(--a)))}}
@keyframes sai{from{transform:translateX(0)}to{transform:translateX(var(--r))}}
@keyframes cresce{from{transform:scale(.05)}to{transform:none}}
@keyframes nome{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes fala{0%,11%,100%{opacity:0}1.5%,9.5%{opacity:1}}
`;

function desenhar({ arquivo, L, A, cy, rx, ry, tilt, raio, gaia, letra, perto, longe, fora, estrelas }) {
  const k = ry / rx;
  const n = (v) => round(v * 1000) / 1000;
  const texto = (nome, y) =>
    `<g transform="translate(0 ${y}) scale(${letra / 100})"><path class="nome" d="${NOMES[nome]}" fill="#FFF6EC" stroke="#000" stroke-width="26" stroke-linejoin="round" paint-order="stroke"/></g>`;
  // Para onde fica a GAIA, vista de cada ponto da órbita.
  const mira = (a) => {
    const t = (a * PI) / 180;
    const base = Math.atan2(-ry * sin(t), -rx * cos(t)) * (180 / PI);
    const alvo = a + 180;
    return n(base + 360 * round((alvo - base) / 360) + tilt);
  };
  const passos = Array.from({ length: 37 }, (_, i) =>
    `${n((i / 36) * 100)}%{transform:rotate(${mira(i * 10)}deg)}`).join("");
  const hexa = Array.from({ length: 6 }, (_, i) =>
    `${n(76.5 + 7 * cos((i * PI) / 3))} ${n(7 * sin((i * PI) / 3))}`).join("L");
  const nove = ORDEM.map((nome, i) => {
    const a = -70 + 40 * i - tilt;
    const { s, aceso } = avatar(nome, { cheio: false, tol: 0.22 });
    const chegada = 1.7 + i * 0.12;
    // Perto quando passa pela frente (90 graus), longe quando passa por trás.
    const volta = (((a - 270) % 360) + 360) % 360;
    const prof = (perto + longe) / 2 + ((perto - longe) / 2) * sin((a * PI) / 180);
    const v = `--a:${a}deg;--r:${rx}px;--s:${n(chegada)}s;--n:${n(chegada + 1.5)}s;--p:${n((-volta / 360) * 120)}s;--f:${n(8.6 + i * 4)}s;--m:${n((-(((a % 360) + 360) % 360) / 360) * 120)}s`;
    return (
      `<g class="giro" style="${v}" transform="rotate(${a})"><g class="sai" transform="translate(${rx})">` +
      `<g class="volta" transform="rotate(${-a})"><g transform="scale(1 ${n(1 / k)}) rotate(${-tilt})">` +
      `<g class="fundo" transform="scale(${n(prof)})"><g class="cresce"><g transform="scale(${n(raio / 77)}) translate(-80 -80)">${s}<g class="aceso">${aceso}</g>` +
      `<g transform="translate(80 80)"><path class="mira" transform="rotate(${mira(a)})" d="M${hexa}Z" fill="#58A169" stroke="${FUNDO}" stroke-width="2.4"/></g></g></g>` +
      `${texto(nome, raio + letra * 1.15)}</g></g></g></g></g>`
    );
  }).join("\n");
  const G = avatar("GAIA", { cheio: true, tol: 0.12 });
  const ceu = estrelas
    .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 3 ? "#9AA0A8" : "#F4F4F1"}" opacity="${i % 3 ? 0.5 : 0.7}"/>`)
    .join("");
  const linhas = [[1, 0.6, 2.2], ...fora.map((f, i) => [f, 0.22 - i * 0.06, 1.6])]
    .map(([f, o, w], i) => `<path class="linha" style="animation-delay:${i * 0.25}s" pathLength="1" d="${elipse(rx * f, ry * f, 41 + i)}" stroke-width="${w}" opacity="${n(o)}"/>`)
    .join("");
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${L} ${A}" role="img" aria-labelledby="t d">` +
    `<title id="t">A família dos agentes do FOX Studio</title>` +
    `<desc id="d">A GAIA, em verde, no centro. As nove luas gravadas na borda dela se soltam, viram os medalhões de Orpheus, Kairos, Huginn, Vesper, Watcher, Ajar, Lince, IARA e Muninn, e ficam em órbita. Um anel laranja acende em um agente de cada vez.</desc>` +
    `<style>${CSS.trim()}\n@keyframes fundo{from{transform:scale(${longe})}to{transform:scale(${perto})}}\n@keyframes mira{${passos}}</style>` +
    `<rect width="${L}" height="${A}"/>${ceu}<g transform="translate(${L / 2} ${cy})">` +
    `<g transform="rotate(${tilt})" fill="none" stroke="#9AA0A8">${linhas}</g>` +
    `<g transform="rotate(${tilt}) scale(1 ${n(k)})">${nove}</g>` +
    `<g class="gaia"><g transform="scale(${n(gaia / 77)}) translate(-80 -80)">${G.s}<g class="luas">${G.luas}</g>` +
    `<g class="aceso" style="--f:4.6s">${G.aceso.replace('stroke-width="4"', 'stroke-width="2.4"')}</g></g></g>` +
    `<g style="--n:2.2s">${texto("GAIA", gaia + letra * 1.2)}</g></g></svg>\n`;
  writeFileSync(new URL(arquivo, aqui), svg);
  console.log(arquivo, round(svg.length / 1024), "KB");
}

desenhar({
  arquivo: "orbita.svg", L: 1280, A: 720, cy: 350, rx: 505, ry: 222, tilt: -20,
  raio: 50, gaia: 112, letra: 23, perto: 1.14, longe: 0.8, fora: [1.34, 1.72],
  estrelas: [[92, 96, 1.6], [214, 178, 1.1], [361, 62, 1.3], [118, 331, 1], [1188, 612, 1.6], [1046, 655, 1.1], [1222, 402, 1.2], [905, 672, 1], [71, 640, 1.4], [268, 676, 1], [1148, 48, 1.3], [612, 34, 1]],
});
desenhar({
  arquivo: "orbita-em-pe.svg", L: 800, A: 1000, cy: 485, rx: 385, ry: 290, tilt: -70,
  raio: 62, gaia: 136, letra: 34, perto: 1.06, longe: 0.94, fora: [1.36],
  estrelas: [[64, 88, 2], [203, 42, 1.5], [731, 120, 1.8], [742, 905, 2], [601, 962, 1.5], [52, 931, 1.7], [38, 520, 1.4], [766, 560, 1.5], [330, 968, 1.4]],
});
