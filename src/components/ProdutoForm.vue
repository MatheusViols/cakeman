<script setup lang="ts">
	import { ref, onUnmounted } from 'vue'
	import {
		IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonItem,
		IonInput, IonTextarea, IonToggle, IonText,
	} from '@ionic/vue'
	import { criarProduto, atualizarProduto, urlImagem } from '../services/produtos'
	import type { Produto } from '../services/produtos'

	// Sem produto = criação; com produto = edição
	const props = defineProps<{ produto?: Produto }>()

	const emit = defineEmits<{ fechar: []; salvo: [] }>()

	const fotoAtual = props.produto?.imagem ? urlImagem(props.produto.imagem) : ''

	const nome = ref(props.produto?.nome ?? '')
	const descricao = ref(props.produto?.descricao ?? '')
	const preco = ref(props.produto ? String(props.produto.preco).replace('.', ',') : '')
	const disponivel = ref(props.produto?.disponivel ?? true)
	const foto = ref<File | null>(null)
	const previa = ref(fotoAtual)
	const erro = ref('')
	const salvando = ref(false)

	function liberarPrevia() {
		if (previa.value) URL.revokeObjectURL(previa.value)
	}

	function escolherFoto(evento: Event) {
		liberarPrevia()
		foto.value = (evento.target as HTMLInputElement).files?.[0] ?? null
		previa.value = foto.value ? URL.createObjectURL(foto.value) : fotoAtual
	}

	async function salvar() {
		// Aceita vírgula ou ponto como separador decimal
		const texto = String(preco.value).trim().replace(',', '.')
		const valor = Number(texto)

		if (!nome.value.trim() || !texto || !Number.isFinite(valor) || valor < 0 || (!props.produto && !foto.value)) {
			erro.value = 'Preencha o nome, um preço válido e escolha uma foto.'
			return
		}

		erro.value = ''
		salvando.value = true
		try {
			const dados = {
				nome: nome.value.trim(),
				descricao: descricao.value.trim(),
				preco: valor,
				disponivel: disponivel.value,
			}

			if (props.produto) {
				await atualizarProduto(props.produto, dados, foto.value)
			} else {
				await criarProduto(dados, foto.value!)
			}
			emit('salvo')
		} catch (falha) {
			console.error('Erro ao salvar produto:', falha)
			erro.value = 'Não foi possível salvar o produto. Tente novamente.'
		} finally {
			salvando.value = false
		}
	}

	onUnmounted(liberarPrevia)
</script>

<template>
	<ion-header>
		<ion-toolbar>
			<ion-title>{{ produto ? 'Editar produto' : 'Novo produto' }}</ion-title>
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
				{{ salvando ? 'Salvando...' : produto ? 'Salvar alterações' : 'Criar produto' }}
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
