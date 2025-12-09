<script setup lang="ts">
import { reactive } from 'vue';
import { useServersStore } from '../../stores/servers';
import { useSessionStore } from '../../stores/session';
import { type ServerType } from '@peerion/protocol';

defineProps<{
  open: boolean;
}>();

const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'created'): void;
}>();

const serversStore = useServersStore();
const sessionStore = useSessionStore();

const form = reactive({
  name: '',
  type: 'public' as ServerType,
  description: '',
  membersCanInvite: true
});

async function handleSubmit() {
  if (!form.name.trim()) return;

  if (!sessionStore.session) {
    console.error('Cannot create server: Not authenticated');
    return;
  }

  try {
    await serversStore.createServer({
      name: form.name,
      type: form.type,
      description: form.description,
      membersCanInvite: form.membersCanInvite
    }, sessionStore.session);
    
    // Reset form
    form.name = '';
    form.description = '';
    form.type = 'public';
    form.membersCanInvite = true;

    emit('created');
    emit('close');
  } catch (e) {
    // Error is handled in store
  }
}
</script>

<template>
  <div v-if="open" class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-content">
      <h2>Create a Server</h2>
      <p class="subtitle">Your space to talk and hang out.</p>

      <form @submit.prevent="handleSubmit">
        <div class="form-group">
          <label for="server-name">Success Name <span class="required">*</span></label>
          <input 
            id="server-name"
            v-model="form.name" 
            type="text" 
            placeholder="My Awesome Server"
            required
            autofocus
          />
        </div>

        <div class="form-group">
          <label>Visibility</label>
          <div class="radio-group">
            <label class="radio-card" :class="{ active: form.type === 'public' }">
              <input type="radio" v-model="form.type" value="public">
              <div class="radio-info">
                <span class="radio-title">Public</span>
                <span class="radio-desc">Anyone can join.</span>
              </div>
            </label>
            <label class="radio-card" :class="{ active: form.type === 'private' }">
              <input type="radio" v-model="form.type" value="private">
              <div class="radio-info">
                <span class="radio-title">Private</span>
                <span class="radio-desc">Invite only.</span>
              </div>
            </label>
          </div>
        </div>

        <div class="form-group">
          <label for="server-desc">Description</label>
          <textarea 
            id="server-desc"
            v-model="form.description" 
            placeholder="What's this server about?"
            rows="3"
          ></textarea>
        </div>

        <div class="actions">
          <button type="button" class="btn-text" @click="$emit('close')">Cancel</button>
          <button 
            type="submit" 
            class="btn-primary" 
            :disabled="serversStore.isLoading || !form.name.trim()"
          >
            {{ serversStore.isLoading ? 'Creating...' : 'Create' }}
          </button>
        </div>
        
        <p v-if="serversStore.error" class="error-msg">{{ serversStore.error }}</p>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0; 
  left: 0;
  width: 100vw;
  height: 100vh;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: var(--bg-surface, #2f3136);
  padding: 2rem;
  border-radius: 8px;
  width: 100%;
  max-width: 440px;
  box-shadow: 0 8px 16px rgba(0,0,0,0.24);
  color: var(--text-primary, #fff);
}

h2 {
  margin: 0;
  font-size: 1.5rem;
  text-align: center;
  color: #fff;
}

.subtitle {
  text-align: center;
  color: #b9bbbe;
  margin-top: 0.5rem;
  margin-bottom: 1.5rem;
}

.form-group {
  margin-bottom: 1.25rem;
}

label {
  display: block;
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: #b9bbbe;
  margin-bottom: 0.5rem;
}

.required {
  color: #ed4245;
}

input[type="text"], textarea {
  width: 100%;
  padding: 10px;
  background: #202225;
  border: 1px solid transparent;
  border-radius: 4px;
  color: #dcddde;
  font-size: 1rem;
  transition: border-color 0.2s;
}

input:focus, textarea:focus {
  border-color: #5865f2;
  outline: none;
}

.radio-group {
  display: flex;
  gap: 1rem;
}

.radio-card {
  flex: 1;
  background: #202225;
  padding: 10px;
  border-radius: 4px;
  cursor: pointer;
  border: 1px solid transparent;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.radio-card.active {
  border-color: #5865f2;
  background: #292b2f;
}

.radio-title {
  display: block;
  font-weight: 600;
  color: #fff;
}

.radio-desc {
  font-size: 0.8rem;
  color: #b9bbbe;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 2rem;
}

.btn-text {
  background: none;
  border: none;
  color: #fff;
  cursor: pointer;
  font-weight: 500;
}

.btn-text:hover {
  text-decoration: underline;
}

.btn-primary {
  background: #5865f2;
  color: #fff;
  border: none;
  padding: 10px 24px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-primary:hover:not(:disabled) {
  background: #4752c4;
}

.btn-primary:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.error-msg {
  color: #ed4245;
  font-size: 0.875rem;
  margin-top: 1rem;
}
</style>
