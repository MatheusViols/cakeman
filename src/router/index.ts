import { createRouter, createWebHistory } from '@ionic/vue-router'
import type { RouteRecordRaw } from 'vue-router'
import TabsPage from '../views/TabsPage.vue'

const routes: RouteRecordRaw[] = [
	{ path: '/', redirect: '/tabs/visao-geral' },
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

export default router
