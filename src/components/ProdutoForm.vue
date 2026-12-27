<script setup lang="ts">
	import { ref, reactive, onMounted, onUnmounted } from 'vue'
	import {
		IonHeader, IonToolbar, IonTitle, IonButtons, IonButton, IonContent, IonList, IonListHeader,
		IonItem, IonInput, IonTextarea, IonToggle, IonText, IonLabel,
	} from '@ionic/vue'
	import { salvarProduto, listarTamanhos, urlImagem } from '../services/produtos'
	import type { Produto, Tamanho } from '../services/produtos'

	// Sem produto = criação; com produto = edição
	const props = defineProps<{ produto?: Produto }>()
	const emit = defineEmits<{ fechar: []; salvo: [] }>()

	interface Foto {
		valor: string | File // caminho salvo ou arquivo novo
		previa: string
	}

	const nome = ref(props.produto?.nome ?? '')
	const fotos = ref<Foto[]>(
		props.produto?.modelos.map((m) => ({ valor: m.url, previa: urlImagem(m.url) })) ?? [],
	)
	const tamanhos = ref<Tamanho[]>([])
	const opcoes = reactive<Record<string, { ativo: boolean; preco: string; descricao: string }>>({})
	const erro = ref('')
	const erroTamanhos = ref(false)
	const salvando = ref(false)

	async function carregarTamanhos() {
		erroTamanhos.value = false
		try {
			const lista = await listarTamanhos()
			for (const t of lista) {
				const atual = props.produto?.produtos_tamanhos.find((o) => o.id_tamanho === t.id)
				opcoes[t.id] = {
					ativo: !!atual,
					preco: atual ? String(atual.preco).replace('.', ',') : '',
					descricao: atual?.descricao ?? '',
				}
			}
			tamanhos.value = lista
		} catch (falha) {
			console.error('Erro ao listar tamanhos:', falha)
			erroTamanhos.value = true
		}
	}

	const liberar = (foto: Foto) => {
		if (typeof foto.valor !== 'string') URL.revokeObjectURL(foto.previa)
	}

	function adicionarFotos(evento: Event) {
		const campo = evento.target as HTMLInputElement
		for (const arquivo of Array.from(campo.files ?? [])) {
			fotos.value.push({ valor: arquivo, previa: URL.createObjectURL(arquivo) })
		}
		campo.value = '' // permite escolher o mesmo arquivo de novo
	}

	function mover(i: number, passo: number) {
		const [foto] = fotos.value.splice(i, 1)
		fotos.value.splice(i + passo, 0, foto!)
	}

	function remover(i: number) {
		const [foto] = fotos.value.splice(i, 1)
		liberar(foto!)
	}

	async function salvar() {
		const escolhidos = tamanhos.value
			.filter((t) => opcoes[t.id]!.ativo)
			.map((t) => {
				const opcao = opcoes[t.id]!
				const texto = String(opcao.preco).trim().replace(',', '.')
				return {
					id_tamanho: t.id,
					preco: texto ? Number(texto) : NaN,
					descricao: opcao.descricao.trim(),
				}
			})

		if (!nome.value.trim() || !fotos.value.length || !escolhidos.length) {
			erro.value = 'Preencha o nome, escolha ao menos uma foto e um tamanho.'
			return
		}
		if (escolhidos.some((o) => !Number.isFinite(o.preco) || o.preco < 0)) {
			erro.value = 'Informe um preço válido em cada tamanho ativo.'
			return
		}

		erro.value = ''
		salvando.value = true
		try {
			await salvarProduto(
				props.produto?.id ?? null,
				nome.value.trim(),
				fotos.value.map((f) => f.valor),
				escolhidos,
			)
			emit('salvo')
		} catch (falha) {
			console.error('Erro ao salvar produto:', falha)
			erro.value = 'Não foi possível salvar o produto. Tente novamente.'
		} finally {
			salvando.value = false
		}
	}

	onMounted(carregarTamanhos)
	onUnmounted(() => fotos.value.forEach(liberar))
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
			<ion-list>
				<ion-item>
					<ion-input v-model="nome" label="Nome" label-placement="stacked" />
				</ion-item>

				<ion-list-header><ion-label>Fotos (a primeira é a capa)</ion-label></ion-list-header>
				<div v-if="fotos.length" class="fotos">
					<figure v-for="(foto, i) in fotos" :key="foto.previa">
						<img :src="foto.previa" :alt="`Foto ${i + 1}`" />
						<figcaption>
							<ion-button size="small" fill="clear" aria-label="Mover para antes" :disabled="salvando || i === 0" @click="mover(i, -1)">‹</ion-button>
							<ion-button size="small" fill="clear" color="danger" aria-label="Remover foto" :disabled="salvando" @click="remover(i)">✕</ion-button>
							<ion-button size="small" fill="clear" aria-label="Mover para depois" :disabled="salvando || i === fotos.length - 1" @click="mover(i, 1)">›</ion-button>
						</figcaption>
					</figure>
				</div>
				<ion-item>
					<input type="file" accept="image/*" multiple aria-label="Adicionar fotos" :disabled="salvando" @change="adicionarFotos" />
				</ion-item>

				<ion-list-header><ion-label>Tamanhos</ion-label></ion-list-header>
				<template v-for="t in tamanhos" :key="t.id">
					<ion-item>
						<ion-toggle v-model="opcoes[t.id]!.ativo">{{ t.nome }}</ion-toggle>
					</ion-item>
					<template v-if="opcoes[t.id]!.ativo">
						<ion-item>
							<ion-input v-model="opcoes[t.id]!.preco" :label="`Preço ${t.nome} (R$)`" label-placement="stacked" inputmode="decimal" />
						</ion-item>
						<ion-item>
							<ion-textarea v-model="opcoes[t.id]!.descricao" :label="`Descrição ${t.nome}`" label-placement="stacked" auto-grow />
						</ion-item>
					</template>
				</template>
			</ion-list>

			<div v-if="erroTamanhos" class="ion-text-center">
				<p role="alert">Não foi possível carregar os tamanhos.</p>
				<ion-button fill="outline" @click="carregarTamanhos">Tentar novamente</ion-button>
			</div>

			<ion-text v-if="erro" color="danger">
				<p role="alert">{{ erro }}</p>
			</ion-text>

			<ion-button type="submit" expand="block" :disabled="salvando || !tamanhos.length">
				{{ salvando ? 'Salvando...' : produto ? 'Salvar alterações' : 'Criar produto' }}
			</ion-button>
		</form>
	</ion-content>
</template>

<style scoped>
.fotos {
	display: flex;
	flex-wrap: wrap;
	gap: 12px;
	padding: 0 16px;
}

figure {
	width: 120px;
	margin: 0;
}

figure img {
	width: 120px;
	aspect-ratio: 1;
	object-fit: cover;
	border-radius: 12px;
}

figcaption {
	display: flex;
	justify-content: space-between;
}
</style>
