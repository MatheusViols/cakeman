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

export type DadosPromocao = Omit<Promocao, 'id' | 'imagem'>

export async function criarPromocao(dados: DadosPromocao, foto: File) {
	const bucket = supabase.storage.from('images')
	const extensao = foto.name.split('.').pop()?.toLowerCase()
	const caminho = `promocoes/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensao}`

	const envio = await bucket.upload(caminho, foto)
	if (envio.error) throw envio.error

	const { error } = await supabase.from('promocoes').insert({ ...dados, imagem: caminho })

	if (error) {
		await bucket.remove([caminho])
		throw error
	}
}

export async function atualizarPromocao(promocao: Promocao, dados: DadosPromocao, foto: File | null) {
	const bucket = supabase.storage.from('images')
	let novoCaminho: string | null = null

	if (foto) {
		const extensao = foto.name.split('.').pop()?.toLowerCase()
		const caminho = `promocoes/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensao}`
		const envio = await bucket.upload(caminho, foto)
		if (envio.error) throw envio.error
		novoCaminho = caminho
	}

	// .single() gera erro se o RLS bloquear e nenhuma linha mudar
	const { error } = await supabase
		.from('promocoes')
		.update(novoCaminho ? { ...dados, imagem: novoCaminho } : dados)
		.eq('id', promocao.id)
		.select()
		.single()

	if (error) {
		if (novoCaminho) await bucket.remove([novoCaminho])
		throw error
	}

	// Apaga a foto antiga só depois de salvar a nova
	if (novoCaminho && promocao.imagem) {
		const remocao = await bucket.remove([promocao.imagem])
		if (remocao.error) console.warn('Foto antiga não removida:', remocao.error)
	}
}

export async function desativarPromocao(id: string) {
	// Não apaga o registro nem a foto
	const { error } = await supabase
		.from('promocoes')
		.update({ ativa: false })
		.eq('id', id)
		.select()
		.single()
	if (error) throw error
}
