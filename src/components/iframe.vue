<template>
	<JsPanel class="panneau" :visible="!chargement" :options="options">
		<div class="conteneur-gauche" :class="{'masque': mode === 'lecture'}" />
		<div class="conteneur panneau-iframe" v-if="mode === 'edition' && !chargementIframe">
			<div class="contenu">
				<label :for="'lien_contenu_' + id">{{ $t('lienContenuLigne') }}</label>
				<input :id="'lien_contenu_' + id" type="text" :value="lien" @input="lien = $event.target.value" @keydown.enter="generer">
				<button type="button" class="bouton" @click="generer">{{ $t('valider') }}</button>
			</div>
		</div>
		<div class="contenu panneau-iframe chargement" v-else-if="mode === 'edition' && chargementIframe">
			<div class="conteneur-chargement">
				<div class="chargement"><span class="lecteur-ecran">{{ $t('chargementEnCours') }}</span></div>
			</div>
		</div>
		<div class="conteneur panneau-iframe large" v-else>
			<iframe :title="titre || $t('contenuIntegre')" :src="iframe" allow="autoplay; fullscreen" crossorigin v-if="iframe !== '' && (statut !== 'min' || iframeGeladen)"></iframe>
		</div>
		<div class="conteneur-droite" :class="{'masque': mode === 'lecture'}" />
		<div class="conteneur-bas" :class="{'masque': mode === 'lecture'}" />
	</JsPanel>
</template>

<script>
import JsPanel from '@/components/jspanel.vue'
import Panneau from '@/panneau'

export default {
	name: 'PIframe',
	components: {
		JsPanel
	},
	props: {
		panneau: { type: Object, required: true },
		pages: { type: Array, required: true },
		nav: { type: Boolean, default: false },
		export: { type: Boolean, default: false },
		evenementClavier: { type: Object, default: () => ({}) }
	},
	extends: Panneau,
	data () {
		return {
			chargement: true,
			options: {},
			mode: 'edition',
			deplacement: false,
			redimensionnement: false,
			titre: '',
			id: '',
			w: 0,
			h: 0,
			x: 0,
			y: 0,
			minw: 30,
			minh: 22,
			statut: '',
			dimensions: {},
			position: {},
			donnees: { w: 0, h: 0, x: 0, y: 0 },
			lien: '',
			iframe: '',
			chargementIframe: false,
			iframeGeladen: false
		}
	},
	watch: {
		statut (valeur) {
			// Eingeklappte Fenster laden fremde Inhalte erst beim ersten Aufklappen (Datenschutz)
			if (valeur !== 'min') {
				this.iframeGeladen = true
			}
		},
		chargementIframe (valeur) {
			if (valeur) this.annoncer(this.$t('chargementEnCours'))
		},
		export (valeur) {
			if (valeur === true) {
				this.position = { x: this.x, y: this.y }
				this.$emit('export', { id: this.id, titre: this.titre, mode: this.mode, statut: this.statut, dimensions: this.dimensions, position: this.position, contenu: { lien: this.lien, iframe: this.iframe }, w: this.w, h: this.h, x: this.x, y: this.y })
			}
		}
	},
	created () {
		this.definirCaracteristiques('contenuIntegre')
		this.iframeGeladen = this.statut !== 'min'
		if (this.panneau.contenu !== '') {
			this.lien = this.panneau.contenu.lien
			// Nur http(s)-Adressen einbetten (keine javascript:-Adressen aus Tafeldateien)
			this.iframe = this.verifierURL(this.panneau.contenu.iframe) ? this.panneau.contenu.iframe : ''
		}
		if (this.mode === 'lecture') {
			this.redimensionnement = true
		}
		this.genererOptions('iframe')
	},
	mounted () {
		this.initialiser()
		this.positionner()
		this.chargement = false
		if (this.mode === 'edition' && this.statut !== 'min' && this.lien === '') {
			setTimeout(() => {
				document.querySelector('#' + this.id + ' input')?.focus()
			}, 0)
		}
	},
	methods: {
		generer () {
			const regex = /<iframe(.+)<\/iframe>/g
			if (regex.test(this.lien) === true) {
				const matchesLien = this.lien.match(/<iframe [^>]*src="[^"]*"[^>]*>/g)
				this.lien = matchesLien ? (matchesLien.map(x => x.replace(/.*src="([^"]*)".*/, '$1'))[0] ?? this.lien) : this.lien
			}
			if (this.verifierURL(this.lien) === true) {
				// Einbett-Adresse direkt im Browser bestimmen (früher über noembed.com in den USA, dorthin geht nun nichts mehr)
				this.iframe = this.einbettAdresse(this.lien)
				this.mode = 'lecture'
				this.redimensionnement = true
				this.chargementIframe = false
				if (this.donnees.w > 0 && this.donnees.h > 0) {
					this.w = this.donnees.w
					this.h = this.donnees.h
				} else {
					this.w = 50
					this.h = 40
				}
				if (this.donnees.x > 0 && this.donnees.y > 0) {
					this.x = this.donnees.x
					this.y = this.donnees.y
				}
				this.$nextTick(() => {
					document.querySelector('#' + this.id)?.focus()
				})
				this.positionner()
			}
		},
		einbettAdresse (lien) {
			// Bekannte Dienste in ihre Einbett-Adresse umwandeln, alles andere unverändert einbetten
			let url
			try {
				url = new URL(lien)
			} catch {
				return lien
			}
			const host = url.hostname.replace(/^(www\.|m\.)/, '').toLowerCase()
			const id = (wert) => (wert || '').replace(/[^A-Za-z0-9_-]/g, '')
			if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
				const teile = url.pathname.split('/').filter(Boolean)
				const video = url.searchParams.get('v') || (['embed', 'shorts', 'live'].includes(teile[0]) ? teile[1] : '')
				if (id(video)) {
					return 'https://www.youtube-nocookie.com/embed/' + id(video)
				}
			} else if (host === 'youtu.be') {
				const video = id(url.pathname.split('/')[1])
				if (video) {
					return 'https://www.youtube-nocookie.com/embed/' + video
				}
			} else if (host === 'vimeo.com') {
				const video = url.pathname.split('/').find(teil => /^\d+$/.test(teil))
				if (video) {
					return 'https://player.vimeo.com/video/' + video
				}
			} else if (host === 'dailymotion.com') {
				const treffer = url.pathname.match(/\/video\/([A-Za-z0-9]+)/)
				if (treffer) {
					return 'https://www.dailymotion.com/embed/video/' + treffer[1]
				}
			} else if (host === 'learningapps.org') {
				url.protocol = 'https:'
				return url.href
			}
			return url.href
		}
	}
}
</script>

<style>
.panneau .panneau-iframe.large {
	width: 100%!important;
	height: 100%!important;
}

.panneau .panneau-iframe iframe {
	border-bottom-left-radius: 0.7rem;
    border-bottom-right-radius: 0.7rem;
}

.panneau .panneau-iframe.contenu.chargement {
	display: flex;
	justify-content: center;
	align-items: center;
	height: calc(100% - 6rem);
}

.panneau .panneau-iframe .conteneur-chargement {
	font-size: 0;
	line-height: 1;
	text-align: center;
}

.panneau .panneau-iframe .conteneur-chargement .chargement {
	display: inline-block;
	border: 7px solid #ddd;
	border-top: 7px solid #00ced1;
	border-radius: 50%;
	width: 45px;
	height: 45px;
	animation: rotation 0.7s linear infinite;
}
</style>
