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
