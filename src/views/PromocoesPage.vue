<script setup lang="ts">
	import { ref } from 'vue'
	import {
		IonPage, IonHeader, IonToolbar, IonTitle, IonContent, IonRefresher, IonRefresherContent,
		IonSpinner, IonList, IonItem, IonThumbnail, IonLabel, IonBadge, IonButton,
		IonModal, IonFab, IonFabButton, IonIcon, onIonViewWillEnter,
	} from '@ionic/vue'
	import type { RefresherCustomEvent } from '@ionic/vue'
	import { listarPromocoes } from '../services/promocoes'
	import type { Promocao } from '../services/promocoes'
	import { urlImagem } from '../services/produtos'
	import PromocaoForm from '../components/PromocaoForm.vue'
	import { add } from 'ionicons/icons'

	const promocoes = ref<Promocao[]>([])
	const carregando = ref(true)
	const erro = ref('')

	const moeda = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

	// Sem usar Date, para o fuso não mudar o dia
	const formatarData = (data: string) => data.slice(0, 10).split('-').reverse().join('/')

	function situacao(promocao: Promocao) {
		// 'sv-SE' devolve a data local no formato AAAA-MM-DD
		const hoje = new Date().toLocaleDateString('sv-SE')

		if (!promocao.ativa) return { texto: 'Inativa', cor: 'medium' }
		if (promocao.data_fim.slice(0, 10) < hoje) return { texto: 'Encerrada', cor: 'danger' }
		if (promocao.data_inicio.slice(0, 10) > hoje) return { texto: 'Agendada', cor: 'warning' }
		return { texto: 'Ativa', cor: 'success' }
	}

	async function carregar() {
		erro.value = ''
		try {
			promocoes.value = await listarPromocoes()
		} catch (falha) {
			console.error('Erro ao listar promoções:', falha)
			erro.value = 'Não foi possível carregar as promoções.'
		} finally {
			carregando.value = false
		}
	}

	const formAberto = ref(false)

	const selecionada = ref<Promocao>()

	// Sem argumento abre em modo de criação
	function abrirForm(promocao?: Promocao) {
		selecionada.value = promocao
		formAberto.value = true
	}

	function aoSalvar() {
		formAberto.value = false
		carregar()
	}

	async function atualizar(evento: RefresherCustomEvent) {
		await carregar()
		evento.target.complete()
	}

	onIonViewWillEnter(carregar)
</script>

<template>
	<ion-page>
		<ion-header>
			<ion-toolbar>
				<ion-title>Promoções</ion-title>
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

			<p v-if="!carregando && !erro && !promocoes.length" class="ion-text-center ion-padding">
				Nenhuma promoção cadastrada.
			</p>

			<ion-list v-if="promocoes.length">
				<ion-item v-for="promocao in promocoes" :key="promocao.id" button @click="abrirForm(promocao)">
					<ion-thumbnail slot="start">
						<img v-if="promocao.imagem" :src="urlImagem(promocao.imagem)" :alt="promocao.nome" />
					</ion-thumbnail>
					<ion-label>
						<h2>{{ promocao.nome }}</h2>
						<p>{{ moeda.format(promocao.preco_promocional) }}</p>
						<p>{{ formatarData(promocao.data_inicio) }} a {{ formatarData(promocao.data_fim) }}</p>
					</ion-label>
					<ion-badge slot="end" :color="situacao(promocao).cor">
						{{ situacao(promocao).texto }}
					</ion-badge>
				</ion-item>
			</ion-list>

			<ion-fab slot="fixed" vertical="bottom" horizontal="end">
				<ion-fab-button aria-label="Nova promoção" @click="abrirForm()">
					<ion-icon :icon="add" />
				</ion-fab-button>
			</ion-fab>

			<ion-modal :is-open="formAberto" :backdrop-dismiss="false" @didDismiss="formAberto = false">
				<PromocaoForm :promocao="selecionada" @fechar="formAberto = false" @salvo="aoSalvar" />
			</ion-modal>
		</ion-content>
	</ion-page>
</template>

<style scoped>
ion-thumbnail img {
	object-fit: cover;
}
</style>
