<script setup lang="ts">
	import { ref, onUnmounted } from 'vue'
	import {
		IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonItem,
		IonInput, IonTextarea, IonToggle, IonText,
	} from '@ionic/vue'
	import { criarProduto } from '../services/produtos'

	const emit = defineEmits<{ fechar: []; salvo: [] }>()

	const nome = ref('')
	const descricao = ref('')
	const preco = ref('')
	const disponivel = ref(true)
	const foto = ref<File | null>(null)
	const previa = ref('')
	const erro = ref('')
	const salvando = ref(false)

	function liberarPrevia() {
		if (previa.value) URL.revokeObjectURL(previa.value)
	}

	function escolherFoto(evento: Event) {
		liberarPrevia()
		foto.value = (evento.target as HTMLInputElement).files?.[0] ?? null
		previa.value = foto.value ? URL.createObjectURL(foto.value) : ''
	}

	async function salvar() {
		// Aceita vírgula ou ponto como separador decimal
		const texto = String(preco.value).trim().replace(',', '.')
		const valor = Number(texto)

		if (!nome.value.trim() || !texto || !Number.isFinite(valor) || valor < 0 || !foto.value) {
			erro.value = 'Preencha o nome, um preço válido e escolha uma foto.'
			return
		}

		erro.value = ''
		salvando.value = true
		try {
			await criarProduto({
				nome: nome.value.trim(),
				descricao: descricao.value.trim(),
				preco: valor,
				disponivel: disponivel.value,
			}, foto.value)
			emit('salvo')
		} catch (falha) {
			console.error('Erro ao criar produto:', falha)
			erro.value = 'Não foi possível criar o produto. Tente novamente.'
		} finally {
			salvando.value = false
		}
	}

	onUnmounted(liberarPrevia)
</script>

<template>
	<ion-header>
		<ion-toolbar>
			<ion-title>Novo produto</ion-title>
			<ion-buttons slot="start">
				<ion-button :disabled="salvando" @click="emit('fechar')">Cancelar</ion-button>
			</ion-buttons>
		</ion-toolbar>
	</ion-header>

	<ion-content class="ion-padding">
		<form @submit.prevent="salvar">
			<img v-if="previa" :src="previa" alt="Prévia da foto" class="previa" />

			<ion-list>
				<ion-item>
					<input type="file" accept="image/*" aria-label="Foto do produto" @change="escolherFoto" />
				</ion-item>
				<ion-item>
					<ion-input v-model="nome" label="Nome" label-placement="stacked" />
				</ion-item>
				<ion-item>
					<ion-textarea v-model="descricao" label="Descrição" label-placement="stacked" auto-grow />
				</ion-item>
				<ion-item>
					<ion-input v-model="preco" label="Preço (R$)" label-placement="stacked" inputmode="decimal" />
				</ion-item>
				<ion-item>
					<ion-toggle v-model="disponivel">Disponível</ion-toggle>
				</ion-item>
			</ion-list>

			<ion-text v-if="erro" color="danger">
				<p role="alert">{{ erro }}</p>
			</ion-text>

			<ion-button type="submit" expand="block" :disabled="salvando">
				{{ salvando ? 'Salvando...' : 'Criar produto' }}
			</ion-button>
		</form>
	</ion-content>
</template>

<style scoped>
.previa {
	display: block;
	width: 180px;
	aspect-ratio: 1;
	object-fit: cover;
	margin: 0 auto;
	border-radius: 12px;
}
</style>
