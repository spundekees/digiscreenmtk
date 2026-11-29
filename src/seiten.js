// Seitensteuerung rechts (Medienzentrum MTK):
// Vorschaubild beim Überfahren eines Seitenpunkts, „+“ oben und unten fügt eine Seite am Anfang bzw. am Ende ein.
// Nach dem „+“ öffnet sich die Hintergrundauswahl; der gewählte Hintergrund wird der neuen Seite zugewiesen.
const MAX_SEITEN = 14
const VORSCHAU_BREITE = 220

export default {
	data () {
		return {
			seiteVorschau: 0,
			seiteVorschauPosition: { top: 0, right: 0 },
			seiteNeuPosition: ''
		}
	},
	computed: {
		seitenVoll () {
			return this.pages.length >= MAX_SEITEN
		},
		vorschauDaten () {
			const i = this.seiteVorschau
			const p = this.pages[i - 1]
			if (!p) {
				return null
			}
			const w = this.largeur || window.innerWidth
			const h = this.hauteur || window.innerHeight
			const k = VORSCHAU_BREITE / w
			const beschreibbar = typeof p.fond === 'string' && p.fond.includes('/static/img/') && /\.(png|svg)$/.test(p.fond)
			const d = beschreibbar && p.decalageFond ? p.decalageFond : { x: 0, y: 0 }
			const e = beschreibbar && p.echelleFond > 0 ? p.echelleFond : 1
			// Linienmuster in der Vorschau doppelt so groß, damit sie trotz Verkleinerung erkennbar bleiben
			const fond = Object.assign({ 'background-size': 'cover', 'background-position': 'center', 'background-repeat': 'no-repeat' }, this.styleFondFuer(p.fond, d, beschreibbar ? e * 2 : e))
			// Fenster: auf der aktuellen Seite aus dem Bildschirm, sonst aus den gespeicherten Daten
			let fenster
			if (i === this.page) {
				const main = document.querySelector('main')
				const basis = main ? main.getBoundingClientRect() : { left: 0, top: 0 }
				fenster = this.panneauxPage.map((pn) => {
					const el = document.querySelector('#' + pn.id)
					if (!el) return null
					const r = el.getBoundingClientRect()
					return { id: pn.id, type: pn.type, x: r.left - basis.left, y: r.top - basis.top, w: r.width, h: r.height }
				}).filter(Boolean)
			} else {
				const base = document.body.clientWidth < 1367 ? 9 : 10
				fenster = this.panneaux.filter((pn) => pn.page === i).map((pn) => {
					const dim = pn.dimensions && Object.keys(pn.dimensions).length > 0 ? pn.dimensions : pn
					return { id: pn.id, type: pn.type, x: Number(dim.x) || 0, y: Number(dim.y) || 0, w: (Number(dim.w) || 40) * base, h: (Number(dim.h) || 30) * base }
				})
			}
			// Gezeichnetes (Striche) als Linien
			const items = p.annotations && Array.isArray(p.annotations.items) ? p.annotations.items : []
			const striche = items.filter((it) => it && Array.isArray(it.points) && it.points.length >= 4 && it.objet !== 'gomme').slice(-400).map((it, n) => {
				const ox = Number(it.x) || 0
				const oy = Number(it.y) || 0
				let pts = ''
				for (let j = 0; j + 1 < it.points.length; j += 2) {
					pts += (ox + it.points[j]) + ',' + (oy + it.points[j + 1]) + ' '
				}
				return { n, pts, farbe: it.stroke || '#000', breite: Math.max(2, Number(it.strokeWidth) || 3), deckkraft: it.opacity ?? 1 }
			})
			return {
				nummer: i,
				rahmen: { width: VORSCHAU_BREITE + 'px', height: Math.round(h * k) + 'px' },
				flaeche: Object.assign({ width: w + 'px', height: h + 'px', transform: 'scale(' + k + ')' }, fond),
				fenster: fenster.map((f) => ({ ...f, style: { left: f.x + 'px', top: f.y + 'px', width: f.w + 'px', height: f.h + 'px' } })),
				striche,
				w,
				h
			}
		}
	},
	methods: {
		seiteVorschauZeigen (index, event) {
			const r = event.currentTarget.getBoundingClientRect()
			this.seiteVorschauPosition = { top: Math.round(r.top + r.height / 2), right: Math.round(window.innerWidth - r.left + 14) }
			this.seiteVorschau = index
		},
		seiteVorschauVerbergen () {
			this.seiteVorschau = 0
		},
		seitePlus (position) {
			if (this.seitenVoll) {
				this.notification = { type: 'info', message: this.$t('seitenMaximum') }
				return
			}
			this.seiteVorschau = 0
			this.seiteNeuPosition = position
			this.ouvrirMenuFonds()
		},
		neueSeite (fond) {
			const position = this.seiteNeuPosition
			this.seiteNeuPosition = ''
			if (this.seitenVoll) {
				return
			}
			this.pages.push({ fond: fond, grille: {}, annotations: {}, annotation: false })
			const neu = this.pages.length
			this.page = neu
			if (position === 'anfang' && neu > 1) {
				// Erst zur neuen Seite wechseln (aktuelle Seite wird dabei gesichert), dann an den Anfang verschieben
				const stop = this.$watch('chargementPage', (laedt) => {
					if (laedt) return
					stop()
					this.seiteVerschieben(neu - 1, 0)
				})
			}
		},
		seiteVerschieben (alt, neu) {
			const pages = [...this.pages]
			const seite = pages.splice(alt, 1)[0]
			pages.splice(neu, 0, seite)
			this.pages = pages
			// Seitennummern der Fenster anpassen (wie beim Sortieren in den Einstellungen)
			this.panneaux.forEach((panneau) => {
				if (panneau.page === alt + 1) {
					panneau.page = neu + 1
				} else if (neu < alt && panneau.page >= neu + 1 && panneau.page <= alt) {
					panneau.page = panneau.page + 1
				} else if (neu > alt && panneau.page > alt + 1 && panneau.page <= neu + 1) {
					panneau.page = panneau.page - 1
				}
			})
			this.page = neu + 1
		}
	}
}
