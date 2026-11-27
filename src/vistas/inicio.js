// Portada: una palabra real viaja como bits, símbolos y portadora (calculado con las tablas de la guía);
// después, cada parcial con sus unidades y su avance, los parciales reales y las otras guías.
import { $, esc, sinMovimiento } from '../nucleo/dom.js';
import { num } from '../nucleo/formato.js';
import { cx as X } from '../calculos/comunicacion.js';
import { labUtil as U } from '../laboratorios/controles.js';
import { PARCIALES, MODULOS, TODOS_LOS_MODULOS, LECCIONES, PREGUNTAS, ABIERTAS, EXAMENES, EJERCICIOS, leccionesDe, modulosDe, etiqueta } from '../temario/indice.js';
import { hechas, hechasDe, aciertos, paraRepasar, siguienteLeccion } from '../estudio/progreso.js';
import { OTRAS_GUIAS } from '../estudio/otras-guias.js';
import { icono } from '../ui/iconos.js';

const REPO = 'https://github.com/Franco704/modulando-ando';
const MODOS = [['bpskC', 'BPSK'], ['qpsk', 'QPSK'], ['qam8C', '8-QAM'], ['qam16', '16-QAM']];
const R = 9600;   // bps de un módem V.32 de la Unidad 9, para pasar de bits a baudios

// El instrumento de la portada: texto → ASCII de 7 bits → grupos de n bits → símbolos sobre la portadora y en el plano I/Q
function onda(fig) {
  let modo = 'qam8C', paso = -1, reloj = null;
  const campo = $('input', fig);
  const dibujar = () => {
    const palabra = (campo.value.replace(/[^\x20-\x7e]/g, '').slice(0, 4)) || 'UTN';
    const m = X.MODS[modo];
    const bits = [...palabra].map(X.ascii7).join('');
    const grupos = X.groups(bits, m.n);
    $('.onda-letras', fig).innerHTML = [...palabra].map((c) => `<span><b>${esc(c === ' ' ? '␣' : c)}</b><code>${X.ascii7(c)}</code></span>`).join('');
    $('.onda-traza', fig).innerHTML = U.symbolWave(grupos.map((g, i) => ({ A: m.map[g].A, ph: m.map[g].ph, top: g, on: i === paso })),
      { sw: 64, h: 116, amax: Math.max(...Object.values(m.map).map((p) => p.A)), cyc: 1.5, alt: `${palabra} en ${m.name}: ${grupos.join(' ')}` });
    $('.onda-plano', fig).innerHTML = U.constPlane(Object.entries(m.map).map(([b, p]) => ({ i: p.i, q: p.q, label: m.n <= 3 ? b : null, on: grupos[paso] === b })),
      { size: 240, alt: `Constelación ${m.name}` });
    const r = R / m.n;
    $('.onda-lectura', fig).innerHTML = `<p>“${esc(palabra)}” en ASCII de 7 bits son <b>${bits.length} bits</b>. Con ${m.name.replace(' (cátedra)', '')} cada símbolo lleva ${m.n} bit${m.n > 1 ? 's' : ''}: viajan en <b>${grupos.length} símbolos</b>${bits.length % m.n ? ` (el último se completa con ceros)` : ''}. A ${num(R, 0)} bps son ${num(r, 0)} baudios.</p>`;
  };
  // Un solo recorrido al cargar: el cursor marca cada símbolo en la onda y en la constelación
  const recorrer = () => {
    clearInterval(reloj);
    if (sinMovimiento()) { paso = -1; dibujar(); return; }
    paso = 0; dibujar();
    reloj = setInterval(() => { paso++; if (paso >= fig.querySelectorAll('.sw-sym').length) { clearInterval(reloj); paso = -1; } dibujar(); }, 420);
  };
  fig.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]');
    if (b) { modo = b.dataset.m; fig.querySelectorAll('[data-m]').forEach((x) => x.setAttribute('aria-pressed', x === b)); recorrer(); return; }
    const s = e.target.closest('.sw-sym');
    if (s) { clearInterval(reloj); paso = +s.dataset.i === paso ? -1 : +s.dataset.i; dibujar(); }
  });
  campo.addEventListener('input', () => { clearInterval(reloj); paso = -1; dibujar(); });
  recorrer();
  return () => clearInterval(reloj);
}

function filaModulo(m) {
  if (!MODULOS.includes(m)) return `<li><div class="mod pendiente"><span class="mod-tag">${etiqueta(m)}</span><span class="mod-tit">${m.title}</span><span class="mod-blurb">Pendiente: ${m.blurb}.</span></div></li>`;
  const total = leccionesDe(m.id).length, h = hechasDe(m.id), a = aciertos(m.id);
  return `<li><a class="mod" href="#/${leccionesDe(m.id)[0].id}">
    <span class="mod-tag">${etiqueta(m)}</span>
    <span class="mod-tit">${m.title}</span>
    <span class="mod-blurb">${m.blurb[0].toUpperCase()}${m.blurb.slice(1)}.</span>
    <span class="mod-estado"><span class="mod-medidor" aria-hidden="true"><span style="width:${(h / total) * 100}%"></span></span><small>${h === total ? 'Completa' : h ? `${h} de ${total} lecciones` : `${total} lecciones`}${a != null ? `, ${a} % de aciertos` : ''}</small></span>
  </a></li>`;
}

export function vistaInicio(main) {
  document.title = 'Modulando Ando, guía de Comunicación de Datos';
  const sigue = siguienteLeccion();
  const nLabs = LECCIONES.reduce((n, l) => n + (l.labs?.length || 0), 0);
  const nEj = EJERCICIOS.length, nPx = EJERCICIOS.filter(({ ex }) => ex.exam).length;
  const repasar = paraRepasar().length;
  const flojo = MODULOS.map((m) => ({ m, s: aciertos(m.id) })).filter((x) => x.s != null && x.s < 70).sort((a, b) => a.s - b.s)[0];
  const cuantas = (u, lista, max) => Math.min(max, modulosDe(u.id).reduce((n, m) => n + lista.filter((q) => q.module === m.id).length, 0));
  const unidades = (u) => TODOS_LOS_MODULOS.filter((m) => m.unit === u.id).map((m) => m.tema);

  main.innerHTML = `
    <article class="inicio">
      <section class="hero">
        <div class="hero-texto">
          <p class="hero-materia">Comunicación de Datos 2026, UTN-FRT</p>
          <h1>Del bit a la señal</h1>
          <p class="lede">La teoría de la cátedra, laboratorios que se mueven y los parciales reales resueltos paso a paso: ${LECCIONES.length} lecciones, ${nLabs} laboratorios, ${PREGUNTAS.length + ABIERTAS.length} preguntas que se corrigen al instante y ${nEj} ejercicios, ${nPx} de ellos tomados en ${EXAMENES.length} parciales y finales.</p>
          <div class="hero-acciones">
            <a class="btn primary" href="#/${sigue.id}">${hechas.size ? 'Seguir con' : 'Empezar con'} “${sigue.title}”</a>
            ${repasar ? `<a class="btn" href="#/repaso">Repasar ${repasar} ${repasar === 1 ? 'pregunta fallada' : 'preguntas falladas'}</a>` : '<a class="btn" href="#/parciales">Ver los parciales resueltos</a>'}
          </div>
          ${flojo ? `<p class="flojo">Tu punto más flojo por ahora es <a href="#/quiz/${flojo.m.id}">${flojo.m.title}</a>, con ${flojo.s} % de aciertos.</p>` : ''}
        </div>
        <figure class="onda">
          <div class="onda-controles">
            <label class="onda-palabra"><span>Palabra</span><input type="text" value="UTN" maxlength="4" autocomplete="off" spellcheck="false" aria-describedby="onda-ayuda"></label>
            <div class="toggle" role="group" aria-label="Modulación">${MODOS.map(([k, t]) => `<button type="button" data-m="${k}" aria-pressed="${k === 'qam8C'}">${t}</button>`).join('')}</div>
          </div>
          <p class="sr-only" id="onda-ayuda">Hasta cuatro caracteres; cada uno se transmite en ASCII de 7 bits.</p>
          <div class="onda-letras" aria-hidden="true"></div>
          <div class="scope onda-pantalla">
            <div class="wave-wrap onda-traza"></div>
            <div class="onda-plano"></div>
          </div>
          <figcaption class="onda-lectura" aria-live="polite"></figcaption>
        </figure>
      </section>

      <a class="reales" href="#/parciales">
        <span class="reales-n">${EXAMENES.length}</span>
        <span class="reales-t"><b>Parciales y finales reales, resueltos</b>${EXAMENES.reduce((a, e) => a + e.items.length, 0)} ítems con su desarrollo, lo que más se repite y qué unidades pesan más.</span>
      </a>

      ${PARCIALES.map((u) => `
        <section class="parcial" data-u="${u.id}" aria-labelledby="t-${u.id}">
          <header class="parcial-cabeza">
            <h2 id="t-${u.id}">${u.title}<span>${u.name}</span></h2>
            <p>${u.all ? `Toma todas las unidades (${MODULOS.filter((m) => m.unit !== 'final').map((m) => m.tema).join(', ')}) más la ${unidades(u).map((t) => `Unidad ${t}`).join(' y ')}. Su simulacro mezcla preguntas de toda la guía.` : `Unidades ${unidades(u).join(', ').replace(/, (\d+)$/, ' y $1')}, con sus trabajos prácticos.`}</p>
            <a class="btn sm" href="#/simulacro/${u.id}">Simulacro: ${cuantas(u, PREGUNTAS, 20)} preguntas y ${cuantas(u, ABIERTAS, 5)} abiertas</a>
          </header>
          <ul class="mods">${TODOS_LOS_MODULOS.filter((m) => m.unit === u.id).map(filaModulo).join('')}</ul>
        </section>`).join('')}

      <section class="practica" aria-labelledby="t-practica">
        <h2 id="t-practica">Para practicar</h2>
        <ul>
          ${[
            ['#/videos', 'video', 'Videos de resumen', 'Uno por lección, de corrido y separados por parcial.'],
            ['#/abiertas', 'abiertas', 'Preguntas abiertas', 'Cálculos con unidades, teóricas por conceptos y cadenas de bits.'],
            ['#/graficas', 'graficas', 'Taller de gráficas', 'Los laboratorios que dibujan: espectros, enlaces, códigos y constelaciones.'],
            ['#/formulas', 'formulas', 'Fórmulas', 'Todo lo que hay que saber calcular, parcial por parcial.'],
            ['#/apuntes', 'apuntes', 'Apuntes de compañeros', 'Resúmenes en PDF de Malena Musumeci.'],
            ['#/repaso', 'repasar', 'Repasar', 'Las preguntas que fallaste, hasta que las aciertes.'],
          ].map(([h, i, t, d]) => `<li><a href="${h}">${icono(i, 22)}<span><b>${t}</b>${d}</span></a></li>`).join('')}
        </ul>
      </section>

      <section class="como" aria-labelledby="t-como">
        <h2 id="t-como">Cómo estudiar con esta guía</h2>
        <ol>
          <li>Leé la teoría de cada lección en orden: cada unidad se apoya en la anterior (sin decibeles no hay SNR, sin SNR no hay Shannon).</li>
          <li>En cada laboratorio, anticipá qué va a pasar antes de mover el control. Así se entrena el parcial.</li>
          <li>Respondé las de opción múltiple y las <a href="#/abiertas">preguntas abiertas</a>: los cálculos se corrigen con tolerancia y unidades (podés escribir “133 Mbps” o “−100,8 dBm”), las teóricas por conceptos clave.</li>
          <li>Resolvé los ejercicios de los TP con lápiz, papel y calculadora antes de abrir la solución.</li>
          <li>Antes de cada parcial: los <a href="#/parciales">parciales reales</a> resueltos, su simulacro, la hoja de <a href="#/formulas">fórmulas</a> y lo que falles va a <a href="#/repaso">Repasar</a>.</li>
        </ol>
        <p class="atajos">Atajos de teclado: <kbd>←</kbd> y <kbd>→</kbd> para moverte entre lecciones, <kbd>/</kbd> para buscar.</p>
      </section>

      <section class="otras" aria-labelledby="t-otras">
        <div class="repo">
          <div><h2>El código está abierto</h2><p>Si encontrás un error o querés proponer una pregunta, abrí un issue en el repositorio.</p></div>
          <a class="btn" href="${REPO}" target="_blank" rel="noopener">Ver el repositorio en GitHub</a>
        </div>
        <h2 id="t-otras">Otras guías de la UTN</h2>
        ${OTRAS_GUIAS.map((g) => `<h3>${g.anio}</h3><ul class="guias">${g.guias.map(([n, d, slug]) => `<li><a href="https://franco704.github.io/${slug}/" target="_blank" rel="noopener"><b>${n}</b><span>${d}</span></a><a class="guia-repo" href="https://github.com/Franco704/${slug}" target="_blank" rel="noopener" aria-label="Repositorio de ${n}">Repositorio</a></li>`).join('')}</ul>`).join('')}
      </section>
    </article>`;
  return onda($('.onda', main));
}
