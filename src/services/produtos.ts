import supabase from './supabase'
import { enviarImagem } from './imagem'

export interface Tamanho {
	id: string
	nome: string
	ordem: number
}

export interface ProdutoTamanho {
	id_tamanho: string
	preco: number
	descricao: string | null
}

export interface Produto {
	id: string
	nome: string
	modelos: { url: string; ordem: number }[]
	produtos_tamanhos: (ProdutoTamanho & { tamanhos: Tamanho })[]
}

export async function listarProdutos(): Promise<Produto[]> {
	const { data, error } = await supabase
		.from('produtos')
		.select('id, nome, modelos(url, ordem), produtos_tamanhos(id_tamanho, preco, descricao, tamanhos(id, nome, ordem))')
		.order('nome')
	if (error) throw error

	const produtos = data as unknown as Produto[]
	for (const p of produtos) {
		p.modelos.sort((a, b) => a.ordem - b.ordem)
		p.produtos_tamanhos.sort((a, b) => a.tamanhos.ordem - b.tamanhos.ordem)
	}
	return produtos
}

export async function listarTamanhos(): Promise<Tamanho[]> {
	const { data, error } = await supabase.from('tamanhos').select('id, nome, ordem').order('ordem')
	if (error) throw error
	return data
}

export function urlImagem(caminho: string) {
	return supabase.storage.from('images').getPublicUrl(caminho).data.publicUrl
}

async function apagarFotos(caminhos: string[]) {
	if (!caminhos.length) return
	const { error } = await supabase.storage.from('images').remove(caminhos)
	if (error) console.warn('Fotos não removidas:', error)
}

// fotos: caminho (já salva) ou File (nova), na ordem de exibição
export async function salvarProduto(
	id: string | null,
	nome: string,
	fotos: (string | File)[],
	tamanhos: ProdutoTamanho[],
) {
	const enviadas: string[] = []
	const caminhos: string[] = []

	try {
		for (const foto of fotos) {
			if (typeof foto === 'string') {
				caminhos.push(foto)
				continue
			}
			const caminho = await enviarImagem(foto, 'produtos')
			enviadas.push(caminho)
			caminhos.push(caminho)
		}
	} catch (falha) {
		await apagarFotos(enviadas)
		throw falha
	}

	const { data, error } = await supabase.rpc('salvar_produto', {
		p_id: id,
		p_nome: nome,
		p_fotos: caminhos,
		p_tamanhos: tamanhos,
	})

	if (error) {
		// Sem código = falha de rede: o banco pode ter salvo, então as fotos ficam
		if (error.code) await apagarFotos(enviadas)
		throw error
	}

	await apagarFotos(data ?? [])
}

export async function excluirProduto(produto: Produto) {
	// .single() gera erro se o RLS impedir a exclusão
	const { error } = await supabase.from('produtos').delete().eq('id', produto.id).select().single()
	if (error) throw error

	await apagarFotos(produto.modelos.map((m) => m.url))
}
