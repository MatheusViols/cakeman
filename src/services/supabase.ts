import { createClient } from '@supabase/supabase-js'
import { Preferences } from '@capacitor/preferences'

// Guarda a sessão no armazenamento nativo do aparelho
const armazenamento = {
	getItem: async (key: string) => (await Preferences.get({ key })).value,
	setItem: (key: string, value: string) => Preferences.set({ key, value }),
	removeItem: (key: string) => Preferences.remove({ key }),
}

const supabase = createClient(
	import.meta.env.VITE_SUPABASE_URL,
	import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
	{
		auth: {
			storage: armazenamento,
			persistSession: true,
			autoRefreshToken: true,
			detectSessionInUrl: false,
		},
	}
)

export default supabase
