import supabase from './supabase'

export interface Promocao {
	id: string
	nome: string
	data_inicio: string
	data_fim: string
	preco_promocional: number
	imagem: string | null
	ativa: boolean
}

export async function listarPromocoes(): Promise<Promocao[]> {
	const { data, error } = await supabase.from('promocoes').select('*').order('data_fim')
	if (error) throw error
	return data
}
