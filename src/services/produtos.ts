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
