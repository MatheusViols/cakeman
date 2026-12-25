<script setup lang="ts">
	import { ref } from 'vue'
	import {
		IonPage, IonContent, IonList, IonItem, IonInput, IonButton, IonText, useIonRouter,
	} from '@ionic/vue'
	import supabase from '../services/supabase'

	const ionRouter = useIonRouter()

	const email = ref('')
	const senha = ref('')
	const erro = ref('')
	const entrando = ref(false)

	async function entrar() {
		erro.value = ''
		entrando.value = true

		const { error } = await supabase.auth.signInWithPassword({
			email: email.value.trim(),
			password: senha.value,
		})
		entrando.value = false

		if (error) {
			erro.value = error.code === 'invalid_credentials'
				? 'Email ou senha inválidos.'
				: 'Não foi possível entrar. Verifique a conexão.'
			return
		}

		senha.value = ''
		ionRouter.navigate('/tabs/visao-geral', 'root', 'replace')
	}
</script>

<template>
	<ion-page>
		<ion-content class="ion-padding">
			<form @submit.prevent="entrar">
				<div class="ion-text-center">
					<span class="subtitulo">Painel administrativo</span>
					<h1>Cardápio</h1>
				</div>

				<ion-list>
					<ion-item>
						<ion-input v-model="email" type="email" label="Email" label-placement="stacked"
							autocomplete="email" required />
					</ion-item>
					<ion-item>
						<ion-input v-model="senha" type="password" label="Senha" label-placement="stacked"
							autocomplete="current-password" required />
					</ion-item>
				</ion-list>

				<ion-text v-if="erro" color="danger">
					<p role="alert">{{ erro }}</p>
				</ion-text>

				<ion-button type="submit" expand="block" :disabled="entrando">
					{{ entrando ? 'Entrando...' : 'Entrar' }}
				</ion-button>
			</form>
		</ion-content>
	</ion-page>
</template>

<style scoped>
form {
	max-width: 400px;
	margin: 15vh auto 0;
}
</style>
