import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { 
  login as domainLogin, 
  signup as domainSignup, 
  type AccountSession 
} from '@/domain'; // aliased import if configured, otherwise relative

export const useSessionStore = defineStore('session', () => {
  const session = ref<AccountSession | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);

  // Computed
  const isAuthenticated = computed(() => !!session.value);
  const currentUserId = computed(() => session.value?.userId || null);

  // Actions
  async function login(username: string, password: string) {
    loading.value = true;
    error.value = null;
    try {
      session.value = await domainLogin({ username, password });
    } catch (e: any) {
      error.value = e.message;
      console.error('Login failed', e);
    } finally {
      loading.value = false;
    }
  }

  async function signup(username: string, password: string) {
    loading.value = true;
    error.value = null;
    try {
      session.value = await domainSignup({ username, password });
    } catch (e: any) {
      error.value = e.message;
      console.error('Signup failed', e);
    } finally {
      loading.value = false;
    }
  }

  function logout() {
    console.log('Logging out');
    session.value = null;
    // TODO: clear peristence
  }

  return {
    session,
    currentUserId,
    isAuthenticated,
    loading,
    error,
    login,
    signup,
    logout
  };
});
