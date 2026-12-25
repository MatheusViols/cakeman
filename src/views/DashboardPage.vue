<script setup lang="ts">
	import { ref, computed } from 'vue'
	import {
		IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonButtons, IonButton,
		IonRefresher, IonRefresherContent, IonSpinner, IonGrid, IonRow, IonCol,
		IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, useIonRouter, onIonViewWillEnter,
	} from '@ionic/vue'
	import type { RefresherCustomEvent } from '@ionic/vue'
	import supabase from '../services/supabase'
	import { listarProdutos } from '../services/produtos'
	import type { Produto } from '../services/produtos'
	import { listarPromocoes } from '../services/promocoes'
	import type { Promocao } from '../services/promocoes'

	const ionRouter = useIonRouter()

	const produtos = ref<Produto[]>([])
	const promocoes = ref<Promocao[]>([])
	const hoje = ref('')
	const carregando = ref(true)
	const erro = ref('')

	async function carregar() {
		erro.value = ''
		// Recalculado a cada carga: o app pode ficar aberto de um dia para o outro
		hoje.value = new Date().toLocaleDateString('sv-SE')
		try {
			[produtos.value, promocoes.value] = await Promise.all([listarProdutos(), listarPromocoes()])
		} catch (falha) {
			console.error('Erro ao carregar indicadores:', falha)
			erro.value = 'Não foi possível carregar os indicadores.'
		} finally {
			carregando.value = false
		}
	}

	const ativas = computed(() => promocoes.value.filter(p =>
		p.ativa &&
		p.data_inicio.slice(0, 10) <= hoje.value &&
		p.data_fim.slice(0, 10) >= hoje.value
	))

	const indicadores = computed(() => [
		{ icone: 'P', titulo: 'Produtos cadastrados', valor: produtos.value.length },
		{ icone: '%', titulo: 'Promoções ativas', valor: ativas.value.length },
		{ icone: '!', titulo: 'Produtos indisponíveis', valor: produtos.value.filter(p => !p.disponivel).length },
		{ icone: '⏱', titulo: 'Encerrando hoje', valor: ativas.value.filter(p => p.data_fim.slice(0, 10) === hoje.value).length },
	])

	async function atualizar(evento: RefresherCustomEvent) {
		await carregar()
		evento.target.complete()
	}

	async function sair() {
		const { error } = await supabase.auth.signOut({ scope: 'local' })
		if (error) console.error('Erro ao sair:', error)
		ionRouter.navigate('/login', 'root', 'replace')
	}

	onIonViewWillEnter(carregar)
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

		<ion-content>
			<ion-refresher slot="fixed" @ionRefresh="atualizar">
				<ion-refresher-content />
			</ion-refresher>

			<div v-if="carregando" class="ion-text-center ion-padding">
				<ion-spinner />
			</div>

			<div v-else-if="erro" class="ion-text-center ion-padding">
				<p role="alert">{{ erro }}</p>
				<ion-button fill="outline" @click="carregar">Tentar novamente</ion-button>
			</div>

			<ion-grid v-else>
				<ion-row>
					<ion-col v-for="item in indicadores" :key="item.titulo" size="6" size-md="3">
						<ion-card>
							<ion-card-header>
								<div class="icone" aria-hidden="true">{{ item.icone }}</div>
								<ion-card-title>{{ item.valor }}</ion-card-title>
								<ion-card-subtitle>{{ item.titulo }}</ion-card-subtitle>
							</ion-card-header>
						</ion-card>
					</ion-col>
				</ion-row>
			</ion-grid>
		</ion-content>
	</ion-page>
</template>

<style scoped>
ion-card {
	height: 100%;
	margin: 0;
}

ion-card-title {
	font-size: 36px;
}

.icone {
	width: 36px;
	height: 36px;
	display: grid;
	place-items: center;
	border-radius: 10px;
	background: var(--app-destaque);
	color: var(--ion-color-primary);
	font-weight: bold;
}
</style>
