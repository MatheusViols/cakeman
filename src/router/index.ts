import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import TabsPage from '../views/TabsPage.vue'
import supabase from '../services/supabase'

const routes: RouteRecordRaw[] = [
	{ path: '/', redirect: '/tabs/visao-geral' },
	{
		path: '/login',
		component: () => import('../views/LoginPage.vue'),
		meta: { publica: true },
	},
	{
		path: '/tabs/',
		component: TabsPage,
		children: [
			{ path: '', redirect: '/tabs/visao-geral' },
			{ path: 'visao-geral', component: () => import('../views/DashboardPage.vue') },
			{ path: 'produtos', component: () => import('../views/ProdutosPage.vue') },
			{ path: 'promocoes', component: () => import('../views/PromocoesPage.vue') },
		],
	},
]

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes,
})

// Toda rota exige sessão, exceto as marcadas como públicas
router.beforeEach(async (destino) => {
	const { data } = await supabase.auth.getSession()

	if (!destino.meta.publica && !data.session) return '/login'
	if (destino.path === '/login' && data.session) return '/tabs/visao-geral'
})

export default router
