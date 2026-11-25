/* Parciales (instancias de examen) y módulos (unidades del programa). Cada lección indica su módulo; cada módulo, su parcial. */
  // all: el simulacro toma preguntas de todos los módulos (el final integra la materia completa)
  export const PARCIALES = [
    { id: 'p1', title: 'Primer parcial', name: 'Sistemas, señales y ruido' },
    { id: 'p2', title: 'Segundo parcial', name: 'Información, canales y errores' },
    { id: 'p3', title: 'Tercer parcial', name: 'Transmisión y modulación' },
    { id: 'final', title: 'Final', name: 'Toda la materia y la Unidad 10', all: true },
  ];

  // stop = nombre corto para el recorrido de la portada; tema = unidad del programa 2026; tp = trabajo práctico.
  // Los módulos sin lecciones (U10) se muestran como pendientes hasta que se cargue su contenido.
  export const MODULOS = [
    { id: 'u1', unit: 'p1', tema: '1', tp: 1, title: 'Sistemas de comunicación', stop: 'Tx → Rx', blurb: 'esquema del sistema, redes, normas, modelos OSI y TCP/IP, medios guiados y no guiados' },
    { id: 'u2', unit: 'p1', tema: '2', tp: 2, title: 'Análisis de señales', stop: 'f(t)', blurb: 'clasificación, parámetros, espectro, series de Fourier, transformada y filtros' },
    { id: 'u3', unit: 'p1', tema: '3', tp: 3, title: 'Atenuación, distorsión y ruido', stop: 'dB', blurb: 'decibeles, dBm, dBi, presupuesto de enlace WiFi, distorsión, ruido térmico y SNR' },
    { id: 'u4', unit: 'p2', tema: '4', tp: 4, title: 'Teoría de la información y codificación', stop: 'H(x)', blurb: 'cantidad de información, entropía, redundancia, tasa de información y Huffman' },
    { id: 'u5', unit: 'p2', tema: '5', tp: 5, title: 'Canales de comunicaciones', stop: 'C', blurb: 'información de una señal, muestreo, Nyquist, Shannon, eficiencia espectral y Eb/N0' },
    { id: 'u6', unit: 'p2', tema: '6', tp: 6, title: 'Errores en la transmisión de datos', stop: 'CRC', blurb: 'BER, paridad VRC/LRC, CRC, ARQ, FEC, distancia y código de Hamming' },
    { id: 'u7', unit: 'p3', tema: '7', tp: 7, title: 'Técnicas de transmisión de la información', stop: 'NRZ', blurb: 'bits y baudios, serie y paralelo, sincrónica y asincrónica, códigos de línea' },
    { id: 'u8', unit: 'p3', tema: '8', tp: 8, title: 'Modulación y multiplexación', stop: 'QAM', blurb: 'ASK, FSK, PSK, QAM, constelaciones, PCM, FDM, TDM y jerarquías E1, PDH y SDH' },
    { id: 'u9', unit: 'p3', tema: '9', tp: 9, title: 'Equipos de comunicación de datos (DCE)', stop: 'DCE', blurb: 'módem y normas V, RS-232, xDSL, ADSL y DMT, DSLAM, VDSL, FTTx y redes ópticas pasivas (APON a NG-PON2)' },
    { id: 'u10', unit: 'final', tema: '10', tp: 10, title: 'Redes inalámbricas', stop: 'WiFi', blurb: 'WPAN, WLAN, WMAN y WWAN, WiFi (IEEE 802.11), sus componentes, espectro ensanchado, OFDM y MIMO (entra solo en el final)' },
  ];

