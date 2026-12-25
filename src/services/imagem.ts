import imageCompression from 'browser-image-compression'
import supabase from './supabase'

// Comprime, envia ao bucket e devolve o caminho salvo
export async function enviarImagem(foto: File, pasta: string): Promise<string> {
	const reduzida = await imageCompression(foto, {
		maxWidthOrHeight: 1200,
		maxSizeMB: 0.3,
		fileType: 'image/webp',
		useWebWorker: true,
	})

	// Usa o tipo real: nem todo navegador consegue gerar WebP
	const extensao = reduzida.type.split('/')[1]
	const caminho = `${pasta}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extensao}`

	const { error } = await supabase.storage.from('images').upload(caminho, reduzida, {
		contentType: reduzida.type,
		cacheControl: '31536000',
	})
	if (error) throw error

	return caminho
}
