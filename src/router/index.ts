import { createRouter, createWebHistory } from '@ionic/vue-router';
import { RouteRecordRaw } from 'vue-router';

const routes: Array<RouteRecordRaw> = [
  { path: '/', redirect: '/tabs/orcamento' },
  {
    path: '/tabs/',
    component: () => import('../views/TabsPage.vue'),
    children: [
      { path: '', redirect: '/tabs/orcamento' },
      { path: 'orcamento', component: () => import('../views/OrcamentoPage.vue') },
      { path: 'orcamento/planejar', component: () => import('../views/PlanejarPage.vue') },
      { path: 'orcamento/categoria/:id', component: () => import('../views/CategoriaPage.vue') },
      { path: 'lancar', component: () => import('../views/LancarPage.vue') },
      { path: 'saldo', component: () => import('../views/SaldoPage.vue') },
      { path: 'comparar', component: () => import('../views/CompararPage.vue') },
      { path: 'ajustes', component: () => import('../views/AjustesPage.vue') },
    ],
  },
  { path: '/:resto(.*)*', redirect: '/tabs/orcamento' },
];

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});
