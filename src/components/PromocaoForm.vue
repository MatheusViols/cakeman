<script setup lang="ts">
	import { ref, onUnmounted } from 'vue'
	import {
		IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonItem,
		IonInput, IonTextarea, IonToggle, IonText,
	} from '@ionic/vue'
	import { criarPromocao, atualizarPromocao } from '../services/promocoes'
	import type { Promocao } from '../services/promocoes'
	import { urlImagem } from '../services/produtos'

	// Sem promoção = criação; com promoção = edição
	const props = defineProps<{ promocao?: Promocao }>()

	const emit = defineEmits<{ fechar: []; salvo: [] }>()

	const fotoAtual = props.promocao?.imagem ? urlImagem(props.promocao.imagem) : ''

	const nome = ref(props.promocao?.nome ?? '')
	const dataInicio = ref(props.promocao?.data_inicio.slice(0, 10) ?? '')
	const dataFim = ref(props.promocao?.data_fim.slice(0, 10) ?? '')
	const preco = ref(props.promocao ? String(props.promocao.preco_promocional).replace('.', ',') : '')
	const ativa = ref(props.promocao?.ativa ?? true)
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

		if (!nome.value.trim() || !texto || !Number.isFinite(valor) || valor < 0 || !dataInicio.value || !dataFim.value || (!props.promocao && !foto.value)) {
			erro.value = 'Preencha o nome, as datas, um preço válido e escolha uma foto.'
			return
		}

		if (dataFim.value < dataInicio.value) {
			erro.value = 'A data de fim não pode ser anterior à de início.'
			return
		}

		erro.value = ''
		salvando.value = true
		try {
			const dados = {
				nome: nome.value.trim(),
				data_inicio: dataInicio.value,
				data_fim: dataFim.value,
				preco_promocional: valor,
				ativa: ativa.value,
			}

			if (props.promocao) {
				await atualizarPromocao(props.promocao, dados, foto.value)
			} else {
				await criarPromocao(dados, foto.value!)
			}
			emit('salvo')
		} catch (falha) {
			console.error('Erro ao salvar promoção:', falha)
			erro.value = 'Não foi possível salvar a promoção. Tente novamente.'
		} finally {
			salvando.value = false
		}
	}

	onUnmounted(liberarPrevia)
</script>

<template>
	<ion-header>
		<ion-toolbar>
			<ion-title>{{ promocao ? 'Editar promoção' : 'Nova promoção' }}</ion-title>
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
					<input type="file" accept="image/*" aria-label="Foto da promoção" @change="escolherFoto" />
				</ion-item>
				<ion-item>
					<ion-input v-model="nome" label="Nome" label-placement="stacked" />
				</ion-item>
				<ion-item>
					<ion-input v-model="dataInicio" type="date" label="Data de início" label-placement="stacked" />
				</ion-item>
				<ion-item>
					<ion-input v-model="dataFim" type="date" label="Data de fim" label-placement="stacked" />
				</ion-item>
				<ion-item>
					<ion-input v-model="preco" label="Preço promocional (R$)" label-placement="stacked" inputmode="decimal" />
				</ion-item>
				<ion-item>
					<ion-toggle v-model="ativa">Ativa</ion-toggle>
				</ion-item>
			</ion-list>

			<ion-text v-if="erro" color="danger">
				<p role="alert">{{ erro }}</p>
			</ion-text>

			<ion-button type="submit" expand="block" :disabled="salvando">
				{{ salvando ? 'Salvando...' : promocao ? 'Salvar alterações' : 'Criar promoção' }}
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
