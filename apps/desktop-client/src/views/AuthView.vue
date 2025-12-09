<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useSessionStore } from '../stores/session';

const router = useRouter();
const sessionStore = useSessionStore();

const isLogin = ref(true);

const form = reactive({
  username: '',
  password: '',
  passwordConfirm: ''
});

const validationError = ref<string | null>(null);

function validate() {
  validationError.value = null;
  if (!form.username.trim()) {
    return 'Username is required';
  }
  if (!form.password || form.password.length < 8) {
    return 'Password must be at least 8 characters';
  }
  if (!isLogin.value && form.password !== form.passwordConfirm) {
    return 'Passwords do not match';
  }
  return null;
}

async function handleSubmit() {
  const error = validate();
  if (error) {
    validationError.value = error;
    return;
  }

  if (isLogin.value) {
    await sessionStore.login(form.username, form.password);
  } else {
    await sessionStore.signup(form.username, form.password);
  }

  if (sessionStore.isAuthenticated) {
    router.push('/app/chat');
  }
}

function toggleMode() {
  isLogin.value = !isLogin.value;
  validationError.value = null;
  sessionStore.error = null;
  form.password = '';
  form.passwordConfirm = '';
}
</script>

<template>
  <div class="auth-container">
    <div class="auth-box">
      <!-- Header -->
      <div class="text-center mb-8">
        <h1 class="text-3xl font-bold text-white mb-2">Peerion</h1>
        <p class="text-gray-400">Decentralized, E2EE chat</p>
      </div>

      <h2 class="text-2xl font-semibold text-white text-center mb-6">
        {{ isLogin ? 'Welcome Back!' : 'Create an Account' }}
      </h2>
      
      <form @submit.prevent="handleSubmit">
        <!-- Username -->
        <div class="form-group">
          <label class="input-label">USERNAME</label>
          <input 
            v-model="form.username" 
            type="text" 
            class="input-field"
            required 
            autofocus 
          />
        </div>
        
        <!-- Password -->
        <div class="form-group">
          <label class="input-label">PASSWORD</label>
          <input 
            v-model="form.password" 
            type="password" 
            class="input-field"
            required 
          />
        </div>

        <!-- Password Confirm (Signup only) -->
        <div class="form-group" v-if="!isLogin">
          <label class="input-label">CONFIRM PASSWORD</label>
          <input 
            v-model="form.passwordConfirm" 
            type="password" 
            class="input-field"
            required 
          />
        </div>

        <!-- Errors -->
        <div v-if="validationError || sessionStore.error" class="error-box">
          {{ validationError || sessionStore.error }}
        </div>

        <!-- Submit Button -->
        <button 
          type="submit" 
          class="submit-btn"
          :disabled="sessionStore.loading"
        >
          <span v-if="sessionStore.loading">Loading...</span>
          <span v-else>{{ isLogin ? 'Log In' : 'Sign Up' }}</span>
        </button>

        <!-- Toggle -->
        <div class="toggle-mode">
          <span v-if="isLogin">
            Need an account? <a @click="toggleMode" class="link">Register</a>
          </span>
          <span v-else>
            Already have an account? <a @click="toggleMode" class="link">Log In</a>
          </span>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.auth-container {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100vh;
  width: 100vw;
  background-color: #2f3136; /* Dark background */
  background-image: linear-gradient(135deg, #202225 0%, #2f3136 100%);
}

.auth-box {
  background: #36393f;
  padding: 32px;
  border-radius: 8px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.2);
  width: 100%;
  max-width: 480px;
  color: #dcddde;
}

.text-center { text-align: center; }
.mb-8 { margin-bottom: 2rem; }
.mb-6 { margin-bottom: 1.5rem; }
.mb-2 { margin-bottom: 0.5rem; }

.font-bold { font-weight: 700; }
.font-semibold { font-weight: 600; }
.text-3xl { font-size: 1.875rem; }
.text-2xl { font-size: 1.5rem; }
.text-white { color: #ffffff; }
.text-gray-400 { color: #b9bbbe; }

.form-group {
  margin-bottom: 20px;
}

.input-label {
  display: block;
  color: #b9bbbe;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  margin-bottom: 8px;
}

.input-field {
  width: 100%;
  padding: 10px;
  height: 40px;
  background-color: #202225;
  border: 1px solid #202225;
  border-radius: 3px;
  color: #dcddde;
  font-size: 16px;
  box-sizing: border-box;
  transition: border-color .2s;
}

.input-field:focus {
  border-color: #7289da;
  outline: none;
}

.submit-btn {
  width: 100%;
  height: 44px;
  background-color: #5865f2;
  color: #fff;
  border: none;
  border-radius: 3px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color .2s;
  margin-top: 10px;
}

.submit-btn:hover:not(:disabled) {
  background-color: #4752c4;
}

.submit-btn:disabled {
  opacity: 0.7;
  cursor: not-allowed;
}

.error-box {
  background-color: rgba(240, 71, 71, 0.1);
  border: 1px solid #f04747;
  color: #f04747;
  padding: 10px;
  border-radius: 4px;
  font-size: 14px;
  margin-bottom: 20px;
  text-align: center;
}

.toggle-mode {
  margin-top: 24px;
  font-size: 14px;
  color: #72767d;
  text-align: left;
}

.link {
  color: #00aff4;
  cursor: pointer;
  text-decoration: none;
}

.link:hover {
  text-decoration: underline;
}
</style>
