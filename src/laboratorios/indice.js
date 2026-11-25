// Registro de laboratorios: cada lección pide uno por su tipo (labs: [{ type, title, ... }]).
import { $, esc } from '../nucleo/dom.js';
import { L as genericos } from './genericos.js';
import { L as redes } from './redes.js';
import { L as senales } from './senales.js';
import { L as ruido } from './ruido.js';
import { L as informacion } from './informacion.js';
import { L as errores } from './errores.js';
import { L as codigosLinea } from './codigos-linea.js';
import { L as modulacion } from './modulacion.js';
import { L as constelaciones } from './constelaciones.js';
import { L as multiplexacion } from './multiplexacion.js';

export const LABORATORIOS = { ...genericos, ...redes, ...senales, ...ruido, ...informacion, ...errores, ...codigosLinea, ...modulacion, ...constelaciones, ...multiplexacion };
// Los que dibujan: forman el taller de gráficas
export const DE_GRAFICAS = ['wave', 'compose', 'fourier', 'pulses', 'filter', 'link', 'hbin', 'huffman', 'sampling', 'shannon', 'hamming', 'crc', 'parity', 'linecode', 'modulation', 'constellation', 'pcm', 'fdm', 'tdm', 'topology', 'arq', 'analog'];

export function montarLaboratorio(el, cfg) {
  const fn = LABORATORIOS[cfg.type];
  if (!fn) { el.innerHTML = `<p class="note warn">Laboratorio desconocido: ${esc(cfg.type)}</p>`; return; }
  el.innerHTML = `<section class="lab" aria-label="Laboratorio: ${esc(cfg.title)}">
    <header class="lab-head"><span class="lab-kind"><svg viewBox="0 0 24 12" width="22" height="11" aria-hidden="true"><path d="M1 6c2.5-6 4.5-6 7 0s4.5 6 7 0 4.5-6 7 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>Laboratorio</span><h3 class="lab-title">${cfg.title}</h3></header>
    ${cfg.intro ? `<p class="lab-intro">${cfg.intro}</p>` : ''}
    <div class="lab-body"></div></section>`;
  try { fn($('.lab-body', el), cfg, { esc }); }
  catch (err) { $('.lab-body', el).innerHTML = `<p class="note warn">No se pudo iniciar el laboratorio: ${esc(err.message)}</p>`; console.error(err); }
}
