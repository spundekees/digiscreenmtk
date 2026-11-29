<template>
	<!-- eslint-disable-next-line vue/no-v-html -- feste, selbst gezeichnete SVG-Inhalte aus navIcones.js, keine Nutzereingaben -->
	<svg class="nav-icone" viewBox="0 0 24 24" aria-hidden="true" focusable="false" v-html="inhalt" />
</template>

<script>
import { ICONES } from '@/navIcones.js'

export default {
	name: 'NavIcone',
	props: {
		name: {
			type: String,
			required: true
		}
	},
	computed: {
		inhalt () {
			return ICONES[this.name] || ''
		}
	}
}
</script>
