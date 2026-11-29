<template>
	<Teleport to="body">
		<div class="bild-auswahl-hintergrund" @pointerdown.self="abbrechen">
			<div class="bild-auswahl" role="dialog" aria-modal="true" :aria-labelledby="'bild_auswahl_titel_' + uid" @keydown.esc.stop.prevent="abbrechen" @keydown.stop>
				<h2 :id="'bild_auswahl_titel_' + uid">{{ schritt === 'zuschnitt' ? $t('ausschnittWaehlen') : $t('bildFuer', { name: name }) }}</h2>

				<div class="wahl" v-if="schritt === 'wahl'">
					<button type="button" class="quelle" @click="dateiWaehlen" ref="erstes">
						<i class="material-icons" aria-hidden="true">image</i>
						<span>{{ $t('bildDatei') }}</span>
					</button>
					<button type="button" class="quelle" @click="kameraStarten" v-if="kameraMoeglich">
						<i class="material-icons" aria-hidden="true">photo_camera</i>
						<span>{{ $t('bildKamera') }}</span>
					</button>
					<input ref="datei" type="file" accept="image/jpeg,image/png,image/gif,image/webp" style="display: none" @change="dateiGewaehlt">
				</div>

				<div class="kamera" v-else-if="schritt === 'kamera'">
					<div class="buehne">
						<video ref="video" autoplay playsinline muted :class="{'gespiegelt': frontkamera}" />
						<div class="maske" aria-hidden="true" />
						<span class="kamera-meldung" v-if="kameraMeldung">{{ kameraMeldung }}</span>
					</div>
					<div class="knoepfe">
						<button type="button" class="bouton-secondaire" :title="$t('kameraWechseln')" :aria-label="$t('kameraWechseln')" @click="kameraWechseln" v-if="kameraAnzahl > 1"><i class="material-icons" aria-hidden="true">cameraswitch</i></button>
						<button type="button" class="bouton" :disabled="!kameraBereit" @click="ausloesen" ref="ausloeser">{{ $t('ausloesen') }}</button>
					</div>
				</div>

				<div class="zuschnitt" v-else-if="schritt === 'zuschnitt'">
					<p class="hinweis">{{ $t('ausschnittHinweis') }}</p>
					<div class="buehne" ref="buehne" @pointerdown="ziehenStart" @pointermove="ziehen" @pointerup="ziehenEnde" @pointercancel="ziehenEnde" @wheel.prevent="rad">
						<img :src="quelle" alt="" draggable="false" :style="bildStil">
						<div class="maske" aria-hidden="true" />
					</div>
					<label class="zoom">
						<i class="material-icons" aria-hidden="true">zoom_out</i>
						<input type="range" min="1" max="4" step="0.01" :value="zoom" :aria-label="$t('ausschnittGroesse')" @input="zoomSetzen(parseFloat($event.target.value))">
						<i class="material-icons" aria-hidden="true">zoom_in</i>
					</label>
					<div class="knoepfe">
						<button type="button" class="bouton" @click="uebernehmen" ref="uebernehmen">{{ $t('uebernehmen') }}</button>
					</div>
				</div>

				<button type="button" class="schliessen" :title="$t('annuler')" :aria-label="$t('annuler')" @click="abbrechen"><i class="material-icons" aria-hidden="true">close</i></button>
			</div>
		</div>
	</Teleport>
</template>

<script>
// Bild für eine Person: Datei (mit Ausschnitt) oder Foto von der Kamera (Medienzentrum MTK)
const BUEHNE = 280
const ZIEL = 192
let zaehler = 0

export default {
	name: 'BildAuswahl',
	props: {
		name: { type: String, required: true }
	},
	emits: ['fertig', 'abbrechen'],
	data () {
		zaehler++
		return {
			uid: zaehler,
			schritt: 'wahl',
			kameraMoeglich: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
			kameraBereit: false,
			kameraMeldung: '',
			kameraAnzahl: 0,
			frontkamera: true,
			flux: null,
			quelle: '',
			bildBreite: 0,
			bildHoehe: 0,
			zoom: 1,
			ox: 0,
			oy: 0,
			zeiger: {}
		}
	},
	computed: {
		massstab () {
			if (!this.bildBreite || !this.bildHoehe) {
				return 1
			}
			return BUEHNE / Math.min(this.bildBreite, this.bildHoehe) * this.zoom
		},
		bildStil () {
			return {
				width: this.bildBreite * this.massstab + 'px',
				height: this.bildHoehe * this.massstab + 'px',
				transform: 'translate(' + this.ox + 'px, ' + this.oy + 'px)'
			}
		}
	},
	mounted () {
		this.$nextTick(() => this.$refs.erstes?.focus())
	},
	beforeUnmount () {
		this.kameraStoppen()
		if (this.quelle.startsWith('blob:')) {
			URL.revokeObjectURL(this.quelle)
		}
	},
	methods: {
		abbrechen () {
			this.kameraStoppen()
			this.$emit('abbrechen')
		},
		dateiWaehlen () {
			this.$refs.datei.value = ''
			this.$refs.datei.click()
		},
		dateiGewaehlt (event) {
			const fichier = event.target.files[0]
			if (fichier && fichier.type.startsWith('image/')) {
				this.bildLaden(URL.createObjectURL(fichier))
			}
		},
		bildLaden (url) {
			const image = new Image()
			image.onload = () => {
				this.bildBreite = image.naturalWidth
				this.bildHoehe = image.naturalHeight
				this.quelle = url
				this.zoom = 1
				this.ox = (BUEHNE - this.bildBreite * this.massstab) / 2
				this.oy = (BUEHNE - this.bildHoehe * this.massstab) / 2
				this.schritt = 'zuschnitt'
				this.$nextTick(() => this.$refs.uebernehmen?.focus())
			}
			image.src = url
		},
		begrenzen () {
			const b = this.bildBreite * this.massstab
			const h = this.bildHoehe * this.massstab
			this.ox = Math.min(0, Math.max(BUEHNE - b, this.ox))
			this.oy = Math.min(0, Math.max(BUEHNE - h, this.oy))
		},
		zoomSetzen (wert, mx = BUEHNE / 2, my = BUEHNE / 2) {
			// Um den Punkt (mx, my) der Bühne zoomen
			const alt = this.massstab
			this.zoom = Math.min(4, Math.max(1, wert))
			const neu = this.massstab
			this.ox = mx - (mx - this.ox) * neu / alt
			this.oy = my - (my - this.oy) * neu / alt
			this.begrenzen()
		},
		rad (event) {
			const r = this.$refs.buehne.getBoundingClientRect()
			this.zoomSetzen(this.zoom * (event.deltaY < 0 ? 1.1 : 1 / 1.1), event.clientX - r.left, event.clientY - r.top)
		},
		ziehenStart (event) {
			this.$refs.buehne.setPointerCapture(event.pointerId)
			this.zeiger[event.pointerId] = { x: event.clientX, y: event.clientY }
		},
		ziehen (event) {
			const z = this.zeiger[event.pointerId]
			if (!z) {
				return
			}
			const ids = Object.keys(this.zeiger)
			if (ids.length === 2) {
				// Zwei Finger: Abstand ändert die Größe
				const anderer = this.zeiger[ids.find(id => id !== String(event.pointerId))]
				const vorher = Math.hypot(z.x - anderer.x, z.y - anderer.y)
				const nachher = Math.hypot(event.clientX - anderer.x, event.clientY - anderer.y)
				const r = this.$refs.buehne.getBoundingClientRect()
				if (vorher > 0) {
					this.zoomSetzen(this.zoom * nachher / vorher, (event.clientX + anderer.x) / 2 - r.left, (event.clientY + anderer.y) / 2 - r.top)
				}
			} else {
				this.ox += event.clientX - z.x
				this.oy += event.clientY - z.y
				this.begrenzen()
			}
			z.x = event.clientX
			z.y = event.clientY
		},
		ziehenEnde (event) {
			delete this.zeiger[event.pointerId]
		},
		uebernehmen () {
			const canvas = document.createElement('canvas')
			const seite = BUEHNE / this.massstab
			const groesse = Math.round(Math.min(ZIEL, seite))
			canvas.width = groesse
			canvas.height = groesse
			const ctx = canvas.getContext('2d')
			ctx.fillStyle = '#fff'
			ctx.fillRect(0, 0, groesse, groesse)
			const image = new Image()
			image.onload = () => {
				ctx.drawImage(image, -this.ox / this.massstab, -this.oy / this.massstab, seite, seite, 0, 0, groesse, groesse)
				this.$emit('fertig', canvas.toDataURL('image/jpeg', 0.85))
			}
			image.src = this.quelle
		},
		async kameraStarten () {
			this.schritt = 'kamera'
			this.kameraBereit = false
			this.kameraMeldung = ''
			this.kameraStoppen()
			try {
				this.flux = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: this.frontkamera ? 'user' : 'environment', width: { ideal: 1280 }, height: { ideal: 1280 } } })
				if (this.schritt !== 'kamera') {
					this.kameraStoppen()
					return
				}
				this.$refs.video.srcObject = this.flux
				this.$refs.video.onloadedmetadata = () => {
					this.kameraBereit = true
					this.$nextTick(() => this.$refs.ausloeser?.focus())
				}
				const geraete = await navigator.mediaDevices.enumerateDevices()
				this.kameraAnzahl = geraete.filter(g => g.kind === 'videoinput').length
			} catch {
				this.kameraMeldung = this.$t('kameraNichtVerfuegbar')
			}
		},
		kameraWechseln () {
			this.frontkamera = !this.frontkamera
			this.kameraStarten()
		},
		kameraStoppen () {
			this.flux?.getTracks().forEach(piste => piste.stop())
			this.flux = null
		},
		ausloesen () {
			const video = this.$refs.video
			if (!video || !video.videoWidth) {
				return
			}
			const canvas = document.createElement('canvas')
			canvas.width = video.videoWidth
			canvas.height = video.videoHeight
			const ctx = canvas.getContext('2d')
			if (this.frontkamera) {
				// Wie in der Vorschau (gespiegelt) übernehmen
				ctx.translate(canvas.width, 0)
				ctx.scale(-1, 1)
			}
			ctx.drawImage(video, 0, 0)
			this.kameraStoppen()
			this.bildLaden(canvas.toDataURL('image/jpeg', 0.9))
		}
	}
}
</script>

<style>
.bild-auswahl-hintergrund {
	position: fixed;
	inset: 0;
	z-index: 100002;
	display: flex;
	justify-content: center;
	align-items: center;
	background: rgba(0, 29, 29, 0.55);
}

.bild-auswahl {
	position: relative;
	width: min(36rem, 94vw);
	max-height: 94vh;
	overflow: auto;
	padding: 2.4rem 2rem 2rem;
	text-align: center;
	color: #001d1d;
	background: #fff;
	border-radius: 1rem;
	box-shadow: 0 0.8rem 3rem rgba(0, 0, 0, 0.3);
}

.bild-auswahl h2 {
	margin: 0 2.4rem 1.6rem;
	font-size: 1.8rem;
	font-weight: 700;
}

.bild-auswahl .schliessen {
	position: absolute;
	top: 1rem;
	right: 1rem;
	display: flex;
	padding: 0.4rem;
	color: #001d1d;
	background: none;
	border: none;
	cursor: pointer;
}

.bild-auswahl .wahl {
	display: flex;
	gap: 1.2rem;
	justify-content: center;
}

.bild-auswahl .quelle {
	display: flex;
	flex: 1 1 0;
	flex-direction: column;
	align-items: center;
	gap: 0.6rem;
	padding: 1.6rem 1rem;
	font-size: 1.5rem;
	color: #001d1d;
	background: #f2fbfb;
	border: 2px solid #00ced1;
	border-radius: 1rem;
	cursor: pointer;
}

.bild-auswahl .quelle:hover,
.bild-auswahl .quelle:focus-visible {
	background: #e0f7f7;
}

.bild-auswahl .quelle i {
	font-size: 4rem;
	color: #00a5a8;
}

.bild-auswahl .buehne {
	position: relative;
	width: 280px;
	height: 280px;
	margin: 0 auto;
	overflow: hidden;
	background: #222;
	border-radius: 0.8rem;
	touch-action: none;
	user-select: none;
}

.bild-auswahl .zuschnitt .buehne {
	cursor: grab;
}

.bild-auswahl .buehne img {
	position: absolute;
	top: 0;
	left: 0;
	max-width: none;
	transform-origin: 0 0;
	pointer-events: none;
}

.bild-auswahl .buehne video {
	width: 100%;
	height: 100%;
	object-fit: cover;
}

.bild-auswahl .buehne video.gespiegelt {
	transform: scaleX(-1);
}

.bild-auswahl .maske {
	position: absolute;
	inset: 0;
	border-radius: 50%;
	box-shadow: 0 0 0 200px rgba(0, 0, 0, 0.5);
	outline: 2px solid #fff;
	pointer-events: none;
}

.bild-auswahl .kamera-meldung {
	position: absolute;
	inset: 0;
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 2rem;
	font-size: 1.4rem;
	color: #fff;
}

.bild-auswahl .hinweis {
	margin: 0 0 1.2rem;
	font-size: 1.4rem;
}

.bild-auswahl .zoom {
	display: flex;
	align-items: center;
	gap: 0.8rem;
	width: 280px;
	margin: 1.4rem auto 0;
}

.bild-auswahl .zoom input[type="range"] {
	flex: 1;
	height: 0.8rem;
	padding: 0;
	appearance: none;
	-webkit-appearance: none;
	background: #ddd;
	border: none;
	border-radius: 0.4rem;
	cursor: pointer;
}

.bild-auswahl .zoom input[type="range"]::-webkit-slider-thumb {
	width: 2.2rem;
	height: 2.2rem;
	appearance: none;
	-webkit-appearance: none;
	background: #00a5a8;
	border: 2px solid #fff;
	border-radius: 50%;
	box-shadow: 0 0 0 1px #00a5a8;
}

.bild-auswahl .zoom input[type="range"]::-moz-range-thumb {
	width: 2.2rem;
	height: 2.2rem;
	background: #00a5a8;
	border: 2px solid #fff;
	border-radius: 50%;
}

.bild-auswahl .bouton {
	display: inline-block;
	height: 4rem;
	padding: 0 2rem;
	font-size: 1.4rem;
	font-weight: 700;
	line-height: 4rem;
	letter-spacing: 1px;
	text-transform: uppercase;
	color: #001d1d;
	background: #00ced1;
	border: none;
	border-radius: 0.5rem;
	cursor: pointer;
	transition: color ease-in 0.1s, background-color ease-in 0.1s;
}

.bild-auswahl .bouton:hover {
	color: #fff;
	background: #001d1d;
}

.bild-auswahl .bouton:disabled {
	opacity: 0.5;
	cursor: default;
}

.bild-auswahl .bouton-secondaire {
	color: #00898b;
	background: #fff;
	border: 1px solid #ddd;
	border-radius: 50%;
}

.bild-auswahl .bouton-secondaire i {
	font-size: 2.4rem;
}

.bild-auswahl .knoepfe {
	display: flex;
	justify-content: center;
	align-items: center;
	gap: 1.2rem;
	margin-top: 1.6rem;
}

.bild-auswahl .knoepfe .bouton {
	margin: 0;
}

.bild-auswahl .knoepfe .bouton-secondaire {
	display: flex;
	padding: 0.8rem;
	cursor: pointer;
}
</style>
