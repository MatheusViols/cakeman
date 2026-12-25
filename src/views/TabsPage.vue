<script setup lang="ts">
	import { IonPage, IonTabs, IonRouterOutlet, IonTabBar, IonTabButton, IonIcon, IonLabel } from '@ionic/vue'
	import { statsChart, fastFood, pricetag } from 'ionicons/icons'
</script>

<template>
	<ion-page>
		<ion-tabs>
			<ion-router-outlet />
			<ion-tab-bar slot="bottom">
				<ion-tab-button tab="visao-geral" href="/tabs/visao-geral">
					<ion-icon :icon="statsChart" />
					<ion-label>Visão geral</ion-label>
				</ion-tab-button>
				<ion-tab-button tab="produtos" href="/tabs/produtos">
					<ion-icon :icon="fastFood" />
					<ion-label>Produtos</ion-label>
				</ion-tab-button>
				<ion-tab-button tab="promocoes" href="/tabs/promocoes">
					<ion-icon :icon="pricetag" />
					<ion-label>Promoções</ion-label>
				</ion-tab-button>
			</ion-tab-bar>
		</ion-tabs>
	</ion-page>
</template>
