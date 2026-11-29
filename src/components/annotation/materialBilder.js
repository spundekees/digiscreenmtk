// Selbst gezeichnetes Anschauungsmaterial für die Annotation (Medienzentrum MTK):
// Spielgeld (Euro-Scheine und -Münzen, Größenverhältnisse wie im Original, Aufdruck „Spielgeld“)
// und Dienes-Material (Einer, Zehner, Hunderter, Tausender).
// Alle Bilder sind SVG-Grafiken, die hier erzeugt werden – keine fremden Bilddateien.
// Europakarte und Globus: Natural Earth (gemeinfrei), siehe karten.js.
import { EUROPA, GLOBUS } from './karten.js'

const MM = 1.4 // Pixel pro Millimeter (Originalmaße der Euro-Scheine und -Münzen)
const SCHRIFT = 'Andika, Arial, Helvetica, sans-serif'

function svg (w, h, inhalt) {
	return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '">' + inhalt + '</svg>'
}

function r (n) {
	return Math.round(n * 100) / 100
}

// ---------- Scheine (angelehnt an die Europa-Serie, eigene Zeichnung, Aufdruck „Spielgeld“) ----------
const SCHEINE = [
	{ wert: 5, mm: [120, 62], farbe: '#8d9a90', hell: '#e6ebe4', dunkel: '#3f4d43', stil: 'antike' },
	{ wert: 10, mm: [127, 67], farbe: '#d9645a', hell: '#f9e0da', dunkel: '#8a2a22', stil: 'romanik' },
	{ wert: 20, mm: [133, 72], farbe: '#3f74c0', hell: '#dbe6f5', dunkel: '#1d3f78', stil: 'gotik' },
	{ wert: 50, mm: [140, 77], farbe: '#ee9140', hell: '#fde7d0', dunkel: '#8f460c', stil: 'renaissance' },
	{ wert: 100, mm: [147, 77], farbe: '#47a36e', hell: '#dcf0e3', dunkel: '#1c5f3a', stil: 'barock' },
	{ wert: 200, mm: [153, 77], farbe: '#cfa93a', hell: '#f7eecb', dunkel: '#6f5510', stil: 'eisen' },
	{ wert: 500, mm: [160, 82], farbe: '#9a63b4', hell: '#eee2f4', dunkel: '#552a6b', stil: 'moderne' }
]

function stern (cx, cy, ra, farbe) {
	let d = ''
	for (let i = 0; i < 10; i++) {
		const a = -Math.PI / 2 + i * Math.PI / 5
		const rr = i % 2 === 0 ? ra : ra * 0.42
		d += (i === 0 ? 'M' : 'L') + r(cx + Math.cos(a) * rr) + ' ' + r(cy + Math.sin(a) * rr)
	}
	return '<path d="' + d + 'Z" fill="' + farbe + '"/>'
}

function sternenkreis (cx, cy, rad, ra, farbe) {
	let s = ''
	for (let i = 0; i < 12; i++) {
		const a = i / 12 * Math.PI * 2
		s += stern(cx + Math.sin(a) * rad, cy - Math.cos(a) * rad, ra, farbe)
	}
	return s
}

function karte (pfad, x, y, groesse, attribute) {
	return '<path transform="translate(' + r(x) + ' ' + r(y) + ') scale(' + r(groesse / 100) + ')" d="' + pfad + '" ' + attribute + '/>'
}

// Baustile der Europa-Serie, als einfache Linienzeichnung (Fenster und Tore)
function motiv (stil, x, y, w, h, c) {
	const m = x + w / 2
	const L = (d, sw) => '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (sw || 1.4) + '" stroke-linejoin="round"/>'
	const F = (d) => '<path d="' + d + '" fill="rgba(255,255,255,0.4)" stroke="' + c + '" stroke-width="2.2" stroke-linejoin="round"/>'
	const P = (...v) => v.map(r).join(' ')
	const bogen = (x0, x1, yb) => 'M' + P(x0, yb) + 'A' + P((x1 - x0) / 2, (x1 - x0) / 2) + ' 0 0 1 ' + P(x1, yb)
	let s = ''
	if (stil === 'antike') {
		const g = y + h * 0.28
		s += F('M' + P(x, g) + 'L' + P(m, y) + 'L' + P(x + w, g) + 'Z')
		s += F('M' + P(x + w * 0.04, g) + 'H' + P(x + w * 0.96) + 'V' + P(g + h * 0.06) + 'H' + P(x + w * 0.04) + 'Z')
		for (let i = 0; i < 4; i++) {
			const cx = x + w * (0.14 + i * 0.24)
			s += L('M' + P(cx - w * 0.05, g + h * 0.06) + 'V' + P(y + h * 0.92) + 'M' + P(cx + w * 0.05, g + h * 0.06) + 'V' + P(y + h * 0.92), 1.6)
		}
		s += F('M' + P(x, y + h * 0.92) + 'H' + P(x + w) + 'V' + P(y + h) + 'H' + P(x) + 'Z')
	} else if (stil === 'romanik') {
		s += F('M' + P(x, y + h) + 'V' + P(y + w / 2) + bogen(x, x + w, y + w / 2).replace(/^M[^A]+/, '') + 'V' + P(y + h) + 'Z')
		for (const x0 of [x + w * 0.12, x + w * 0.54]) {
			s += L('M' + P(x0, y + h * 0.95) + 'V' + P(y + h * 0.5) + bogen(x0, x0 + w * 0.34, y + h * 0.5).replace(/^M[^A]+/, '') + 'V' + P(y + h * 0.95))
		}
		s += '<circle cx="' + r(m) + '" cy="' + r(y + h * 0.24) + '" r="' + r(w * 0.1) + '" fill="none" stroke="' + c + '" stroke-width="1.4"/>'
	} else if (stil === 'gotik') {
		const k = y + h * 0.32
		s += F('M' + P(x, y + h) + 'V' + P(k) + 'Q' + P(x, y + h * 0.05, m, y) + 'Q' + P(x + w, y + h * 0.05, x + w, k) + 'V' + P(y + h) + 'Z')
		const iw = w * 0.32
		for (const xx of [x + w * 0.12, x + w * 0.56]) {
			s += L('M' + P(xx, y + h * 0.96) + 'V' + P(y + h * 0.55) + 'Q' + P(xx, y + h * 0.4, xx + iw / 2, y + h * 0.36) + 'Q' + P(xx + iw, y + h * 0.4, xx + iw, y + h * 0.55) + 'V' + P(y + h * 0.96))
		}
		s += '<circle cx="' + r(m) + '" cy="' + r(y + h * 0.24) + '" r="' + r(w * 0.13) + '" fill="none" stroke="' + c + '" stroke-width="1.4"/>'
		s += L('M' + P(m, y + h * 0.36) + 'V' + P(y + h * 0.96))
	} else if (stil === 'renaissance') {
		const g = y + h * 0.2
		s += F('M' + P(x - w * 0.04, g) + 'L' + P(m, y) + 'L' + P(x + w * 1.04, g) + 'Z')
		s += F('M' + P(x, g + h * 0.04) + 'H' + P(x + w) + 'V' + P(y + h) + 'H' + P(x) + 'Z')
		s += L('M' + P(x + w * 0.18, y + h * 0.95) + 'V' + P(y + h * 0.52) + bogen(x + w * 0.18, x + w * 0.82, y + h * 0.52).replace(/^M[^A]+/, '') + 'V' + P(y + h * 0.95))
		s += L('M' + P(m, y + h * 0.36) + 'V' + P(y + h * 0.95) + 'M' + P(x + w * 0.18, y + h * 0.66) + 'H' + P(x + w * 0.82))
	} else if (stil === 'barock') {
		s += F('M' + P(x, y + h) + 'V' + P(y + h * 0.42) + 'C' + P(x, y + h * 0.18, x + w * 0.3, y + h * 0.26, m, y + h * 0.1) + 'C' + P(x + w * 0.7, y + h * 0.26, x + w, y + h * 0.18, x + w, y + h * 0.42) + 'V' + P(y + h) + 'Z')
		s += '<ellipse cx="' + r(m) + '" cy="' + r(y + h * 0.33) + '" rx="' + r(w * 0.16) + '" ry="' + r(h * 0.09) + '" fill="none" stroke="' + c + '" stroke-width="1.4"/>'
		s += L('M' + P(x + w * 0.16, y + h * 0.95) + 'V' + P(y + h * 0.58) + 'Q' + P(m, y + h * 0.4, x + w * 0.84, y + h * 0.58) + 'V' + P(y + h * 0.95))
		s += L('M' + P(x - w * 0.06, y + h * 0.1) + 'C' + P(x + w * 0.1, y - h * 0.04, x + w * 0.2, y + h * 0.16, x + w * 0.08, y + h * 0.18) + 'M' + P(x + w * 1.06, y + h * 0.1) + 'C' + P(x + w * 0.9, y - h * 0.04, x + w * 0.8, y + h * 0.16, x + w * 0.92, y + h * 0.18), 1.2)
	} else if (stil === 'eisen') {
		s += F('M' + P(x, y + h) + 'V' + P(y + w / 2) + bogen(x, x + w, y + w / 2).replace(/^M[^A]+/, '') + 'V' + P(y + h) + 'Z')
		for (let i = 1; i < 6; i++) {
			const a = Math.PI * i / 6
			s += L('M' + P(m, y + w / 2) + 'L' + P(m - Math.cos(a) * w / 2, y + w / 2 - Math.sin(a) * w / 2), 1)
		}
		for (let i = 1; i < 5; i++) s += L('M' + P(x + w * i / 5, y + w / 2) + 'V' + P(y + h), 1)
		for (let j = 1; j < 4; j++) s += L('M' + P(x, y + w / 2 + (h - w / 2) * j / 4) + 'H' + P(x + w), 1)
	} else {
		s += F('M' + P(x, y + h * 0.08) + 'H' + P(x + w) + 'V' + P(y + h) + 'H' + P(x) + 'Z')
		for (let i = 1; i < 5; i++) s += L('M' + P(x + w * i / 5, y + h * 0.08) + 'V' + P(y + h), 1)
		for (let j = 1; j < 7; j++) s += L('M' + P(x, y + h * 0.08 + h * 0.92 * j / 7) + 'H' + P(x + w), 1)
	}
	return s
}

function schein (sc) {
	const w = Math.round(sc.mm[0] * MM)
	const h = Math.round(sc.mm[1] * MM)
	const t = String(sc.wert)
	const sx = w * 0.72
	const sw = w * 0.085
	const id = 's' + t
	let s = '<defs><linearGradient id="' + id + 'g" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + sc.farbe + '"/><stop offset="0.55" stop-color="' + sc.hell + '"/><stop offset="1" stop-color="' + sc.hell + '"/></linearGradient>' +
		'<linearGradient id="' + id + 'si" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4f6f8"/><stop offset="0.3" stop-color="#b9c2cc"/><stop offset="0.55" stop-color="#eef1f4"/><stop offset="0.8" stop-color="#aab4bf"/><stop offset="1" stop-color="#e6eaee"/></linearGradient>' +
		'<linearGradient id="' + id + 'sm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1f8f7a"/><stop offset="1" stop-color="#1f4f9a"/></linearGradient></defs>' +
		'<rect x="1" y="1" width="' + (w - 2) + '" height="' + (h - 2) + '" rx="' + r(h * 0.04) + '" fill="url(#' + id + 'g)" stroke="' + sc.dunkel + '" stroke-width="1.2"/>'
	for (let i = 1; i < 14; i++) {
		s += '<path d="M0 ' + r(h * i / 14) + 'Q' + r(w * 0.35) + ' ' + r(h * i / 14 - h * 0.06) + ' ' + r(sx) + ' ' + r(h * i / 14) + '" fill="none" stroke="' + sc.dunkel + '" stroke-width="0.4" opacity="0.16"/>'
	}
	s += karte(EUROPA, w * 0.3, h * 0.04, h * 0.92, 'fill="' + sc.dunkel + '" opacity="0.08" stroke="' + sc.dunkel + '" stroke-opacity="0.35" stroke-width="' + r(100 / (h * 0.92) * 0.6) + '"')
	s += motiv(sc.stil, w * 0.38, h * 0.16, w * 0.24, h * 0.7, sc.dunkel)
	s += sternenkreis(w * 0.17, h * 0.58, h * 0.14, h * 0.024, '#ffd200')
	s += '<text x="' + r(w * 0.04) + '" y="' + r(h * 0.27) + '" font-family="' + SCHRIFT + '" font-size="' + r(h * (t.length > 2 ? 0.23 : 0.27)) + '" font-weight="700" fill="' + sc.dunkel + '">' + t + '</text>'
	s += '<text x="' + r(w * 0.04) + '" y="' + r(h * 0.94) + '" font-family="' + SCHRIFT + '" font-size="' + r(h * (t.length > 2 ? 0.17 : 0.2)) + '" font-weight="700" fill="url(#' + id + 'sm)">' + t + '</text>'
	s += '<text x="' + r(w * 0.5) + '" y="' + r(h * 0.95) + '" font-family="' + SCHRIFT + '" font-size="' + r(h * 0.055) + '" font-weight="700" fill="' + sc.dunkel + '" text-anchor="middle" letter-spacing="0.5">EURO  ΕΥΡΩ  ЕВРО</text>'
	s += '<rect x="' + r(sx) + '" y="1" width="' + r(sw) + '" height="' + (h - 2) + '" fill="url(#' + id + 'si)"/>'
	s += '<text transform="translate(' + r(sx + sw / 2) + ' ' + r(h / 2) + ') rotate(-90)" font-family="' + SCHRIFT + '" font-size="' + r(sw * 0.42) + '" font-weight="700" fill="#5d6873" text-anchor="middle" dominant-baseline="central" letter-spacing="2">SPIELGELD</text>'
	s += '<ellipse cx="' + r(sx + sw + (w - sx - sw) / 2) + '" cy="' + r(h * 0.45) + '" rx="' + r((w - sx - sw) * 0.33) + '" ry="' + r(h * 0.28) + '" fill="#fff" opacity="0.55"/>'
	s += '<text x="' + r(w * 0.955) + '" y="' + r(h * 0.93) + '" font-family="' + SCHRIFT + '" font-size="' + r(h * 0.15) + '" font-weight="700" fill="' + sc.dunkel + '" text-anchor="end">' + t + '</text>'
	s += '<text x="' + r(w * 0.955) + '" y="' + r(h * 0.15) + '" font-family="' + SCHRIFT + '" font-size="' + r(h * 0.06) + '" font-weight="700" fill="' + sc.dunkel + '" text-anchor="end">SPIELGELD</text>'
	return { svg: svg(w, h, s), w, h }
}

// ---------- Münzen (gemeinsame Seite als Zeichnung, Sterne im Rand) ----------
const KUPFER = ['#f0ad7a', '#c06a33', '#6e3210']
const GOLD = ['#f6e29a', '#cfa63c', '#6f530c']
const SILBER = ['#ffffff', '#b7bcc3', '#4f565e']

const MUENZEN = [
	{ cle: '1ct', wert: '1', einheit: 'CENT', mm: 16.25, innen: KUPFER, art: 'globus' },
	{ cle: '2ct', wert: '2', einheit: 'CENT', mm: 18.75, innen: KUPFER, art: 'globus' },
	{ cle: '5ct', wert: '5', einheit: 'CENT', mm: 21.25, innen: KUPFER, art: 'globus' },
	{ cle: '10ct', wert: '10', einheit: 'CENT', mm: 19.75, innen: GOLD, art: 'karte' },
	{ cle: '20ct', wert: '20', einheit: 'CENT', mm: 22.25, innen: GOLD, art: 'karte' },
	{ cle: '50ct', wert: '50', einheit: 'CENT', mm: 24.25, innen: GOLD, art: 'karte' },
	{ cle: '1e', wert: '1', einheit: 'EURO', mm: 23.25, innen: SILBER, ring: GOLD, art: 'karte' },
	{ cle: '2e', wert: '2', einheit: 'EURO', mm: 25.75, innen: GOLD, ring: SILBER, art: 'karte' }
]

function muenze (m) {
	const d = Math.round(m.mm * MM * 1.5) // größer als maßstäblich (untereinander im richtigen Verhältnis), damit die Schrift lesbar bleibt
	const c = d / 2
	const rand = m.ring || m.innen
	const id = 'g' + m.cle
	const ink = m.innen[2]
	const rSterne = c * 0.84
	let s = '<defs>' +
		'<radialGradient id="' + id + 'a" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="' + rand[0] + '"/><stop offset="1" stop-color="' + rand[1] + '"/></radialGradient>' +
		'<radialGradient id="' + id + 'b" cx="35%" cy="30%" r="80%"><stop offset="0" stop-color="' + m.innen[0] + '"/><stop offset="1" stop-color="' + m.innen[1] + '"/></radialGradient>' +
		'<clipPath id="' + id + 'c"><circle cx="' + c + '" cy="' + c + '" r="' + r(rSterne - d * 0.05) + '"/></clipPath>' +
		'</defs>' +
		'<circle cx="' + c + '" cy="' + c + '" r="' + r(c - 0.8) + '" fill="url(#' + id + 'a)" stroke="' + rand[2] + '" stroke-width="1.2"/>' +
		'<circle cx="' + c + '" cy="' + c + '" r="' + r(c * 0.95) + '" fill="none" stroke="' + rand[2] + '" stroke-width="0.6" opacity="0.5"/>'
	if (m.ring) {
		s += '<circle cx="' + c + '" cy="' + c + '" r="' + r(c * 0.7) + '" fill="url(#' + id + 'b)" stroke="' + m.innen[2] + '" stroke-width="0.8"/>'
	}
	// 12 Sterne im Rand
	s += sternenkreis(c, c, rSterne, d * 0.04, rand[2])
	let inhalt = ''
	// sechs Linien hinter der Karte, rechts bis zum Sternenkreis
	for (let i = 0; i < 6; i++) {
		const y = c * (0.5 + i * 0.2)
		const xr = c + Math.sqrt(Math.max(0, (rSterne - d * 0.06) ** 2 - (y - c) ** 2))
		inhalt += '<path d="M' + r(c * 1.0) + ' ' + r(y) + 'L' + r(xr) + ' ' + r(y) + '" stroke="' + ink + '" stroke-width="' + r(Math.max(0.6, d * 0.007)) + '" opacity="0.7"/>'
	}
	if (m.art === 'globus') {
		const gr = c * 0.4
		const gx = c * 1.32
		const gy = c * 0.86
		inhalt += '<circle cx="' + r(gx) + '" cy="' + r(gy) + '" r="' + r(gr) + '" fill="' + rand[0] + '" stroke="' + ink + '" stroke-width="' + r(Math.max(0.7, d * 0.01)) + '"/>'
		inhalt += karte(GLOBUS, gx - gr, gy - gr, gr * 2, 'fill="' + ink + '" opacity="0.85"')
	} else {
		const g = c * 0.92
		inhalt += karte(EUROPA, c * 0.86, c * 0.42, g, 'fill="' + (m.ring ? m.innen[0] : rand[0]) + '" stroke="' + ink + '" stroke-width="' + r(Math.max(0.7, d * 0.008) * 100 / g) + '" stroke-linejoin="round"')
	}
	s += '<g clip-path="url(#' + id + 'c)">' + inhalt + '</g>'
	s += '<text x="' + r(c * 0.56) + '" y="' + r(c * 0.9) + '" font-family="' + SCHRIFT + '" font-size="' + r(d * (m.wert.length > 1 ? 0.3 : 0.4)) + '" font-weight="700" fill="' + ink + '" text-anchor="middle" dominant-baseline="central">' + m.wert + '</text>'
	if (m.einheit === 'EURO') {
		s += '<text x="' + r(c * 0.56) + '" y="' + r(c * 1.38) + '" font-family="' + SCHRIFT + '" font-size="' + r(d * 0.095) + '" font-weight="700" fill="' + ink + '" text-anchor="middle" dominant-baseline="central">EURO</text>'
	} else {
		s += '<text x="' + r(c * 0.56) + '" y="' + r(c * 1.32) + '" font-family="' + SCHRIFT + '" font-size="' + r(d * 0.08) + '" font-weight="700" fill="' + ink + '" text-anchor="middle" dominant-baseline="central">EURO</text>'
		s += '<text x="' + r(c * 0.56) + '" y="' + r(c * 1.48) + '" font-family="' + SCHRIFT + '" font-size="' + r(d * 0.08) + '" font-weight="700" fill="' + ink + '" text-anchor="middle" dominant-baseline="central">CENT</text>'
	}
	return { svg: svg(d, d, s), w: d, h: d }
}

// ---------- Dienes-Material ----------
// Leichte Zentralperspektive (Fluchtpunkt oben rechts): Kanten nach hinten laufen zusammen,
// statt wie beim Schrägbild optisch auseinanderzugehen.
const U = 16 // Kantenlänge eines Einerwürfels in px (Vorderseite)
const NEIGUNG = 0.42 // Versatz je Einheit Tiefe an der Vorderkante
const FLUCHT = 0.012 // Verkleinerung nach hinten je Einheit Tiefe
const HOLZ = { vorne: '#f3d49a', oben: '#f9e6c1', seite: '#ddb36d', linie: '#9a6b2c' }

function dienes (b, h, t) {
	// Fluchtpunkt relativ zur Mitte der Vorderseite
	const vx = b * U / 2 + NEIGUNG * U / FLUCHT
	const vy = h * U / 2 - NEIGUNG * U / FLUCHT
	const proj = (x, y, z) => {
		const s = 1 / (1 + FLUCHT * z)
		return [vx + (x * U - vx) * s, vy + (y * U - vy) * s]
	}
	const ecken = [proj(0, 0, 0), proj(b, h, 0), proj(0, 0, t), proj(b, 0, t), proj(b, h, t)]
	const pad = 2
	const minX = Math.min(...ecken.map((e) => e[0]))
	const minY = Math.min(...ecken.map((e) => e[1]))
	const maxX = Math.max(...ecken.map((e) => e[0]))
	const maxY = Math.max(...ecken.map((e) => e[1]))
	const P = (x, y, z) => {
		const q = proj(x, y, z)
		return [q[0] - minX + pad, q[1] - minY + pad]
	}
	const w = Math.ceil(maxX - minX + 2 * pad)
	const hh = Math.ceil(maxY - minY + 2 * pad)
	const pts = (liste) => liste.map((q) => r(q[0]) + ',' + r(q[1])).join(' ')
	const trait = 'stroke="' + HOLZ.linie + '" stroke-width="0.9"'
	const ligne = (a, c) => '<line x1="' + r(a[0]) + '" y1="' + r(a[1]) + '" x2="' + r(c[0]) + '" y2="' + r(c[1]) + '" ' + trait + '/>'
	let lignes = ''
	// Vorderseite
	for (let i = 1; i < b; i++) lignes += ligne(P(i, 0, 0), P(i, h, 0))
	for (let j = 1; j < h; j++) lignes += ligne(P(0, j, 0), P(b, j, 0))
	// Oberseite
	for (let i = 1; i < b; i++) lignes += ligne(P(i, 0, 0), P(i, 0, t))
	for (let k = 1; k < t; k++) lignes += ligne(P(0, 0, k), P(b, 0, k))
	// rechte Seite
	for (let j = 1; j < h; j++) lignes += ligne(P(b, j, 0), P(b, j, t))
	for (let k = 1; k < t; k++) lignes += ligne(P(b, 0, k), P(b, h, k))
	const bord = 'stroke="' + HOLZ.linie + '" stroke-width="1.4" stroke-linejoin="round"'
	const inhalt =
		'<polygon points="' + pts([P(0, 0, 0), P(b, 0, 0), P(b, 0, t), P(0, 0, t)]) + '" fill="' + HOLZ.oben + '" ' + bord + '/>' +
		'<polygon points="' + pts([P(b, 0, 0), P(b, 0, t), P(b, h, t), P(b, h, 0)]) + '" fill="' + HOLZ.seite + '" ' + bord + '/>' +
		'<polygon points="' + pts([P(0, 0, 0), P(b, 0, 0), P(b, h, 0), P(0, h, 0)]) + '" fill="' + HOLZ.vorne + '" ' + bord + '/>' +
		lignes
	return { svg: svg(w, hh, inhalt), w, h: hh }
}

// ---------- Katalog ----------
export const KATALOG = {
	geld: [
		...SCHEINE.map((s) => ({ motif: 'schein-' + s.wert, titre: s.wert + ' €', ...schein(s) })),
		...MUENZEN.map((m) => ({ motif: 'muenze-' + m.cle, titre: m.einheit === 'CENT' ? m.wert + ' ct' : m.wert + ' €', ...muenze(m) }))
	],
	dienes: [
		{ motif: 'dienes-1', titre: 'einer', ...dienes(1, 1, 1) },
		{ motif: 'dienes-10', titre: 'zehner', ...dienes(1, 10, 1) },
		{ motif: 'dienes-100', titre: 'hunderter', ...dienes(10, 10, 1) },
		{ motif: 'dienes-1000', titre: 'tausender', ...dienes(10, 10, 10) }
	]
}

export const MOTIFS = {}
Object.values(KATALOG).forEach((liste) => liste.forEach((e) => {
	e.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(e.svg)
	MOTIFS[e.motif] = e
}))
