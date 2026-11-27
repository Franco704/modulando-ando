// Recursos para el parcial: parciales reales resueltos, hoja de fórmulas, taller de gráficas, videos de resumen y apuntes de compañeros.
import { $, irA } from '../nucleo/dom.js';
import { PARCIALES, MODULOS, LECCIONES, EXAMENES, EJERCICIOS, FORMULAS, examenPorId, modulo, leccionesDe } from '../temario/indice.js';
import { montarLaboratorio, DE_GRAFICAS } from '../laboratorios/indice.js';
import { ejercicios } from './leccion.js';
import { icono } from '../ui/iconos.js';

const titulo = (u) => `<h2>${u.title}<span>${u.name}</span></h2>`;
const saltos = (prefijo, lista) => `<nav class="filtro" aria-label="Ir a un parcial">${lista.map((u) => `<a class="btn sm" href="#${prefijo}-${u.id}" data-salto data-u="${u.id}">${u.title}</a>`).join('')}</nav>`;
// Los saltos dentro de la página no cambian la ruta
const activarSaltos = (main) => main.querySelectorAll('[data-salto]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); irA($(a.getAttribute('href'), main)); }));

export function vistaParciales(main) {
  document.title = 'Parciales resueltos, Modulando Ando';
  const conExamen = EJERCICIOS.filter(({ ex }) => ex.exam);
  const n = EXAMENES.reduce((a, e) => a + e.items.length, 0);
  // Ranking: ejercicios que aparecen en más de un examen
  const nEx = (ex) => new Set(ex.exam.map((k) => k.split('#')[0])).size;
  const top = conExamen.filter(({ ex }) => nEx(ex) > 1).sort((a, b) => nEx(b.ex) - nEx(a.ex));
  const porMod = MODULOS.map((m) => ({ m, k: conExamen.filter(({ l }) => l.module === m.id).reduce((a, { ex }) => a + ex.exam.length, 0) })).filter((x) => x.k).sort((a, b) => b.k - a.k);
  const max = porMod[0]?.k || 1;
  const item = (e, [num, texto]) => {
    const hit = conExamen.find(({ ex }) => ex.exam.includes(`${e.id}#${num}`));
    return `<details class="exam-q"><summary>${num}. ${texto}${hit ? ` <small>Unidad ${modulo(hit.l.module).tema}</small>` : ''}</summary>
      ${hit ? `${ejercicios({ exercises: [hit.ex] })}<p class="q-link"><a href="#/${hit.l.id}">Ver la teoría: “${hit.l.title}”</a></p>` : '<p class="muted-s">Sin resolución cargada.</p>'}</details>`;
  };
  const conExamenes = PARCIALES.filter((u) => EXAMENES.some((e) => e.unit === u.id));
  main.innerHTML = `
    <article class="lesson exams-page">
      <h1>Parciales y finales resueltos</h1>
      <p class="tldr">Los ${EXAMENES.length} exámenes de la cátedra que tenemos (parciales 2023 a 2025 y finales 2019), ítem por ítem y resueltos como se espera en el examen. La cátedra arma casi todo con <mark>verdadero o falso</mark> sobre definiciones y con unos pocos cálculos que se repiten: imagen de video, Shannon y Nyquist, CRC, Hamming, constelaciones y TDM. Las afirmaciones de V o F también están como preguntas en las lecciones, marcadas “tomada en parcial”.</p>
      ${saltos('px', conExamenes)}
      <h2>Lo que más se repite</h2>
      <ol class="freq">${top.map(({ ex, l }) => `<li><span class="n">×${nEx(ex)}</span><span><a href="#/${l.id}">${ex.title}</a><small>Unidad ${modulo(l.module).tema}: ${[...new Set(ex.exam.map((k) => examenPorId[k.split('#')[0]]?.short))].join(', ')}</small></span></li>`).join('')}</ol>
      <h2>Qué unidades pesan más</h2>
      <ol class="peso">${porMod.map(({ m, k }) => `<li data-u="${m.unit}"><a href="#/${leccionesDe(m.id)[0].id}">Unidad ${m.tema}: ${m.title}</a><span class="peso-barra" style="--p:${k / max}" aria-hidden="true"></span><small>${k} ${k === 1 ? 'ítem' : 'ítems'} de ${n}</small></li>`).join('')}</ol>
      ${conExamenes.map((u) => `<section data-u="${u.id}" id="px-${u.id}">${titulo(u)}
        ${EXAMENES.filter((e) => e.unit === u.id).map((e) => `<details class="exam-block"><summary><b>${e.title}</b><span>${e.sub}, ${e.items.length} ítems</span></summary>
          <div class="exam-body">${e.note ? `<p class="muted-s">${e.note}</p>` : ''}${e.items.map((it) => item(e, it)).join('')}</div></details>`).join('')}</section>`).join('')}
    </article>`;
  activarSaltos(main);
}

export function vistaFormulas(main) {
  document.title = 'Fórmulas, Modulando Ando';
  const conFichas = (u) => MODULOS.filter((m) => m.unit === u.id && FORMULAS.some((f) => f.m === m.id));
  const lista = PARCIALES.filter((u) => conFichas(u).length);
  main.innerHTML = `
    <article class="lesson formulas-page">
      <h1>Fórmulas</h1>
      <p class="tldr">Todo lo que hay que saber calcular, parcial por parcial. Tocá el nombre de la unidad para ir a la lección donde se explica cada fórmula.</p>
      ${saltos('f', lista)}
      ${lista.map((u) => `<section data-u="${u.id}" id="f-${u.id}">${titulo(u)}
        ${conFichas(u).map((m) => `<h3><a href="#/${leccionesDe(m.id)[0].id}">Unidad ${m.tema}: ${m.title}</a></h3>
          <dl class="fichas">${FORMULAS.filter((f) => f.m === m.id).map((f) => `<div class="ficha"><dt>${f.n}</dt><dd><span class="f">${f.f}</span>${f.d ? `<small>${f.d}</small>` : ''}</dd></div>`).join('')}</dl>`).join('')}
      </section>`).join('')}
    </article>`;
  activarSaltos(main);
}

export function vistaGraficas(main) {
  document.title = 'Taller de gráficas, Modulando Ando';
  const todos = LECCIONES.flatMap((l) => (l.labs || []).filter((c) => DE_GRAFICAS.includes(c.type)).map((c) => ({ c, l, m: modulo(l.module) })));
  const lista = PARCIALES.filter((u) => !u.all && todos.some((x) => x.m.unit === u.id));
  main.innerHTML = `
    <article class="lesson labs-page">
      <h1>Taller de gráficas</h1>
      <p class="tldr">Los ${todos.length} laboratorios gráficos de la guía en un solo lugar. Para cada uno: <mark>predecí</mark> el resultado (cuántas armónicas pasan, si el enlace llega, qué bit está mal, cómo queda la onda), después mové el control y comprobá. Arriba de cada uno está la lección donde se explica.</p>
      ${saltos('g', lista)}
      ${lista.map((u) => `<section class="labs-parcial" data-u="${u.id}" id="g-${u.id}">${titulo(u)}
        ${todos.filter((x) => x.m.unit === u.id).map((x) => `<div class="labs-item"><p class="labs-de">Unidad ${x.m.tema}, <a href="#/${x.l.id}">${x.l.title}</a></p><div class="lab-mount" data-g="${todos.indexOf(x)}"></div></div>`).join('')}
      </section>`).join('')}
    </article>`;
  main.querySelectorAll('[data-g]').forEach((el) => montarLaboratorio(el, todos[+el.dataset.g].c));
  activarSaltos(main);
}

// #/videos o #/videos/<lección>: todos de corrido, agrupados por parcial. Solo las lecciones con video (video: false no tiene).
const VIDEOS = LECCIONES.filter((l) => l.video !== false);
export function vistaVideos(main, desde) {
  let cur = Math.max(VIDEOS.findIndex((l) => l.id === desde), 0);
  document.title = 'Videos de resumen, Modulando Ando';
  const lista = PARCIALES.filter((u) => !u.all && VIDEOS.some((l) => modulo(l.module).unit === u.id));
  main.innerHTML = `
    <article class="lesson videos">
      <h1>Videos de resumen</h1>
      <p class="tldr">Un video corto por lección, separados por parcial. Se reproducen de corrido: cuando termina uno arranca el siguiente. Si algo no te cierra, abrí la lección de la que habla.</p>
      <div class="vid-player">
        <video controls playsinline preload="metadata"></video>
        <p class="vid-now"><span></span><a href="#/">Ir a la lección</a></p>
        <label class="vid-auto"><input type="checkbox" checked /> Reproducir el siguiente automáticamente</label>
      </div>
      ${lista.map((u) => `<section data-u="${u.id}">${titulo(u)}
        <ol class="vid-list">${VIDEOS.map((l, i) => ({ l, i })).filter(({ l }) => modulo(l.module).unit === u.id).map(({ l, i }) => `<li><button type="button" data-i="${i}"><span class="n">${i + 1}</span>${l.title}</button><a href="#/${l.id}" aria-label="Lección: ${l.title}">Lección</a></li>`).join('')}</ol></section>`).join('')}
    </article>`;
  const video = $('video', main);
  const botones = [...main.querySelectorAll('.vid-list button')];
  const reproducir = (i, auto) => {
    cur = i;
    const l = VIDEOS[i];
    video.src = `videos/${l.id}.mp4`;
    if (auto) video.play().catch(() => {});
    document.body.dataset.unit = modulo(l.module).unit;
    $('.vid-now span', main).textContent = `${i + 1}. ${l.title}`;
    $('.vid-now a', main).href = `#/${l.id}`;
    botones.forEach((b) => b.toggleAttribute('aria-current', +b.dataset.i === i));
  };
  botones.forEach((b) => b.addEventListener('click', () => { reproducir(+b.dataset.i, true); video.scrollIntoView({ block: 'nearest' }); }));
  video.addEventListener('ended', () => { if ($('.vid-auto input', main).checked && cur < VIDEOS.length - 1) reproducir(cur + 1, true); });
  reproducir(cur, false);
}

// Apuntes en PDF que compartieron otros estudiantes (se sirven tal cual desde apuntes/)
const APUNTES = [
  ['apuntes/malena-musumeci-resumen-primer-parcial.pdf', 'Resumen: primer parcial', '10 páginas. Modelo de comunicación, tipos de red (PAN, LAN, MAN, WAN), topologías, modelos OSI y TCP/IP capa por capa.', '0,7 MB'],
  ['apuntes/malena-musumeci-resumen-segundo-parcial.pdf', 'Resumen: segundo parcial', '9 páginas. Teoría de la información: fuentes, medida de la información, codificación y capacidad del canal.', '1,2 MB'],
];

export function vistaApuntes(main) {
  document.title = 'Apuntes, Modulando Ando';
  main.innerHTML = `
    <article class="lesson apuntes">
      <h1>Apuntes de compañeros</h1>
      <p class="tldr">Los resúmenes que armó <b>Malena Musumeci</b> cursando Comunicación de Datos y que compartió para esta guía. Ante cualquier diferencia, valen la cátedra y las lecciones de la guía. ¡Gracias, Malena!</p>
      <section class="practica"><ul>${APUNTES.map(([h, t, d, peso]) => `<li><a href="${h}" target="_blank" rel="noopener">${icono('apuntes', 22)}<span><b>${t}</b>${d} PDF, ${peso}.</span></a></li>`).join('')}</ul></section>
    </article>`;
}
