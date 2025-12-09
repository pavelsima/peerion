import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
import { useSessionStore } from '../stores/session';
import AuthView from '../views/AuthView.vue';
import AppLayout from '../layout/AppLayout.vue';
import ChatView from '../views/ChatView.vue';
import SettingsView from '../views/SettingsView.vue';

const routes: Array<RouteRecordRaw> = [
  {
    path: '/',
    redirect: (_to) => {
      // Basic check
      // We can't access store directly here effectively without setup, but we can inside the guard
      return '/app/chat';
    }
  },
  {
    path: '/auth',
    name: 'auth',
    component: AuthView
  },
  {
    path: '/app',
    name: 'app',
    component: AppLayout,
    redirect: '/app/chat',
    children: [
      {
        path: 'chat',
        name: 'chat',
        component: ChatView
      },
      {
        path: 'settings',
        name: 'settings',
        component: SettingsView
      }
    ],
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, _from, next) => {
  const sessionStore = useSessionStore();
  
  if (to.meta.requiresAuth && !sessionStore.isAuthenticated) {
    next('/auth');
  } else if (to.path === '/auth' && sessionStore.isAuthenticated) {
    next('/app/chat');
  } else {
    next();
  }
});

export default router;
