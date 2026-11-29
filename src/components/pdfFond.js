// Eigener Hintergrund aus Bild oder PDF (Medienzentrum MTK).
// PDF-Seiten werden mit dem mitgelieferten pdf.js (public/static/pdfjs, Apache-2.0) im Browser in ein Bild umgewandelt;
// nichts wird hochgeladen. Mehrseitige PDFs: Seite in einer Vorschau-Auswahl wählen.
import { markRaw } from 'vue'

const ZIEL_BREITE = 1920

let pdfjs = null
async function pdfjsLaden () {
	if (!pdfjs) {
		const basis = new URL('./static/pdfjs/build/', document.baseURI).href
		pdfjs = await import(/* @vite-ignore */ basis + 'pdf.mjs')
		pdfjs.GlobalWorkerOptions.workerSrc = basis + 'pdf.worker.mjs'
	}
	return pdfjs
}

function seiteAlsBild (seite, breite, typ) {
	const v1 = seite.getViewport({ scale: 1 })
	const viewport = seite.getViewport({ scale: Math.min(3, breite / v1.width) })
	const canvas = document.createElement('canvas')
	canvas.width = Math.round(viewport.width)
	canvas.height = Math.round(viewport.height)
	const ctx = canvas.getContext('2d')
	ctx.fillStyle = '#ffffff'
	ctx.fillRect(0, 0, canvas.width, canvas.height)
	return seite.render({ canvasContext: ctx, viewport }).promise.then(() => {
		// WebP (kleiner), wo der Browser es nicht kann automatisch PNG; beides wird als „Dokument“ ganz angezeigt
		return canvas.toDataURL(typ || 'image/webp', 0.9)
	})
}

export default {
	data () {
		return {
			pdfSeiten: [],
			pdfLaedt: false,
			pdfDokument: null
		}
	},
	methods: {
		televerserFondFichier (event) {
			const fichier = event.target.files[0]
			event.target.value = ''
			if (!fichier) {
				return
			}
			if (fichier.type === 'application/pdf' || /\.pdf$/i.test(fichier.name)) {
				this.pdfOeffnen(fichier)
			} else {
				this.televerserImage({ target: { files: [fichier] } })
			}
		},
		async pdfOeffnen (fichier) {
			this.pdfLaedt = true
			this.pdfSeiten = []
			try {
				const lib = await pdfjsLaden()
				const daten = new Uint8Array(await fichier.arrayBuffer())
				const dok = await lib.getDocument({ data: daten, isEvalSupported: false }).promise
				this.pdfDokument = markRaw(dok)
				if (dok.numPages === 1) {
					await this.pdfSeiteWaehlen(1)
					return
				}
				// Vorschaubilder der Seiten (höchstens 30)
				const anzahl = Math.min(dok.numPages, 30)
				for (let i = 1; i <= anzahl; i++) {
					const seite = await dok.getPage(i)
					this.pdfSeiten.push({ nummer: i, bild: await seiteAlsBild(seite, 160, 'image/jpeg') })
				}
			} catch {
				this.app.notification = { type: 'erreur', message: this.$t('pdfFehler') }
			} finally {
				this.pdfLaedt = false
			}
		},
		async pdfSeiteWaehlen (nummer) {
			if (!this.pdfDokument) return
			this.pdfLaedt = true
			try {
				const seite = await this.pdfDokument.getPage(nummer)
				const bild = await seiteAlsBild(seite, ZIEL_BREITE)
				this.pdfSchliessen()
				this.modifierFond(bild)
			} catch {
				this.app.notification = { type: 'erreur', message: this.$t('pdfFehler') }
			} finally {
				this.pdfLaedt = false
			}
		},
		pdfSchliessen () {
			this.pdfSeiten = []
			if (this.pdfDokument) {
				this.pdfDokument.destroy()
				this.pdfDokument = null
			}
		}
	}
}
