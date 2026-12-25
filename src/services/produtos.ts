import supabase from './supabase'

export interface Produto {
	id: string
	nome: string
	descricao: string | null
	preco: number
	imagem: string | null
	disponivel: boolean
}

export async function listarProdutos(): Promise<Produto[]> {
	const { data, error } = await supabase.from('produtos').select('*').order('nome')
	if (error) throw error
	return data
}

export function urlImagem(caminho: string) {
	return supabase.storage.from('images').getPublicUrl(caminho).data.publicUrl
}

export type DadosProduto = Pick<Produto, 'nome' | 'descricao' | 'preco' | 'disponivel'>

export async function criarProduto(dados: DadosProduto, foto: File) {
	const bucket = supabase.storage.from('images')
	const extensao = foto.name.split('.').pop()?.toLowerCase()
	const caminho = `produtos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensao}`

	const envio = await bucket.upload(caminho, foto)
	if (envio.error) throw envio.error

	const { error } = await supabase.from('produtos').insert({ ...dados, imagem: caminho })

	if (error) {
		// Não deixa a imagem órfã no bucket
		await bucket.remove([caminho])
		throw error
	}
}

export async function atualizarProduto(produto: Produto, dados: DadosProduto, foto: File | null) {
	const bucket = supabase.storage.from('images')
	let novoCaminho: string | null = null

	// Só envia se uma foto nova foi escolhida
	if (foto) {
		const extensao = foto.name.split('.').pop()?.toLowerCase()
		const caminho = `produtos/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensao}`
		const envio = await bucket.upload(caminho, foto)
		if (envio.error) throw envio.error
		novoCaminho = caminho
	}

	// .single() gera erro se o RLS bloquear e nenhuma linha mudar
	const { error } = await supabase
		.from('produtos')
		.update(novoCaminho ? { ...dados, imagem: novoCaminho } : dados)
		.eq('id', produto.id)
		.select()
		.single()

	if (error) {
		if (novoCaminho) await bucket.remove([novoCaminho])
		throw error
	}

	// Apaga a foto antiga só depois de salvar a nova
	if (novoCaminho && produto.imagem) {
		const remocao = await bucket.remove([produto.imagem])
		if (remocao.error) console.warn('Foto antiga não removida:', remocao.error)
	}
}

export async function excluirProduto(produto: Produto) {
	// .single() gera erro se o RLS impedir a exclusão
	const { error } = await supabase
		.from('produtos')
		.delete()
		.eq('id', produto.id)
		.select()
		.single()
	if (error) throw error

	// A foto só é apagada depois que o produto saiu da tabela
	if (produto.imagem) {
		const remocao = await supabase.storage.from('images').remove([produto.imagem])
		if (remocao.error) console.warn('Foto não removida:', remocao.error)
	}
}
