/**
 * Patrones Strudel originales (CC0) para el music player del portafolio.
 *
 * Cada entrada se renderiza offline con `scripts/render-strudel-audio.mjs`.
 * Reglas para mantener el render barato y reproducible:
 * - Solo sintetizadores integrados (sine / triangle / sawtooth / square).
 * - Nada de `samples()`, `gm_*`, `.pianoroll()` ni `.scope()`.
 * - `cycles / cps` = duración en segundos del WAV resultante.
 */

/**
 * @typedef {Object} PatternEntry
 * @property {string} id    id y nombre del archivo de salida (sin extensión)
 * @property {number} cps   cycles per second del scheduler de Strudel
 * @property {number} cycles nº de ciclos a renderizar
 * @property {string} code  expresión Strudel que produce un Pattern
 */

/** @type {PatternEntry[]} */
export const PATTERNS = [
	{
		id: 'neon-drive',
		cps: 100 / 60,
		cycles: 48, // ~28.8 s
		code: `stack(
  note("<c2 c2 ab1 bb1>").s("sawtooth").lpf(600).gain(0.42),
  note("c4 eb4 g4 bb4").s("square").gain(0.07).room(0.45).delay(0.18),
  note("<[c4,e4,g4] [ab3,c4,eb4] [f3,ab3,c4] [g3,bb3,d4]>").s("triangle").gain(0.12).room(0.6).slow(2)
)`,
	},
	{
		id: 'midnight-grid',
		cps: 84 / 60,
		cycles: 40, // ~28.6 s
		code: `stack(
  note("<f2 ab2 c3 eb3>").s("triangle").lpf(900).gain(0.36),
  note("<[f4,ab4,c5] [eb4,g4,bb4] [db4,f4,ab4] [c4,eb4,g4]>").s("sine").gain(0.14).room(0.8).slow(2),
  note("<f5 eb5 db5 c5>").s("sine").gain(0.05).room(0.9).delay(0.4).slow(2)
)`,
	},
	{
		id: 'cafe-lluvia',
		cps: 72 / 60,
		cycles: 34, // ~28.3 s
		code: `stack(
  note("<d2 a2 f2 c3>").s("sine").gain(0.4),
  note("d4 f4 a4 c5").s("triangle").gain(0.09).room(0.7).delay(0.3),
  note("<[d4,f4,a4] [a3,c4,e4] [f3,a3,c4] [c4,e4,g4]>").s("sine").gain(0.11).slow(2)
)`,
	},
	{
		id: 'ventana-abierta',
		cps: 86 / 60,
		cycles: 42, // ~29.3 s
		code: `stack(
  note("<g2 d3 b2 e3>").s("triangle").lpf(1100).gain(0.38),
  note("g4 b4 d5 e5").s("square").gain(0.08).room(0.5).pan(0.2),
  note("<[g3,b3,d4] [d3,f#3,a3] [e3,g3,b3] [b2,d3,f#3]>").s("sine").gain(0.13).slow(2)
)`,
	},
	{
		id: 'pixel-quest',
		cps: 150 / 60,
		cycles: 66, // ~26.4 s
		code: `stack(
  note("<c3 g3 a3 f3>").s("square").lpf(1800).gain(0.25),
  note("c5 e5 g5 c6 e5 g5").s("square").gain(0.07).fast(2),
  note("<c2 g2 a2 f2>").s("triangle").gain(0.34)
)`,
	},
	{
		id: 'jefe-final',
		cps: 160 / 60,
		cycles: 72, // ~27 s
		code: `stack(
  note("<d2 d2 bb1 c2>").s("sawtooth").lpf(750).gain(0.4),
  note("<d4 f4 a4 d5>").s("square").gain(0.09).room(0.3),
  note("d3 a3 d4 f4 a4 f4 d4 a3").s("triangle").gain(0.12).fast(2)
)`,
	},
];