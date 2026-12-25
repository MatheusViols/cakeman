<script setup lang="ts">
	import { IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton, useIonRouter } from '@ionic/vue'
	import supabase from '../services/supabase'

	const ionRouter = useIonRouter()

	async function sair() {
		const { error } = await supabase.auth.signOut({ scope: 'local' })
		if (error) console.error('Erro ao sair:', error)
		ionRouter.navigate('/login', 'root', 'replace')
	}
</script>

<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
				<ion-title>Visão geral</ion-title>
				<ion-buttons slot="end">
					<ion-button @click="sair">Sair</ion-button>
				</ion-buttons>
			</ion-toolbar>
		</ion-header>
		<ion-content class="ion-padding">
			<p>Em construção.</p>
		</ion-content>
	</ion-page>
</template>
