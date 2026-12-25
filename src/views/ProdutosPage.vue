<script setup lang="ts">
	import { ref } from 'vue'
	import {
		IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonRefresher, IonRefresherContent,
		IonSpinner, IonList, IonItem, IonThumbnail, IonLabel, IonBadge, IonButton,
		IonModal, IonFab, IonFabButton, IonIcon, onIonViewWillEnter,
	} from '@ionic/vue'
	import type { RefresherCustomEvent } from '@ionic/vue'
	import { listarProdutos, urlImagem } from '../services/produtos'
	import type { Produto } from '../services/produtos'
	import ProdutoForm from '../components/ProdutoForm.vue'
	import { add } from 'ionicons/icons'

	const produtos = ref<Produto[]>([])
	const carregando = ref(true)
	const erro = ref('')

	const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

	async function carregar() {
		erro.value = ''
		try {
			produtos.value = await listarProdutos()
		} catch (falha) {
			console.error('Erro ao listar produtos:', falha)
			erro.value = 'Não foi possível carregar os produtos.'
		} finally {
			carregando.value = false
		}
	}

	const formAberto = ref(false)

	function aoSalvar() {
		formAberto.value = false
		carregar()
	}

	async function atualizar(evento: RefresherCustomEvent) {
		await carregar()
		evento.target.complete()
	}

	// Roda toda vez que a aba é exibida
	onIonViewWillEnter(carregar)
</script>

<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
				<ion-title>Produtos</ion-title>
			</ion-toolbar>
		</ion-header>

		<ion-content>
			<ion-refresher slot="fixed" @ionRefresh="atualizar">
				<ion-refresher-content />
			</ion-refresher>

			<div v-if="carregando" class="ion-text-center ion-padding">
				<ion-spinner />
			</div>

			<div v-if="erro" class="ion-text-center ion-padding">
				<p role="alert">{{ erro }}</p>
				<ion-button fill="outline" @click="carregar">Tentar novamente</ion-button>
			</div>

			<p v-if="!carregando && !erro && !produtos.length" class="ion-text-center ion-padding">
				Nenhum produto cadastrado.
			</p>

			<ion-list v-if="produtos.length">
				<ion-item v-for="produto in produtos" :key="produto.id">
					<ion-thumbnail slot="start">
						<img v-if="produto.imagem" :src="urlImagem(produto.imagem)" :alt="produto.nome" />
					</ion-thumbnail>
					<ion-label>
						<h2>{{ produto.nome }}</h2>
						<p>{{ moeda.format(produto.preco) }}</p>
					</ion-label>
					<ion-badge slot="end" :color="produto.disponivel ? 'success' : 'medium'">
						{{ produto.disponivel ? 'Disponível' : 'Indisponível' }}
					</ion-badge>
				</ion-item>
			</ion-list>

			<ion-fab slot="fixed" vertical="bottom" horizontal="end">
				<ion-fab-button aria-label="Novo produto" @click="formAberto = true">
					<ion-icon :icon="add" />
				</ion-fab-button>
			</ion-fab>

			<ion-modal :is-open="formAberto" :backdrop-dismiss="false" @didDismiss="formAberto = false">
				<ProdutoForm @fechar="formAberto = false" @salvo="aoSalvar" />
			</ion-modal>
		</ion-content>
	</ion-page>
</template>

<style scoped>
ion-thumbnail img {
	object-fit: cover;
}
</style>
